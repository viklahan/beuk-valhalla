import JSZip from 'jszip';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CANON_MD } from '../src/engine/canonSource';
import { createApp } from '../src/server/createApp';

describe('Localhost Corpus API & Canon Self-Check (/api/v1/*)', () => {
  const app = createApp();

  it('GET /api/v1/languages returns all 58 languages with BCP-47 and region counts', async () => {
    const res = await request(app).get('/api/v1/languages').expect(200);
    expect(res.body.count).toBe(58);
    expect(res.body.countsByRegion).toEqual({
      european: 27,
      indianScheduled: 22,
      asianMiddleEastern: 9,
    });
    expect(res.body.languages).toHaveLength(58);
  });

  it('GET /api/v1/series returns the 3 Meridian volumes with fictional ISBN flag', async () => {
    const res = await request(app).get('/api/v1/series').expect(200);
    expect(res.body.volumes).toHaveLength(3);
    for (const vol of res.body.volumes) {
      expect(vol.isFictionalIsbn).toBe(true);
    }
  });

  it('GET /api/v1/openapi.json documents all local endpoints', async () => {
    const res = await request(app).get('/api/v1/openapi.json').expect(200);
    expect(res.body.openapi).toBe('3.1.0');
    expect(res.body.paths['/api/v1/languages']).toBeDefined();
    expect(res.body.paths['/api/v1/series']).toBeDefined();
    expect(res.body.paths['/api/v1/manuscript/export']).toBeDefined();
    expect(res.body.paths['/api/v1/manifest/{id}']).toBeDefined();
    expect(res.body.paths['/api/v1/editorial/canon-validate']).toBeDefined();
  });

  it('POST /api/v1/manuscript/export returns deterministic JSON manifest and stores it for GET /api/v1/manifest/:id', async () => {
    const res = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        languages: ['en'],
        size: 'small',
        seed: 42,
        volumeNumber: 1,
        formats: ['docx', 'html', 'txt'],
        responseType: 'json',
      })
      .expect(200);

    expect(res.body.books).toHaveLength(1);
    const { manifestId, manifest } = res.body.books[0];
    expect(typeof manifestId).toBe('string');
    expect(manifest.isFictionalIsbn).toBe(true);
    expect(manifest.totals.footnotes).toBeGreaterThan(0);

    const fetched = await request(app).get(`/api/v1/manifest/${manifestId}`).expect(200);
    expect(fetched.body.title).toBe(manifest.title);
    expect(fetched.body.totals.words).toBe(manifest.totals.words);

    await request(app).get('/api/v1/manifest/nonexistent-id-12345').expect(404);
  }, 30_000);

  it('POST /api/v1/manuscript/export with responseType="zip" returns a valid deterministic ZIP with manifest.json and SHA256SUMS', async () => {
    const res = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        languages: ['en'],
        size: 'small',
        seed: 42,
        formats: ['html', 'txt'],
        responseType: 'zip',
      })
      .buffer(true)
      .parse((resObj, cb) => {
        const chunks: Buffer[] = [];
        resObj.on('data', (chunk: Buffer) => chunks.push(chunk));
        resObj.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);

    const zip = await JSZip.loadAsync(res.body as Buffer);
    expect(zip.file('SHA256SUMS')).not.toBeNull();
    expect(zip.file('manifest.json')).not.toBeNull();
    expect(zip.file('book-en.html')).not.toBeNull();
    expect(zip.file('book-en.txt')).not.toBeNull();
  }, 30_000);

  it('POST /api/v1/editorial/canon-validate passes for Volumes 1-3 and multiple languages', async () => {
    for (const volumeNumber of [1, 2, 3] as const) {
      const res = await request(app)
        .post('/api/v1/editorial/canon-validate')
        .send({ language: 'en', size: 'small', seed: 42, volumeNumber })
        .expect(200);

      expect(res.body.ok, `Volume ${volumeNumber} canon check`).toBe(true);
      expect(res.body.report.errorCount).toBe(0);
    }

    for (const language of ['ar', 'hi', 'ja'] as const) {
      const res = await request(app)
        .post('/api/v1/editorial/canon-validate')
        .send({ language, size: 'small', seed: 42, volumeNumber: 1 })
        .expect(200);

      expect(res.body.ok, `Language ${language} canon check`).toBe(true);
      expect(res.body.report.errorCount).toBe(0);
    }
  }, 30_000);

  it('POST /api/v1/editorial/canon-validate fails when canonMarkdown contains a birth-year/age contradiction', async () => {
    // Shift Henrik Lindholm's birth date from 1921-04-14 to 1945-04-14 so his 1938 appearance occurs before birth
    const mutated = DEFAULT_CANON_MD.replace(
      '| char-lindholm | Henrik Lindholm | 1921-04-14 |',
      '| char-lindholm | Henrik Lindholm | 1945-04-14 |'
    );
    expect(mutated).not.toBe(DEFAULT_CANON_MD);

    const res = await request(app)
      .post('/api/v1/editorial/canon-validate')
      .send({
        language: 'en',
        size: 'small',
        seed: 42,
        volumeNumber: 1,
        canonMarkdown: mutated,
      })
      .expect(200);

    expect(res.body.ok).toBe(false);
    expect(res.body.report.errorCount).toBeGreaterThan(0);
  });
});
