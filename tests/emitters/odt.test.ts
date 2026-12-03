import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { emitFullOdtBlob } from '../../src/engine/emitters/odtEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('ODT emitter', () => {
  it('creates a valid ODF 1.3 package with Pictures/*.jpg plates and Beuk - Valhalla metadata', async () => {
    const doc = createFixtureDocument('en');
    const bytes = await emitFullOdtBlob(doc);
    const zip = await JSZip.loadAsync(bytes);

    const mimetype = await zip.file('mimetype')!.async('string');
    expect(mimetype).toBe('application/vnd.oasis.opendocument.text');

    const picturesJpgs = Object.keys(zip.files).filter((name) => /^Pictures\/.+\.jpg$/i.test(name));
    expect(picturesJpgs.length).toBeGreaterThanOrEqual(5);
    expect(zip.file('Pictures/plate-01.jpg')).not.toBeNull();

    const metaXml = await zip.file('meta.xml')!.async('string');
    expect(metaXml).toContain('Beuk - Valhalla');
    expect(metaXml).not.toContain(['Folio', 'Forge'].join(''));

    const contentXml = await zip.file('content.xml')!.async('string');
    expect(contentXml).toContain(doc.metadata.title);
  });

  it.each([
    ['ar', 'ar-SA', 'ar', 'SA'],
    ['he', 'he-IL', 'he', 'IL'],
    ['fa', 'fa-IR', 'fa', 'IR'],
  ] as const)(
    'emits rl-tb writing-mode and BCP-47 %s across meta.xml, styles.xml, and content.xml for %s',
    async (lang, expectedBcp47, langSubtag, countrySubtag) => {
      const doc = createFixtureDocument(lang);
      const bytes = await emitFullOdtBlob(doc);
      const zip = await JSZip.loadAsync(bytes);

      const metaXml = await zip.file('meta.xml')!.async('string');
      expect(metaXml).toContain(`<dc:language>${expectedBcp47}</dc:language>`);

      const stylesXml = await zip.file('styles.xml')!.async('string');
      expect(stylesXml).toContain('style:writing-mode="rl-tb"');
      expect(stylesXml).toContain(`fo:language="${langSubtag}"`);
      expect(stylesXml).toContain(`fo:country="${countrySubtag}"`);

      const contentXml = await zip.file('content.xml')!.async('string');
      expect(contentXml).toContain('style:writing-mode="rl-tb"');
      expect(contentXml).toContain(doc.metadata.title);
    }
  );
});
