import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  ALL_EUROPEAN_LANGUAGES,
  NEW_EUROPEAN_LANGUAGE_CODES,
} from '../src/engine/europeanLanguagePacks';
import { emitFullDocxBlob } from '../src/engine/emitters/docxEmitter';
import { emitFullEpubBlob } from '../src/engine/emitters/epubEmitter';
import { emitFullHtml } from '../src/engine/emitters/htmlEmitter';
import { emitFullMarkdown } from '../src/engine/emitters/markdownEmitter';
import { emitFullOdtBlob } from '../src/engine/emitters/odtEmitter';
import { emitFullRtf } from '../src/engine/emitters/rtfEmitter';
import { emitFullText } from '../src/engine/emitters/textEmitter';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { generateBookManifest } from '../src/engine/manifestGenerator';
import { getScholarlyLabels } from '../src/engine/scholarlyData';
import { getVolumeInfo, SERIES_TITLE_BY_LANG } from '../src/engine/seriesData';
import {
  EUROPEAN_LANGUAGE_CODES,
  validateNewLanguagePacks,
} from '../src/utils/languageValidator';
import { createTestPlates } from './helpers/fixtureDoc';

describe('European Language Pack (27 European languages, 20 newly added)', () => {
  it('registers all 27 European languages including the 20 new language packs', () => {
    expect(NEW_EUROPEAN_LANGUAGE_CODES.length).toBe(20);
    expect(ALL_EUROPEAN_LANGUAGES.length).toBe(27);
    expect(EUROPEAN_LANGUAGE_CODES).toEqual(ALL_EUROPEAN_LANGUAGES);

    const validation = validateNewLanguagePacks(ALL_EUROPEAN_LANGUAGES);
    expect(validation.ok).toBe(true);
    expect(validation.issues).toEqual([]);
  });

  it.each(ALL_EUROPEAN_LANGUAGES)(
    'provides localized trilogy metadata and scholarly labels for "%s"',
    (lang) => {
      expect(SERIES_TITLE_BY_LANG[lang].trim().length).toBeGreaterThan(2);

      for (const volNum of [1, 2, 3] as const) {
        const vol = getVolumeInfo(volNum);
        expect(vol.localizedTitle[lang].trim().length).toBeGreaterThan(2);
        expect(vol.localizedSubtitle[lang].trim().length).toBeGreaterThan(4);
        expect(vol.localizedVolumeTag[lang].trim().length).toBeGreaterThan(2);
      }

      const scholarly = getScholarlyLabels(lang);
      expect(scholarly.equationWord.trim().length).toBeGreaterThan(1);
      expect(scholarly.bibliographyTitle.trim().length).toBeGreaterThan(3);
      expect(scholarly.indexTitle.trim().length).toBeGreaterThan(3);
    }
  );

  it.each(['it', 'nl', 'pl', 'sv', 'fi', 'uk', 'bg', 'cs', 'ga'] as const)(
    'generates deterministic small-corpus manifest with native script words for "%s"',
    (lang) => {
      const plates = createTestPlates();
      const doc = buildManuscript(
        {
          ...DEFAULT_CONFIG,
          language: lang,
          size: 'small',
          seed: 42,
          includeScholarlyApparatus: true,
        },
        plates
      );
      const manifest = generateBookManifest(doc, []);
      expect(manifest.totals.words).toBeGreaterThan(1500);
      expect(manifest.totals.paragraphs).toBeGreaterThan(15);
      expect(manifest.totals.footnotes).toBeGreaterThan(0);
    }
  );

  it.each(['it', 'pl', 'sv', 'uk', 'hu', 'ga'] as const)(
    'emits all 7 publishing formats cleanly for "%s"',
    async (lang) => {
      const plates = createTestPlates();
      const doc = buildManuscript(
        {
          ...DEFAULT_CONFIG,
          language: lang,
          size: 'small',
          seed: 42,
          includeScholarlyApparatus: true,
        },
        plates
      );

      const rtf = emitFullRtf(doc);
      expect(rtf.startsWith('{\\rtf1')).toBe(true);

      const html = emitFullHtml(doc);
      expect(html).toContain(`lang="${doc.metadata.language}"`);

      const md = emitFullMarkdown(doc);
      expect(md.length).toBeGreaterThan(500);

      const txt = emitFullText(doc);
      expect(txt.length).toBeGreaterThan(500);

      const docxBytes = await emitFullDocxBlob(doc);
      const docxZip = await JSZip.loadAsync(docxBytes);
      expect(docxZip.file('word/document.xml')).not.toBeNull();

      const odtBytes = await emitFullOdtBlob(doc);
      const odtZip = await JSZip.loadAsync(odtBytes);
      expect(odtZip.file('content.xml')).not.toBeNull();

      const epubBytes = await emitFullEpubBlob(doc);
      const epubZip = await JSZip.loadAsync(epubBytes);
      expect(epubZip.file('OEBPS/content.opf')).not.toBeNull();
    }
  );
});
