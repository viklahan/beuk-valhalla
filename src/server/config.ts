import { z } from 'zod';

// PUBLIC-HOOK: config — Single source of truth for runtime configuration and PUBLIC_MODE fail-closed checks.
// Verified valid against @google/genai speech/audio documentation (gemini-3.8-flash-lite-tts)
// and text generation documentation (gemini-4-hydrogen).
export const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-lite-tts' as const;
export const DEFAULT_GEMINI_LLM_MODEL = 'gemini-4-hydrogen' as const;
export const DEFAULT_OPENAI_LLM_MODEL = 'gpt-4o-mini' as const;
export const DEFAULT_ANTHROPIC_LLM_MODEL = 'claude-3-5-sonnet-latest' as const;
export const DEFAULT_MISTRAL_LLM_MODEL = 'mistral-large-latest' as const;
export const DEFAULT_XAI_LLM_MODEL = 'grok-2-latest' as const;

export type AuthProviderKind = 'static' | 'none' | 'custom';

export interface ServerFeaturesConfig {
  readAloud: boolean;
  ttsCache: boolean;
}

export interface SaasApiKeyEntry {
  clientId: string;
  secret: string;
}

export interface ServerConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  host: string;
  hostExplicitlySet: boolean;
  publicMode: boolean;
  geminiApiKey?: string;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  mistralApiKey?: string;
  xaiApiKey?: string;
  geminiLlmModel: string;
  openaiLlmModel: string;
  anthropicLlmModel: string;
  mistralLlmModel: string;
  xaiLlmModel: string;
  ttsModel: string;
  ttsApiToken?: string;
  saasApiKeys: SaasApiKeyEntry[];
  authProvider: AuthProviderKind;
  authProviderExplicitlySet: boolean;
  ttsRateLimitPerMin: number;
  allowedOrigins: string[];
  beukStudioOrigins: string[];
  maxBodyBytes: string;
  ttsMaxChars: number;
  features: ServerFeaturesConfig;
}

export class ConfigValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Invalid server configuration:\n- ${issues.join('\n- ')}`);
    this.name = 'ConfigValidationError';
    this.issues = issues;
  }
}

function parseBoolEnv(raw: string | undefined, defaultValue: boolean, name: string): boolean {
  if (raw === undefined || raw.trim() === '') return defaultValue;
  const norm = raw.trim().toLowerCase();
  if (norm === 'true' || norm === '1' || norm === 'yes') return true;
  if (norm === 'false' || norm === '0' || norm === 'no') return false;
  throw new ConfigValidationError([
    `${name} must be a boolean ("true" or "false"), received "${raw}"`,
  ]);
}

function parseOriginsEnv(raw: string | undefined, envVarName = 'ALLOWED_ORIGINS'): string[] {
  if (!raw || !raw.trim()) return [];
  const entries = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const issues: string[] = [];
  const normalized: string[] = [];

  for (const entry of entries) {
    if (entry === '*') {
      issues.push(`${envVarName} must not contain wildcard "*"`);
      continue;
    }
    try {
      const parsed = new URL(entry);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        issues.push(`${envVarName} entry "${entry}" must use http:// or https://`);
        continue;
      }
      if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
        issues.push(`${envVarName} entry "${entry}" must be an origin without path, query, or hash`);
        continue;
      }
      normalized.push(parsed.origin);
    } catch {
      issues.push(`${envVarName} entry "${entry}" is not a valid URL origin`);
    }
  }

  if (issues.length > 0) {
    throw new ConfigValidationError(issues);
  }
  return normalized;
}

function parseSaasApiKeysEnv(raw: string | undefined): SaasApiKeyEntry[] {
  if (!raw || !raw.trim()) return [];
  const entries = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed: SaasApiKeyEntry[] = [];
  const issues: string[] = [];

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const colonIdx = entry.indexOf(':');
    if (colonIdx !== -1) {
      const clientId = entry.slice(0, colonIdx).trim();
      const secret = entry.slice(colonIdx + 1).trim();
      if (!clientId || !/^[a-zA-Z0-9._-]{2,48}$/.test(clientId)) {
        issues.push(`SAAS_API_KEYS entry #${i + 1} has an invalid clientId prefix`);
        continue;
      }
      if (secret.length < 8) {
        issues.push(`SAAS_API_KEYS entry "${clientId}" secret must be at least 8 characters`);
        continue;
      }
      parsed.push({ clientId, secret });
    } else {
      if (entry.length < 8) {
        issues.push(`SAAS_API_KEYS entry #${i + 1} must be at least 8 characters`);
        continue;
      }
      parsed.push({ clientId: `saas-client-${i + 1}`, secret: entry });
    }
  }

  if (issues.length > 0) {
    throw new ConfigValidationError(issues);
  }
  return parsed;
}

