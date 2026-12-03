import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  TableData,
} from '../../types/manuscript';
import { emitTableHtml } from './htmlEmitter';

function emitRunsMd(runs: InlineRun[], doc: ManuscriptDocument): string {
  return runs
    .map((run) => {
      let out = run.text;
      if (out) {
        if (run.mono) out = `\`${out}\``;
        if (run.superscript) out = `<sup>${out}</sup>`;
        if (run.subscript) out = `<sub>${out}</sub>`;
        if (run.strike) out = `~~${out}~~`;
        if (run.underline) out = `<u>${out}</u>`;
        if (run.dottedUnderline) out = `<span style="text-decoration:underline dotted">${out}</span>`;
        if (run.bold && run.italic) out = `***${out}***`;
        else if (run.bold) out = `**${out}**`;
        else if (run.italic) out = `*${out}*`;
        if (run.smallCaps) out = `<span style="font-variant-caps:small-caps">${out}</span>`;
        if (run.rtl) out = `<span dir="rtl">${out}</span>`;
        if (run.xref) out = `[${out}](#${run.xref.targetId})`;
      }
      if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
        const fn = doc.footnoteMap[run.footnoteId];
        out += `[^fn-${fn.number}]`;
      }
      return out;
    })
    .join('');
}

function emitListMd(items: ListItem[], doc: ManuscriptDocument): string {
  const lines: string[] = [];
  const walk = (nodes: ListItem[]) => {
    for (const item of nodes) {
      const pad = '  '.repeat(item.level);
      lines.push(`${pad}- ${item.marker} ${emitRunsMd(item.runs, doc)}`);
      if (item.children) walk(item.children);
    }
  };
  walk(items);
  return lines.join('\n');
}

function tableHasComplexFeatures(table: TableData): boolean {
  for (const row of table.rows) {
    for (const cell of row.cells) {
      if ((cell.colSpan && cell.colSpan > 1) || (cell.rowSpan && cell.rowSpan > 1) || cell.nestedTable) {
        return true;
      }
    }
  }
  return false;
}

function emitTableMd(table: TableData, doc: ManuscriptDocument): string {
  const anchorPrefix = table.anchorId ? `<a id="${table.anchorId}"></a>\n` : '';
  // For merged/nested tables, Pandoc/GFM best practice is embedded semantic HTML table so colspan/rowspan/nested tables survive conversion!
  if (tableHasComplexFeatures(table)) {
    return `${anchorPrefix}<!-- Complex table with merged cells / nested sub-tables preserved as HTML for Pandoc/EPUB parity -->\n${emitTableHtml(table, doc, false)}`;
  }

  const lines: string[] = [`${anchorPrefix}**${table.caption}**`, ''];
  table.rows.forEach((row, rIdx) => {
    const cells = row.cells.map((c) => emitRunsMd(c.runs, doc).replace(/\|/g, '\\|'));
    lines.push(`| ${cells.join(' | ')} |`);
    if (rIdx === 0) {
      const aligns = row.cells.map((c) => (c.align === 'right' ? '---:' : c.align === 'center' ? ':---:' : '---'));
      lines.push(`| ${aligns.join(' | ')} |`);
    }
  });
  return lines.join('\n');
}

