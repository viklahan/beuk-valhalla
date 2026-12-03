// PUBLIC-HOOK: api-client — Centralized HTTP client for backend API calls, bearer token attachment, and error envelope handling.
// IMPORTANT: Any VITE_* environment variable (including VITE_TTS_TOKEN) is embedded into the client-side
// browser bundle at build time and is visible to anyone inspecting DevTools. It is an internal-only
// convenience for local/staging testing and MUST NEVER be treated as a secret in a public deployment.
// Replace bearer token attachment with session cookies or an OAuth token exchange before public launch.

export type ClientAuthMode = 'static' | 'none' | 'not_implemented';

export type LlmProviderId = 'gemini' | 'openai' | 'anthropic' | 'mistral' | 'xai';
export type LlmProviderConnectionStatus = 'active' | 'reauth_needed' | 'unconfigured';
export type LlmOverallStatus = 'active' | 'reauth_needed' | 'offline';

export interface LlmProviderStatus {
  id: LlmProviderId;
  label: string;
  vendor: string;
  defaultModel: string;
  envVarName: string;
  configured: boolean;
  status: LlmProviderConnectionStatus;
}

export interface LlmProvidersResponse {
  zeroAiReady: boolean;
  overallStatus: LlmOverallStatus;
  configuredCount: number;
  ttsModel?: string;
  providers: LlmProviderStatus[];
}

export interface LlmReviewRequest {
  provider: LlmProviderId;
  focus: 'pacing' | 'canon' | 'continuity' | 'readability' | 'overall';
  volumeTitle: string;
  auditSummary: string;
  excerpt?: string;
}

export interface LlmReviewResponse {
  provider: LlmProviderId;
  providerLabel: string;
  model: string;
  focus: LlmReviewRequest['focus'];
  review: string;
  generatedAtIso: string;
}

export interface FeatureFlagsResponse {
  readAloud: boolean;
  ttsCache: boolean;
  ttsCloudAvailable: boolean;
  configuredLlmCount: number;
  publicMode: boolean;
  authMode: ClientAuthMode;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    requestId?: string;
  };
}

export interface SynthesizeTtsRequest {
  text: string;
  voiceName: string;
  language: string;
  style?: string;
}

export interface SynthesizeTtsResponse {
  audioBase64: string;
  mimeType: string;
  voiceName: string;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly retryAfterSec?: number;

  constructor(options: {
    status: number;
    code: string;
    message: string;
    requestId?: string;
    retryAfterSec?: number;
  }) {
    super(options.message);
    this.name = 'ApiClientError';
    this.status = options.status;
    this.code = options.code;
    this.requestId = options.requestId;
    this.retryAfterSec = options.retryAfterSec;
  }
}

