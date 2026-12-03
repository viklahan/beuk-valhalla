import crypto from 'crypto';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createAuthProvider, type AuthProvider } from './auth';
import type { ServerConfig } from './config';
import { getClientFeatureFlags } from './features';
import {
  getLlmProviderStatuses,
  LlmProviderError,
  llmReviewRequestSchema,
  llmTestRequestSchema,
  runLlmEditorialReview,
  testLlmProviderConnection,
  type LlmAdapterDeps,
  type LlmOverallStatus,
  type LlmProviderId,
} from './llmProviders';
import { InMemoryRateLimiter, type RateLimiter } from './rateLimit';
import { createSaasApiRouter } from './saasApiRouter';
import { StdoutJsonUsageRecorder, type UsageRecorder } from './usage';

export const ALLOWED_VOICES = new Set(['Kore', 'Charon', 'Zephyr', 'Fenrir', 'Puck']);

export const LANGUAGE_STYLE_HINTS: Record<string, string> = {
  en: 'Warm, expressive literary audiobook narrator speaking articulate English with measured dramatic cadence.',
  fr: 'Warm, expressive literary audiobook narrator speaking refined French with natural dramatic cadence.',
  de: 'Warm, expressive literary audiobook narrator speaking crisp standard German with measured literary cadence.',
  es: 'Warm, expressive literary audiobook narrator speaking eloquent Spanish with natural dramatic cadence.',
  pt: 'Warm, expressive literary audiobook narrator speaking cultured Brazilian Portuguese with measured literary cadence.',
  vi: 'Clear, poised literary audiobook narrator speaking standard Vietnamese with measured storytelling cadence.',
  el: 'Warm, articulate literary audiobook narrator speaking standard Modern Greek with measured literary cadence.',
  ja: 'Calm, expressive literary audiobook narrator speaking natural standard Japanese with measured storytelling cadence.',
  zh: 'Warm, articulate literary audiobook narrator speaking standard Mandarin Chinese with poised documentary cadence.',
  'zh-tw':
    'Warm, articulate literary audiobook narrator speaking refined Traditional Mandarin Chinese with poised literary cadence.',
  ko: 'Calm, articulate literary audiobook narrator speaking standard Korean with measured documentary cadence.',
  hi: 'Warm, resonant literary audiobook narrator speaking refined standard Hindi with measured storytelling cadence.',
  mr: 'Warm, expressive literary audiobook narrator speaking cultured standard Marathi with poised literary cadence.',
  bn: 'Warm, measured literary audiobook narrator speaking standard Bengali with calm narrative cadence.',
  th: 'Calm, clear literary audiobook narrator speaking standard Thai with poised documentary cadence.',
  ar: 'Warm, resonant literary audiobook narrator speaking eloquent Modern Standard Arabic with poised storytelling cadence.',
  he: 'Clear, expressive literary audiobook narrator speaking standard Modern Hebrew with measured literary cadence.',
  fa: 'Warm, measured literary audiobook narrator speaking standard Persian with calm narrative cadence.',
  ru: 'Warm, expressive literary audiobook narrator speaking cultured literary Russian with measured dramatic cadence.',
};

export interface TtsSynthesizer {
  generateContent(params: {
    model: string;
    contents: unknown;
    config: unknown;
  }): Promise<{
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: {
            data?: string;
            mimeType?: string;
          };
        }>;
      };
    }>;
  }>;
}

export interface CreateAppOptions {
  config: ServerConfig;
  appVersion?: string;
  authProvider?: AuthProvider;
  rateLimiter?: RateLimiter;
  usageRecorder?: UsageRecorder;
  createTtsClient?: (apiKey: string) => TtsSynthesizer;
  llmDeps?: LlmAdapterDeps;
  initialReady?: boolean;
}

export interface AppInstance {
  app: Express;
  setReady: (ready: boolean) => void;
  authProvider: AuthProvider;
  rateLimiter: RateLimiter;
  usageRecorder: UsageRecorder;
}

interface RequestWithId extends Request {
  requestId?: string;
}

// PUBLIC-HOOK: error-envelope — Standard JSON error payload with per-request ID; never exposes stack traces or upstream bodies.
export function sendErrorEnvelope(
  res: Response,
  status: number,
  code: string,
  message: string,
  requestId: string
): Response {
  return res.status(status).json({
    error: {
      code,
      message,
      requestId,
    },
  });
}

