import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createAuthProvider } from '../src/server/auth';
import { ConfigValidationError, parseServerConfig } from '../src/server/config';
import { createApp, type TtsSynthesizer } from '../src/server/createApp';
import { InMemoryRateLimiter, RedisRateLimiter } from '../src/server/rateLimit';
import {
  DatabaseUsageRecorder,
  type UsageEvent,
  type UsageRecorder,
} from '../src/server/usage';

class MemoryUsageRecorder implements UsageRecorder {
  readonly events: UsageEvent[] = [];

  async record(event: UsageEvent): Promise<void> {
    this.events.push(event);
  }
}

function createMockSynthesizer(
  impl?: TtsSynthesizer['generateContent']
): {
  generateContent: ReturnType<typeof vi.fn>;
  factory: (apiKey: string) => TtsSynthesizer;
} {
  const defaultImpl: TtsSynthesizer['generateContent'] = async () => ({
    candidates: [
      {
        content: {
          parts: [
            {
              inlineData: {
                data: Buffer.from('RIFFFAKEWAV').toString('base64'),
                mimeType: 'audio/wav',
              },
            },
          ],
        },
      },
    ],
  });
  const generateContent = vi.fn(impl ?? defaultImpl);
  return {
    generateContent,
    factory: () => ({ generateContent }),
  };
}

describe('Server config validation & PUBLIC_MODE fail-closed rules', () => {
  it('refuses startup when PUBLIC_MODE=true without TTS_API_TOKEN, ALLOWED_ORIGINS, or explicit HOST', () => {
    expect(() =>
      parseServerConfig({
        PUBLIC_MODE: 'true',
        GEMINI_API_KEY: 'test-key',
      })
    ).toThrow(ConfigValidationError);

    expect(() =>
      parseServerConfig({
        PUBLIC_MODE: 'true',
        ALLOWED_ORIGINS: 'https://example.com',
        HOST: '127.0.0.1',
      })
    ).toThrow(/TTS_API_TOKEN/);

    expect(() =>
      parseServerConfig({
        PUBLIC_MODE: 'true',
        TTS_API_TOKEN: 'secret-token',
        HOST: '127.0.0.1',
      })
    ).toThrow(/ALLOWED_ORIGINS/);

    expect(() =>
      parseServerConfig({
        PUBLIC_MODE: 'true',
        TTS_API_TOKEN: 'secret-token',
        ALLOWED_ORIGINS: 'https://example.com',
      })
    ).toThrow(/HOST/);
  });

  it('rejects wildcard ALLOWED_ORIGINS and invalid numeric env values', () => {
    expect(() =>
      parseServerConfig({
        ALLOWED_ORIGINS: '*',
      })
    ).toThrow(ConfigValidationError);

    expect(() =>
      parseServerConfig({
        PORT: 'not-a-port',
      })
    ).toThrow(ConfigValidationError);
  });

  it('throws on placeholder stubs and unconfigured custom auth provider', () => {
    expect(() => new RedisRateLimiter()).toThrow('Redis limiter not configured');
    expect(() => new DatabaseUsageRecorder()).toThrow('Database usage sink not configured');

    const customCfg = parseServerConfig({ AUTH_PROVIDER: 'custom' });
    expect(() => createAuthProvider(customCfg)).toThrow('custom provider not registered');
  });
});

