import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import {
  ALL_MANUSCRIPT_LANGUAGES,
  type ChapterSection,
  type ContentBlock,
  type ManuscriptDocument,
  type ManuscriptLanguage,
  type SeriesVolumeNumber,
} from '../types/manuscript';
import { parseCanonMarkdown, verifyCanonAgeMath } from '../engine/canonParser';
import { runContinuityAuditAgent } from '../engine/continuityAuditAgent';
import {
  analyzeCharacterDepth,
  buildEditorialBoardDossier,
} from '../engine/editorialBoardEngine';
import { emitFullHtml } from '../engine/emitters/htmlEmitter';
import { emitFullMarkdown } from '../engine/emitters/markdownEmitter';
import { emitFullRtf } from '../engine/emitters/rtfEmitter';
import { emitFullText } from '../engine/emitters/textEmitter';
import {
  EREADER_PROFILES,
  runEReaderPreflight,
  type EReaderId,
} from '../engine/ereaderProfiles';
import { ALL_EUROPEAN_LANGUAGES } from '../engine/europeanPackFactory';
import { NEW_INDIAN_LANGUAGE_CODES } from '../engine/indianPackFactory';
import { getLanguageOption, LANGUAGE_OPTIONS } from '../engine/languagePacks';
import { buildManuscript, DEFAULT_CONFIG } from '../engine/manuscriptBuilder';
import { computeFleschKincaid } from '../engine/readability';
import {
  CHEKHOV_ARTIFACTS,
  SERIES_CHARACTERS,
  SERIES_VOLUMES,
  VOLUME_HANDOFF_BRIDGES,
} from '../engine/seriesData';
import type { AuthProvider } from './auth';
import type { ServerConfig } from './config';
import { getLlmProviderStatuses, type LlmProviderId } from './llmProviders';
import type { RateLimiter } from './rateLimit';
import type { UsageRecorder } from './usage';

interface RequestWithId extends Request {
  requestId?: string;
}

export interface SaasApiRouterDeps {
  config: ServerConfig;
  appVersion: string;
  authProvider: AuthProvider;
  rateLimiter: RateLimiter;
  usageRecorder: UsageRecorder;
  providerAuthFailures: ReadonlySet<LlmProviderId>;
  sendErrorEnvelope: (
    res: Response,
    status: number,
    code: string,
    message: string,
    requestId: string
  ) => Response;
}

const VALID_LANGUAGE_SET = new Set<string>(ALL_MANUSCRIPT_LANGUAGES);
const EUROPEAN_SET = new Set<string>(ALL_EUROPEAN_LANGUAGES);
const ALL_INDIAN_SCHEDULED_LANGUAGES: readonly ManuscriptLanguage[] = [
  'hi',
  'mr',
  'bn',
  ...NEW_INDIAN_LANGUAGE_CODES,
];
const INDIAN_SET = new Set<string>(ALL_INDIAN_SCHEDULED_LANGUAGES);
const EREADER_IDS = EREADER_PROFILES.map((p) => p.id) as [EReaderId, ...EReaderId[]];

let cachedDefaultCanonMarkdown: string | null = null;

function loadDefaultCanonMarkdown(): string {
  if (cachedDefaultCanonMarkdown !== null) return cachedDefaultCanonMarkdown;
  try {
    const canonPath = path.resolve(process.cwd(), 'CANON.md');
    cachedDefaultCanonMarkdown = fs.readFileSync(canonPath, 'utf8');
  } catch {
    cachedDefaultCanonMarkdown = '# CANON\n\n## Characters\n\n## Timeline\n';
  }
  return cachedDefaultCanonMarkdown;
}

function toRoman(num: number): string {
  const pairs: Array<[number, string]> = [
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, Math.min(99, Math.floor(num)));
  let out = '';
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

const languageSchema = z
  .string()
  .trim()
  .refine((val) => VALID_LANGUAGE_SET.has(val), {
    message: 'Unsupported manuscript language code',
  })
  .transform((val) => val as ManuscriptLanguage);

const volumeNumberSchema = z
  .union([z.literal(1), z.literal(2), z.literal(3)])
  .transform((v) => v as SeriesVolumeNumber);

const chapterInputSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(200),
  text: z.string().trim().min(1).max(80000),
});

const manuscriptPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(240).optional(),
    subtitle: z.string().trim().max(240).optional(),
    author: z.string().trim().min(1).max(160).optional(),
    language: languageSchema.default('en'),
    volumeNumber: volumeNumberSchema.default(1),
    text: z.string().trim().min(1).max(450000).optional(),
    chapters: z.array(chapterInputSchema).min(1).max(60).optional(),
    canonMarkdown: z.string().max(120000).optional(),
    clientApp: z.string().trim().max(80).optional(),
  })
  .refine(
    (val) => {
      if (val.chapters) {
        const totalChars = val.chapters.reduce((acc, c) => acc + c.text.length, 0);
        return totalChars <= 450000;
      }
      return true;
    },
    { message: 'Combined chapters text cannot exceed 450,000 characters' }
  );

type ManuscriptPayload = z.infer<typeof manuscriptPayloadSchema>;

const ereaderPreflightPayloadSchema = manuscriptPayloadSchema.and(
  z.object({
    readerId: z.enum(EREADER_IDS).default('kindle'),
  })
);

const exportPayloadSchema = manuscriptPayloadSchema.and(
  z.object({
    format: z.enum(['html', 'md', 'txt', 'rtf']).default('html'),
  })
);

const canonValidatePayloadSchema = z.object({
  canonMarkdown: z.string().trim().min(1).max(120000),
});

function splitTextIntoParagraphBlocks(rawText: string, chapterIndex: number): ContentBlock[] {
  const normalized = rawText.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];
  const chunks = normalized
    .split(/\n{2,}/)
    .map((chunk) => chunk.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];
  chunks.forEach((chunk, idx) => {
    const id = `api-ch${chapterIndex + 1}-b${idx + 1}`;
    if (/^(\*\s*\*\s*\*+|-{3,}|✦\s*✦)$/.test(chunk)) {
      blocks.push({ type: 'ornament', id, glyph: '✦' });
      return;
    }
    if (chunk.startsWith('>')) {
      blocks.push({
        type: 'blockquote',
        id,
        runs: [{ text: chunk.replace(/^>\s*/, '').trim() }],
      });
      return;
    }
    blocks.push({
      type: 'paragraph',
      id,
      runs: [{ text: chunk }],
      indent: idx > 0,
    });
  });
  return blocks;
}

