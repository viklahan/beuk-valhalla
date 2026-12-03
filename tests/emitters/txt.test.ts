import { describe, expect, it } from 'vitest';
import { emitFullText } from '../../src/engine/emitters/textEmitter';
import { createFixtureDocument } from '../helpers/fixtureDoc';

describe('Plain-text emitter', () => {
  it('emits UTF-8 manuscript banner, embedded plate callouts, and footnotes', () => {
    const doc = createFixtureDocument('en');
    const txt = emitFullText(doc);

    expect(txt).toContain(doc.metadata.title.toUpperCase());
    expect(txt).toContain('[EMBEDDED PLATE: plate-01.jpg');
    expect(txt).toContain('FOOTNOTES');
  });

  it.each(['ar', 'he', 'fa', 'th', 'bn', 'ko', 'el'] as const)(
    'preserves native script title cleanly in plain text for %s',
    (lang) => {
      const doc = createFixtureDocument(lang);
      const txt = emitFullText(doc);

      expect(txt).toContain(doc.metadata.title.toUpperCase());
      expect(txt).toContain(
        `Language: ${doc.metadata.language} · Direction: ${doc.metadata.direction.toUpperCase()}`
      );
      expect(txt.length).toBeGreaterThan(200);
    }
  );
});
