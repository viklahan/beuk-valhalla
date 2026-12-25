import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  TableData,
} from '../../types/manuscript';
import {
  applyTitleTraps,
  BACK_MATTER_SECTIONS,
  buildTypedTocEntries,
  DEDICATION_TEXT,
  FICTIONAL_CONTACT_BLOCK_LINES,
  getSeededMoleRawText,
  PREFACE_PARAGRAPHS,
  PREFACE_TITLE,
  resolveProducerContext,
  sectionDisplayTitle,
  transformDocumentForLegacyFont,
  type ProducerEmitOptions,
  type ResolvedProducerContext,
} from '../producers';

function wrapText(text: string, width = 78, indent = ''): string {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = indent;

  for (const w of words) {
    if (!w) continue;
    if (current.length + w.length + 1 > width && current.trim().length > 0) {
      lines.push(current);
      current = indent + w;
    } else {
      current = current.trim().length === 0 ? indent + w : `${current} ${w}`;
    }
  }
  if (current.trim().length > 0) lines.push(current);
  return lines.join('\n');
}

function emitRunsTxt(runs: InlineRun[], doc: ManuscriptDocument, preserveCase = false): string {
  return runs
    .map((run) => {
      let t = run.text;
      if (run.strike && t) t = `[STRUCK: ${t}]`;
      if (run.allCaps && t && !preserveCase) t = t.toUpperCase();
      if (run.xref && t) t = `${t} [→ ${run.xref.targetId}]`;
      if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
        t += `[${doc.footnoteMap[run.footnoteId].number}]`;
      }
      return t;
    })
    .join('');
}

function emitListTxt(items: ListItem[], doc: ManuscriptDocument, preserveCase = false): string {
  const lines: string[] = [];
  const walk = (nodes: ListItem[]) => {
    for (const item of nodes) {
      const pad = '  '.repeat(item.level + 1);
      const raw = `${item.marker} ${emitRunsTxt(item.runs, doc, preserveCase)}`;
      lines.push(wrapText(raw, 78, pad));
      if (item.children) walk(item.children);
    }
  };
  walk(items);
  return lines.join('\n');
}

function emitTableTxt(table: TableData, doc: ManuscriptDocument, preserveCase = false): string {
  const lines: string[] = [];
  const totalW = 76;
  const numCols = table.columnWidthsPct.length;
  const colWidths = table.columnWidthsPct.map((pct) => Math.max(10, Math.floor(((totalW - numCols - 1) * pct) / 100)));

  const topBorder = '┌' + colWidths.map((w) => '─'.repeat(w)).join('┬') + '┐';
  const midBorder = '├' + colWidths.map((w) => '─'.repeat(w)).join('┼') + '┤';
  const botBorder = '└' + colWidths.map((w) => '─'.repeat(w)).join('┴') + '┘';

  if (!table.isNested) {
    lines.push(preserveCase ? table.caption : table.caption.toUpperCase());
  }
  lines.push(topBorder);

  table.rows.forEach((row, rIdx) => {
    const cellTexts = row.cells.map((c) => {
      let base = emitRunsTxt(c.runs, doc, preserveCase).replace(/\s+/g, ' ').trim();
      if (c.nestedTable) {
        const subSummary = c.nestedTable.rows
          .map((sr) => sr.cells.map((sc) => emitRunsTxt(sc.runs, doc, preserveCase)).join(': '))
          .join(' | ');
        base += ` [Sub-Table: ${subSummary}]`;
      }
      return base;
    });

    const formatted = colWidths.map((w, cIdx) => {
      const txt = cellTexts[cIdx] ?? '';
      const clipped = txt.length > w - 2 ? txt.slice(0, w - 3) + '…' : txt;
      return ' ' + clipped.padEnd(w - 2, ' ') + ' ';
    });

    lines.push('│' + formatted.join('│') + '│');
    if (rIdx === 0 || rIdx < table.rows.length - 1) {
      lines.push(midBorder);
    }
  });

  lines.push(botBorder);
  return lines.join('\n');
}

