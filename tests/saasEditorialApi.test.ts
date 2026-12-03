import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  analyzeCharacterDepth,
  buildEditorialBoardDossier,
} from '../src/engine/editorialBoardEngine';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { parseServerConfig } from '../src/server/config';
import { createApp } from '../src/server/createApp';
import type { UsageRecorder } from '../src/server/usage';

const CANON_MD = fs.readFileSync(path.resolve(process.cwd(), 'CANON.md'), 'utf8');

const BEUK_STUDIO_PAYLOAD = {
  clientApp: 'beuk-studio',
  title: 'The Amber Meridian',
  author: 'K. Lindholm',
  language: 'en',
  volumeNumber: 1,
  chapters: [
    {
      id: 'ch-01',
      title: 'Station Seven at Dusk',
      text: 'Elena Vance tapped her silver cigarette case twice before stepping onto the rain-slicked platform in Vienna. She decided to confront Richter directly rather than wait for headquarters.\n\n"You cut the telegraph wire yourself," Elena told Richter, sliding the brass key across the table. "I verified the relay logs at dawn."\n\nRichter hesitated, his scar whitening beneath the lamp. "Then you already know the border checkpoint is sealed."',
    },
    {
      id: 'ch-02',
      title: 'The Cipher Ledger',
      text: 'By morning Elena Vance had decoded the third column of the ledger and confronted Colonel Marek in the archive basement. Marek claimed the microdot never arrived, yet Elena pointed to the fresh wax seal on his coat sleeve.\n\n"We burned three aliases to keep Sofia safe," Elena said, her voice steady despite bruised ribs from the rail yard. "I am not reverting to protocol now."',
    },
  ],
};

const silentUsageRecorder: UsageRecorder = {
  record: async () => {},
};

function makeDevApp(envOverrides: Record<string, string | undefined> = {}, llmDeps = {}) {
  const config = parseServerConfig({
    NODE_ENV: 'test',
    PUBLIC_MODE: 'false',
    ...envOverrides,
  });
  return createApp({
    config,
    appVersion: '2.0.0-test',
    usageRecorder: silentUsageRecorder,
    llmDeps,
  }).app;
}

describe('Editorial Board Engine — 6D Character Depth & Dossier (Zero-AI)', () => {
  it('computes 6-dimension character depth and full Editorial Board dossier on built-in Vol I', () => {
    const doc = buildManuscript({
      ...DEFAULT_CONFIG,
      includeEmbeddedPlates: false,
      targetWordCount: 9000,
    });
    const dossier = buildEditorialBoardDossier(doc, CANON_MD);

    expect(dossier.gates.length).toBe(6);
    expect(dossier.compositeScore).toBeGreaterThanOrEqual(0);
    expect(dossier.compositeScore).toBeLessThanOrEqual(100);
    expect(dossier.characterDepth.castCount).toBeGreaterThan(0);
    expect(dossier.characterDepth.profiles[0].dimensions.agency).toBeGreaterThanOrEqual(0);
    expect(dossier.characterDepth.profiles[0].dimensions.voiceDistinctiveness).toBeGreaterThanOrEqual(0);
    expect(dossier.characterDepth.relationships.length).toBeGreaterThan(0);
    expect(dossier.boardSummaryMarkdown).toContain('Editorial Board');
  });

  it('auto-discovers recurring characters on external BEUK STUDIO drafts', () => {
    const doc = buildManuscript({
      ...DEFAULT_CONFIG,
      includeEmbeddedPlates: false,
      targetWordCount: 9000,
    });
    const depth = analyzeCharacterDepth(doc, CANON_MD);
    expect(depth.profiles.length).toBeGreaterThanOrEqual(3);
    expect(depth.knowledgeMatrix.length).toBeGreaterThan(0);
  });
});

