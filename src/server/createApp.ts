import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { parseCanonMarkdown, verifyCanonAgeMath } from '../engine/canonParser';
import { DEFAULT_CANON_MD } from '../engine/canonSource';
import {
  ALL_EXPORT_FORMATS,
  generateCorpusBook,
  packageCorpusZip,
  type EmittedArtifact,
} from '../engine/corpusGenerator';
import { GENERATOR_VERSION, MANIFEST_SCHEMA_VERSION } from '../engine/determinism';
import { ALL_EUROPEAN_LANGUAGES } from '../engine/europeanLanguagePacks';
import { ALL_INDIAN_SCHEDULED_LANGUAGES } from '../engine/indianLanguagePacks';
import { LANGUAGE_OPTIONS } from '../engine/languagePacks';
import type { BookManifest } from '../engine/manifestGenerator';
import { buildManuscript, DEFAULT_CONFIG } from '../engine/manuscriptBuilder';
import { loadNodePlates } from '../engine/nodePlates';
import {
  ALL_PRODUCER_IDS,
  ALL_TRAP_IDS,
  LEGACY_FONT_CATALOG,
  LEGACY_FONT_FAMILIES,
  LEGACY_FONT_VERSIONS,
  normalizeTraps,
  PRODUCER_PROFILE_LIST,
  resolveProducerId,
  TRAP_LIST,
  type LegacyFontFamily,
  type LegacyFontVersion,
  type ProducerId,
  type TrapId,
} from '../engine/producers';
import { getScriptStressSpecimen } from '../engine/scriptSpecimens';
import {
  CHEKHOV_ARTIFACTS,
  SERIES_CHARACTERS,
  SERIES_VOLUMES,
  VOLUME_HANDOFF_BRIDGES,
} from '../engine/seriesData';
import {
  ALL_MANUSCRIPT_LANGUAGES,
  type CorpusMode,
  type CorpusSize,
  type ExportFormatId,
  type ManuscriptLanguage,
  type SeriesVolumeNumber,
} from '../types/manuscript';

const EUROPEAN_SET = new Set<string>(ALL_EUROPEAN_LANGUAGES);
const INDIAN_SET = new Set<string>(ALL_INDIAN_SCHEDULED_LANGUAGES);
const MAX_CACHED_MANIFESTS = 32;
const MAX_STAGED_BUNDLES = 12;
const STAGED_BUNDLE_TTL_MS = 30 * 60 * 1000;
const STAGED_CHUNK_BYTES = 8 * 1024 * 1024; // 8 MiB per ranged chunk (well under 32 MiB proxy caps)

interface StagedBundleEntry {
  filePath: string;
  metaPath: string;
  filename: string;
  byteLength: number;
  manifestIds: string[];
  expiresAt: number;
}

const LanguageEnum = z.enum(ALL_MANUSCRIPT_LANGUAGES as [ManuscriptLanguage, ...ManuscriptLanguage[]]);
const FormatEnum = z.enum(ALL_EXPORT_FORMATS as [ExportFormatId, ...ExportFormatId[]]);
const ModeEnum = z.enum(['stress', 'sane']);
const SizeEnum = z.enum(['small', 'full']);
const VolumeSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
const TrapEnum = z.enum([...ALL_TRAP_IDS] as [TrapId, ...TrapId[]]);
const LegacyFontFamilyEnum = z.enum([
  ...LEGACY_FONT_FAMILIES,
] as [LegacyFontFamily, ...LegacyFontFamily[]]);
const LegacyFontVersionEnum = z.enum([
  ...LEGACY_FONT_VERSIONS,
] as [LegacyFontVersion, ...LegacyFontVersion[]]);
const ProducerInputSchema = z.string().transform((val, ctx) => {
  try {
    return resolveProducerId(val);
  } catch (err) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: err instanceof Error ? err.message : `Invalid producer "${val}"`,
    });
    return z.NEVER;
  }
});

