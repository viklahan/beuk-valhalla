import { describe, expect, it } from 'vitest';
import { emitFullRtf, encodeRtfText } from '../../src/engine/emitters/rtfEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('RTF emitter', () => {
  it('emits valid RTF 1.9 structure with \\jpegblip binary plates and Beuk - Valhalla branding', () => {
    const doc = createFixtureDocument('en');
    const rtf = emitFullRtf(doc);

    expect(rtf.startsWith('{\\rtf1\\ansi')).toBe(true);
    expect(rtf.trim().endsWith('}')).toBe(true);
    expect(rtf).toContain('\\jpegblip');
    expect(rtf).toContain('ffd8ffe0');
    expect(rtf).toContain('Beuk - Valhalla');
    expect(rtf).not.toContain(['Folio', 'Forge'].join(''));
    expect(rtf).toContain(encodeRtfText(doc.metadata.title));
  });

  it.each([
    ['ar', 1025, 'ar-SA'],
    ['he', 1037, 'he-IL'],
    ['fa', 1065, 'fa-IR'],
  ] as const)(
    'emits RTL markers (\\rtldoc, \\rtlsect, \\rtlpar), LCID %i, and BCP-47 %s for %s',
    (lang, expectedLcid, expectedBcp47) => {
      const doc = createFixtureDocument(lang);
      const rtf = emitFullRtf(doc);

      expect(rtf).toContain(`\\deflang${expectedLcid}`);
      expect(rtf).toContain(expectedBcp47);
      expect(rtf).toContain('\\rtldoc');
      expect(rtf).toContain('\\rtlsect');
      expect(rtf).toContain('\\rtlpar');
      expect(rtf).toContain(encodeRtfText(doc.metadata.title));
    }
  );
});
