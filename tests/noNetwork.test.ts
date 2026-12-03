import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseCanonMarkdown, verifyCanonAgeMath } from '../src/engine/canonParser';
import { DEFAULT_CANON_MD } from '../src/engine/canonSource';
import { generateCorpusBook, packageCorpusZip } from '../src/engine/corpusGenerator';
import { loadNodePlates } from '../src/engine/nodePlates';

describe('Zero outbound network guarantee', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never opens a socket or calls fetch/http/https during corpus generation, ZIP packaging, or canon validation', async () => {
    const netConnectSpy = vi
      .spyOn(net.Socket.prototype, 'connect')
      .mockImplementation(() => {
        throw new Error('Forbidden network socket connect attempt detected');
      });
    const httpReqSpy = vi.spyOn(http, 'request').mockImplementation(() => {
      throw new Error('Forbidden http.request attempt detected');
    });
    const httpsReqSpy = vi.spyOn(https, 'request').mockImplementation(() => {
      throw new Error('Forbidden https.request attempt detected');
    });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      throw new Error('Forbidden fetch() attempt detected');
    });

    const plates = loadNodePlates('small');
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      volumeNumber: 1,
      plates,
    });
    const zipBytes = await packageCorpusZip([book]);
    const canon = parseCanonMarkdown(DEFAULT_CANON_MD);
    const report = verifyCanonAgeMath(canon, book.document);

    expect(book.artifacts.length).toBeGreaterThanOrEqual(7);
    expect(zipBytes.byteLength).toBeGreaterThan(1000);
    expect(report.isConsistent).toBe(true);
    expect(report.errorCount).toBe(0);

    expect(netConnectSpy).not.toHaveBeenCalled();
    expect(httpReqSpy).not.toHaveBeenCalled();
    expect(httpsReqSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  }, 30_000);
});
