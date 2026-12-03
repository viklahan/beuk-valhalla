import { describe, expect, it } from 'vitest';
import { emitChapterHtmlPreview, emitFullHtml } from '../../src/engine/emitters/htmlEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('HTML emitter', () => {
  it('emits standalone HTML5 with base64 JPEG plates and LTR direction', () => {
    const doc = createFixtureDocument('en');
    const html = emitFullHtml(doc);

    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('lang="en-US" dir="ltr"');
    expect(html).toContain('data:image/jpeg;base64,');
    expect(html).toContain(doc.metadata.title);
  });

  it.each([
    ['ar', 'ar-SA'],
    ['he', 'he-IL'],
    ['fa', 'fa-IR'],
  ] as const)('emits dir="rtl" and BCP-47 %s for %s', (lang, expectedBcp47) => {
    const doc = createFixtureDocument(lang);
    const html = emitFullHtml(doc);
    const preview = emitChapterHtmlPreview(doc.sections[0], doc);

    expect(html).toContain(`lang="${expectedBcp47}" dir="rtl"`);
    expect(preview).toContain(`lang="${expectedBcp47}" dir="rtl"`);
    expect(html).toContain(doc.metadata.title);
  });
});