const ExportRequestSchema = z
  .object({
    language: LanguageEnum.optional(),
    languages: z.array(LanguageEnum).min(1).max(58).optional(),
    mode: ModeEnum.default('stress'),
    producer: ProducerInputSchema.optional(),
    producers: z.array(ProducerInputSchema).min(1).max(ALL_PRODUCER_IDS.length).optional(),
    traps: z.array(TrapEnum).max(ALL_TRAP_IDS.length).optional(),
    legacyFont: z
      .object({
        fontFamily: LegacyFontFamilyEnum.optional(),
        version: LegacyFontVersionEnum.optional(),
        language: LanguageEnum.optional(),
        fontName: z.string().min(1).max(80).optional(),
      })
      .strict()
      .optional(),
    size: SizeEnum.default('small'),
    seed: z.number().int().min(-2147483648).max(2147483647).default(42),
    volumeNumber: VolumeSchema.default(1),
    formats: z.array(FormatEnum).min(1).max(7).optional(),
    features: z
      .object({
        includeNestedTables: z.boolean().optional(),
        includeDeepBullets: z.boolean().optional(),
        includeUnicodeEdgeCases: z.boolean().optional(),
        includeFootnotes: z.boolean().optional(),
        includeScholarlyApparatus: z.boolean().optional(),
        includeEmbeddedPlates: z.boolean().optional(),
        includeRunningHeaders: z.boolean().optional(),
        includeDropCaps: z.boolean().optional(),
      })
      .optional(),
    responseType: z.enum(['json', 'zip', 'zip-staged']).default('json'),
  })
  .strict();

const CanonValidateRequestSchema = z
  .object({
    canonMarkdown: z.string().min(1).max(500_000).optional(),
    language: LanguageEnum.default('en'),
    size: SizeEnum.default('small'),
    seed: z.number().int().default(42),
    volumeNumber: VolumeSchema.default(1),
    validateManuscript: z.boolean().default(true),
  })
  .strict();

function getLanguageRegion(code: ManuscriptLanguage): 'european' | 'indian-scheduled' | 'asian-middle-eastern' {
  if (INDIAN_SET.has(code)) return 'indian-scheduled';
  if (EUROPEAN_SET.has(code) || ['en', 'de', 'fr', 'es', 'pt', 'el', 'ru'].includes(code)) {
    return 'european';
  }
  return 'asian-middle-eastern';
}

function buildOpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Beuk Valhalla Local Corpus API',
      version: GENERATOR_VERSION,
      description:
        'Localhost-only (127.0.0.1) deterministic test-corpus generator API for Beuk. Supports producer profiles, combinable structural traps, and 58 languages across 7 formats. Makes zero outbound network calls.',
    },
    servers: [{ url: 'http://127.0.0.1:3000', description: 'Local developer / CI instance only' }],
    paths: {
      '/api/v1/languages': {
        get: {
          summary: 'List all 58 supported language packs and BCP-47 metadata',
          responses: { '200': { description: 'Language pack registry' } },
        },
      },
      '/api/v1/producers': {
        get: {
          summary: 'List all producer profiles (with provenance) and combinable structural traps',
          responses: { '200': { description: 'Producer profile and trap registry' } },
        },
      },
      '/api/v1/series': {
        get: {
          summary: 'Return Meridian Dossier trilogy metadata, characters, artifacts, and handoff bridges',
          responses: { '200': { description: 'Series canon data' } },
        },
      },
      '/api/v1/manuscript/export': {
        post: {
          summary: 'Generate deterministic test book(s) in stress or sane story mode across selected formats, producer profiles, and traps, returning manifest(s), direct ZIP, or staged ranged ZIP handle',
          responses: {
            '200': { description: 'Generated corpus JSON with manifests, application/zip archive, or staged bundle metadata' },
            '400': { description: 'Invalid request parameters' },
          },
        },
      },
      '/api/v1/manuscript/bundle/{token}': {
        get: {
          summary: 'Download a staged deterministic ZIP bundle with full HTTP Range (206 Partial Content) support',
          parameters: [
            {
              name: 'token',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': { description: 'Complete application/zip archive' },
            '206': { description: 'Byte range slice of the application/zip archive' },
            '404': { description: 'Staged bundle token not found or expired' },
            '416': { description: 'Requested byte range not satisfiable' },
          },
        },
      },
      '/api/v1/manifest/{id}': {
        get: {
          summary: 'Retrieve a previously generated ground-truth manifest.json by manifestId',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            '200': { description: 'BookManifest JSON' },
            '404': { description: 'Manifest ID not found' },
          },
        },
      },
      '/api/v1/editorial/canon-validate': {
        post: {
          summary: 'Self-check that CANON.md and a generated manuscript agree on dates, ages, and cast continuity',
          responses: {
            '200': { description: 'Deterministic canon validation report' },
            '400': { description: 'Invalid request payload' },
          },
        },
      },
      '/api/v1/openapi.json': {
        get: {
          summary: 'OpenAPI 3.1.0 specification for the local Valhalla API',
          responses: { '200': { description: 'OpenAPI JSON document' } },
        },
      },
    },
  };
}

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  const manifestStore = new Map<string, BookManifest>();
  const stagedBundles = new Map<string, StagedBundleEntry>();

  const unlinkQuietly = (filePath: string) => {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore already-removed temp files
    }
  };

  const pruneStagedBundles = () => {
    const now = Date.now();
    for (const [token, entry] of stagedBundles.entries()) {
      if (entry.expiresAt <= now) {
        stagedBundles.delete(token);
        unlinkQuietly(entry.filePath);
        unlinkQuietly(entry.metaPath);
      }
    }
    while (stagedBundles.size > MAX_STAGED_BUNDLES) {
      const oldestToken = stagedBundles.keys().next().value;
      if (!oldestToken) break;
      const oldest = stagedBundles.get(oldestToken);
      stagedBundles.delete(oldestToken);
      if (oldest) {
        unlinkQuietly(oldest.filePath);
        unlinkQuietly(oldest.metaPath);
      }
    }
  };

  const loadStagedBundleFromDisk = (token: string): StagedBundleEntry | null => {
    const filePath = path.join(os.tmpdir(), `valhalla-bundle-${token}.zip`);
    const metaPath = path.join(os.tmpdir(), `valhalla-bundle-${token}.json`);
    if (!fs.existsSync(filePath) || !fs.existsSync(metaPath)) return null;
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
        filename?: unknown;
        byteLength?: unknown;
        manifestIds?: unknown;
        expiresAt?: unknown;
      };
      const stat = fs.statSync(filePath);
      const expiresAt = typeof parsed.expiresAt === 'number' ? parsed.expiresAt : 0;
      if (expiresAt <= Date.now()) {
        unlinkQuietly(filePath);
        unlinkQuietly(metaPath);
        return null;
      }
      const entry: StagedBundleEntry = {
        filePath,
        metaPath,
        filename:
          typeof parsed.filename === 'string' && parsed.filename.length > 0
            ? parsed.filename
            : `valhalla-bundle-${token}.zip`,
        byteLength: stat.size,
        manifestIds: Array.isArray(parsed.manifestIds)
          ? parsed.manifestIds.filter((id): id is string => typeof id === 'string')
          : [],
        expiresAt,
      };
      stagedBundles.set(token, entry);
      return entry;
    } catch {
      return null;
    }
  };

  const stageZipBundle = (
    zipBytes: Uint8Array,
    filename: string,
    manifestIds: string[]
  ): { token: string; entry: StagedBundleEntry } => {
    pruneStagedBundles();
    const token = crypto.randomBytes(16).toString('hex');
    const safeFilename = filename.replace(/[^A-Za-z0-9._-]/g, '_');
    const filePath = path.join(os.tmpdir(), `valhalla-bundle-${token}.zip`);
    const metaPath = path.join(os.tmpdir(), `valhalla-bundle-${token}.json`);
    const expiresAt = Date.now() + STAGED_BUNDLE_TTL_MS;
    fs.writeFileSync(filePath, zipBytes);
    fs.writeFileSync(
      metaPath,
      JSON.stringify({
        filename: safeFilename,
        byteLength: zipBytes.byteLength,
        manifestIds,
        expiresAt,
      }),
      'utf8'
    );
    const entry: StagedBundleEntry = {
      filePath,
      metaPath,
      filename: safeFilename,
      byteLength: zipBytes.byteLength,
      manifestIds,
      expiresAt,
    };
    stagedBundles.set(token, entry);
    pruneStagedBundles();
    return { token, entry };
  };

  const rememberManifest = (id: string, manifest: BookManifest) => {
    if (manifestStore.has(id)) {
      manifestStore.delete(id);
    } else if (manifestStore.size >= MAX_CACHED_MANIFESTS) {
      const oldestKey = manifestStore.keys().next().value;
      if (oldestKey) manifestStore.delete(oldestKey);
    }
    manifestStore.set(id, manifest);
  };

  app.get('/healthz', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'beuk-valhalla',
      version: GENERATOR_VERSION,
      manifestSchemaVersion: MANIFEST_SCHEMA_VERSION,
      mode: 'local-only',
    });
  });

  app.get('/api/v1/languages', (_req: Request, res: Response) => {
    const languages = LANGUAGE_OPTIONS.map((opt) => ({
      code: opt.code,
      bcp47: opt.bcp47,
      direction: opt.direction,
      englishLabel: opt.englishLabel,
      nativeLabel: opt.nativeLabel,
      scriptTag: opt.scriptTag,
      scriptFamily: getScriptStressSpecimen(opt.code).scriptFamily,
      wordBreakMode: opt.wordBreakMode,
      region: getLanguageRegion(opt.code),
    }));

    res.json({
      count: languages.length,
      countsByRegion: {
        european: languages.filter((l) => l.region === 'european').length,
        indianScheduled: languages.filter((l) => l.region === 'indian-scheduled').length,
        asianMiddleEastern: languages.filter((l) => l.region === 'asian-middle-eastern').length,
      },
      languages,
    });
  });

  app.get('/api/v1/producers', (_req: Request, res: Response) => {
    res.json({
      count: PRODUCER_PROFILE_LIST.length,
      producers: PRODUCER_PROFILE_LIST,
      trapsCount: TRAP_LIST.length,
      traps: TRAP_LIST,
      legacyFontCatalog: LEGACY_FONT_CATALOG,
    });
  });

  app.get('/api/v1/series', (_req: Request, res: Response) => {
    res.json({
      series: 'The Meridian Dossier Trilogy',
      volumes: Object.values(SERIES_VOLUMES).map((v) => ({
        volumeNumber: v.volumeNumber,
        roman: v.roman,
        slug: v.slug,
        titleEn: v.titleEn,
        subtitleEn: v.subtitleEn,
        isbn: v.isbn,
        isFictionalIsbn: true,
        timelineSpan: v.timelineSpan,
        primaryRoute: v.primaryRoute,
      })),
      characters: SERIES_CHARACTERS,
      chekhovArtifacts: CHEKHOV_ARTIFACTS,
      handoffBridges: VOLUME_HANDOFF_BRIDGES,
    });
  });

  app.post('/api/v1/manuscript/export', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ExportRequestSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid export request',
          details: parsed.error.issues,
        });
        return;
      }

      const data = parsed.data;
      const mode: CorpusMode = data.mode;
      const isSane = mode === 'sane';
      const targetLanguages: ManuscriptLanguage[] = data.languages
        ? Array.from(new Set(data.languages))
        : [data.language ?? 'en'];
      const targetProducers: ProducerId[] = isSane
        ? ['reference']
        : data.producers
          ? Array.from(new Set(data.producers))
          : [data.producer ?? 'reference'];
      const targetTraps: TrapId[] = isSane ? [] : normalizeTraps(data.traps);

      const includePlates = !isSane && (data.features?.includeEmbeddedPlates ?? true);
      const plates = includePlates ? loadNodePlates(data.size as CorpusSize) : [];

      const wantsZip = data.responseType === 'zip' || data.responseType === 'zip-staged';
      const zipBookParts: Array<{ slug: string; manifestId: string; artifacts: EmittedArtifact[] }> = [];
      const jsonBooks: Array<{
        slug: string;
        manifestId: string;
        manifestUrl: string;
        totalBytes: number;
        manifest: BookManifest;
      }> = [];

      for (const lang of targetLanguages) {
        for (const producer of targetProducers) {
          const book = await generateCorpusBook({
            language: lang,
            mode,
            size: data.size as CorpusSize,
            seed: data.seed,
            volumeNumber: data.volumeNumber as SeriesVolumeNumber,
            producer,
            traps: targetTraps,
            legacyFont: isSane ? undefined : data.legacyFont,
            formats: data.formats,
            features: data.features,
            plates,
          });
          rememberManifest(book.manifestId, book.manifest);
          if (wantsZip) {
            // Release full ManuscriptDocument AST and manifestJson immediately to keep heap low
            zipBookParts.push({
              slug: book.slug,
              manifestId: book.manifestId,
              artifacts: book.artifacts,
            });
          } else {
            jsonBooks.push({
              slug: book.slug,
              manifestId: book.manifestId,
              manifestUrl: `/api/v1/manifest/${book.manifestId}`,
              totalBytes: book.totalBytes,
              manifest: book.manifest,
            });
          }
        }
      }

      if (wantsZip) {
        const zipBytes = await packageCorpusZip(zipBookParts);
        const manifestIds = zipBookParts.map((b) => b.manifestId);
        // Drop per-book artifact buffers as soon as the ZIP archive is built
        zipBookParts.length = 0;

        const langLabel =
          targetLanguages.length === 1 ? targetLanguages[0] : `${targetLanguages.length}langs`;
        const prodLabel =
          targetProducers.length === 1 ? targetProducers[0] : `${targetProducers.length}producers`;
        const zipName = isSane
          ? `valhalla-${langLabel}-sane-${data.size}-seed${data.seed}.zip`
          : `valhalla-vol${data.volumeNumber}-${langLabel}-${prodLabel}-${data.size}-seed${data.seed}.zip`;

        if (data.responseType === 'zip-staged') {
          const { token, entry } = stageZipBundle(zipBytes, zipName, manifestIds);
          res.json({
            ok: true,
            downloadToken: token,
            downloadUrl: `/api/v1/manuscript/bundle/${token}`,
            filename: entry.filename,
            byteLength: entry.byteLength,
            chunkSize: STAGED_CHUNK_BYTES,
            manifestIds: entry.manifestIds,
          });
          return;
        }

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
        res.setHeader('X-Valhalla-Manifest-Ids', manifestIds.join(','));
        res.setHeader('X-Accel-Buffering', 'no');
        res.send(Buffer.from(zipBytes));
        return;
      }

      res.json({
        ok: true,
        generatorVersion: GENERATOR_VERSION,
        count: jsonBooks.length,
        books: jsonBooks,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/manuscript/bundle/:token', (req: Request, res: Response, next: NextFunction) => {
    try {
      pruneStagedBundles();
      const token = String(req.params.token || '');
      if (!/^[a-f0-9]{24,64}$/.test(token)) {
        res.status(400).json({ error: 'Invalid bundle token format' });
        return;
      }
      const entry = stagedBundles.get(token) ?? loadStagedBundleFromDisk(token);
      if (!entry || !fs.existsSync(entry.filePath)) {
        if (entry) stagedBundles.delete(token);
        res.status(404).json({ error: 'Staged bundle not found or expired' });
        return;
      }

      const total = entry.byteLength;
      const safeName = entry.filename.replace(/[^A-Za-z0-9._-]/g, '_');
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('X-Valhalla-Manifest-Ids', entry.manifestIds.join(','));

      const rangeHeader = req.headers.range;
      if (rangeHeader) {
        const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader.trim());
        if (!match) {
          res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
          return;
        }
        const start = Number(match[1]);
        const requestedEnd = match[2] ? Number(match[2]) : Math.min(start + STAGED_CHUNK_BYTES - 1, total - 1);
        const end = Math.min(requestedEnd, total - 1);
        if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end || start >= total) {
          res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
          return;
        }
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(end - start + 1));
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        const stream = fs.createReadStream(entry.filePath, { start, end });
        stream.on('error', next);
        stream.pipe(res);
        return;
      }

      res.status(200);
      res.setHeader('Content-Length', String(total));
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const stream = fs.createReadStream(entry.filePath);
      stream.on('error', next);
      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/manifest/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9._-]{4,120}$/.test(id)) {
      res.status(400).json({ error: 'Invalid manifest ID format' });
      return;
    }
    const manifest = manifestStore.get(id);
    if (!manifest) {
      res.status(404).json({ error: `Manifest "${id}" not found` });
      return;
    }
    res.json(manifest);
  });

  app.post('/api/v1/editorial/canon-validate', (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = CanonValidateRequestSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid canon validation request',
          details: parsed.error.issues,
        });
        return;
      }

      const { canonMarkdown, language, size, seed, volumeNumber, validateManuscript } = parsed.data;
      const canon = parseCanonMarkdown(canonMarkdown ?? DEFAULT_CANON_MD);

      const doc = validateManuscript
        ? buildManuscript(
            {
              ...DEFAULT_CONFIG,
              language,
              size,
              seed,
              volumeNumber,
              includeEmbeddedPlates: false,
            },
            []
          )
        : undefined;

      const report = verifyCanonAgeMath(canon, doc);
      res.json({
        ok: report.isConsistent,
        language,
        size,
        seed,
        volumeNumber,
        canonHeader: canon.header,
        report,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/openapi.json', (_req: Request, res: Response) => {
    res.json(buildOpenApiSpec());
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    console.error('[valhalla] unhandled error:', err);
    if (res.headersSent) {
      next(err);
      return;
    }
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    if (req.path.startsWith('/api/')) {
      res.status(500).json({ error: message });
      return;
    }
    res.status(500).send(message);
  });

  return app;
}
