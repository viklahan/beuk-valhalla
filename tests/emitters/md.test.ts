import { describe, expect, it } from 'vitest';
import { emitFullMarkdown } from '../../src/engine/emitters/markdownEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('Markdown emitter', () => {
  it('emits YAML frontmatter, plate links, equations, and footnotes', () => {
    const doc = createFixtureDocument('en');
    const md = emitFullMarkdown(doc);

    expect(md.startsWith('---\n')).toBe(true);
    expect(md).toContain(`title: "${doc.metadata.title}"`);
    expect(md).toContain('dir: "ltr"');
    expect(md).toContain('images/plate-01.jpg');
    expect(md).toMatch(/\[\^fn-\d+\]:/);
    expect(md).toContain('$$');
  });

  it.each([
    ['ar', 'ar-SA'],
    ['he', 'he-IL'],
    ['fa', 'fa-IR'],
  ] as const)(
    'emits dir: "rtl", BCP-47 %s frontmatter, and <div dir="rtl" lang="..."> wrapper for %s',
    (lang, expectedBcp47) => {
      const doc = createFixtureDocument(lang);
      const md = emitFullMarkdown(doc);

      expect(md).toContain(`lang: "${expectedBcp47}"`);
      expect(md).toContain('dir: "rtl"');
      expect(md).toContain(`<div dir="rtl" lang="${expectedBcp47}">`);
      expect(md).toContain(`title: "${doc.metadata.title}"`);
    }
  );
});