function defaultCreateTtsClient(apiKey: string): TtsSynthesizer {
  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return {
    generateContent: (params) =>
      ai.models.generateContent(params as Parameters<typeof ai.models.generateContent>[0]),
  };
}

class CorsOriginDeniedError extends Error {
  constructor() {
    super('Origin not allowed by CORS policy');
    this.name = 'CorsOriginDeniedError';
  }
}

export function createApp(options: CreateAppOptions): AppInstance {
  const { config } = options;
  const appVersion = options.appVersion ?? '0.0.0';
  const authProvider = options.authProvider ?? createAuthProvider(config);
  const rateLimiter =
    options.rateLimiter ?? new InMemoryRateLimiter({ limitPerMin: config.ttsRateLimitPerMin });
  const usageRecorder = options.usageRecorder ?? new StdoutJsonUsageRecorder();
  const createTtsClient = options.createTtsClient ?? defaultCreateTtsClient;

  let ready = options.initialReady ?? true;

  // Bounded in-memory TTS cache gated by FEATURE_TTS_CACHE
  const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
  const MAX_CACHE_ENTRIES = 64;

  // Tracks configured BYOK providers whose upstream key returned 401/403 so UI can signal "Re-auth needed"
  const providerAuthFailures = new Set<LlmProviderId>();

  const app = express();
  app.disable('x-powered-by');

  // Attach a unique request ID to every incoming request
  app.use((req: RequestWithId, res: Response, next: NextFunction) => {
    const requestId = crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });

  // PUBLIC-HOOK: cors — Strict origin allow-list from ALLOWED_ORIGINS; empty + PUBLIC_MODE=false enforces same-origin only.
  const allowedOriginSet = new Set(config.allowedOrigins);
  app.use(
    cors((req, callback) => {
      const originHeader = req.headers.origin;
      if (!originHeader) {
        callback(null, { origin: false });
        return;
      }

      const corsAllowOptions = {
        origin: true,
        credentials: false,
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Client-App'],
        exposedHeaders: ['X-Request-Id', 'Retry-After'],
      };

      if (allowedOriginSet.size > 0) {
        if (allowedOriginSet.has(originHeader)) {
          callback(null, corsAllowOptions);
          return;
        }
        callback(new CorsOriginDeniedError());
        return;
      }

      // Empty ALLOWED_ORIGINS under PUBLIC_MODE=false -> same-origin only.
      // Support reverse proxies (e.g. nginx) that rewrite Host to localhost:3000 while forwarding X-Forwarded-Host ($host, often without port).
      const forwardedHostRaw = req.headers['x-forwarded-host'];
      const forwardedHost = Array.isArray(forwardedHostRaw)
        ? forwardedHostRaw[0]?.trim()
        : forwardedHostRaw?.split(',')[0]?.trim();
      const directHost = req.headers.host?.trim();
      if (directHost || forwardedHost) {
        try {
          const parsed = new URL(originHeader);
          const matchesDirectHost = Boolean(directHost && parsed.host === directHost);
          const matchesForwardedHost = Boolean(
            forwardedHost &&
              (parsed.host === forwardedHost ||
                (!forwardedHost.includes(':') && parsed.hostname === forwardedHost))
          );
          if (matchesDirectHost || matchesForwardedHost) {
            callback(null, corsAllowOptions);
            return;
          }
        } catch {
          // Malformed origin rejected below
        }
      }
      callback(new CorsOriginDeniedError());
    })
  );

  app.use(express.json({ limit: config.maxBodyBytes }));

  // PUBLIC-HOOK: health — Liveness endpoint (never exposes secrets).
  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      version: appVersion,
      publicMode: config.publicMode,
    });
  });

  // PUBLIC-HOOK: health — Readiness endpoint returns 503 until config & auth provider validation complete.
  app.get('/readyz', (req: RequestWithId, res: Response) => {
    const requestId = req.requestId ?? crypto.randomUUID();
    if (!ready) {
      return sendErrorEnvelope(res, 503, 'NOT_READY', 'Server is initializing.', requestId);
    }
    return res.status(200).json({
      status: 'ready',
      publicMode: config.publicMode,
    });
  });

  // PUBLIC-HOOK: feature-flags — Runtime feature flag discovery for frontend.
  app.get('/api/features', (_req: Request, res: Response) => {
    res.status(200).json(getClientFeatureFlags(config, authProvider));
  });

  // Top-5 BYOK LLM provider discovery (returns ONLY names, default models & connection status; never secrets).
  app.get('/api/llm/providers', (_req: Request, res: Response) => {
    const providers = getLlmProviderStatuses(config, providerAuthFailures);
    const configuredProviders = providers.filter((p) => p.configured);
    const hasReauth =
      authProvider.isPlaceholder ||
      configuredProviders.some((p) => p.status === 'reauth_needed');

    const overallStatus: LlmOverallStatus =
      configuredProviders.length === 0
        ? 'offline'
        : hasReauth
        ? 'reauth_needed'
        : 'active';

    res.status(200).json({
      zeroAiReady: true,
      overallStatus,
      configuredCount: configuredProviders.length,
      ttsModel: config.ttsModel,
      providers,
    });
  });

  // Optional BYOK LLM editorial review proxy — protected by auth, CORS, rate limit, and usage metering.
  app.post('/api/llm/review', async (req: RequestWithId, res: Response) => {
    const requestId = req.requestId ?? crypto.randomUUID();
    const authResult = await authProvider.authenticate(req);
    if (!authResult.ok) {
      await usageRecorder.record({
        principalId: 'anonymous',
        route: '/api/llm/review',
        model: 'byok',
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'auth_failed',
      });
      const status = authResult.statusCode ?? 401;
      const code = status === 503 ? 'AUTH_NOT_CONFIGURED' : 'UNAUTHORIZED';
      return sendErrorEnvelope(res, status, code, authResult.reason, requestId);
    }

    const principal = authResult.principal;
    const rateKey = principal.id || req.ip || 'unknown';
    const rl = await rateLimiter.consume(rateKey);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/llm/review',
        model: 'byok',
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'rate_limited',
      });
      return sendErrorEnvelope(
        res,
        429,
        'RATE_LIMITED',
        'Rate limit exceeded. Please wait before requesting another BYOK review.',
        requestId
      );
    }

    const parsed = llmReviewRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/llm/review',
        model: 'byok',
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'error',
      });
      return sendErrorEnvelope(
        res,
        400,
        'INVALID_INPUT',
        'Invalid editorial review payload. Provide a supported provider, volumeTitle, and auditSummary.',
        requestId
      );
    }

    const charCount =
      parsed.data.auditSummary.length + (parsed.data.excerpt ? parsed.data.excerpt.length : 0);

    try {
      const result = await runLlmEditorialReview(parsed.data, config, options.llmDeps);
      providerAuthFailures.delete(parsed.data.provider);
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/llm/review',
        model: `${result.provider}:${result.model}`,
        characterCount: charCount,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });
      return res.status(200).json(result);
    } catch (err: unknown) {
      const isKnown = err instanceof LlmProviderError;
      if (isKnown && err.code === 'PROVIDER_REAUTH_NEEDED') {
        providerAuthFailures.add(parsed.data.provider);
      }
      const status = isKnown ? err.status : 502;
      const code = isKnown ? err.code : 'UPSTREAM_LLM_ERROR';
      const message = isKnown
        ? err.message
        : 'Unable to complete BYOK editorial review. Deterministic offline audit results remain available.';

      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/llm/review',
        model: parsed.data.provider,
        characterCount: charCount,
        timestamp: new Date().toISOString(),
        outcome: 'error',
      });
      return sendErrorEnvelope(res, status, code, message, requestId);
    }
  });

  // Live BYOK connectivity probe — verifies a configured server-side provider key without returning secrets.
  app.post('/api/llm/test', async (req: RequestWithId, res: Response) => {
    const requestId = req.requestId ?? crypto.randomUUID();
    const authResult = await authProvider.authenticate(req);
    if (!authResult.ok) {
      const status = authResult.statusCode ?? 401;
      const code = status === 503 ? 'AUTH_NOT_CONFIGURED' : 'UNAUTHORIZED';
      return sendErrorEnvelope(res, status, code, authResult.reason, requestId);
    }

    const principal = authResult.principal;
    const rateKey = principal.id || req.ip || 'unknown';
    const rl = await rateLimiter.consume(rateKey);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return sendErrorEnvelope(
        res,
        429,
        'RATE_LIMITED',
        'Rate limit exceeded. Wait before probing provider connectivity again.',
        requestId
      );
    }

    const parsed = llmTestRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return sendErrorEnvelope(
        res,
        400,
        'INVALID_INPUT',
        'Invalid provider id. Specify one of: gemini, openai, anthropic, mistral, xai.',
        requestId
      );
    }

    try {
      const result = await testLlmProviderConnection(
        parsed.data.provider,
        config,
        options.llmDeps
      );
      providerAuthFailures.delete(parsed.data.provider);
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/llm/test',
        model: `${result.provider}:${result.model}`,
        characterCount: 48,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });
      return res.status(200).json(result);
    } catch (err: unknown) {
      const isKnown = err instanceof LlmProviderError;
      if (isKnown && err.code === 'PROVIDER_REAUTH_NEEDED') {
        providerAuthFailures.add(parsed.data.provider);
      }
      const status = isKnown ? err.status : 502;
      const code = isKnown ? err.code : 'UPSTREAM_LLM_ERROR';
      const message = isKnown
        ? err.message
        : 'Unable to reach provider. Core offline features remain 100% functional.';
      return sendErrorEnvelope(res, status, code, message, requestId);
    }
  });

  // Versioned SaaS REST API v1 for external clients (e.g. BEUK STUDIO -> BEUK Valhalla)
  app.use(
    '/api/v1',
    createSaasApiRouter({
      config,
      appVersion,
      authProvider,
      rateLimiter,
      usageRecorder,
      providerAuthFailures,
      sendErrorEnvelope,
    })
  );

  // PUBLIC-HOOK: auth, rate-limit, usage — Protected TTS route.
  app.post('/api/tts', async (req: RequestWithId, res: Response) => {
    const requestId = req.requestId ?? crypto.randomUUID();
    const rawBody = (req.body ?? {}) as Record<string, unknown>;
    const rawText = typeof rawBody.text === 'string' ? rawBody.text.trim() : '';
    const boundedCharCount = Math.min(rawText.length, config.ttsMaxChars);

    if (!config.features.readAloud) {
      return sendErrorEnvelope(
        res,
        503,
        'FEATURE_DISABLED',
        'Read Aloud is currently disabled.',
        requestId
      );
    }

    const authResult = await authProvider.authenticate(req);
    if (!authResult.ok) {
      await usageRecorder.record({
        principalId: 'anonymous',
        route: '/api/tts',
        model: config.ttsModel,
        characterCount: boundedCharCount,
        timestamp: new Date().toISOString(),
        outcome: 'auth_failed',
      });
      const status = authResult.statusCode ?? 401;
      const code = status === 503 ? 'AUTH_NOT_CONFIGURED' : 'UNAUTHORIZED';
      return sendErrorEnvelope(res, status, code, authResult.reason, requestId);
    }

    const principal = authResult.principal;
    const rateKey = principal.id || req.ip || 'unknown';
    const rl = await rateLimiter.consume(rateKey);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/tts',
        model: config.ttsModel,
        characterCount: boundedCharCount,
        timestamp: new Date().toISOString(),
        outcome: 'rate_limited',
      });
      return sendErrorEnvelope(
        res,
        429,
        'RATE_LIMITED',
        'Rate limit exceeded. Please wait before requesting more narration audio.',
        requestId
      );
    }

    const { voiceName = 'Kore', language = 'en', style } = rawBody;
    if (!rawText) {
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/tts',
        model: config.ttsModel,
        characterCount: 0,
        timestamp: new Date().toISOString(),
        outcome: 'error',
      });
      return sendErrorEnvelope(
        res,
        400,
        'INVALID_INPUT',
        'Text is required for Read Aloud synthesis.',
        requestId
      );
    }

    const trimmedText = rawText.slice(0, config.ttsMaxChars);
    const selectedVoice =
      typeof voiceName === 'string' && ALLOWED_VOICES.has(voiceName) ? voiceName : 'Kore';
    const langKey = typeof language === 'string' ? language : 'en';
    const narrationStyle =
      typeof style === 'string' && style.trim()
        ? style.trim()
        : LANGUAGE_STYLE_HINTS[langKey] || LANGUAGE_STYLE_HINTS.en;

    const cacheKey = `${config.ttsModel}|${selectedVoice}|${langKey}|${narrationStyle}|${trimmedText}`;
    if (config.features.ttsCache) {
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        await usageRecorder.record({
          principalId: principal.id,
          route: '/api/tts',
          model: config.ttsModel,
          characterCount: trimmedText.length,
          timestamp: new Date().toISOString(),
          outcome: 'ok',
        });
        return res.status(200).json({
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          voiceName: selectedVoice,
        });
      }
    }

    try {
      const apiKey = config.geminiApiKey;
      if (!apiKey) {
        console.error(
          JSON.stringify({
            level: 'error',
            requestId,
            route: '/api/tts',
            message: 'GEMINI_API_KEY is not configured',
          })
        );
        await usageRecorder.record({
          principalId: principal.id,
          route: '/api/tts',
          model: config.ttsModel,
          characterCount: trimmedText.length,
          timestamp: new Date().toISOString(),
          outcome: 'error',
        });
        return sendErrorEnvelope(
          res,
          503,
          'SERVICE_UNAVAILABLE',
          'Read Aloud service is not configured on this server.',
          requestId
        );
      }

      const ttsClient = createTtsClient(apiKey);
      const response = await ttsClient.generateContent({
        model: config.ttsModel,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: trimmedText,
                speechMetadata: {
                  style: narrationStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: selectedVoice,
              },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        console.error(
          JSON.stringify({
            level: 'error',
            requestId,
            route: '/api/tts',
            message: 'Upstream TTS response contained no audio payload',
          })
        );
        await usageRecorder.record({
          principalId: principal.id,
          route: '/api/tts',
          model: config.ttsModel,
          characterCount: trimmedText.length,
          timestamp: new Date().toISOString(),
          outcome: 'error',
        });
        return sendErrorEnvelope(
          res,
          502,
          'UPSTREAM_EMPTY_AUDIO',
          'Voice synthesis returned no audio data. Please try again.',
          requestId
        );
      }

      if (config.features.ttsCache) {
        if (ttsCache.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = ttsCache.keys().next().value;
          if (oldestKey !== undefined) ttsCache.delete(oldestKey);
        }
        ttsCache.set(cacheKey, { audioBase64: base64Audio, mimeType });
      }

      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/tts',
        model: config.ttsModel,
        characterCount: trimmedText.length,
        timestamp: new Date().toISOString(),
        outcome: 'ok',
      });

      return res.status(200).json({
        audioBase64: base64Audio,
        mimeType,
        voiceName: selectedVoice,
      });
    } catch (err: unknown) {
      // Log full detail server-side with requestId, return sanitized error envelope to caller
      const detail = err instanceof Error ? err.message : String(err);
      console.error(
        JSON.stringify({
          level: 'error',
          requestId,
          route: '/api/tts',
          message: 'Upstream TTS synthesis failed',
          detail,
        })
      );
      await usageRecorder.record({
        principalId: principal.id,
        route: '/api/tts',
        model: config.ttsModel,
        characterCount: trimmedText.length,
        timestamp: new Date().toISOString(),
        outcome: 'error',
      });
      return sendErrorEnvelope(
        res,
        502,
        'TTS_SYNTHESIS_FAILED',
        'Voice synthesis failed. Please try again.',
        requestId
      );
    }
  });

  // PUBLIC-HOOK: error-envelope — Global error handler for CORS rejections, malformed JSON, and oversized bodies.
  app.use((err: unknown, req: RequestWithId, res: Response, _next: NextFunction) => {
    const requestId = req.requestId ?? crypto.randomUUID();

    if (err instanceof CorsOriginDeniedError) {
      return sendErrorEnvelope(
        res,
        403,
        'CORS_FORBIDDEN',
        'Cross-origin request denied by server policy.',
        requestId
      );
    }

    const maybeBodyErr = err as { type?: string; status?: number; message?: string };
    if (maybeBodyErr?.type === 'entity.too.large' || maybeBodyErr?.status === 413) {
      return sendErrorEnvelope(
        res,
        413,
        'PAYLOAD_TOO_LARGE',
        'Request body exceeds the configured size limit.',
        requestId
      );
    }

    if (maybeBodyErr?.type === 'entity.parse.failed' || maybeBodyErr?.status === 400) {
      return sendErrorEnvelope(
        res,
        400,
        'INVALID_JSON',
        'Malformed JSON request body.',
        requestId
      );
    }

    console.error(
      JSON.stringify({
        level: 'error',
        requestId,
        message: 'Unhandled server error',
        detail: err instanceof Error ? err.message : String(err),
      })
    );
    return sendErrorEnvelope(
      res,
      500,
      'INTERNAL_ERROR',
      'An unexpected server error occurred.',
      requestId
    );
  });

  return {
    app,
    setReady: (nextReady: boolean) => {
      ready = nextReady;
    },
    authProvider,
    rateLimiter,
    usageRecorder,
  };
}
