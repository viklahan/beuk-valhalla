import type { ContentBlock, FootnoteEntry, InlineRun, ListItem, ManuscriptDocument, TableData } from '../types/manuscript';

/*
 * One space between words, everywhere a reader sees prose.
 *
 * The phrase templates join their parts with spaces, and some parts already begin or end with one (a European or
 * Indian pack's opening line starts with a space and is then joined with another; two sentences meet with two). HTML
 * and ODT collapse a run of spaces to one, DOCX, RTF and TXT keep it, so the same book read differently per format, and
 * the manifest's canonical text (the "truth" an importer is checked against) carried spaces no HTML reader ever sees.
 *
 * This pass collapses every run of two or more U+0020 SPACE to one, across the boundaries between inline runs, in all
 * prose: paragraphs (a drop cap's lead-in included), letters, quotations, lists, tables (nested ones too), captions,
 * titles, bibliography and index entries, specimens and footnotes. Only plain spaces: no-break, thin, ideographic and
 * every other space character are left as they are (some are specimens).
 *
 * Left alone on purpose: the field report's lines. Their labels are padded for monospace alignment ("VON:   ",
 * "AN:    "), which DOCX/RTF/TXT keep, HTML/EPUB keep with `white-space: pre-wrap`, and ODT keeps as <text:s/>. Also
 * left alone: an equation's LaTeX, MathML and display string (their spacing is the math's).
 */

const collapse = (s: string): string => s.replace(/ {2,}/g, ' ');

/** Collapse a sequence of runs as one stretch of text; `before` is the text just before it (a drop cap's lead-in). */
export function collapseRunSpaces(runs: InlineRun[], before = ''): void {
  let endsWithSpace = before.endsWith(' ');
  for (const run of runs) {
    if (!run.text) continue; // a footnote anchor or an empty run: nothing to join
    let t = collapse(run.text);
    if (endsWithSpace && t.startsWith(' ')) t = t.slice(1);
    run.text = t;
    if (t) endsWithSpace = t.endsWith(' ');
  }
}

function collapseList(items: ListItem[]): void {
  for (const item of items) {
    collapseRunSpaces(item.runs);
    if (item.children) collapseList(item.children);
  }
}

function collapseTable(table: TableData): void {
  table.caption = collapse(table.caption);
  for (const row of table.rows) {
    for (const cell of row.cells) {
      collapseRunSpaces(cell.runs);
      if (cell.nestedTable) collapseTable(cell.nestedTable);
    }
  }
}

function collapseBlock(block: ContentBlock): void {
  switch (block.type) {
    case 'dropcap-paragraph':
      block.leadIn = collapse(block.leadIn);
      collapseRunSpaces(block.runs, block.leadIn);
      return;
    case 'paragraph':
    case 'unicode-specimen':
      collapseRunSpaces(block.runs);
      if (block.type === 'unicode-specimen') {
        block.title = collapse(block.title);
        block.notes = collapse(block.notes);
      }
      return;
    case 'subheading':
      block.text = collapse(block.text);
      return;
    case 'letter':
      block.dateline = collapse(block.dateline);
      block.salutation = collapse(block.salutation);
      for (const p of block.paragraphs) collapseRunSpaces(p);
      block.signoff = collapse(block.signoff);
      block.signature = collapse(block.signature);
      return;
    case 'blockquote':
      collapseRunSpaces(block.runs);
      if (block.attribution) block.attribution = collapse(block.attribution);
      return;
    case 'list':
      if (block.title) block.title = collapse(block.title);
      collapseList(block.items);
      return;
    case 'table':
      collapseTable(block.table);
      return;
    case 'plate':
      block.caption = collapse(block.caption);
      return;
    case 'equation':
      block.title = collapse(block.title);
      if (block.notes) block.notes = collapse(block.notes);
      return;
    case 'bibliography-entry':
      block.authors = collapse(block.authors);
      block.title = collapse(block.title);
      block.publication = collapse(block.publication);
      return;
    case 'index-group':
      for (const e of block.entries) {
        e.term = collapse(e.term);
        for (const s of e.subentries ?? []) s.term = collapse(s.term);
      }
      return;
    case 'ornament':
      block.glyph = collapse(block.glyph);
      return;
    case 'field-report':
      return; // monospace alignment, kept (see above)
  }
}

/** Collapse runs of plain spaces in every section and footnote of a built manuscript, in place. */
export function collapseManuscriptSpaces(sections: ManuscriptDocument['sections'], footnotes: FootnoteEntry[]): void {
  for (const section of sections) {
    section.title = collapse(section.title);
    for (const block of section.blocks) collapseBlock(block);
  }
  for (const fn of footnotes) collapseRunSpaces(fn.runs);
}