function getAuthHeaders(): Record<string, string> {
  // PUBLIC-HOOK: api-client — Internal dev convenience only; VITE_TTS_TOKEN is browser-visible, NOT a secret.
  const token = (import.meta.env.VITE_TTS_TOKEN as string | undefined)?.trim();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

function formatUserFacingError(
  status: number,
  payload: ApiErrorPayload,
  retryAfterHeader: string | null
): ApiClientError {
  const code = payload.error?.code || `HTTP_${status}`;
  const requestId = payload.error?.requestId;
  const retryAfterSec = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : undefined;
  const validRetry =
    typeof retryAfterSec === 'number' && Number.isFinite(retryAfterSec) && retryAfterSec > 0
      ? retryAfterSec
      : undefined;

  if (status === 401) {
    return new ApiClientError({
      status,
      code,
      requestId,
      message: 'Authentication required for this endpoint. Check your access token configuration.',
    });
  }

  if (status === 403) {
    return new ApiClientError({
      status,
      code,
      requestId,
      message: 'Access to this server endpoint was denied by origin or access policy.',
    });
  }

  if (status === 429) {
    return new ApiClientError({
      status,
      code,
      requestId,
      retryAfterSec: validRetry,
      message: validRetry
        ? `Rate limit reached. Please wait ${validRetry} seconds and try again.`
        : 'Rate limit reached. Please wait a moment and try again.',
    });
  }

  if (status === 503) {
    return new ApiClientError({
      status,
      code,
      requestId,
      message:
        payload.error?.message ||
        'This optional AI service is not configured on this server. Offline deterministic mode remains fully available.',
    });
  }

  return new ApiClientError({
    status,
    code,
    requestId,
    message: payload.error?.message || `Server service error (${status}).`,
  });
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlagsResponse = {
  readAloud: true,
  ttsCache: true,
  ttsCloudAvailable: false,
  configuredLlmCount: 0,
  publicMode: false,
  authMode: 'static',
};

export const DEFAULT_LLM_PROVIDERS: LlmProvidersResponse = {
  zeroAiReady: true,
  overallStatus: 'offline',
  configuredCount: 0,
  ttsModel: 'gemini-3.8-flash-lite-tts',
  providers: [
    {
      id: 'gemini',
      label: 'Google Gemini',
      vendor: 'Google',
      defaultModel: 'gemini-4-hydrogen',
      envVarName: 'GEMINI_API_KEY',
      configured: false,
      status: 'unconfigured',
    },
    {
      id: 'openai',
      label: 'OpenAI',
      vendor: 'OpenAI',
      defaultModel: 'gpt-4o-mini',
      envVarName: 'OPENAI_API_KEY',
      configured: false,
      status: 'unconfigured',
    },
    {
      id: 'anthropic',
      label: 'Anthropic Claude',
      vendor: 'Anthropic',
      defaultModel: 'claude-3-5-sonnet-latest',
      envVarName: 'ANTHROPIC_API_KEY',
      configured: false,
      status: 'unconfigured',
    },
    {
      id: 'mistral',
      label: 'Mistral AI',
      vendor: 'Mistral',
      defaultModel: 'mistral-large-latest',
      envVarName: 'MISTRAL_API_KEY',
      configured: false,
      status: 'unconfigured',
    },
    {
      id: 'xai',
      label: 'xAI Grok',
      vendor: 'xAI',
      defaultModel: 'grok-2-latest',
      envVarName: 'XAI_API_KEY',
      configured: false,
      status: 'unconfigured',
    },
  ],
};

export async function fetchFeatureFlags(): Promise<FeatureFlagsResponse> {
  try {
    const res = await fetch('/api/features', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return DEFAULT_FEATURE_FLAGS;
    }
    const data = (await res.json()) as Partial<FeatureFlagsResponse>;
    return {
      readAloud: typeof data.readAloud === 'boolean' ? data.readAloud : true,
      ttsCache: typeof data.ttsCache === 'boolean' ? data.ttsCache : true,
      ttsCloudAvailable:
        typeof data.ttsCloudAvailable === 'boolean' ? data.ttsCloudAvailable : false,
      configuredLlmCount:
        typeof data.configuredLlmCount === 'number' ? data.configuredLlmCount : 0,
      publicMode: typeof data.publicMode === 'boolean' ? data.publicMode : false,
      authMode:
        data.authMode === 'static' ||
        data.authMode === 'none' ||
        data.authMode === 'not_implemented'
          ? data.authMode
          : 'static',
    };
  } catch {
    return DEFAULT_FEATURE_FLAGS;
  }
}

export async function fetchLlmProviders(): Promise<LlmProvidersResponse> {
  try {
    const res = await fetch('/api/llm/providers', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return DEFAULT_LLM_PROVIDERS;
    }
    const data = (await res.json()) as Partial<LlmProvidersResponse>;
    if (!Array.isArray(data.providers) || data.providers.length === 0) {
      return DEFAULT_LLM_PROVIDERS;
    }
    const normalizedProviders: LlmProviderStatus[] = data.providers.map((p) => ({
      ...p,
      status:
        p.status === 'active' || p.status === 'reauth_needed' || p.status === 'unconfigured'
          ? p.status
          : p.configured
          ? 'active'
          : 'unconfigured',
    }));
    const configuredCount =
      typeof data.configuredCount === 'number'
        ? data.configuredCount
        : normalizedProviders.filter((p) => p.configured).length;
    const overallStatus: LlmOverallStatus =
      data.overallStatus === 'active' ||
      data.overallStatus === 'reauth_needed' ||
      data.overallStatus === 'offline'
        ? data.overallStatus
        : configuredCount === 0
        ? 'offline'
        : normalizedProviders.some((p) => p.status === 'reauth_needed')
        ? 'reauth_needed'
        : 'active';

    return {
      zeroAiReady: true,
      overallStatus,
      configuredCount,
      ttsModel: typeof data.ttsModel === 'string' ? data.ttsModel : DEFAULT_LLM_PROVIDERS.ttsModel,
      providers: normalizedProviders,
    };
  } catch {
    return DEFAULT_LLM_PROVIDERS;
  }
}

export async function requestLlmEditorialReview(
  request: LlmReviewRequest
): Promise<LlmReviewResponse> {
  const res = await fetch('/api/llm/review', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(request),
  });

  const payload = (await res.json().catch(() => ({}))) as Partial<LlmReviewResponse> &
    ApiErrorPayload;

  if (!res.ok || !payload.review) {
    throw formatUserFacingError(res.status, payload, res.headers.get('Retry-After'));
  }

  return {
    provider: payload.provider || request.provider,
    providerLabel: payload.providerLabel || request.provider,
    model: payload.model || '',
    focus: payload.focus || request.focus,
    review: payload.review,
    generatedAtIso: payload.generatedAtIso || new Date().toISOString(),
  };
}

export async function synthesizeTts(
  request: SynthesizeTtsRequest
): Promise<SynthesizeTtsResponse> {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(request),
  });

  const payload = (await res.json().catch(() => ({}))) as Partial<SynthesizeTtsResponse> &
    ApiErrorPayload;

  if (!res.ok || !payload.audioBase64) {
    throw formatUserFacingError(res.status, payload, res.headers.get('Retry-After'));
  }

  return {
    audioBase64: payload.audioBase64,
    mimeType: payload.mimeType || 'audio/wav',
    voiceName: payload.voiceName || request.voiceName,
  };
}

