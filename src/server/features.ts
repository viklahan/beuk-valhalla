import type { AuthProvider } from './auth';
import type { ServerConfig } from './config';
import { getLlmProviderStatuses } from './llmProviders';

// PUBLIC-HOOK: feature-flags — Runtime feature flags exposed via GET /api/features so production can toggle features without frontend rebuild.
export type ClientAuthMode = 'static' | 'none' | 'not_implemented';

export interface ClientFeatureFlags {
  readAloud: boolean;
  ttsCache: boolean;
  ttsCloudAvailable: boolean;
  configuredLlmCount: number;
  publicMode: boolean;
  authMode: ClientAuthMode;
}

export function getClientFeatureFlags(
  config: ServerConfig,
  authProvider: AuthProvider
): ClientFeatureFlags {
  let authMode: ClientAuthMode = 'static';
  if (authProvider.isPlaceholder) {
    authMode = 'not_implemented';
  } else if (authProvider.name === 'none') {
    authMode = 'none';
  }

  const configuredLlmCount = getLlmProviderStatuses(config).filter((p) => p.configured).length;

  return {
    readAloud: config.features.readAloud,
    ttsCache: config.features.ttsCache,
    ttsCloudAvailable: Boolean(config.geminiApiKey),
    configuredLlmCount,
    publicMode: config.publicMode,
    authMode,
  };
}
