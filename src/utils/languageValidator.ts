import { ALL_EUROPEAN_LANGUAGES } from '../engine/europeanLanguagePacks';
import { ALL_INDIAN_SCHEDULED_LANGUAGES } from '../engine/indianLanguagePacks';
import {
  getLanguagePack,
  LANGUAGE_OPTIONS,
  type LanguageStrings,
  type LocalizedChapterOverride,
} from '../engine/languagePacks';
import type { ManuscriptLanguage } from '../types/manuscript';

export const NEW_LANGUAGE_CODES: readonly ManuscriptLanguage[] = [
  'ko',
  'he',
  'fa',
  'th',
  'vi',
  'bn',
  'el',
  'pt',
] as const;

export const INDIAN_LANGUAGE_CODES: readonly ManuscriptLanguage[] =
  ALL_INDIAN_SCHEDULED_LANGUAGES;

export const EUROPEAN_LANGUAGE_CODES: readonly ManuscriptLanguage[] =
  ALL_EUROPEAN_LANGUAGES;

const REQUIRED_CHAPTER_KEYS: readonly (keyof LocalizedChapterOverride)[] = [
  'title',
  'dateline',
  'location',
  'artifact',
  'transitDetail',
  'leadIn',
  'openingRest',
];

const REQUIRED_PLATE_IDS = ['plate-01', 'plate-02', 'plate-03', 'plate-04', 'plate-05'] as const;

export interface LanguagePackValidationIssue {
  language: ManuscriptLanguage;
  field: string;
  message: string;
}

export interface LanguagePackValidationResult {
  ok: boolean;
  checkedLanguages: ManuscriptLanguage[];
  issues: LanguagePackValidationIssue[];
}

export class LanguagePackValidationError extends Error {
  readonly issues: LanguagePackValidationIssue[];

