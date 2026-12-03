import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { emitFullEpubBlob } from '../../src/engine/emitters/epubEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('EPUB 3.0 emitter', () => {
  it('creates a valid EPUB 3.0 archive with OEBPS/images/*.jpg and OPF manifest', async () => {
    const doc = createFixtureDocument('en');
    const bytes = await emitFullEpubBlob(doc);
    const zip = await JSZip.loadAsync(bytes);

    const mimetype = await zip.file('mimetype')!.async('string');
    expect(mimetype).toBe('application/epub+zip');

    const epubImages = Object.keys(zip.files).filter((name) =>
      /^OEBPS\/images\/.+\.jpg$/i.test(name)
    );
    expect(epubImages.length).toBeGreaterThanOrEqual(5);
    expect(zip.file('OEBPS/images/plate-01.jpg')).not.toBeNull();

    const opf = await zip.file('OEBPS/content.opf')!.async('string');
    expect(opf).toContain(doc.metadata.title);
    expect(opf).toContain('images/plate-01.jpg');
  });

  it.each([
    ['ar', 'ar-SA'],
    ['he', 'he-IL'],
    ['fa', 'fa-IR'],
  ] as const)(
    'emits dir="rtl" and BCP-47 %s across XHTML and OPF spine for %s',
    async (lang, expectedBcp47) => {
      const doc = createFixtureDocument(lang);
      const bytes = await emitFullEpubBlob(doc);
      const zip = await JSZip.loadAsync(bytes);

      const opf = await zip.file('OEBPS/content.opf')!.async('string');
      expect(opf).toContain(`<dc:language>${expectedBcp47}</dc:language>`);
      expect(opf).toContain('page-progression-direction="rtl"');

      const titleXhtml = await zip.file('OEBPS/chapters/title.xhtml')!.async('string');
      expect(titleXhtml).toContain(`xml:lang="${expectedBcp47}" lang="${expectedBcp47}" dir="rtl"`);
      expect(titleXhtml).toContain(doc.metadata.title);

      const navXhtml = await zip.file('OEBPS/nav.xhtml')!.async('string');
      expect(navXhtml).toContain(`xml:lang="${expectedBcp47}" lang="${expectedBcp47}" dir="rtl"`);
    }
  );
});
