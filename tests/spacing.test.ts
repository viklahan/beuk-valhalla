import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { loadNodePlates } from '../src/engine/nodePlates';
import type { ContentBlock, InlineRun, ManuscriptDocument } from '../src/types/manuscript';
import { ALL_MANUSCRIPT_LANGUAGES } from '../src/types/manuscript';

/*
 * One space between words (src/engine/spacing.ts). Before 1.1.0, 43 of the 58 books carried two or more spaces inside
 * their prose (template joins, sentence joins, the scene-break ornament): DOCX/RTF/TXT kept them, HTML and ODT showed
 * one, and the manifest's canonical text, the truth Beuk's importers are checked against, held spaces no HTML reader
 * sees. Only the field report's padded labels keep a run of spaces, on purpose, and every format must show them.
 */

const DOUBLE = / {2,}/;

/** Every reader-visible string of a block, with where it came from. */
function* blockStrings(block: ContentBlock): Generator<[string, string]> {
  const runs = function* (rs: InlineRun[], where: string): Generator<[string, string]> {
    // Adjacent runs are read as one stretch: "a " + " b" is a double space too.
    yield [rs.map((r) => r.text).join(''), where];
  };
  switch (block.type) {
    case 'dropcap-paragraph':
      yield [block.leadIn + block.runs.map((r) => r.text).join(''), `${block.id} (drop cap)`];
      return;
    case 'paragraph':
    case 'blockquote':
      yield* runs(block.runs, block.id);
      if (block.type === 'blockquote' && block.attribution) yield [block.attribution, `${block.id} attribution`];
      return;
    case 'unicode-specimen':
      yield* runs(block.runs, block.id);
      yield [block.title, `${block.id} title`];
      yield [block.notes, `${block.id} notes`];
      return;
    case 'subheading':
      yield [block.text, block.id];
      return;
    case 'letter':
      for (const s of [block.dateline, block.salutation, block.signoff, block.signature]) yield [s, block.id];
      for (const p of block.paragraphs) yield* runs(p, block.id);
      return;
    case 'list': {
      if (block.title) yield [block.title, `${block.id} title`];
      const walk = function* (items: typeof block.items): Generator<[string, string]> {
        for (const it of items) {
          yield* runs(it.runs, `${block.id} item ${it.id}`);
          if (it.children) yield* walk(it.children);
        }
      };
      yield* walk(block.items);
      return;
    }
    case 'table': {
      const walk = function* (t: typeof block.table): Generator<[string, string]> {
        yield [t.caption, `${t.id} caption`];
        for (const row of t.rows)
          for (const cell of row.cells) {
            yield* runs(cell.runs, `${t.id} cell`);
            if (cell.nestedTable) yield* walk(cell.nestedTable);
          }
      };
      yield* walk(block.table);
      return;
    }
    case 'plate':
      yield [block.caption, `${block.id} caption`];
      return;
    case 'equation':
      yield [block.title, `${block.id} title`];
      if (block.notes) yield [block.notes, `${block.id} notes`];
      return;
    case 'bibliography-entry':
      for (const s of [block.authors, block.title, block.publication]) yield [s, block.id];
      return;
    case 'index-group':
      for (const e of block.entries) {
        yield [e.term, block.id];
        for (const s of e.subentries ?? []) yield [s.term, block.id];
      }
      return;
    case 'ornament':
      yield [block.glyph, `${block.id} ornament`];
      return;
    case 'field-report':
      return; // padded on purpose; checked below
  }
}

function doublesIn(doc: ManuscriptDocument): string[] {
  const found: string[] = [];
  for (const section of doc.sections) {
    if (DOUBLE.test(section.title)) found.push(`${section.id} title: ${JSON.stringify(section.title)}`);
    for (const block of section.blocks)
      for (const [text, where] of blockStrings(block))
        if (DOUBLE.test(text)) found.push(`${where}: …${JSON.stringify(text.slice(Math.max(0, text.search(DOUBLE) - 20), text.search(DOUBLE) + 20))}…`);
  }
  for (const fn of doc.footnotes) {
    const t = fn.runs.map((r) => r.text).join('');
    if (DOUBLE.test(t)) found.push(`footnote ${fn.id}: ${JSON.stringify(t.slice(0, 60))}`);
  }
  return found;
}

describe('One space between words (generator 1.1.0)', () => {
  const plates = loadNodePlates('small');

  it(
    'no run of plain spaces in any reader-visible prose, in any of the 58 languages (field reports excepted)',
    async () => {
      const bad: string[] = [];
      for (const lang of ALL_MANUSCRIPT_LANGUAGES) {
        const book = await generateCorpusBook({ language: lang, size: 'small', seed: 42, volumeNumber: 1, plates });
        for (const d of doublesIn(book.document)) bad.push(`${lang}: ${d}`);
      }
      expect(bad.slice(0, 20)).toEqual([]);
    },
    120_000
  );

  it('the manifest truth agrees: a run of spaces only ever follows a field report label', async () => {
    const bad: string[] = [];
    for (const lang of ALL_MANUSCRIPT_LANGUAGES) {
      const book = await generateCorpusBook({ language: lang, size: 'small', seed: 42, volumeNumber: 1, plates });
      const m = JSON.parse(book.manifestJson) as { sections: { canonicalPlainText: string }[]; footnotes: { text: string }[] };
      const texts = [...m.sections.map((s) => s.canonicalPlainText), ...m.footnotes.map((f) => f.text)];
      for (const t of texts)
        for (const line of t.split('\n'))
          for (const hit of line.matchAll(/ {2,}/g)) {
            const before = line.slice(0, hit.index);
            // a label at the start of the line, ending in a colon: "VON:", "AN:", "TARJA:", French "DE :" (a space before the colon)
            if (!/^[^:]{1,24}:$/u.test(before)) bad.push(`${lang}: …${JSON.stringify(line.slice(Math.max(0, hit.index! - 20), hit.index! + 20))}…`);
          }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 120_000);

  it("the field report's padded labels survive in every format: HTML/EPUB by CSS, ODT as <text:s/>, DOCX preserved", async () => {
    const book = await generateCorpusBook({ language: 'de', size: 'small', seed: 42, volumeNumber: 1, plates });
    const file = (ext: string) => book.artifacts.find((a) => a.filename.endsWith(ext))!;
    const html = new TextDecoder().decode(file('.html').bytes);
    expect(html).toMatch(/\.report-line \{[^}]*white-space: pre-wrap/);
    expect(html).toContain('VON:   ');
    const odt = await JSZip.loadAsync(file('.odt').bytes);
    const content = await odt.file('content.xml')!.async('string');
    expect(content).toContain('VON: <text:s text:c="2"/>');
    const docx = await JSZip.loadAsync(file('.docx').bytes);
    expect(await docx.file('word/document.xml')!.async('string')).toContain('<w:t xml:space="preserve">VON:   </w:t>');
  });
});