  constructor(issues: LanguagePackValidationIssue[]) {
    const details = issues
      .map((issue) => `[${issue.language}] ${issue.field}: ${issue.message}`)
      .join('\n- ');
    super(`Language pack validation failed (${issues.length} issue(s)):\n- ${details}`);
    this.name = 'LanguagePackValidationError';
    this.issues = issues;
  }
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function validateAgainstTemplate(
  lang: ManuscriptLanguage,
  prefix: string,
  actual: unknown,
  template: unknown,
  issues: LanguagePackValidationIssue[]
): void {
  if (actual === undefined || actual === null) {
    issues.push({ language: lang, field: prefix, message: 'missing required field' });
    return;
  }

  if (typeof template === 'string') {
    if (!isNonEmptyString(actual)) {
      issues.push({
        language: lang,
        field: prefix,
        message: 'expected a non-empty string',
      });
    }
    return;
  }

  if (typeof template === 'function') {
    if (typeof actual !== 'function') {
      issues.push({
        language: lang,
        field: prefix,
        message: `expected a function, received ${typeof actual}`,
      });
    }
    return;
  }

  if (Array.isArray(template)) {
    if (!Array.isArray(actual)) {
      issues.push({
        language: lang,
        field: prefix,
        message: `expected an array, received ${typeof actual}`,
      });
      return;
    }
    if (template.length > 0 && actual.length === 0) {
      issues.push({
        language: lang,
        field: prefix,
        message: 'expected a non-empty array',
      });
      return;
    }
    if (template.every((item) => typeof item === 'string')) {
      if (prefix === 'rosterHeaders' || prefix === 'appendixATableHeaders' || prefix === 'tableCopy.headers') {
        if (actual.length !== 4) {
          issues.push({
            language: lang,
            field: prefix,
            message: `expected 4 tuple entries, received ${actual.length}`,
          });
        }
      } else if (prefix === 'tableCopy.nestedHeaders' && actual.length !== 2) {
        issues.push({
          language: lang,
          field: prefix,
          message: `expected 2 tuple entries, received ${actual.length}`,
        });
      }
      actual.forEach((item, idx) => {
        if (!isNonEmptyString(item)) {
          issues.push({
            language: lang,
            field: `${prefix}[${idx}]`,
            message: 'expected a non-empty string',
          });
        }
      });
    } else if (template.every((item) => typeof item === 'function')) {
      actual.forEach((item, idx) => {
        if (typeof item !== 'function') {
          issues.push({
            language: lang,
            field: `${prefix}[${idx}]`,
            message: `expected a function, received ${typeof item}`,
          });
        }
      });
    }
    return;
  }

  if (isPlainObject(template)) {
    if (!isPlainObject(actual)) {
      issues.push({
        language: lang,
        field: prefix,
        message: `expected an object, received ${typeof actual}`,
      });
      return;
    }

    for (const key of Object.keys(template)) {
      const nextPath = prefix ? `${prefix}.${key}` : key;
      validateAgainstTemplate(lang, nextPath, actual[key], template[key], issues);
    }
  }
}

/**
 * Validates a single language pack at runtime against the base English LanguageStrings reference.
 */
export function validateLanguagePack(
  lang: ManuscriptLanguage,
  pack: unknown,
  basePack: LanguageStrings = getLanguagePack('en')
): LanguagePackValidationIssue[] {
  const issues: LanguagePackValidationIssue[] = [];

  if (!isPlainObject(pack)) {
    issues.push({
      language: lang,
      field: '<root>',
      message: 'language pack is missing or not an object',
    });
    return issues;
  }

  for (const key of Object.keys(basePack) as (keyof LanguageStrings)[]) {
    if (key === 'chapters') {
      const chapters = pack.chapters;
      if (!Array.isArray(chapters) || chapters.length !== 12) {
        issues.push({
          language: lang,
          field: 'chapters',
          message: `expected 12 chapter entries, received ${Array.isArray(chapters) ? chapters.length : typeof chapters}`,
        });
      } else {
        chapters.forEach((ch, idx) => {
          if (!isPlainObject(ch)) {
            issues.push({
              language: lang,
              field: `chapters[${idx}]`,
              message: 'expected chapter override object',
            });
            return;
          }
          for (const chKey of REQUIRED_CHAPTER_KEYS) {
            if (!isNonEmptyString(ch[chKey])) {
              issues.push({
                language: lang,
                field: `chapters[${idx}].${chKey}`,
                message: 'missing or empty required chapter string',
              });
            }
          }
        });
      }
      continue;
    }

    if (key === 'plateCaptions') {
      const captions = pack.plateCaptions;
      if (!isPlainObject(captions)) {
        issues.push({
          language: lang,
          field: 'plateCaptions',
          message: 'expected plateCaptions record object',
        });
      } else if (lang !== 'en') {
        for (const plateId of REQUIRED_PLATE_IDS) {
          const entry = captions[plateId];
          if (!isPlainObject(entry)) {
            issues.push({
              language: lang,
              field: `plateCaptions.${plateId}`,
              message: 'missing localized plate caption entry',
            });
            continue;
          }
          if (!isNonEmptyString(entry.title)) {
            issues.push({
              language: lang,
              field: `plateCaptions.${plateId}.title`,
              message: 'missing or empty plate title',
            });
          }
          if (!isNonEmptyString(entry.caption)) {
            issues.push({
              language: lang,
              field: `plateCaptions.${plateId}.caption`,
              message: 'missing or empty plate caption',
            });
          }
        }
      }
      continue;
    }

    validateAgainstTemplate(lang, key, pack[key], basePack[key], issues);
  }

  // Verify metadata consistency and LANGUAGE_OPTIONS registration
  if (isPlainObject(pack.metadata)) {
    if (pack.metadata.languageCode !== lang) {
      issues.push({
        language: lang,
        field: 'metadata.languageCode',
        message: `expected "${lang}", received "${String(pack.metadata.languageCode)}"`,
      });
    }
    if (pack.metadata.direction !== 'ltr' && pack.metadata.direction !== 'rtl') {
      issues.push({
        language: lang,
        field: 'metadata.direction',
        message: `expected "ltr" or "rtl", received "${String(pack.metadata.direction)}"`,
      });
    }
  }

  const opt = LANGUAGE_OPTIONS.find((item) => item.code === lang);
  if (!opt) {
    issues.push({
      language: lang,
      field: 'LANGUAGE_OPTIONS',
      message: `language "${lang}" is not registered in LANGUAGE_OPTIONS`,
    });
  } else if (isPlainObject(pack.metadata)) {
    if (pack.metadata.direction !== opt.direction) {
      issues.push({
        language: lang,
        field: 'metadata.direction',
        message: `direction "${String(pack.metadata.direction)}" does not match LANGUAGE_OPTIONS direction "${opt.direction}"`,
      });
    }
    if (pack.metadata.language !== opt.bcp47) {
      issues.push({
        language: lang,
        field: 'metadata.language',
        message: `BCP-47 tag "${String(pack.metadata.language)}" does not match LANGUAGE_OPTIONS bcp47 "${opt.bcp47}"`,
      });
    }
  }

  return issues;
}

/**
 * Validates the 8 extended language packs (ko, he, fa, th, vi, bn, el, pt) — or a custom list —
 * against the base LanguageStrings interface.
 */
export function validateNewLanguagePacks(
  languages: readonly ManuscriptLanguage[] = NEW_LANGUAGE_CODES
): LanguagePackValidationResult {
  const basePack = getLanguagePack('en');
  const issues: LanguagePackValidationIssue[] = [];

  for (const lang of languages) {
    try {
      const pack = getLanguagePack(lang);
      issues.push(...validateLanguagePack(lang, pack, basePack));
    } catch (err) {
      issues.push({
        language: lang,
        field: '<lookup>',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    ok: issues.length === 0,
    checkedLanguages: [...languages],
    issues,
  };
}

/**
 * Startup assertion that throws LanguagePackValidationError if any validated pack has missing or invalid fields.
 */
export function assertLanguagePacksValid(
  languages: readonly ManuscriptLanguage[] = NEW_LANGUAGE_CODES
): void {
  const result = validateNewLanguagePacks(languages);
  if (!result.ok) {
    throw new LanguagePackValidationError(result.issues);
  }
}
