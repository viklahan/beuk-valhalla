import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import type { ServerConfig } from './config';

export const LLM_PROVIDER_IDS = ['gemini', 'openai', 'anthropic', 'mistral', 'xai'] as const;
export type LlmProviderId = (typeof LLM_PROVIDER_IDS)[number];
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

export const llmReviewRequestSchema = z.object({
  provider: z.enum(LLM_PROVIDER_IDS),
  focus: z.enum(['pacing', 'canon', 'continuity', 'readability', 'overall']).default('overall'),
  volumeTitle: z.string().trim().min(1).max(240),
  auditSummary: z.string().trim().min(1).max(6000),
  excerpt: z.string().trim().max(4000).optional(),
});

export type LlmReviewRequestPayload = z.infer<typeof llmReviewRequestSchema>;

export interface LlmReviewResult {
  provider: LlmProviderId;
  providerLabel: string;
  model: string;
  focus: LlmReviewRequestPayload['focus'];
  review: string;
  generatedAtIso: string;
}

export interface GeminiTextClient {
  generateText(params: {
    model: string;
    systemInstruction: string;
    prompt: string;
  }): Promise<string>;
}

export interface LlmAdapterDeps {
  createGeminiTextClient?: (apiKey: string) => GeminiTextClient;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export class LlmProviderError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'LlmProviderError';
    this.status = status;
    this.code = code;
  }
}

export function getLlmProviderStatuses(
  config: ServerConfig,
  reauthProviderIds: ReadonlySet<LlmProviderId> = new Set()
): LlmProviderStatus[] {
  const resolveStatus = (id: LlmProviderId, configured: boolean): LlmProviderConnectionStatus => {
    if (!configured) return 'unconfigured';
    return reauthProviderIds.has(id) ? 'reauth_needed' : 'active';
  };

  return [
    {
      id: 'gemini',
      label: 'Google Gemini',
      vendor: 'Google',
      defaultModel: config.geminiLlmModel,
      envVarName: 'GEMINI_API_KEY',
      configured: Boolean(config.geminiApiKey),
      status: resolveStatus('gemini', Boolean(config.geminiApiKey)),
    },
    {
      id: 'openai',
      label: 'OpenAI',
      vendor: 'OpenAI',
      defaultModel: config.openaiLlmModel,
      envVarName: 'OPENAI_API_KEY',
      configured: Boolean(config.openaiApiKey),
      status: resolveStatus('openai', Boolean(config.openaiApiKey)),
    },
    {
      id: 'anthropic',
      label: 'Anthropic Claude',
      vendor: 'Anthropic',
      defaultModel: config.anthropicLlmModel,
      envVarName: 'ANTHROPIC_API_KEY',
      configured: Boolean(config.anthropicApiKey),
      status: resolveStatus('anthropic', Boolean(config.anthropicApiKey)),
    },
    {
      id: 'mistral',
      label: 'Mistral AI',
      vendor: 'Mistral',
      defaultModel: config.mistralLlmModel,
      envVarName: 'MISTRAL_API_KEY',
      configured: Boolean(config.mistralApiKey),
      status: resolveStatus('mistral', Boolean(config.mistralApiKey)),
    },
    {
      id: 'xai',
      label: 'xAI Grok',
      vendor: 'xAI',
      defaultModel: config.xaiLlmModel,
      envVarName: 'XAI_API_KEY',
      configured: Boolean(config.xaiApiKey),
      status: resolveStatus('xai', Boolean(config.xaiApiKey)),
    },
  ];
}

function defaultCreateGeminiTextClient(apiKey: string): GeminiTextClient {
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
    async generateText({ model, systemInstruction, prompt }) {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.35,
          maxOutputTokens: 900,
        },
      });
      return response.text?.trim() || '';
    },
  };
}

const EDITORIAL_SYSTEM_PROMPT = [
  'You are a senior developmental editor reviewing a multi-volume historical thriller manuscript.',
  'Provide concise, concrete, plain-language editorial feedback grounded ONLY in the audit metrics and excerpt supplied.',
  'Structure your response with 3–5 focused bullet points covering specific pacing plateau fixes, continuity or canon hardening, and prose rhythm.',
  'Never invent events not present in the provided context.',
].join(' ');

function buildEditorialPrompt(payload: LlmReviewRequestPayload): string {
  const lines = [
    `Volume: ${payload.volumeTitle}`,
    `Review Focus: ${payload.focus}`,
    '',
    'Deterministic Audit Summary:',
    payload.auditSummary,
  ];
  if (payload.excerpt && payload.excerpt.trim().length > 0) {
    lines.push('', 'Relevant Excerpt / Canon Context:', payload.excerpt.trim());
  }
  lines.push(
    '',
    'Provide a concise developmental editor second opinion with specific, actionable revisions.'
  );
  return lines.join('\n');
}

async function fetchJsonWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new LlmProviderError(
          401,
          'PROVIDER_REAUTH_NEEDED',
          `Provider rejected the configured API key (HTTP ${response.status}). Update or rotate your server key.`
        );
      }
      throw new LlmProviderError(
        502,
        'UPSTREAM_LLM_ERROR',
        `Upstream provider returned HTTP ${response.status}. Check your server key and model quota.`
      );
    }
    return data;
  } catch (err) {
    if (err instanceof LlmProviderError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new LlmProviderError(
        504,
        'UPSTREAM_LLM_TIMEOUT',
        'The configured LLM provider timed out. Deterministic offline audit results remain available.'
      );
    }
    throw new LlmProviderError(
      502,
      'UPSTREAM_LLM_UNREACHABLE',
      'Unable to reach the configured LLM provider. Deterministic offline audit results remain available.'
    );
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiCompatible(
  fetchImpl: typeof fetch,
  endpoint: string,
  apiKey: string,
  model: string,
  prompt: string,
  timeoutMs: number
): Promise<string> {
  const data = (await fetchJsonWithTimeout(
    fetchImpl,
    endpoint,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 900,
        messages: [
          { role: 'system', content: EDITORIAL_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
      }),
    },
    timeoutMs
  )) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data?.choices?.[0]?.message?.content?.trim() || '';
}