function emitBlockTxt(block: ContentBlock, doc: ManuscriptDocument, preserveCase = false): string {
  switch (block.type) {
    case 'dropcap-paragraph':
      return wrapText(`${block.leadIn}${emitRunsTxt(block.runs, doc, preserveCase)}`, 78);
    case 'paragraph':
      return wrapText(emitRunsTxt(block.runs, doc, preserveCase), 78, block.indent ? '    ' : '');
    case 'subheading':
      return `\n${block.text}\n${'─'.repeat(Math.min(78, block.text.length))}`;
    case 'field-report': {
      const rule = '='.repeat(78);
      const body = block.lines.map((l) => '  ' + emitRunsTxt(l, doc, preserveCase)).join('\n');
      return `${rule}\n  ${block.classification}  |  ${block.referenceCode}  |  ${block.station}\n${'-'.repeat(78)}\n${body}\n${rule}`;
    }
    case 'letter':
      return [
        `    ${block.dateline}`,
        `    ${block.salutation}`,
        '',
        ...block.paragraphs.map((p) => wrapText(emitRunsTxt(p, doc, preserveCase), 74, '    ')),
        '',
        `    ${block.signoff}`,
        `    ${block.signature}`,
      ].join('\n');
    case 'blockquote':
      return (
        wrapText(`“${emitRunsTxt(block.runs, doc, preserveCase).replace(/^[“"]|[”"]$/g, '')}”`, 72, '      ') +
        (block.attribution ? `\n      ${block.attribution}` : '')
      );
    case 'list':
      return `${block.title ? `${block.title}\n` : ''}${emitListTxt(block.items, doc, preserveCase)}`;
    case 'table':
      return emitTableTxt(block.table, doc, preserveCase);
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return '';
      return [
        `┌${'─'.repeat(76)}┐`,
        `│ [EMBEDDED PLATE: ${plate.filename} (${plate.width}x${plate.height} px)]`.padEnd(77, ' ') + '│',
        `│ ${block.figureNumber}: ${plate.title}`.slice(0, 77).padEnd(77, ' ') + '│',
        `└${'─'.repeat(76)}┘`,
        wrapText(block.caption, 78, '  '),
      ].join('\n');
    }
    case 'equation': {
      const eqLine = `    ${block.unicodeDisplay}`;
      const pad = Math.max(2, 78 - eqLine.length - block.numberLabel.length);
      return [
        `  [EQUATION ${block.numberLabel} — ${block.title} · #${block.anchorId}]`,
        `${eqLine}${' '.repeat(pad)}${block.numberLabel}`,
        `    LaTeX: ${block.latex}`,
        ...(block.notes ? [wrapText(`Note: ${block.notes}`, 78, '    ')] : []),
      ].join('\n');
    }
    case 'bibliography-entry':
      return wrapText(
        `${block.citeKey} ${block.authors} (${block.year}). ${block.title}. ${block.publication}. ${block.identifier}`,
        78,
        '  '
      );
    case 'index-group': {
      const lines: string[] = [`[ ${block.letter} ]`, '─'.repeat(24)];
      for (const entry of block.entries) {
        const locs = entry.locators.map((l) => l.label).join(', ');
        lines.push(
          wrapText(
            `${entry.term} — ${locs}${entry.seeAlso ? ` (See also ${entry.seeAlso})` : ''}`,
            78,
            '  '
          )
        );
        if (entry.subentries) {
          for (const sub of entry.subentries) {
            const subLocs = sub.locators.map((l) => l.label).join(', ');
            lines.push(wrapText(`${sub.term} — ${subLocs}`, 78, '      '));
          }
        }
      }
      return lines.join('\n');
    }
    case 'ornament':
      return `\n${' '.repeat(30)}${block.glyph}\n`;
    case 'unicode-specimen':
      return [
        `[UNICODE SPECIMEN: ${block.title} — ${block.scriptLabel}]`,
        wrapText(emitRunsTxt(block.runs, doc, preserveCase), 78, '  '),
        wrapText(`Note: ${block.notes}`, 78, '  '),
      ].join('\n');
  }
}

export function emitSectionTxt(section: ChapterSection, doc: ManuscriptDocument): string {
  const headerRule = '═'.repeat(78);
  const parts: string[] = [
    headerRule,
    `${section.numberLabel.toUpperCase()} — ${section.title.toUpperCase()}`,
    `${section.dateline}  ·  ${section.location}`,
    headerRule,
    '',
  ];

  for (const block of section.blocks) {
    parts.push(emitBlockTxt(block, doc), '');
  }

  const chapterFns = doc.footnotes.filter((fn) => fn.chapterId === section.id);
  if (chapterFns.length > 0) {
    parts.push('─'.repeat(32) + ' FOOTNOTES ' + '─'.repeat(35));
    for (const fn of chapterFns) {
      parts.push(wrapText(`[${fn.number}] ${emitRunsTxt(fn.runs, doc)}`, 78, '  '));
    }
    parts.push('');
  }

  return parts.join('\n');
}

