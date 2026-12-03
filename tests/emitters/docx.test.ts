import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { emitFullDocxBlob } from '../../src/engine/emitters/docxEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('DOCX emitter', () => {
  it('creates a valid OOXML package with word/media/*.jpg plates and Beuk - Valhalla metadata', async () => {
    const doc = createFixtureDocument('en');
    const bytes = await emitFullDocxBlob(doc);
    const zip = await JSZip.loadAsync(bytes);

    expect(zip.file('[Content_Types].xml')).not.toBeNull();
    expect(zip.file('word/document.xml')).not.toBeNull();
    expect(zip.file('word/media/plate-01.jpg')).not.toBeNull();

    const mediaJpgs = Object.keys(zip.files).filter((name) =>
      /^word\/media\/.+\.jpg$/i.test(name)
    );
    expect(mediaJpgs.length).toBeGreaterThanOrEqual(5);

    const coreXml = await zip.file('docProps/core.xml')!.async('string');
    expect(coreXml).toContain('Beuk - Valhalla');
    expect(coreXml).toContain(doc.metadata.title);

    const documentXml = await zip.file('word/document.xml')!.async('string');
    expect(documentXml).toContain(doc.metadata.title);
  });

  it.each([
    ['ar', 'ar-SA'],
    ['he', 'he-IL'],
    ['fa', 'fa-IR'],
  ] as const)(
    'emits <w:bidi/> and BCP-47 %s across DOCX XML parts for %s',
    async (lang, expectedBcp47) => {
      const doc = createFixtureDocument(lang);
      const bytes = await emitFullDocxBlob(doc);
      const zip = await JSZip.loadAsync(bytes);

      const coreXml = await zip.file('docProps/core.xml')!.async('string');
      expect(coreXml).toContain(`<dc:language>${expectedBcp47}</dc:language>`);

      const stylesXml = await zip.file('word/styles.xml')!.async('string');
      expect(stylesXml).toContain(`w:bidi="${expectedBcp47}"`);
      expect(stylesXml).toContain('<w:bidi/>');

      const documentXml = await zip.file('word/document.xml')!.async('string');
      expect(documentXml).toContain('<w:bidi/>');
      expect(documentXml).toContain(doc.metadata.title);

      const footnotesXml = await zip.file('word/footnotes.xml')!.async('string');
      expect(footnotesXml).toContain('<w:bidi/>');
    }
  );
});