function trimOptionalEnv(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'YOUR_GEMINI_API_KEY') return undefined;
  return trimmed;
}

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce
    .number()
    .int()
    .min(1, 'PORT must be between 1 and 65535')
    .max(65535, 'PORT must be between 1 and 65535')
    .default(3000),
  HOST: z.string().trim().min(1, 'HOST cannot be empty').default('127.0.0.1'),
  GEMINI_API_KEY: z.string().trim().optional(),
  OPENAI_API_KEY: z.string().trim().optional(),
  ANTHROPIC_API_KEY: z.string().trim().optional(),
  MISTRAL_API_KEY: z.string().trim().optional(),
  XAI_API_KEY: z.string().trim().optional(),
  GEMINI_LLM_MODEL: z.string().trim().min(1).default(DEFAULT_GEMINI_LLM_MODEL),
  OPENAI_LLM_MODEL: z.string().trim().min(1).default(DEFAULT_OPENAI_LLM_MODEL),
  ANTHROPIC_LLM_MODEL: z.string().trim().min(1).default(DEFAULT_ANTHROPIC_LLM_MODEL),
  MISTRAL_LLM_MODEL: z.string().trim().min(1).default(DEFAULT_MISTRAL_LLM_MODEL),
  XAI_LLM_MODEL: z.string().trim().min(1).default(DEFAULT_XAI_LLM_MODEL),
  TTS_MODEL: z.string().trim().min(1, 'TTS_MODEL cannot be empty').default(DEFAULT_TTS_MODEL),
  TTS_API_TOKEN: z.string().trim().optional(),
  AUTH_PROVIDER: z.enum(['static', 'none', 'custom']).default('static'),
  TTS_RATE_LIMIT_PER_MIN: z.coerce
    .number()
    .int()
    .min(1, 'TTS_RATE_LIMIT_PER_MIN must be a positive integer')
    .max(10000, 'TTS_RATE_LIMIT_PER_MIN exceeds maximum allowed value (10000)')
    .default(30),
  MAX_BODY_BYTES: z
    .string()
    .trim()
    .regex(/^\d+(?:b|kb|mb)?$/i, 'MAX_BODY_BYTES must be a size like "1mb", "512kb", or byte count')
    .default('1mb'),
  TTS_MAX_CHARS: z.coerce
    .number()
    .int()
    .min(1, 'TTS_MAX_CHARS must be at least 1')
    .max(20000, 'TTS_MAX_CHARS cannot exceed 20000')
    .default(2400),
});