describe('POST /api/tts, auth, rate limiting, usage metering, health & features', () => {
  it('returns 400 with standard error envelope when text is empty and records error usage', async () => {
    const config = parseServerConfig({ GEMINI_API_KEY: 'test-key', FEATURE_TTS_CACHE: 'false' });
    const usage = new MemoryUsageRecorder();
    const mock = createMockSynthesizer();
    const { app } = createApp({
      config,
      usageRecorder: usage,
      createTtsClient: mock.factory,
    });

    const res = await request(app).post('/api/tts').send({ text: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_INPUT');
    expect(typeof res.body.error.requestId).toBe('string');
    expect(mock.generateContent).not.toHaveBeenCalled();
    expect(usage.events).toHaveLength(1);
    expect(usage.events[0].outcome).toBe('error');
    expect(usage.events[0].characterCount).toBe(0);
  });

  it('falls back to Kore for unknown voice names and truncates long text to TTS_MAX_CHARS', async () => {
    const config = parseServerConfig({
      GEMINI_API_KEY: 'test-key',
      TTS_MAX_CHARS: '50',
      FEATURE_TTS_CACHE: 'false',
    });
    const usage = new MemoryUsageRecorder();
    const mock = createMockSynthesizer();
    const { app } = createApp({
      config,
      usageRecorder: usage,
      createTtsClient: mock.factory,
    });

    const longText = 'A'.repeat(200);
    const res = await request(app)
      .post('/api/tts')
      .send({ text: longText, voiceName: 'NonExistentVoice', language: 'ko' });

    expect(res.status).toBe(200);
    expect(res.body.voiceName).toBe('Kore');
    expect(mock.generateContent).toHaveBeenCalledTimes(1);

    const callArg = mock.generateContent.mock.calls[0][0] as {
      model: string;
      contents: Array<{ parts: Array<{ text: string }> }>;
      config: { speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: string } } } };
    };
    expect(callArg.model).toBe('gemini-3.8-flash-lite-tts');
    expect(callArg.contents[0].parts[0].text).toHaveLength(50);
    expect(callArg.config.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName).toBe('Kore');

    expect(usage.events).toHaveLength(1);
    expect(usage.events[0]).toMatchObject({
      principalId: 'internal-dev',
      route: '/api/tts',
      model: 'gemini-3.8-flash-lite-tts',
      characterCount: 50,
      outcome: 'ok',
    });
  });

  it('returns 401 when AUTH_PROVIDER=static and token is missing or wrong, and 200 with valid token', async () => {
    const config = parseServerConfig({
      GEMINI_API_KEY: 'test-key',
      AUTH_PROVIDER: 'static',
      TTS_API_TOKEN: 'correct-horse-battery-staple',
      FEATURE_TTS_CACHE: 'false',
    });
    const usage = new MemoryUsageRecorder();
    const mock = createMockSynthesizer();
    const { app } = createApp({
      config,
      usageRecorder: usage,
      createTtsClient: mock.factory,
    });

    const missingRes = await request(app).post('/api/tts').send({ text: 'Hello' });
    expect(missingRes.status).toBe(401);
    expect(missingRes.body.error.code).toBe('UNAUTHORIZED');

    const wrongRes = await request(app)
      .post('/api/tts')
      .set('Authorization', 'Bearer wrong-token')
      .send({ text: 'Hello' });
    expect(wrongRes.status).toBe(401);
    expect(wrongRes.body.error.code).toBe('UNAUTHORIZED');

    const okRes = await request(app)
      .post('/api/tts')
      .set('Authorization', 'Bearer correct-horse-battery-staple')
      .send({ text: 'Hello' });
    expect(okRes.status).toBe(200);
    expect(okRes.body.audioBase64).toBeTruthy();

    expect(usage.events.map((e) => e.outcome)).toEqual(['auth_failed', 'auth_failed', 'ok']);
    // Ensure raw token is never written to principalId
    expect(usage.events[2].principalId).not.toContain('correct-horse-battery-staple');
  });

  it('returns 429 with Retry-After header when TTS_RATE_LIMIT_PER_MIN is exceeded and records rate_limited usage', async () => {
    const config = parseServerConfig({
      GEMINI_API_KEY: 'test-key',
      TTS_RATE_LIMIT_PER_MIN: '2',
      FEATURE_TTS_CACHE: 'false',
    });
    const usage = new MemoryUsageRecorder();
    const mock = createMockSynthesizer();
    const rateLimiter = new InMemoryRateLimiter({ limitPerMin: 2 });
    const { app } = createApp({
      config,
      rateLimiter,
      usageRecorder: usage,
      createTtsClient: mock.factory,
    });

    const r1 = await request(app).post('/api/tts').send({ text: 'First line' });
    const r2 = await request(app).post('/api/tts').send({ text: 'Second line' });
    const r3 = await request(app).post('/api/tts').send({ text: 'Third line' });

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(Number(r3.headers['retry-after'])).toBeGreaterThanOrEqual(1);
    expect(r3.body.error.code).toBe('RATE_LIMITED');
    expect(usage.events.map((e) => e.outcome)).toEqual(['ok', 'ok', 'rate_limited']);
  });

  it('returns 503 under PUBLIC_MODE=true when AUTH_PROVIDER=none or unset (NotImplementedAuth fails closed)', async () => {
    const configNone = parseServerConfig({
      PUBLIC_MODE: 'true',
      AUTH_PROVIDER: 'none',
      TTS_API_TOKEN: 'required-for-startup',
      ALLOWED_ORIGINS: 'https://beuk.example.com',
      HOST: '127.0.0.1',
      GEMINI_API_KEY: 'test-key',
    });
    const usageNone = new MemoryUsageRecorder();
    const { app: appNone } = createApp({
      config: configNone,
      usageRecorder: usageNone,
      createTtsClient: createMockSynthesizer().factory,
    });

    const resNone = await request(appNone)
      .post('/api/tts')
      .set('Authorization', 'Bearer required-for-startup')
      .send({ text: 'Should fail closed' });

    expect(resNone.status).toBe(503);
    expect(resNone.body.error.code).toBe('AUTH_NOT_CONFIGURED');
    expect(resNone.body.error.message).toBe('auth provider not implemented');
    expect(usageNone.events[0].outcome).toBe('auth_failed');

    const featuresRes = await request(appNone).get('/api/features');
    expect(featuresRes.status).toBe(200);
    expect(featuresRes.body).toMatchObject({
      publicMode: true,
      authMode: 'not_implemented',
    });

    // Also confirm PUBLIC_MODE=true with AUTH_PROVIDER unset fails closed with 503
    const configUnset = parseServerConfig({
      PUBLIC_MODE: 'true',
      TTS_API_TOKEN: 'required-for-startup',
      ALLOWED_ORIGINS: 'https://beuk.example.com',
      HOST: '127.0.0.1',
      GEMINI_API_KEY: 'test-key',
    });
    const { app: appUnset } = createApp({
      config: configUnset,
      usageRecorder: new MemoryUsageRecorder(),
      createTtsClient: createMockSynthesizer().factory,
    });

    const resUnset = await request(appUnset)
      .post('/api/tts')
      .set('Authorization', 'Bearer required-for-startup')
      .send({ text: 'Should also fail closed' });
    expect(resUnset.status).toBe(503);
    expect(resUnset.body.error.code).toBe('AUTH_NOT_CONFIGURED');
  });

  it('sanitizes upstream Gemini errors and records error usage', async () => {
    const config = parseServerConfig({
      GEMINI_API_KEY: 'test-key',
      FEATURE_TTS_CACHE: 'false',
    });
    const usage = new MemoryUsageRecorder();
    const mock = createMockSynthesizer(async () => {
      throw new Error('SECRET_UPSTREAM_INTERNAL_DETAIL: quota bucket 99412 exhausted');
    });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { app } = createApp({
      config,
      usageRecorder: usage,
      createTtsClient: mock.factory,
    });

    const res = await request(app).post('/api/tts').send({ text: 'Trigger upstream failure' });

    errorSpy.mockRestore();
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('TTS_SYNTHESIS_FAILED');
    expect(res.body.error.message).not.toContain('SECRET_UPSTREAM_INTERNAL_DETAIL');
    expect(res.body.error.requestId).toBeTruthy();
    expect(usage.events[0]).toMatchObject({
      outcome: 'error',
      characterCount: 'Trigger upstream failure'.length,
    });
  });

  it('exposes /healthz, /readyz readiness transition, and /api/features kill switch', async () => {
    const config = parseServerConfig({
      FEATURE_READ_ALOUD: 'false',
      GEMINI_API_KEY: 'test-key',
    });
    const { app, setReady } = createApp({
      config,
      appVersion: '1.2.3',
      initialReady: false,
      createTtsClient: createMockSynthesizer().factory,
    });

    const healthz = await request(app).get('/healthz');
    expect(healthz.status).toBe(200);
    expect(healthz.body).toEqual({ status: 'ok', version: '1.2.3', publicMode: false });

    const notReady = await request(app).get('/readyz');
    expect(notReady.status).toBe(503);
    expect(notReady.body.error.code).toBe('NOT_READY');

    setReady(true);
    const readyRes = await request(app).get('/readyz');
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.status).toBe('ready');

    const features = await request(app).get('/api/features');
    expect(features.status).toBe(200);
    expect(features.body.readAloud).toBe(false);

    const disabledTts = await request(app).post('/api/tts').send({ text: 'Disabled test' });
    expect(disabledTts.status).toBe(503);
    expect(disabledTts.body.error.code).toBe('FEATURE_DISABLED');
  });

  it('allows same-origin requests behind a reverse proxy via X-Forwarded-Host and rejects cross-origin requests', async () => {
    const config = parseServerConfig({ GEMINI_API_KEY: 'test-key' });
    const { app } = createApp({
      config,
      createTtsClient: createMockSynthesizer().factory,
    });

    const proxiedSameOrigin = await request(app)
      .get('/api/features')
      .set('Host', 'localhost:3000')
      .set('X-Forwarded-Host', 'preview.example.run.app')
      .set('Origin', 'https://preview.example.run.app');
    expect(proxiedSameOrigin.status).toBe(200);
    expect(proxiedSameOrigin.headers['access-control-allow-origin']).toBe(
      'https://preview.example.run.app'
    );

    const crossOrigin = await request(app)
      .get('/api/features')
      .set('Host', 'localhost:3000')
      .set('X-Forwarded-Host', 'preview.example.run.app')
      .set('Origin', 'https://evil.example.com');
    expect(crossOrigin.status).toBe(403);
    expect(crossOrigin.body.error.code).toBe('CORS_FORBIDDEN');
  });
});
