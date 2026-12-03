import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { parseServerConfig } from '../src/server/config';
import { createApp } from '../src/server/createApp';

describe('Zero-AI Offline Mode & Top-5 BYOK LLM Server Proxy', () => {
  it('starts cleanly with zero AI keys and reports zero-AI readiness without leaking secrets', async () => {
    const config = parseServerConfig({
      NODE_ENV: 'test',
      PORT: '3000',
    });
    const { app } = createApp({ config });

    const featRes = await request(app).get('/api/features');
    expect(featRes.status).toBe(200);
    expect(featRes.body.ttsCloudAvailable).toBe(false);
    expect(featRes.body.configuredLlmCount).toBe(0);

    const provRes = await request(app).get('/api/llm/providers');
    expect(provRes.status).toBe(200);
    expect(provRes.body.zeroAiReady).toBe(true);
    expect(provRes.body.configuredCount).toBe(0);
    expect(provRes.body.providers).toHaveLength(5);
    expect(provRes.body.providers.map((p: { id: string }) => p.id)).toEqual([
      'gemini',
      'openai',
      'anthropic',
      'mistral',
      'xai',
    ]);
    expect(provRes.body.providers.every((p: { configured: boolean }) => p.configured === false)).toBe(true);

    // Calling review for an unconfigured provider fails gracefully with 503
    const revRes = await request(app).post('/api/llm/review').send({
      provider: 'openai',
      focus: 'pacing',
      volumeTitle: 'Vol. I — The Silent Ledger',
      auditSummary: 'Slope +3.1 pts/ch, 1 scene plateau in Ch. IV.',
    });
    expect(revRes.status).toBe(503);
    expect(revRes.body.error.code).toBe('PROVIDER_NOT_CONFIGURED');
  });

  it('validates provider allowlist and enforces auth & rate limits on /api/llm/review', async () => {
    const config = parseServerConfig({
      NODE_ENV: 'test',
      TTS_API_TOKEN: 'secret-token-123',
      TTS_RATE_LIMIT_PER_MIN: '1',
      OPENAI_API_KEY: 'sk-test-openai-key',
    });

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '• Tighten Act II midpoint pressure.' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const { app } = createApp({
      config,
      llmDeps: { fetchImpl: mockFetch as unknown as typeof fetch },
    });

    // Missing token -> 401
    const unauth = await request(app).post('/api/llm/review').send({
      provider: 'openai',
      volumeTitle: 'Vol. I',
      auditSummary: 'Audit summary',
    });
    expect(unauth.status).toBe(401);

    // Invalid provider -> 400
    const badProv = await request(app)
      .post('/api/llm/review')
      .set('Authorization', 'Bearer secret-token-123')
      .send({
        provider: 'unknown-llm',
        volumeTitle: 'Vol. I',
        auditSummary: 'Audit summary',
      });
    expect(badProv.status).toBe(400);
    expect(badProv.body.error.code).toBe('INVALID_INPUT');

    // Rate limit exhausted (limit = 1 per min, badProv consumed 1) -> 429
    const limited = await request(app)
      .post('/api/llm/review')
      .set('Authorization', 'Bearer secret-token-123')
      .send({
        provider: 'openai',
        volumeTitle: 'Vol. I',
        auditSummary: 'Audit summary',
      });
    expect(limited.status).toBe(429);
    expect(limited.body.error.code).toBe('RATE_LIMITED');
  });

  it('routes BYOK reviews cleanly across all Top 5 providers (Gemini, OpenAI, Anthropic, Mistral, xAI)', async () => {
    const config = parseServerConfig({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'gm-test-key',
      OPENAI_API_KEY: 'oa-test-key',
      ANTHROPIC_API_KEY: 'an-test-key',
      MISTRAL_API_KEY: 'ms-test-key',
      XAI_API_KEY: 'xa-test-key',
    });

    const mockGeminiClient = vi.fn().mockReturnValue({
      generateText: vi.fn().mockResolvedValue('• Gemini feedback: sharpen Ch. V reveal.'),
    });

    const mockFetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('anthropic.com')) {
        return new Response(
          JSON.stringify({
            content: [{ type: 'text', text: '• Claude feedback: deepen character tension.' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: `• Feedback from ${url}` } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const { app } = createApp({
      config,
      llmDeps: {
        createGeminiTextClient: mockGeminiClient,
        fetchImpl: mockFetch as unknown as typeof fetch,
      },
    });

    // Provider discovery should show 5/5 configured and NEVER expose key strings
    const provRes = await request(app).get('/api/llm/providers');
    expect(provRes.status).toBe(200);
    expect(provRes.body.overallStatus).toBe('active');
    expect(provRes.body.configuredCount).toBe(5);
    expect(typeof provRes.body.ttsModel).toBe('string');
    expect(JSON.stringify(provRes.body)).not.toContain('gm-test-key');
    expect(JSON.stringify(provRes.body)).not.toContain('oa-test-key');

    for (const provider of ['gemini', 'openai', 'anthropic', 'mistral', 'xai'] as const) {
      const res = await request(app).post('/api/llm/review').send({
        provider,
        focus: 'pacing',
        volumeTitle: 'Vol. I — The Silent Ledger',
        auditSummary: 'Act I avg 42, Act II avg 61, Act III avg 84.',
      });
      expect(res.status).toBe(200);
      expect(res.body.provider).toBe(provider);
      expect(typeof res.body.review).toBe('string');
      expect(res.body.review.length).toBeGreaterThan(5);
    }
  });

  it('tracks provider connection status transitions: offline -> active -> reauth_needed -> active', async () => {
    // 1. Offline when zero providers are configured
    const offlineApp = createApp({
      config: parseServerConfig({ NODE_ENV: 'test' }),
    }).app;
    const offlineStatus = await request(offlineApp).get('/api/llm/providers');
    expect(offlineStatus.status).toBe(200);
    expect(offlineStatus.body.overallStatus).toBe('offline');
    expect(
      offlineStatus.body.providers.every((p: { status: string }) => p.status === 'unconfigured')
    ).toBe(true);

    // 2. Active when OpenAI is configured, then flips to reauth_needed on upstream 401, then recovers on 200
    let upstreamStatus = 401;
    const mockFetch = vi.fn().mockImplementation(async () => {
      if (upstreamStatus === 401) {
        return new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: '• Recovered editorial note.' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const { app } = createApp({
      config: parseServerConfig({
        NODE_ENV: 'test',
        OPENAI_API_KEY: 'sk-test-openai-key',
      }),
      llmDeps: { fetchImpl: mockFetch as unknown as typeof fetch },
    });

    const initial = await request(app).get('/api/llm/providers');
    expect(initial.body.overallStatus).toBe('active');
    expect(initial.body.providers.find((p: { id: string }) => p.id === 'openai').status).toBe(
      'active'
    );

    // Upstream 401 triggers PROVIDER_REAUTH_NEEDED and flips overallStatus to reauth_needed
    const failedReview = await request(app).post('/api/llm/review').send({
      provider: 'openai',
      focus: 'overall',
      volumeTitle: 'Vol. I — The Silent Ledger',
      auditSummary: 'Audit summary',
    });
    expect(failedReview.status).toBe(401);
    expect(failedReview.body.error.code).toBe('PROVIDER_REAUTH_NEEDED');

    const degraded = await request(app).get('/api/llm/providers');
    expect(degraded.body.overallStatus).toBe('reauth_needed');
    expect(degraded.body.providers.find((p: { id: string }) => p.id === 'openai').status).toBe(
      'reauth_needed'
    );

    // Subsequent 200 review clears reauth_needed back to active
    upstreamStatus = 200;
    const okReview = await request(app).post('/api/llm/review').send({
      provider: 'openai',
      focus: 'overall',
      volumeTitle: 'Vol. I — The Silent Ledger',
      auditSummary: 'Audit summary',
    });
    expect(okReview.status).toBe(200);

    const recovered = await request(app).get('/api/llm/providers');
    expect(recovered.body.overallStatus).toBe('active');
    expect(recovered.body.providers.find((p: { id: string }) => p.id === 'openai').status).toBe(
      'active'
    );
  });
});