function splitRawTextIntoChapters(
  rawText: string
): Array<{ id?: string; title: string; text: string }> {
  const normalized = rawText.replace(/\r\n?/g, '\n').trim();
  const lines = normalized.split('\n');
  const chapters: Array<{ title: string; lines: string[] }> = [];
  let current: { title: string; lines: string[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    const mdHeading = /^#{1,3}\s+(.+)$/.exec(trimmed);
    const plainChapter =
      !mdHeading &&
      trimmed.length <= 100 &&
      /^(chapter|part|act|prologue|epilogue)\b/i.test(trimmed);

    if (mdHeading || plainChapter) {
      const title = (mdHeading ? mdHeading[1] : trimmed).trim();
      if (current && current.lines.join('\n').trim().length > 0) {
        chapters.push(current);
      }
      current = { title, lines: [] };
    } else {
      if (!current) {
        current = { title: 'Opening Chapter', lines: [] };
      }
      current.lines.push(line);
    }
  }
  if (current && current.lines.join('\n').trim().length > 0) {
    chapters.push(current);
  }

  if (chapters.length === 0) {
    return [{ title: 'Chapter I', text: normalized }];
  }

  return chapters.map((ch) => ({
    title: ch.title,
    text: ch.lines.join('\n').trim(),
  }));
}

function buildDocumentFromPayload(payload: ManuscriptPayload): {
  doc: ManuscriptDocument;
  source: 'external-payload' | 'built-in-volume';
} {
  const language = payload.language;
  const volumeNumber = payload.volumeNumber;

  if (!payload.text && (!payload.chapters || payload.chapters.length === 0)) {
    const doc = buildManuscript(
      {
        ...DEFAULT_CONFIG,
        language,
        volumeNumber,
        includeEmbeddedPlates: false,
        targetWordCount: 9000,
      },
      []
    );
    return { doc, source: 'built-in-volume' };
  }

  const rawChapters =
    payload.chapters && payload.chapters.length > 0
      ? payload.chapters
      : splitRawTextIntoChapters(payload.text ?? '');

  const langOption = getLanguageOption(language);
  const sections: ChapterSection[] = [];
  let totalWords = 0;
  let totalParagraphs = 0;

  rawChapters.forEach((ch, idx) => {
    const blocks = splitTextIntoParagraphBlocks(ch.text, idx);
    const chapterWords = countWords(ch.text);
    const paraCount = blocks.filter((b) => b.type === 'paragraph').length;
    totalWords += chapterWords;
    totalParagraphs += paraCount;

    sections.push({
      id: ch.id || `ch-${String(idx + 1).padStart(2, '0')}`,
      kind: 'chapter',
      numberLabel: `Chapter ${toRoman(idx + 1)}`,
      title: ch.title,
      dateline: `Draft Chapter ${idx + 1}`,
      location: payload.clientApp || 'BEUK STUDIO',
      runningHeader: ch.title,
      wordCount: chapterWords,
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: 0,
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks:
        blocks.length > 0
          ? blocks
          : [
              {
                type: 'paragraph',
                id: `api-ch${idx + 1}-p1`,
                runs: [{ text: ch.text }],
                indent: false,
              },
            ],
    });
  });

  const title = payload.title || 'External Manuscript Draft';
  const doc: ManuscriptDocument = {
    metadata: {
      title,
      subtitle: payload.subtitle || 'Submitted via BEUK Valhalla SaaS API v1',
      series: payload.clientApp ? `${payload.clientApp} Integration` : 'BEUK STUDIO Draft',
      volumeNumber,
      volumeRoman: volumeNumber === 1 ? 'I' : volumeNumber === 2 ? 'II' : 'III',
      author: payload.author || 'External Author',
      imprint: 'Beuk - Valhalla SaaS Editorial Gateway',
      isbn: 'SAAS-API-DRAFT',
      edition: 'API v1 Editorial Review',
      language: langOption.nativeLabel,
      languageCode: language,
      direction: langOption.direction,
      publishedDate: new Date().toISOString().slice(0, 10),
      isImported: true,
      sourceFileName: `${title}.md`,
      sourceFormat: 'md',
    },
    config: {
      ...DEFAULT_CONFIG,
      language,
      volumeNumber,
      targetWordCount: totalWords,
    },
    sections,
    footnotes: [],
    footnoteMap: {},
    plates: [],
    plateMap: {},
    anchorSectionMap: {},
    stats: {
      totalWords,
      totalChapters: sections.length,
      totalSections: sections.length,
      totalParagraphs,
      totalFootnotes: 0,
      totalTables: 0,
      nestedTableCount: 0,
      totalListItems: 0,
      maxBulletDepth: 0,
      totalPlates: 0,
      totalFigures: 0,
      totalPlateBytes: 0,
      totalEquations: 0,
      totalCrossRefs: 0,
      totalBibliographyEntries: 0,
      totalIndexEntries: 0,
      unicodeSpecimenCount: 0,
      fieldReportCount: 0,
      letterCount: 0,
    },
  };

  return { doc, source: 'external-payload' };
}

function buildOpenApiSpec(appVersion: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'BEUK Valhalla SaaS Editorial & Typesetting API',
      version: appVersion,
      description:
        '100% AI-independent deterministic editorial board, continuity audit, character depth checker, 58-language readability, 9-eReader preflight, and typesetting export API designed for BEUK STUDIO and external publishing pipelines.',
    },
    servers: [{ url: '/api/v1', description: 'BEUK Valhalla SaaS API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
        },
      },
    },
    security: [{ bearerAuth: [] }, { apiKeyAuth: [] }],
    paths: {
      '/status': {
        get: {
          summary: 'Service status, AI-independence verification, and BYOK summary',
          responses: { '200': { description: 'Service status metadata' } },
        },
      },
      '/openapi.json': {
        get: {
          summary: 'OpenAPI 3.1 schema for BEUK STUDIO SDK generation',
          responses: { '200': { description: 'OpenAPI 3.1 specification document' } },
        },
      },
      '/languages': {
        get: {
          summary: 'List all 58 supported manuscript languages and script metadata',
          responses: { '200': { description: 'Language catalog grouped by region' } },
        },
      },
      '/series': {
        get: {
          summary: 'Retrieve built-in trilogy volumes, cast bible, Chekhov artifacts, and handoff bridges',
          responses: { '200': { description: 'Series bible metadata' } },
        },
      },
      '/editorial/audit': {
        post: {
          summary: 'Run full Editorial Board dossier, Continuity Audit, and Character Depth analysis',
          responses: {
            '200': { description: 'Complete deterministic editorial board dossier and audit report' },
            '400': { description: 'Invalid input payload' },
            '401': { description: 'Missing or invalid API credentials' },
          },
        },
      },
      '/editorial/character-depth': {
        post: {
          summary: 'Run 6-dimension Character Depth Checker, relationship web, and Knowledge Matrix leak check',
          responses: {
            '200': { description: 'CharacterDepthReport payload' },
          },
        },
      },
      '/editorial/readability': {
        post: {
          summary: 'Compute multi-language readability metrics and chapter breakdown across 58 languages',
          responses: {
            '200': { description: 'Readability metrics and per-chapter scores' },
          },
        },
      },
      '/editorial/canon-validate': {
        post: {
          summary: 'Validate CANON.md ISO-8601 chronology, exact character age math, and lore registry',
          responses: {
            '200': { description: 'Parsed canon summary and age math audit' },
          },
        },
      },
      '/ereaders/preflight': {
        post: {
          summary: 'Run eReader preflight compliance checks (Kindle Previewer 4.0.5, Apple Books, Kobo, Nook, etc.)',
          responses: {
            '200': { description: 'EReaderPreflightReport with pass/warn/fail checks' },
          },
        },
      },
      '/manuscript/export': {
        post: {
          summary: 'Export manuscript payload or trilogy volume to HTML, Markdown, Plain Text, or RTF',
          responses: {
            '200': { description: 'Serialized document content and metadata' },
          },
        },
      },
    },
  };
}