describe('BEUK STUDIO <-> BEUK Valhalla SaaS REST API v1', () => {
  it('exposes /api/v1/status confirming 100% AI independence, 58 languages, and 9 eReaders with no secrets', async () => {
    const app = makeDevApp({
      SAAS_API_KEYS: 'beuk-studio:super-secret-studio-key-1234',
      BEUK_STUDIO_ORIGINS: 'https://studio.beuk.app',
      OPENAI_API_KEY: 'sk-test-never-expose-me',
    });

    const res = await request(app).get('/api/v1/status').expect(200);
    expect(res.body.service).toBe('beuk-valhalla');
    expect(res.body.aiIndependent).toBe(true);
    expect(res.body.zeroAiCore).toBe(true);
    expect(res.body.capabilities.languagesCount).toBe(58);
    expect(res.body.capabilities.europeanLanguagesCount).toBe(27);
    expect(res.body.capabilities.ereadersCount).toBe(9);
    expect(res.body.auth.saasClientKeysConfigured).toBe(1);
    expect(res.body.auth.beukStudioOriginsConfigured).toBe(1);
    expect(res.body.byok.requiredForCoreFeatures).toBe(false);
    expect(JSON.stringify(res.body)).not.toContain('sk-test-never-expose-me');
    expect(JSON.stringify(res.body)).not.toContain('super-secret-studio-key-1234');
  });

  it('serves a valid OpenAPI 3.1.0 spec and complete 58-language catalog', async () => {
    const app = makeDevApp();

    const specRes = await request(app).get('/api/v1/openapi.json').expect(200);
    expect(specRes.body.openapi).toBe('3.1.0');
    expect(specRes.body.paths['/editorial/audit']).toBeDefined();
    expect(specRes.body.paths['/editorial/character-depth']).toBeDefined();
    expect(specRes.body.paths['/ereaders/preflight']).toBeDefined();

    const langRes = await request(app).get('/api/v1/languages').expect(200);
    expect(langRes.body.total).toBe(58);
    expect(langRes.body.counts.european).toBe(27);
    expect(langRes.body.counts.indianScheduled).toBe(22);
    expect(langRes.body.counts.asianMiddleEastern).toBe(9);
  });

  it('audits external BEUK STUDIO manuscripts across audit, character-depth, readability, canon, preflight, and export endpoints', async () => {
    const app = makeDevApp();

    const auditRes = await request(app)
      .post('/api/v1/editorial/audit')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(200);
    expect(auditRes.body.aiUsed).toBe(false);
    expect(auditRes.body.source).toBe('external-payload');
    expect(auditRes.body.dossier.gates.length).toBe(6);
    expect(auditRes.body.audit.findings).toBeInstanceOf(Array);

    const depthRes = await request(app)
      .post('/api/v1/editorial/character-depth')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(200);
    expect(depthRes.body.aiUsed).toBe(false);
    expect(depthRes.body.characterDepth.castCount).toBeGreaterThan(0);

    const readRes = await request(app)
      .post('/api/v1/editorial/readability')
      .send({
        title: 'Test Italiano',
        language: 'it',
        text: 'Elena arrivò alla stazione centrale prima del tramonto. Il treno verso Vienna attendeva lungo il binario.',
      })
      .expect(200);
    expect(readRes.body.languageCode).toBe('it');
    expect(readRes.body.overall.readingEase).toBeGreaterThan(0);

    const canonRes = await request(app)
      .post('/api/v1/editorial/canon-validate')
      .send({ canonMarkdown: CANON_MD })
      .expect(200);
    expect(canonRes.body.summary.valid).toBe(true);
    expect(canonRes.body.summary.charactersCount).toBeGreaterThan(0);

    const preflightRes = await request(app)
      .post('/api/v1/ereaders/preflight')
      .send({ ...BEUK_STUDIO_PAYLOAD, readerId: 'kindle' })
      .expect(200);
    expect(preflightRes.body.preflight.toolName).toBe('Kindle Previewer');
    expect(preflightRes.body.preflight.toolVersion).toBe('4.0.5');
    expect(preflightRes.body.preflight.checks.length).toBeGreaterThan(0);

    const exportRes = await request(app)
      .post('/api/v1/manuscript/export')
      .send({ ...BEUK_STUDIO_PAYLOAD, format: 'html' })
      .expect(200);
    expect(exportRes.body.format).toBe('html');
    expect(exportRes.body.content).toContain('The Amber Meridian');
  });

  it('enforces multi-client SAAS_API_KEYS via X-API-Key and Bearer, plus strict BEUK_STUDIO_ORIGINS CORS', async () => {
    const app = makeDevApp({
      SAAS_API_KEYS: 'beuk-studio:studio-key-987654321',
      BEUK_STUDIO_ORIGINS: 'https://studio.beuk.app',
    });

    // Missing key -> 401
    await request(app)
      .post('/api/v1/editorial/character-depth')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(401);

    // Invalid key -> 401
    await request(app)
      .post('/api/v1/editorial/character-depth')
      .set('X-API-Key', 'wrong-key')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(401);

    // Valid X-API-Key + allowed BEUK STUDIO Origin -> 200 with named principal
    const okApiKey = await request(app)
      .post('/api/v1/editorial/character-depth')
      .set('Origin', 'https://studio.beuk.app')
      .set('X-API-Key', 'studio-key-987654321')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(200);
    expect(okApiKey.body.clientPrincipal).toBe('client:beuk-studio');
    expect(okApiKey.headers['access-control-allow-origin']).toBe('https://studio.beuk.app');

    // Valid Authorization: Bearer -> 200
    const okBearer = await request(app)
      .post('/api/v1/editorial/character-depth')
      .set('Authorization', 'Bearer studio-key-987654321')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(200);
    expect(okBearer.body.clientPrincipal).toBe('client:beuk-studio');

    // Unauthorized origin -> 403 CORS_FORBIDDEN
    const badOrigin = await request(app)
      .post('/api/v1/editorial/character-depth')
      .set('Origin', 'https://untrusted.example.com')
      .set('X-API-Key', 'studio-key-987654321')
      .send(BEUK_STUDIO_PAYLOAD)
      .expect(403);
    expect(badOrigin.body.error.code).toBe('CORS_FORBIDDEN');
  });

  it('validates malformed payloads with 400 and probes BYOK providers via POST /api/llm/test', async () => {
    const appUnconfigured = makeDevApp();

    // Unsupported language -> 400
    const badLang = await request(appUnconfigured)
      .post('/api/v1/editorial/audit')
      .send({ language: 'xx-invalid', text: 'Hello world' })
      .expect(400);
    expect(badLang.body.error.code).toBe('INVALID_INPUT');

    // Unconfigured BYOK provider test -> 503
    const unconfTest = await request(appUnconfigured)
      .post('/api/llm/test')
      .send({ provider: 'openai' })
      .expect(503);
    expect(unconfTest.body.error.code).toBe('PROVIDER_NOT_CONFIGURED');

    // Configured BYOK provider test with mock fetch -> 200 active
    const mockFetchOk = (async () =>
      new Response(
        JSON.stringify({ choices: [{ message: { content: 'Connectivity confirmed.' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as unknown as typeof fetch;

    const appConfigured = makeDevApp(
      { OPENAI_API_KEY: 'sk-test-valid-key' },
      { fetchImpl: mockFetchOk }
    );
    const okTest = await request(appConfigured)
      .post('/api/llm/test')
      .send({ provider: 'openai' })
      .expect(200);
    expect(okTest.body.status).toBe('active');
    expect(okTest.body.provider).toBe('openai');

    // Wildcard BEUK_STUDIO_ORIGINS rejected by parseServerConfig
    expect(() =>
      parseServerConfig({ NODE_ENV: 'test', BEUK_STUDIO_ORIGINS: '*' })
    ).toThrow(/wildcard/);
  });
});
