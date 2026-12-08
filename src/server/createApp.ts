import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { parseCanonMarkdown, verifyCanonAgeMath } from '../engine/canonParser';
import { DEFAULT_CANON_MD } from '../engine/canonSource';
import {
  ALL_EXPORT_FORMATS,
  generateCorpusBook,
  packageCorpusZip,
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
  PRODUCER_PROFILE_LIST,
  resolveProducerId,
  TRAP_LIST,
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
  type CorpusSize,
  type ExportFormatId,
  type ManuscriptLanguage,
  type SeriesVolumeNumber,
} from '../types/manuscript';

const EUROPEAN_SET = new Set<string>(ALL_EUROPEAN_LANGUAGES);
const INDIAN_SET = new Set<string>(ALL_INDIAN_SCHEDULED_LANGUAGES);
const MAX_CACHED_MANIFESTS = 128;

const LanguageEnum = z.enum(ALL_MANUSCRIPT_LANGUAGES as [ManuscriptLanguage, ...ManuscriptLanguage[]]);
const FormatEnum = z.enum(ALL_EXPORT_FORMATS as [ExportFormatId, ...ExportFormatId[]]);
const SizeEnum = z.enum(['small', 'full']);
const VolumeSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
const TrapEnum = z.enum([...ALL_TRAP_IDS] as [TrapId, ...TrapId[]]);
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
    producer: ProducerInputSchema.optional(),
    producers: z.array(ProducerInputSchema).min(1).max(ALL_PRODUCER_IDS.length).optional(),
    traps: z.array(TrapEnum).max(ALL_TRAP_IDS.length).optional(),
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
    responseType: z.enum(['json', 'zip']).default('json'),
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
          summary: 'Generate deterministic test book(s) across selected formats, producer profiles, and traps, returning manifest(s) or ZIP bundle',
          responses: {
            '200': { description: 'Generated corpus JSON with manifests or application/zip archive' },
            '400': { description: 'Invalid request parameters' },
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
      const targetLanguages: ManuscriptLanguage[] = data.languages
        ? Array.from(new Set(data.languages))
        : [data.language ?? 'en'];
      const targetProducers: ProducerId[] = data.producers
        ? Array.from(new Set(data.producers))
        : [data.producer ?? 'reference'];
      const targetTraps: TrapId[] = data.traps ? Array.from(new Set(data.traps)) : [];

      const includePlates = data.features?.includeEmbeddedPlates ?? true;
      const plates = includePlates ? loadNodePlates(data.size as CorpusSize) : [];

      const books = [];
      for (const lang of targetLanguages) {
        for (const producer of targetProducers) {
          const book = await generateCorpusBook({
            language: lang,
            size: data.size as CorpusSize,
            seed: data.seed,
            volumeNumber: data.volumeNumber as SeriesVolumeNumber,
            producer,
            traps: targetTraps,
            formats: data.formats,
            features: data.features,
            plates,
          });
          rememberManifest(book.manifestId, book.manifest);
          books.push(book);
        }
      }

      if (data.responseType === 'zip') {
        const zipBytes = await packageCorpusZip(books);
        const langLabel =
          targetLanguages.length === 1 ? targetLanguages[0] : `${targetLanguages.length}langs`;
        const prodLabel =
          targetProducers.length === 1 ? targetProducers[0] : `${targetProducers.length}producers`;
        const zipName = `valhalla-vol${data.volumeNumber}-${langLabel}-${prodLabel}-${data.size}-seed${data.seed}.zip`;
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
        res.setHeader(
          'X-Valhalla-Manifest-Ids',
          books.map((b) => b.manifestId).join(',')
        );
        res.send(Buffer.from(zipBytes));
        return;
      }

      res.json({
        ok: true,
        generatorVersion: GENERATOR_VERSION,
        count: books.length,
        books: books.map((b) => ({
          slug: b.slug,
          manifestId: b.manifestId,
          manifestUrl: `/api/v1/manifest/${b.manifestId}`,
          totalBytes: b.totalBytes,
          manifest: b.manifest,
        })),
      });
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