function emitBlockMd(block: ContentBlock, doc: ManuscriptDocument): string {
  switch (block.type) {
    case 'dropcap-paragraph':
      return `**${block.leadIn}**${emitRunsMd(block.runs, doc)}`;
    case 'paragraph':
      return emitRunsMd(block.runs, doc);
    case 'subheading':
      return `${'#'.repeat(block.level + 1)} ${block.text}`;
    case 'field-report': {
      const header = `> **[${block.classification}]** \`${block.referenceCode}\` — ${block.station}`;
      return `${header}\n>\n\`\`\`text\n${block.lines.map((l) => l.map((r) => r.text).join('')).join('\n')}\n\`\`\``;
    }
    case 'letter':
      return [
        `> *${block.dateline}*`,
        `>`,
        `> *${block.salutation}*`,
        ...block.paragraphs.map((p) => `>\n> ${emitRunsMd(p, doc)}`),
        `>`,
        `> *${block.signoff}*  `,
        `> ***${block.signature}***`,
      ].join('\n');
    case 'blockquote':
      return `> ${emitRunsMd(block.runs, doc)}${block.attribution ? `\n>\n> ${block.attribution}` : ''}`;
    case 'list':
      return `${block.title ? `**${block.title}**\n\n` : ''}${emitListMd(block.items, doc)}`;
    case 'table':
      return emitTableMd(block.table, doc);
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return '';
      const anchor = block.anchorId ? `<a id="${block.anchorId}"></a>\n` : '';
      return `${anchor}![${plate.alt}](images/${plate.filename})\n*${block.figureNumber} — ${block.caption}*`;
    }
    case 'equation':
      return [
        `<a id="${block.anchorId}"></a>`,
        '$$',
        `${block.latex} \\tag{${block.numberLabel.replace(/[()]/g, '')}}`,
        '$$',
        `*${block.numberLabel} ${block.title}*${block.notes ? ` — ${block.notes}` : ''}`,
      ].join('\n');
    case 'bibliography-entry':
      return `<a id="${block.anchorId}"></a>**${block.citeKey}** ${block.authors} (${block.year}). *${block.title}*. ${block.publication}. \`${block.identifier}\``;
    case 'index-group': {
      const lines: string[] = [`### ${block.letter}`, ''];
      for (const entry of block.entries) {
        const locs = entry.locators.map((l) => `[${l.label}](#${l.targetId})`).join(', ');
        lines.push(`- **${entry.term}** — ${locs}${entry.seeAlso ? ` *(See also ${entry.seeAlso})*` : ''}`);
        if (entry.subentries) {
          for (const sub of entry.subentries) {
            const subLocs = sub.locators.map((l) => `[${l.label}](#${l.targetId})`).join(', ');
            lines.push(`  - ${sub.term} — ${subLocs}`);
          }
        }
      }
      return lines.join('\n');
    }
    case 'ornament':
      return `\n<div align="center">${block.glyph}</div>\n`;
    case 'unicode-specimen':
      return [
        `#### ${block.title} (${block.scriptLabel})`,
        '',
        emitRunsMd(block.runs, doc),
        '',
        `> *${block.notes}*`,
      ].join('\n');
  }
}

export function emitSectionMd(section: ChapterSection, doc: ManuscriptDocument): string {
  const parts: string[] = [
    `<a id="${section.id}"></a>`,
    `## ${section.numberLabel}: ${section.title}`,
    '',
    `*${section.dateline} · ${section.location}*`,
    '',
    '---',
    '',
  ];

  for (const block of section.blocks) {
    parts.push(emitBlockMd(block, doc), '');
  }

  const chapterFns = doc.footnotes.filter((fn) => fn.chapterId === section.id);
  if (chapterFns.length > 0) {
    parts.push('');
    for (const fn of chapterFns) {
      parts.push(`[^fn-${fn.number}]: ${emitRunsMd(fn.runs, doc)}`);
    }
    parts.push('');
  }

  return parts.join('\n');
}

export function emitFullMarkdown(doc: ManuscriptDocument): string {
  const frontmatter = [
    '---',
    `title: "${doc.metadata.title}"`,
    `subtitle: "${doc.metadata.subtitle}"`,
    `author: "${doc.metadata.author}"`,
    `publisher: "${doc.metadata.imprint}"`,
    `isbn: "${doc.metadata.isbn}"`,
    `lang: "${doc.metadata.language}"`,
    `dir: "${doc.metadata.direction}"`,
    `date: "${doc.metadata.publishedDate}"`,
    `word_count: ${doc.stats.totalWords}`,
    `footnotes: ${doc.stats.totalFootnotes}`,
    `equations: ${doc.stats.totalEquations}`,
    `figures: ${doc.stats.totalFigures}`,
    `cross_references: ${doc.stats.totalCrossRefs}`,
    `bibliography_entries: ${doc.stats.totalBibliographyEntries}`,
    `index_entries: ${doc.stats.totalIndexEntries}`,
    '---',
    '',
  ].join('\n');

  const headerBlock = [
    `# ${doc.metadata.title}`,
    '',
    `*${doc.metadata.subtitle}*`,
    '',
    `By **${doc.metadata.author}** · ${doc.metadata.imprint}`,
    '',
    '---',
    '',
  ].join('\n');

  const bodyContent = headerBlock + doc.sections.map((s) => emitSectionMd(s, doc)).join('\n\n');

  if (doc.metadata.direction === 'rtl') {
    return `${frontmatter}<div dir="rtl" lang="${doc.metadata.language}">\n\n${bodyContent}\n\n</div>\n`;
  }
  return frontmatter + bodyContent;
}

export function emitChapterMdPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  const comment = `<!-- Pandoc / GFM Markdown excerpt for ${section.numberLabel} (${section.wordCount.toLocaleString()} words) -->\n\n`;
  const sectionMd = emitSectionMd(section, doc);
  if (doc.metadata.direction === 'rtl') {
    return `${comment}<div dir="rtl" lang="${doc.metadata.language}">\n\n${sectionMd}\n\n</div>\n`;
  }
  return comment + sectionMd;
}
