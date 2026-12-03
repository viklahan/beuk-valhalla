import { describe, expect, it } from 'vitest';
import { getLanguagePack } from '../src/engine/languagePacks';
import { ALL_MANUSCRIPT_LANGUAGES } from '../src/types/manuscript';
import {
  assertLanguagePacksValid,
  LanguagePackValidationError,
  NEW_LANGUAGE_CODES,
  validateLanguagePack,
  validateNewLanguagePacks,
} from '../src/utils/languageValidator';

describe('languageValidator', () => {
  it('validates all 8 new language packs (ko, he, fa, th, vi, bn, el, pt) with zero issues', () => {
    expect(NEW_LANGUAGE_CODES).toEqual(['ko', 'he', 'fa', 'th', 'vi', 'bn', 'el', 'pt']);

    const result = validateNewLanguagePacks();
    expect(result.ok).toBe(true);
    expect(result.checkedLanguages).toEqual(NEW_LANGUAGE_CODES);
    expect(result.issues).toEqual([]);
    expect(() => assertLanguagePacksValid()).not.toThrow();
  });

  it('validates every ManuscriptLanguage pack cleanly when passed ALL_MANUSCRIPT_LANGUAGES', () => {
    const result = validateNewLanguagePacks(ALL_MANUSCRIPT_LANGUAGES);
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('reports missing top-level, nested, chapter, and plate caption fields', () => {
    const koPack = getLanguagePack('ko');
    const brokenPack = {
      ...koPack,
      frontMatterTitle: '',
      reportLabels: {
        ...koPack.reportLabels,
        redaction: undefined,
      },
      tableCopy: {
        ...koPack.tableCopy,
        headers: ['A', 'B'],
      },
      chapters: koPack.chapters.map((ch, idx) =>
        idx === 0 ? { ...ch, openingRest: '   ' } : ch
      ),
      plateCaptions: {
        ...koPack.plateCaptions,
        'plate-03': undefined,
      },
    };

    const issues = validateLanguagePack('ko', brokenPack);
    const fields = issues.map((i) => i.field);

    expect(fields).toContain('frontMatterTitle');
    expect(fields).toContain('reportLabels.redaction');
    expect(fields).toContain('tableCopy.headers');
    expect(fields).toContain('chapters[0].openingRest');
    expect(fields).toContain('plateCaptions.plate-03');
  });

  it('throws LanguagePackValidationError when pack metadata mismatches language code, BCP-47, or direction', () => {
    const hePack = getLanguagePack('he');
    const mismatched = {
      ...hePack,
      metadata: {
        ...hePack.metadata,
        languageCode: 'ar',
        language: 'en-US',
        direction: 'ltr',
      },
    };

    const issues = validateLanguagePack('he', mismatched);
    expect(issues.some((i) => i.field === 'metadata.languageCode')).toBe(true);
    expect(issues.some((i) => i.field === 'metadata.language')).toBe(true);
    expect(issues.some((i) => i.field === 'metadata.direction')).toBe(true);

    const err = new LanguagePackValidationError(issues);
    expect(err.name).toBe('LanguagePackValidationError');
    expect(err.message).toContain('[he] metadata.languageCode');
    expect(err.message).toContain('[he] metadata.language');
  });
});