export function createSaasApiRouter(deps: SaasApiRouterDeps): Router {
  const {
    config,
    appVersion,
    authProvider,
    rateLimiter,
    usageRecorder,
    providerAuthFailures,
    sendErrorEnvelope,
  } = deps;

  const router = express.Router();

  const asyncRoute =
    (
      fn: (req: RequestWithId, res: Response) => Promise<unknown>
    ): express.RequestHandler =>
    (req, res, next) => {
      Promise.resolve(fn(req as RequestWithId, res)).catch(next);
    };

  async function guardAuthenticatedRoute(
    req: RequestWithId,
    res: Response,
    routeLabel: string
  ): Promise<{ ok: true; principalId: string; requestId: string } | { ok: false }> {
    const requestId = req.requestId ?? crypto.randomUUID();
    const authResult = await authProvider.authenticate(req);
    if (!authResult.ok) {
      await usageRecorder.record({
        principalId: 'anonymous',
        route: routeLabel,
        model: 'deterministic-zero-ai',
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'auth_failed',
      });
      const status = authResult.statusCode ?? 401;
      const code = status === 503 ? 'AUTH_NOT_CONFIGURED' : 'UNAUTHORIZED';
      sendErrorEnvelope(res, status, code, authResult.reason, requestId);
      return { ok: false };
    }

    const principalId = authResult.principal.id;
    const rateKey = principalId || req.ip || 'unknown';
    const rl = await rateLimiter.consume(rateKey);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      await usageRecorder.record({
        principalId,
        route: routeLabel,
        model: 'deterministic-zero-ai',
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'rate_limited',
      });
      sendErrorEnvelope(
        res,
        429,
        'RATE_LIMITED',
        'SaaS API rate limit exceeded. Wait before sending additional requests.',
        requestId
      );
      return { ok: false };
    }

    return { ok: true, principalId, requestId };
  }

  // 1. OpenAPI 3.1 schema for BEUK STUDIO and external integrators
  router.get('/openapi.json', (_req: Request, res: Response) => {
    res.status(200).json(buildOpenApiSpec(appVersion));
  });

  // 2. Service status & AI-independence manifest (never exposes secrets)
  router.get('/status', (_req: Request, res: Response) => {
    const providers = getLlmProviderStatuses(config, providerAuthFailures);
    const configuredLlmCount = providers.filter((p) => p.configured).length;
    res.status(200).json({
      service: 'beuk-valhalla',
      displayName: 'Beuk - Valhalla SaaS Editorial & Typesetting Engine',
      apiVersion: '1.0',
      appVersion,
      aiIndependent: true,
      zeroAiCore: true,
      publicMode: config.publicMode,
      auth: {
        provider: authProvider.name,
        acceptedHeaders: ['Authorization: Bearer <token>', 'X-API-Key: <token>'],
        saasClientKeysConfigured: config.saasApiKeys.length,
        beukStudioOriginsConfigured: config.beukStudioOrigins.length,
      },
      capabilities: {
        languagesCount: ALL_MANUSCRIPT_LANGUAGES.length,
        europeanLanguagesCount: ALL_EUROPEAN_LANGUAGES.length,
        indianScheduledLanguagesCount: ALL_INDIAN_SCHEDULED_LANGUAGES.length,
        ereadersCount: EREADER_PROFILES.length,
        exportFormats: ['html', 'md', 'txt', 'rtf'],
        editorialEngines: [
          'continuity-audit',
          'character-depth-6d',
          'knowledge-matrix',
          'conflict-escalation',
          'readability-58-lang',
          'canon-iso8601-age-math',
          'ereader-preflight-9',
        ],
      },
      byok: {
        requiredForCoreFeatures: false,
        configuredProviders: configuredLlmCount,
        totalSupportedProviders: providers.length,
        providers: providers.map((p) => ({
          id: p.id,
          label: p.label,
          defaultModel: p.defaultModel,
          configured: p.configured,
          status: p.status,
        })),
      },
      openapiUrl: '/api/v1/openapi.json',
    });
  });

  // 3. Complete 58-language catalog
  router.get('/languages', async (req: RequestWithId, res: Response, next) => {
    try {
      if (config.publicMode) {
        const guard = await guardAuthenticatedRoute(req, res, '/api/v1/languages');
        if (!guard.ok) return;
      }

      const languages = LANGUAGE_OPTIONS.map((opt) => ({
        code: opt.code,
        label: opt.englishLabel,
        englishLabel: opt.englishLabel,
        nativeLabel: opt.nativeLabel,
        scriptTag: opt.scriptTag,
        bcp47: opt.bcp47,
        direction: opt.direction,
        wordBreakMode: opt.wordBreakMode,
        disableDropCapFloat: opt.disableDropCapFloat,
        regionGroup: EUROPEAN_SET.has(opt.code)
          ? 'european'
          : INDIAN_SET.has(opt.code)
          ? 'indian-scheduled'
          : 'asian-middle-eastern',
      }));

      return res.status(200).json({
        total: languages.length,
        counts: {
          european: ALL_EUROPEAN_LANGUAGES.length,
          indianScheduled: ALL_INDIAN_SCHEDULED_LANGUAGES.length,
          asianMiddleEastern:
            languages.length -
            ALL_EUROPEAN_LANGUAGES.length -
            ALL_INDIAN_SCHEDULED_LANGUAGES.length,
        },
        languages,
      });
    } catch (err) {
      next(err);
    }
  });

  // 4. Built-in series bible metadata (volumes, cast, Chekhov log, handoff bridges)
  router.get(
    '/series',
    asyncRoute(async (req, res) => {
      if (config.publicMode) {
        const guard = await guardAuthenticatedRoute(req, res, '/api/v1/series');
        if (!guard.ok) return;
      }

      const defaultCanon = loadDefaultCanonMarkdown();
      const parsedCanon = parseCanonMarkdown(defaultCanon);

      return res.status(200).json({
        volumes: Object.values(SERIES_VOLUMES),
        characters: SERIES_CHARACTERS,
        chekhovArtifacts: CHEKHOV_ARTIFACTS,
        handoffBridges: VOLUME_HANDOFF_BRIDGES,
        canonSummary: {
          series: parsedCanon.header.series,
          calendarSpan: parsedCanon.header.calendarSpan,
          charactersCount: parsedCanon.characters.length,
          timelineEventsCount: parsedCanon.events.length,
          chronologyValid: parsedCanon.chronologyValid,
          parseWarningsCount: parsedCanon.parseWarnings.length,
        },
      });
    })
  );

  // 5. Full Editorial Board Audit + Continuity + Character Depth
  router.post(
    '/editorial/audit',
    asyncRoute(async (req, res) => {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/editorial/audit');
      if (!guard.ok) return;

      const parsed = manuscriptPayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          parsed.error.issues[0]?.message || 'Invalid manuscript audit payload.',
          guard.requestId
        );
      }

      const { doc, source } = buildDocumentFromPayload(parsed.data);
      const canonMarkdown = parsed.data.canonMarkdown ?? loadDefaultCanonMarkdown();
      const audit = runContinuityAuditAgent(canonMarkdown, doc, doc.sections[0]);
      const dossier = buildEditorialBoardDossier(doc, canonMarkdown, audit);

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/editorial/audit',
        model: 'deterministic-zero-ai',
        characterCount: doc.stats.totalWords * 5,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        source,
        requestId: guard.requestId,
        clientPrincipal: guard.principalId,
        metadata: {
          title: doc.metadata.title,
          author: doc.metadata.author,
          languageCode: doc.metadata.languageCode,
          volumeNumber: doc.metadata.volumeNumber,
          wordCount: doc.stats.totalWords,
          chapterCount: doc.sections.length,
        },
        dossier,
        audit,
      });
    })
  );

  // 6. Dedicated 6-Dimension Character Depth Checker
  router.post(
    '/editorial/character-depth',
    asyncRoute(async (req, res) => {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/editorial/character-depth');
      if (!guard.ok) return;

      const parsed = manuscriptPayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          parsed.error.issues[0]?.message || 'Invalid character depth payload.',
          guard.requestId
        );
      }

      const { doc, source } = buildDocumentFromPayload(parsed.data);
      const canonMarkdown = parsed.data.canonMarkdown ?? loadDefaultCanonMarkdown();
      const characterDepth = analyzeCharacterDepth(doc, canonMarkdown);

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/editorial/character-depth',
        model: 'deterministic-zero-ai',
        characterCount: doc.stats.totalWords * 5,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        source,
        requestId: guard.requestId,
        clientPrincipal: guard.principalId,
        characterDepth,
      });
    })
  );

  // 7. Multi-language Readability Analysis (58 languages)
  router.post(
    '/editorial/readability',
    asyncRoute(async (req, res) => {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/editorial/readability');
      if (!guard.ok) return;

      const parsed = manuscriptPayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          parsed.error.issues[0]?.message || 'Invalid readability payload.',
          guard.requestId
        );
      }

      const { doc, source } = buildDocumentFromPayload(parsed.data);
      const chapterTexts = doc.sections.map((section) => ({
        chapterId: section.id,
        title: section.title,
        metrics: computeFleschKincaid([section], doc.metadata.languageCode),
      }));

      const overall = computeFleschKincaid(doc.sections, doc.metadata.languageCode);

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/editorial/readability',
        model: 'deterministic-zero-ai',
        characterCount: doc.stats.totalWords * 5,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        source,
        requestId: guard.requestId,
        languageCode: doc.metadata.languageCode,
        overall,
        chapters: chapterTexts,
      });
    })
  );

  // 8. CANON.md Chronology & Exact Age Math Validator
  router.post(
    '/editorial/canon-validate',
    asyncRoute(async (req, res) => {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/editorial/canon-validate');
      if (!guard.ok) return;

      const parsed = canonValidatePayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          'canonMarkdown must be a non-empty string under 120,000 characters.',
          guard.requestId
        );
      }

      const parsedCanon = parseCanonMarkdown(parsed.data.canonMarkdown);
      const ageAudit = verifyCanonAgeMath(parsedCanon);

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/editorial/canon-validate',
        model: 'deterministic-zero-ai',
        characterCount: parsed.data.canonMarkdown.length,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        requestId: guard.requestId,
        summary: {
          series: parsedCanon.header.series,
          charactersCount: parsedCanon.characters.length,
          timelineEventsCount: parsedCanon.events.length,
          parseWarningsCount: parsedCanon.parseWarnings.length,
          ageErrorCount: ageAudit.errorCount,
          ageWarningCount: ageAudit.warningCount,
          chronologyValid: parsedCanon.chronologyValid,
          valid: parsedCanon.chronologyValid && ageAudit.isConsistent,
        },
        parseWarnings: parsedCanon.parseWarnings,
        ageAudit,
        characters: parsedCanon.characters,
        timelineEvents: parsedCanon.events,
      });
    })
  );

  // 9. eReader Preflight Compliance (Kindle Previewer 4.0.5 + 8 other eReaders)
  router.post(
    '/ereaders/preflight',
    asyncRoute(async (req, res) => {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/ereaders/preflight');
      if (!guard.ok) return;

      const parsed = ereaderPreflightPayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          parsed.error.issues[0]?.message || 'Invalid eReader preflight payload.',
          guard.requestId
        );
      }

      const { doc, source } = buildDocumentFromPayload(parsed.data);
      const preflight = runEReaderPreflight(parsed.data.readerId, doc);

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/ereaders/preflight',
        model: 'deterministic-zero-ai',
        characterCount: doc.stats.totalWords * 5,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        source,
        requestId: guard.requestId,
        preflight,
      });
    })
  );

  // 10. Manuscript Typeset Export (HTML, Markdown, Plain Text, RTF)
  router.post('/manuscript/export', async (req: RequestWithId, res: Response, next) => {
    try {
      const guard = await guardAuthenticatedRoute(req, res, '/api/v1/manuscript/export');
      if (!guard.ok) return;

      const parsed = exportPayloadSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        return sendErrorEnvelope(
          res,
          400,
          'INVALID_INPUT',
          parsed.error.issues[0]?.message || 'Invalid manuscript export payload.',
          guard.requestId
        );
      }

      const { doc, source } = buildDocumentFromPayload(parsed.data);
      const slug =
        doc.metadata.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'manuscript';

      let content = '';
      let mimeType = 'text/plain; charset=utf-8';
      const ext = parsed.data.format;

      if (parsed.data.format === 'html') {
        content = emitFullHtml(doc);
        mimeType = 'text/html; charset=utf-8';
      } else if (parsed.data.format === 'md') {
        content = emitFullMarkdown(doc);
        mimeType = 'text/markdown; charset=utf-8';
      } else if (parsed.data.format === 'rtf') {
        content = emitFullRtf(doc);
        mimeType = 'application/rtf';
      } else {
        content = emitFullText(doc);
        mimeType = 'text/plain; charset=utf-8';
      }

      await usageRecorder.record({
        principalId: guard.principalId,
        route: '/api/v1/manuscript/export',
        model: 'deterministic-zero-ai',
        characterCount: content.length,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        apiVersion: '1.0',
        aiUsed: false,
        source,
        requestId: guard.requestId,
        format: parsed.data.format,
        mimeType,
        fileName: `${slug}-${doc.metadata.languageCode}.${ext}`,
        byteLength: Buffer.byteLength(content, 'utf8'),
        content,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