export interface SaasStatusResponse {
  service: string;
  displayName: string;
  apiVersion: string;
  appVersion: string;
  aiIndependent: boolean;
  zeroAiCore: boolean;
  publicMode: boolean;
  auth: {
    provider: string;
    acceptedHeaders: string[];
    saasClientKeysConfigured: number;
    beukStudioOriginsConfigured: number;
  };
  capabilities: {
    languagesCount: number;
    europeanLanguagesCount: number;
    indianScheduledLanguagesCount: number;
    ereadersCount: number;
    exportFormats: string[];
    editorialEngines: string[];
  };
  byok: {
    requiredForCoreFeatures: boolean;
    configuredProviders: number;
    totalSupportedProviders: number;
    providers: Array<{
      id: LlmProviderId;
      label: string;
      defaultModel: string;
      configured: boolean;
      status: LlmProviderConnectionStatus;
    }>;
  };
  openapiUrl: string;
}

export interface LlmTestResponse {
  provider: LlmProviderId;
  providerLabel: string;
  model: string;
  status: 'active';
  latencyMs: number;
  checkedAtIso: string;
}

export interface SaasApiCallResult {
  status: number;
  ok: boolean;
  latencyMs: number;
  requestId: string | null;
  data: unknown;
}

export async function fetchSaasStatus(): Promise<SaasStatusResponse | null> {
  try {
    const res = await fetch('/api/v1/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as SaasStatusResponse;
  } catch {
    return null;
  }
}

export async function testLlmProvider(provider: LlmProviderId): Promise<LlmTestResponse> {
  const res = await fetch('/api/llm/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ provider }),
  });

  const payload = (await res.json().catch(() => ({}))) as Partial<LlmTestResponse> &
    ApiErrorPayload;

  if (!res.ok || !payload.status) {
    throw formatUserFacingError(res.status, payload, res.headers.get('Retry-After'));
  }

  return {
    provider: payload.provider || provider,
    providerLabel: payload.providerLabel || provider,
    model: payload.model || '',
    status: 'active',
    latencyMs: typeof payload.latencyMs === 'number' ? payload.latencyMs : 1,
    checkedAtIso: payload.checkedAtIso || new Date().toISOString(),
  };
}

export async function invokeSaasApi(options: {
  method: 'GET' | 'POST';
  path: string;
  body?: unknown;
  clientApp?: string;
}): Promise<SaasApiCallResult> {
  const startedAt = performance.now();
  const normalizedPath = options.path.startsWith('/api/v1')
    ? options.path
    : `/api/v1${options.path.startsWith('/') ? options.path : `/${options.path}`}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Client-App': options.clientApp || 'beuk-studio-tester',
    ...getAuthHeaders(),
  };
  if (options.method === 'POST') {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(normalizedPath, {
    method: options.method,
    headers,
    body: options.method === 'POST' ? JSON.stringify(options.body ?? {}) : undefined,
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  const data = await res.json().catch(() => ({ raw: 'Non-JSON response' }));

  return {
    status: res.status,
    ok: res.ok,
    latencyMs,
    requestId: res.headers.get('X-Request-Id'),
    data,
  };
}