export function parseServerConfig(env: Record<string, string | undefined>): ServerConfig {
  const hostExplicitlySet = typeof env.HOST === 'string' && env.HOST.trim().length > 0;
  const authProviderExplicitlySet =
    typeof env.AUTH_PROVIDER === 'string' && env.AUTH_PROVIDER.trim().length > 0;

  const publicMode = parseBoolEnv(env.PUBLIC_MODE, false, 'PUBLIC_MODE');
  const featureReadAloud = parseBoolEnv(env.FEATURE_READ_ALOUD, true, 'FEATURE_READ_ALOUD');
  const featureTtsCache = parseBoolEnv(env.FEATURE_TTS_CACHE, true, 'FEATURE_TTS_CACHE');
  const baseAllowedOrigins = parseOriginsEnv(env.ALLOWED_ORIGINS, 'ALLOWED_ORIGINS');
  const beukStudioOrigins = parseOriginsEnv(env.BEUK_STUDIO_ORIGINS, 'BEUK_STUDIO_ORIGINS');
  const allowedOrigins = Array.from(new Set([...baseAllowedOrigins, ...beukStudioOrigins]));
  const saasApiKeys = parseSaasApiKeysEnv(env.SAAS_API_KEYS);

  const normalizedInput = {
    NODE_ENV: env.NODE_ENV && env.NODE_ENV.trim() ? env.NODE_ENV.trim() : undefined,
    PORT: env.PORT && env.PORT.trim() ? env.PORT.trim() : undefined,
    HOST: hostExplicitlySet ? env.HOST!.trim() : undefined,
    GEMINI_API_KEY: trimOptionalEnv(env.GEMINI_API_KEY),
    OPENAI_API_KEY: trimOptionalEnv(env.OPENAI_API_KEY),
    ANTHROPIC_API_KEY: trimOptionalEnv(env.ANTHROPIC_API_KEY),
    MISTRAL_API_KEY: trimOptionalEnv(env.MISTRAL_API_KEY),
    XAI_API_KEY: trimOptionalEnv(env.XAI_API_KEY),
    GEMINI_LLM_MODEL: trimOptionalEnv(env.GEMINI_LLM_MODEL),
    OPENAI_LLM_MODEL: trimOptionalEnv(env.OPENAI_LLM_MODEL),
    ANTHROPIC_LLM_MODEL: trimOptionalEnv(env.ANTHROPIC_LLM_MODEL),
    MISTRAL_LLM_MODEL: trimOptionalEnv(env.MISTRAL_LLM_MODEL),
    XAI_LLM_MODEL: trimOptionalEnv(env.XAI_LLM_MODEL),
    TTS_MODEL: env.TTS_MODEL && env.TTS_MODEL.trim() ? env.TTS_MODEL.trim() : undefined,
    TTS_API_TOKEN:
      env.TTS_API_TOKEN && env.TTS_API_TOKEN.trim() ? env.TTS_API_TOKEN.trim() : undefined,
    AUTH_PROVIDER: authProviderExplicitlySet ? env.AUTH_PROVIDER!.trim() : undefined,
    TTS_RATE_LIMIT_PER_MIN:
      env.TTS_RATE_LIMIT_PER_MIN && env.TTS_RATE_LIMIT_PER_MIN.trim()
        ? env.TTS_RATE_LIMIT_PER_MIN.trim()
        : undefined,
    MAX_BODY_BYTES:
      env.MAX_BODY_BYTES && env.MAX_BODY_BYTES.trim() ? env.MAX_BODY_BYTES.trim() : undefined,
    TTS_MAX_CHARS:
      env.TTS_MAX_CHARS && env.TTS_MAX_CHARS.trim() ? env.TTS_MAX_CHARS.trim() : undefined,
  };

  const parsed = rawEnvSchema.safeParse(normalizedInput);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => {
      const pathStr = issue.path.join('.') || 'config';
      return `${pathStr}: ${issue.message}`;
    });
    throw new ConfigValidationError(issues);
  }

  const data = parsed.data;

  // PUBLIC-HOOK: config — Fail closed on startup when PUBLIC_MODE=true without mandatory safeguards.
  if (publicMode) {
    const publicIssues: string[] = [];
    if (!data.TTS_API_TOKEN && saasApiKeys.length === 0) {
      publicIssues.push('PUBLIC_MODE=true requires TTS_API_TOKEN or SAAS_API_KEYS to be set');
    }
    if (allowedOrigins.length === 0) {
      publicIssues.push('PUBLIC_MODE=true requires ALLOWED_ORIGINS to be non-empty');
    }
    if (!hostExplicitlySet) {
      publicIssues.push('PUBLIC_MODE=true requires HOST to be explicitly set');
    }
    if (publicIssues.length > 0) {
      throw new ConfigValidationError(publicIssues);
    }
  }

  return {
    nodeEnv: data.NODE_ENV,
    port: data.PORT,
    host: data.HOST,
    hostExplicitlySet,
    publicMode,
    geminiApiKey: data.GEMINI_API_KEY,
    openaiApiKey: data.OPENAI_API_KEY,
    anthropicApiKey: data.ANTHROPIC_API_KEY,
    mistralApiKey: data.MISTRAL_API_KEY,
    xaiApiKey: data.XAI_API_KEY,
    geminiLlmModel: data.GEMINI_LLM_MODEL,
    openaiLlmModel: data.OPENAI_LLM_MODEL,
    anthropicLlmModel: data.ANTHROPIC_LLM_MODEL,
    mistralLlmModel: data.MISTRAL_LLM_MODEL,
    xaiLlmModel: data.XAI_LLM_MODEL,
    ttsModel: data.TTS_MODEL,
    ttsApiToken: data.TTS_API_TOKEN,
    saasApiKeys,
    authProvider: data.AUTH_PROVIDER,
    authProviderExplicitlySet,
    ttsRateLimitPerMin: data.TTS_RATE_LIMIT_PER_MIN,
    allowedOrigins,
    beukStudioOrigins,
    maxBodyBytes: data.MAX_BODY_BYTES,
    ttsMaxChars: data.TTS_MAX_CHARS,
    features: {
      readAloud: featureReadAloud,
      ttsCache: featureTtsCache,
    },
  };
}

export function loadServerConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  try {
    return parseServerConfig(env);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Beuk - Valhalla] Startup configuration error:\n${message}`);
    process.exit(1);
  }
}