function emitProducerText(doc: ManuscriptDocument, ctx: ResolvedProducerContext): string {
  const noSignals = ctx.effectiveTraps.has('no-structure-signals');
  const preserveCase = Boolean(ctx.legacyFontEncoding);
  const up = (s: string) => (preserveCase ? s : s.toUpperCase());
  const bookTitle = applyTitleTraps(doc.metadata.title, true, ctx);
  const parts: string[] = [
    noSignals ? bookTitle : up(bookTitle),
    doc.metadata.subtitle,
    `By ${doc.metadata.author}`,
    '',
  ];

  if (ctx.effectiveTraps.has('contact-block-on-title-page')) {
    for (const line of FICTIONAL_CONTACT_BLOCK_LINES) {
      parts.push(line);
    }
    parts.push('');
  }

  if (ctx.profile.includesDedication) {
    parts.push('Dedication', '', DEDICATION_TEXT, '');
  }

  if (!noSignals && ctx.effectiveTraps.has('typed-toc-page-numbers')) {
    parts.push('CONTENTS', '');
    for (const entry of buildTypedTocEntries(doc, ctx)) {
      parts.push(entry.glued);
    }
    parts.push('');
  }

  const formatHeading = (title: string, chapterOrdinal: number, isChapter: boolean): string => {
    if (noSignals) return title;
    if (ctx.producer === 'hand-formatted') {
      return isChapter ? `CHAPTER ${chapterOrdinal}\n${title}` : up(title);
    }
    if (ctx.producer === 'typed-only') {
      if (isChapter && chapterOrdinal % 2 === 0) {
        return `${chapterOrdinal}. ${up(title)}`;
      }
      return up(title);
    }
    return up(title);
  };

  if (ctx.effectiveTraps.has('preface-first')) {
    parts.push(formatHeading(PREFACE_TITLE, 0, false), '');
    for (const p of PREFACE_PARAGRAPHS) {
      parts.push(wrapText(p, 78), '');
    }
  }

  let chapterOrdinal = 0;
  for (const sec of doc.sections) {
    const isChapter = sec.kind === 'chapter';
    if (isChapter) chapterOrdinal += 1;
    const displayTitle = sectionDisplayTitle(sec, chapterOrdinal, ctx);
    parts.push(formatHeading(displayTitle, chapterOrdinal, isChapter), '');
    parts.push(`${sec.dateline} · ${sec.location}`, '');
    for (const block of sec.blocks) {
      if (block.type === 'ornament' && (ctx.producer === 'hand-formatted' || ctx.producer === 'scrivener-compile')) {
        parts.push('\n                              * * *\n', '');
      } else {
        parts.push(emitBlockTxt(block, doc, preserveCase), '');
      }
    }
    const chapterFns = doc.footnotes.filter((fn) => fn.chapterId === sec.id);
    if (chapterFns.length > 0) {
      for (const fn of chapterFns) {
        parts.push(wrapText(`[${fn.number}] ${emitRunsTxt(fn.runs, doc, preserveCase)}`, 78, '  '));
      }
      parts.push('');
    }
  }

  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    for (const back of BACK_MATTER_SECTIONS) {
      parts.push(formatHeading(back.title, 0, false), '');
      for (const p of back.paragraphs) {
        parts.push(wrapText(p, 78), '');
      }
    }
  }

  return parts.join('\n');
}

export function emitFullText(doc: ManuscriptDocument, options?: ProducerEmitOptions): string {
  const ctx = resolveProducerContext(options, doc.metadata.languageCode);
  if (ctx.effectiveTraps.has('seeded-mole')) {
    return getSeededMoleRawText(doc.config.size ?? doc.metadata.size ?? 'small');
  }
  if (ctx.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  if (!ctx.isReferenceClean) {
    return emitProducerText(doc, ctx);
  }
  const banner = [
    '═'.repeat(78),
    doc.metadata.title.toUpperCase(),
    doc.metadata.subtitle,
    `By ${doc.metadata.author} · ${doc.metadata.imprint} · ISBN ${doc.metadata.isbn}`,
    `Language: ${doc.metadata.language} · Direction: ${doc.metadata.direction.toUpperCase()}`,
    `Words: ${doc.stats.totalWords} · Footnotes: ${doc.stats.totalFootnotes} · Equations: ${doc.stats.totalEquations} · Figures: ${doc.stats.totalFigures}`,
    `Cross-Refs: ${doc.stats.totalCrossRefs} · Bibliography: ${doc.stats.totalBibliographyEntries} · Index Entries: ${doc.stats.totalIndexEntries} · Tables: ${doc.stats.totalTables}`,
    '═'.repeat(78),
    '',
    '',
  ].join('\n');

  return banner + doc.sections.map((s) => emitSectionTxt(s, doc)).join('\n\n');
}

export function emitChapterTxtPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  return `Language: ${doc.metadata.language} · Direction: ${doc.metadata.direction.toUpperCase()}\n\n` + emitSectionTxt(section, doc);
}
