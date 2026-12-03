import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { emitFullDocxBlob } from '../src/engine/emitters/docxEmitter';
import { emitFullEpubBlob } from '../src/engine/emitters/epubEmitter';
import { emitFullHtml } from '../src/engine/emitters/htmlEmitter';
import { emitFullMarkdown } from '../src/engine/emitters/markdownEmitter';
import { emitFullOdtBlob } from '../src/engine/emitters/odtEmitter';
import { emitFullRtf } from '../src/engine/emitters/rtfEmitter';
import { emitFullText } from '../src/engine/emitters/textEmitter';
import {
  ALL_INDIAN_SCHEDULED_LANGUAGES,
  NEW_INDIAN_LANGUAGE_CODES,
} from '../src/engine/indianLanguagePacks';
import { getLanguageOption, getLanguagePack } from '../src/engine/languagePacks';
import { computeFleschKincaid } from '../src/engine/readability';
import { getVolumeInfo, SERIES_TITLE_BY_LANG } from '../src/engine/seriesData';
import type { ManuscriptLanguage } from '../src/types/manuscript';
import {
  INDIAN_LANGUAGE_CODES,
  validateNewLanguagePacks,
} from '../src/utils/languageValidator';
import { createFixtureDocument } from './helpers/fixtureDoc';

const INDIAN_RTL_LANGUAGES: readonly ManuscriptLanguage[] = ['ur', 'ks', 'sd'] as const;

describe('All 22 Eighth Schedule Indian Language Packs', () => {
  it('registers all 22 Eighth Schedule Indian languages (3 existing + 19 new)', () => {
    expect(ALL_INDIAN_SCHEDULED_LANGUAGES).toHaveLength(22);
    expect(NEW_INDIAN_LANGUAGE_CODES).toHaveLength(19);
    expect(INDIAN_LANGUAGE_CODES).toEqual(ALL_INDIAN_SCHEDULED_LANGUAGES);

    const validation = validateNewLanguagePacks(ALL_INDIAN_SCHEDULED_LANGUAGES);
    expect(validation.issues).toEqual([]);
    expect(validation.ok).toBe(true);
  });

  it.each(ALL_INDIAN_SCHEDULED_LANGUAGES)(
    'registers series titles, Volume I-III metadata, and drop-cap suppression for "%s"',
    (lang: ManuscriptLanguage) => {
      const opt = getLanguageOption(lang);
      expect(opt.disableDropCapFloat).toBe(true);
      expect(SERIES_TITLE_BY_LANG[lang]?.trim().length).toBeGreaterThan(0);

      for (const volNum of [1, 2, 3] as const) {
        const vol = getVolumeInfo(volNum);
        expect(vol.localizedTitle[lang]?.trim().length).toBeGreaterThan(0);
        expect(vol.localizedSubtitle[lang]?.trim().length).toBeGreaterThan(0);
        expect(vol.localizedVolumeTag[lang]?.trim().length).toBeGreaterThan(0);
      }

      const pack = getLanguagePack(lang);
      expect(pack.metadata.languageCode).toBe(lang);
      expect(pack.metadata.direction).toBe(opt.direction);
    }
  );

  it.each(INDIAN_RTL_LANGUAGES)(
    'emits full RTL directives across all 7 emitters for Indian RTL language "%s"',
    async (lang: ManuscriptLanguage) => {
      const opt = getLanguageOption(lang);
      expect(opt.direction).toBe('rtl');

      const doc = createFixtureDocument(lang, true);
      expect(doc.metadata.direction).toBe('rtl');

      const html = emitFullHtml(doc);
      expect(html).toContain(`lang="${opt.bcp47}" dir="rtl"`);

      const rtf = emitFullRtf(doc);
      expect(rtf).toContain('\\rtldoc');
      expect(rtf).toContain('\\rtlpar');

      const md = emitFullMarkdown(doc);
      expect(md).toContain('dir: "rtl"');
      expect(md).toContain(`<div dir="rtl" lang="${opt.bcp47}">`);

      const txt = emitFullText(doc);
      expect(txt).toContain('Direction: RTL');

      const docxBytes = await emitFullDocxBlob(doc);
      const docxZip = await JSZip.loadAsync(docxBytes);
      const docxXml = await docxZip.file('word/document.xml')!.async('string');
      expect(docxXml).toContain('<w:bidi/>');

      const odtBytes = await emitFullOdtBlob(doc);
      const odtZip = await JSZip.loadAsync(odtBytes);
      const odtStyles = await odtZip.file('styles.xml')!.async('string');
      expect(odtStyles).toContain('style:writing-mode="rl-tb"');

      const epubBytes = await emitFullEpubBlob(doc);
      const epubZip = await JSZip.loadAsync(epubBytes);
      const opf = await epubZip.file('OEBPS/content.opf')!.async('string');
      expect(opf).toContain('page-progression-direction="rtl"');
    }
  );

  it('computes positive readability metrics for unique Indian scripts (Meetei Mayek, Ol Chiki, Dravidian, Gurmukhi, Odia)', () => {
    const sampleLangs: ManuscriptLanguage[] = ['ta', 'te', 'kn', 'ml', 'gu', 'pa', 'or', 'as', 'sa', 'mni', 'sat'];
    for (const lang of sampleLangs) {
      const doc = createFixtureDocument(lang, true);
      const metrics = computeFleschKincaid(doc.sections, lang);
      expect(metrics.wordsAnalyzed).toBeGreaterThan(0);
      expect(metrics.sentencesAnalyzed).toBeGreaterThan(0);
      expect(metrics.avgSyllablesPerWord).toBeGreaterThan(0);
    }
  });
});
