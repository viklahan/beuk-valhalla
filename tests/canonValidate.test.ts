import JSZip from 'jszip';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CANON_MD } from '../src/engine/canonSource';
import { ALL_TRAP_IDS } from '../src/engine/producers';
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

  it('RTF-only bundle with all structural traps and all manuscript features downloads byte-identically via direct zip and staged Range chunks', async () => {
    const payload = {
      languages: ['en', 'ar', 'hi', 'ja'],
      producer: 'pages-observed',
      traps: ALL_TRAP_IDS.filter((t) => t !== 'seeded-mole'),
      size: 'small' as const,
      seed: 42,
      volumeNumber: 1 as const,
      formats: ['rtf'],
      features: {
        includeFootnotes: true,
        includeNestedTables: true,
        includeDeepBullets: true,
        includeEmbeddedPlates: true,
        includeScholarlyApparatus: true,
        includeUnicodeEdgeCases: true,
        includeDropCaps: true,
        includeRunningHeaders: true,
      },
    };

    const binaryParser = (resObj: request.Response, cb: (err: Error | null, body: Buffer) => void) => {
      const chunks: Buffer[] = [];
      resObj.on('data', (chunk: Buffer) => chunks.push(chunk));
      resObj.on('end', () => cb(null, Buffer.concat(chunks)));
    };

    const directRes = await request(app)
      .post('/api/v1/manuscript/export')
      .send({ ...payload, responseType: 'zip' })
      .buffer(true)
      .parse(binaryParser)
      .expect(200);
    const directBuf = directRes.body as Buffer;

    const stagedRes = await request(app)
      .post('/api/v1/manuscript/export')
      .send({ ...payload, responseType: 'zip-staged' })
      .expect(200);

    expect(stagedRes.body.ok).toBe(true);
    expect(stagedRes.body.byteLength).toBe(directBuf.byteLength);
    expect(typeof stagedRes.body.downloadUrl).toBe('string');

    // Reassemble using small Range chunks (64 KB) to exercise multi-chunk 206 Partial Content
    const step = 64 * 1024;
    const total = stagedRes.body.byteLength as number;
    const assembledParts: Buffer[] = [];
    for (let start = 0; start < total; start += step) {
      const end = Math.min(start + step - 1, total - 1);
      const partRes = await request(app)
        .get(stagedRes.body.downloadUrl)
        .set('Range', `bytes=${start}-${end}`)
        .buffer(true)
        .parse(binaryParser)
        .expect(206);
      expect(partRes.headers['content-range']).toBe(`bytes ${start}-${end}/${total}`);
      assembledParts.push(partRes.body as Buffer);
    }

    const assembledBuf = Buffer.concat(assembledParts);
    expect(assembledBuf.equals(directBuf)).toBe(true);

    const zip = await JSZip.loadAsync(assembledBuf);
    expect(zip.file('SHA256SUMS')).not.toBeNull();
    for (const lang of ['en', 'ar', 'hi', 'ja']) {
      expect(zip.file(`vol1-${lang}-pages-observed-small-seed42/book-${lang}.rtf`)).not.toBeNull();
      expect(zip.file(`vol1-${lang}-pages-observed-small-seed42/manifest.json`)).not.toBeNull();
    }

    // Invalid range returns 416
    await request(app)
      .get(stagedRes.body.downloadUrl)
      .set('Range', `bytes=${total + 10}-${total + 20}`)
      .expect(416);
  }, 30_000);

  it('GET /api/v1/producers exposes seeded-mole as exclusive and POST /api/v1/manuscript/export enforces exclusivity and ~120k full expansion', async () => {
    const prodRes = await request(app).get('/api/v1/producers').expect(200);
    const mole = (prodRes.body.traps as Array<{ id: string; exclusive?: boolean }>).find(
      (t) => t.id === 'seeded-mole'
    );
    expect(mole).toBeDefined();
    expect(mole?.exclusive).toBe(true);

    const exportRes = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        languages: ['en'],
        producer: 'reference',
        traps: ['seeded-mole', 'preface-first'],
        size: 'full',
        seed: 42,
        formats: ['txt', 'docx'],
        responseType: 'json',
      })
      .expect(200);

    expect(exportRes.body.books).toHaveLength(1);
    const manifest = exportRes.body.books[0].manifest;
    expect(manifest.traps).toEqual(['seeded-mole']);
    expect(manifest.title).toBe('THE GLASS HARBOR');
    expect(manifest.expectedChapterCount).toBe(30);
    expect(manifest.totals.words).toBeGreaterThanOrEqual(118_000);
    expect(manifest.totals.words).toBeLessThanOrEqual(126_000);
  }, 30_000);

  it('GET /api/v1/producers exposes legacyFontCatalog (Shree-Lipi 7 and 4-6 separate tables, UNVERIFIED) and POST /api/v1/manuscript/export supports legacy-font-encoding', async () => {
    const prodRes = await request(app).get('/api/v1/producers').expect(200);
    const catalog = prodRes.body.legacyFontCatalog as Array<{
      tableId: string;
      fontFamily: string;
      version: string;
      defaultFontName: string;
      verificationStatus: string;
    }>;
    expect(Array.isArray(catalog)).toBe(true);
    const v7 = catalog.find((c) => c.fontFamily === 'shreelipi' && c.version === '7');
    const v46 = catalog.find((c) => c.fontFamily === 'shreelipi' && c.version === '4-6');
    expect(v7).toBeDefined();
    expect(v46).toBeDefined();
    expect(v7?.defaultFontName).toBe('SHREE-DEV7-0714');
    expect(v46?.defaultFontName).toBe('SHREE-DEV-0708');
    expect(v7?.tableId).not.toBe(v46?.tableId);
    expect(v7?.verificationStatus).toBe('unverified');
    expect(v46?.verificationStatus).toBe('unverified');

    const resV7 = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        languages: ['mr'],
        producer: 'reference',
        traps: ['legacy-font-encoding'],
        legacyFont: {
          fontFamily: 'shreelipi',
          version: '7',
          language: 'mr',
          fontName: 'SHREE-DEV7-0714',
        },
        size: 'small',
        seed: 42,
        formats: ['docx', 'rtf', 'txt'],
        responseType: 'json',
      })
      .expect(200);

    const m7 = resV7.body.books[0].manifest;
    expect(m7.traps).toEqual(['legacy-font-encoding']);
    expect(m7.title).toMatch(/[\u0900-\u097F]/);
    expect(m7.legacyFontEncoding).toMatchObject({
      fontFamily: 'shreelipi',
      version: '7',
      language: 'mr',
      fontName: 'SHREE-DEV7-0714',
      tableId: 'shreelipi-7-devanagari',
      verificationStatus: 'unverified',
    });

    const resV46 = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        languages: ['mr'],
        producer: 'reference',
        traps: ['legacy-font-encoding'],
        legacyFont: {
          fontFamily: 'shreelipi',
          version: '4-6',
          language: 'mr',
        },
        size: 'small',
        seed: 42,
        formats: ['txt'],
        responseType: 'json',
      })
      .expect(200);

    const m46 = resV46.body.books[0].manifest;
    expect(m46.legacyFontEncoding).toMatchObject({
      fontFamily: 'shreelipi',
      version: '4-6',
      language: 'mr',
      fontName: 'SHREE-DEV-0708',
      tableId: 'shreelipi-4-6-devanagari',
      verificationStatus: 'unverified',
    });
    expect(m46.files.find((f: { format: string }) => f.format === 'txt').sha256).not.toBe(
      m7.files.find((f: { format: string }) => f.format === 'txt').sha256
    );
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
