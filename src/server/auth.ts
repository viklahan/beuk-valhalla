import crypto from 'crypto';
import type { Request } from 'express';
import type { ServerConfig } from './config';

// PUBLIC-HOOK: auth — Pluggable authentication provider interface with fail-closed PUBLIC_MODE defaults.
export type PrincipalKind = 'internal' | 'token' | 'user';

export interface AuthPrincipal {
  id: string;
  kind: PrincipalKind;
}

export type AuthResult =
  | { ok: true; principal: AuthPrincipal }
  | { ok: false; reason: string; statusCode?: 401 | 503 };

export interface AuthProvider {
  readonly name: string;
  readonly isPlaceholder: boolean;
  authenticate(req: Request): Promise<AuthResult>;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function extractAuthToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header === 'string') {
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    if (match) {
      const token = match[1].trim();
      if (token.length > 0) return token;
    }
  }
  const apiKeyHeader = req.headers['x-api-key'];
  if (typeof apiKeyHeader === 'string') {
    const trimmed = apiKeyHeader.trim();
    if (trimmed.length > 0) return trimmed;
  } else if (Array.isArray(apiKeyHeader) && typeof apiKeyHeader[0] === 'string') {
    const trimmed = apiKeyHeader[0].trim();
    if (trimmed.length > 0) return trimmed;
  }
  return null;
}

interface StoredKeyDigest {
  digest: Buffer;
  principalId: string;
}

// PUBLIC-HOOK: auth — Timing-safe static token & multi-client SaaS API key provider;
// allows internal dev requests only when PUBLIC_MODE=false and no tokens are configured.
export class StaticTokenAuth implements AuthProvider {
  readonly name = 'static';
  readonly isPlaceholder = false;
  private readonly keys: StoredKeyDigest[];
  private readonly allowInternalWhenUnset: boolean;

  constructor(options: {
    token?: string;
    saasApiKeys?: Array<{ clientId: string; secret: string }>;
    allowInternalWhenUnset: boolean;
  }) {
    this.allowInternalWhenUnset = options.allowInternalWhenUnset;
    const collected: StoredKeyDigest[] = [];
    if (options.token && options.token.length > 0) {
      const digest = sha256Buffer(options.token);
      collected.push({
        digest,
        principalId: `token:${digest.toString('hex').slice(0, 8)}`,
      });
    }
    for (const entry of options.saasApiKeys ?? []) {
      if (entry.secret && entry.secret.length > 0) {
        collected.push({
          digest: sha256Buffer(entry.secret),
          principalId: `client:${entry.clientId}`,
        });
      }
    }
    this.keys = collected;
  }

  async authenticate(req: Request): Promise<AuthResult> {
    if (this.keys.length === 0) {
      if (this.allowInternalWhenUnset) {
        return { ok: true, principal: { id: 'internal-dev', kind: 'internal' } };
      }
      return { ok: false, reason: 'API token not configured', statusCode: 401 };
    }

    const candidate = extractAuthToken(req);
    if (!candidate) {
      return { ok: false, reason: 'Missing Authorization Bearer token or X-API-Key header', statusCode: 401 };
    }

    const candidateDigest = sha256Buffer(candidate);
    let matchedPrincipalId: string | null = null;
    for (const entry of this.keys) {
      if (crypto.timingSafeEqual(candidateDigest, entry.digest)) {
        matchedPrincipalId = entry.principalId;
      }
    }

    if (!matchedPrincipalId) {
      return { ok: false, reason: 'Invalid API token or X-API-Key', statusCode: 401 };
    }

    return {
      ok: true,
      principal: { id: matchedPrincipalId, kind: 'token' },
    };
  }
}

// PUBLIC-HOOK: auth — Fail-closed placeholder for future OAuth/SSO/session provider.
export class NotImplementedAuth implements AuthProvider {
  readonly name = 'not-implemented';
  readonly isPlaceholder = true;

  async authenticate(_req: Request): Promise<AuthResult> {
    return {
      ok: false,
      reason: 'auth provider not implemented',
      statusCode: 503,
    };
  }
}

// Internal-only no-op provider used strictly when PUBLIC_MODE=false and AUTH_PROVIDER=none.
class InternalDevAuth implements AuthProvider {
  readonly name = 'none';
  readonly isPlaceholder = false;

  async authenticate(_req: Request): Promise<AuthResult> {
    return {
      ok: true,
      principal: { id: 'internal-dev', kind: 'internal' },
    };
  }
}

// PUBLIC-HOOK: auth — Provider selector driven by AUTH_PROVIDER and PUBLIC_MODE.
export function createAuthProvider(config: ServerConfig): AuthProvider {
  if (config.authProvider === 'custom') {
    throw new Error('custom provider not registered');
  }

  if (config.publicMode) {
    if (!config.authProviderExplicitlySet || config.authProvider === 'none') {
      return new NotImplementedAuth();
    }
    return new StaticTokenAuth({
      token: config.ttsApiToken,
      saasApiKeys: config.saasApiKeys,
      allowInternalWhenUnset: false,
    });
  }

  if (config.authProvider === 'none') {
    return new InternalDevAuth();
  }

  return new StaticTokenAuth({
    token: config.ttsApiToken,
    saasApiKeys: config.saasApiKeys,
    allowInternalWhenUnset: true,
  });
}