async function callAnthropic(
  fetchImpl: typeof fetch,
  apiKey: string,
  model: string,
  prompt: string,
  timeoutMs: number
): Promise<string> {
  const data = (await fetchJsonWithTimeout(
    fetchImpl,
    'https://api.anthropic.com/v1/messages',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 900,
        temperature: 0.35,
        system: EDITORIAL_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: prompt }],
      }),
    },
    timeoutMs
  )) as {
    content?: Array<{ type?: string; text?: string }>;
  };

  const textBlocks = (data?.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text!.trim())
    .filter(Boolean);
  return textBlocks.join('\n\n');
}

export async function runLlmEditorialReview(
  payload: LlmReviewRequestPayload,
  config: ServerConfig,
  deps: LlmAdapterDeps = {}
): Promise<LlmReviewResult> {
  const statuses = getLlmProviderStatuses(config);
  const statusInfo = statuses.find((s) => s.id === payload.provider);
  if (!statusInfo) {
    throw new LlmProviderError(400, 'UNSUPPORTED_PROVIDER', 'Unsupported LLM provider requested.');
  }

  const keyByProvider: Record<LlmProviderId, string | undefined> = {
    gemini: config.geminiApiKey,
    openai: config.openaiApiKey,
    anthropic: config.anthropicApiKey,
    mistral: config.mistralApiKey,
    xai: config.xaiApiKey,
  };

  const apiKey = keyByProvider[payload.provider];
  if (!apiKey) {
    throw new LlmProviderError(
      503,
      'PROVIDER_NOT_CONFIGURED',
      `${statusInfo.label} is not configured on this server. Set ${statusInfo.envVarName} in your server .env or Secrets to enable BYOK review.`
    );
  }

  const prompt = buildEditorialPrompt(payload);
  const fetchImpl = deps.fetchImpl ?? fetch;
  const timeoutMs = deps.timeoutMs ?? 25000;
  let reviewText = '';

  if (payload.provider === 'gemini') {
    const createClient = deps.createGeminiTextClient ?? defaultCreateGeminiTextClient;
    try {
      const client = createClient(apiKey);
      reviewText = await client.generateText({
        model: statusInfo.defaultModel,
        systemInstruction: EDITORIAL_SYSTEM_PROMPT,
        prompt,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/401|403|API_KEY_INVALID|UNAUTHENTICATED|PERMISSION_DENIED/i.test(msg)) {
        throw new LlmProviderError(
          401,
          'PROVIDER_REAUTH_NEEDED',
          'Google Gemini rejected GEMINI_API_KEY. Re-authenticate or rotate your server key.'
        );
      }
      throw new LlmProviderError(
        502,
        'UPSTREAM_LLM_ERROR',
        'Google Gemini review request failed. Check GEMINI_API_KEY and model availability.'
      );
    }
  } else if (payload.provider === 'openai') {
    reviewText = await callOpenAiCompatible(
      fetchImpl,
      'https://api.openai.com/v1/chat/completions',
      apiKey,
      statusInfo.defaultModel,
      prompt,
      timeoutMs
    );
  } else if (payload.provider === 'mistral') {
    reviewText = await callOpenAiCompatible(
      fetchImpl,
      'https://api.mistral.ai/v1/chat/completions',
      apiKey,
      statusInfo.defaultModel,
      prompt,
      timeoutMs
    );
  } else if (payload.provider === 'xai') {
    reviewText = await callOpenAiCompatible(
      fetchImpl,
      'https://api.x.ai/v1/chat/completions',
      apiKey,
      statusInfo.defaultModel,
      prompt,
      timeoutMs
    );
  } else if (payload.provider === 'anthropic') {
    reviewText = await callAnthropic(
      fetchImpl,
      apiKey,
      statusInfo.defaultModel,
      prompt,
      timeoutMs
    );
  }

  if (!reviewText) {
    throw new LlmProviderError(
      502,
      'UPSTREAM_EMPTY_RESPONSE',
      `${statusInfo.label} returned an empty review response.`
    );
  }

  return {
    provider: statusInfo.id,
    providerLabel: statusInfo.label,
    model: statusInfo.defaultModel,
    focus: payload.focus,
    review: reviewText,
    generatedAtIso: new Date().toISOString(),
  };
}

export const llmTestRequestSchema = z.object({
  provider: z.enum(LLM_PROVIDER_IDS),
});

export interface LlmTestResult {
  provider: LlmProviderId;
  providerLabel: string;
  model: string;
  status: 'active';
  latencyMs: number;
  checkedAtIso: string;
}

export async function testLlmProviderConnection(
  provider: LlmProviderId,
  config: ServerConfig,
  deps: LlmAdapterDeps = {}
): Promise<LlmTestResult> {
  const startedAt = Date.now();
  const result = await runLlmEditorialReview(
    {
      provider,
      focus: 'overall',
      volumeTitle: 'Connectivity Probe',
      auditSummary: 'Confirm connectivity in one short sentence.',
    },
    config,
    {
      ...deps,
      timeoutMs: deps.timeoutMs ?? 12000,
    }
  );
  return {
    provider: result.provider,
    providerLabel: result.providerLabel,
    model: result.model,
    status: 'active',
    latencyMs: Math.max(1, Date.now() - startedAt),
    checkedAtIso: new Date().toISOString(),
  };
}

