import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  TableData,
} from '../../types/manuscript';
import { escapeXml, resolveTableGrid } from './tableGridHelper';
import { getLanguageOption } from '../languagePacks';
import {
  getSeededMoleLines,
  resolveProducerContext,
  SEEDED_MOLE_META,
  transformDocumentForLegacyFont,
  type ProducerEmitOptions,
} from '../producers';

function resolveCrossRefHref(
  targetId: string,
  targetSectionId: string,
  currentSectionId: string | undefined,
  isEpub: boolean
): string {
  if (isEpub && targetSectionId && currentSectionId && targetSectionId !== currentSectionId) {
    return `${targetSectionId}.xhtml#${encodeURIComponent(targetId)}`;
  }
  return `#${encodeURIComponent(targetId)}`;
}

function emitRunsHtml(
  runs: InlineRun[],
  doc: ManuscriptDocument,
  isEpub = false,
  currentSectionId?: string
): string {
  return runs
    .map((run) => {
      let content = escapeXml(run.text);
      if (content) {
        if (run.mono) content = `<code>${content}</code>`;
        if (run.superscript) content = `<sup>${content}</sup>`;
        if (run.subscript) content = `<sub>${content}</sub>`;
        if (run.strike) content = `<del>${content}</del>`;
        if (run.underline) content = `<u>${content}</u>`;
        if (run.dottedUnderline) content = `<span class="dotted-ul">${content}</span>`;
        if (run.italic) content = `<em>${content}</em>`;
        if (run.bold) content = `<strong>${content}</strong>`;
        const classes: string[] = [];
        if (run.smallCaps) classes.push('small-caps');
        if (run.allCaps) classes.push('all-caps');
        if (run.color && run.color !== 'default') classes.push(`c-${run.color}`);
        if (classes.length > 0 || run.rtl) {
          const dirAttr = run.rtl ? ' dir="rtl"' : '';
          const classAttr = classes.length ? ` class="${classes.join(' ')}"` : '';
          content = `<span${classAttr}${dirAttr}>${content}</span>`;
        }
        if (run.xref) {
          const href = resolveCrossRefHref(
            run.xref.targetId,
            run.xref.targetSectionId,
            currentSectionId,
            isEpub
          );
          content = `<a href="${href}" class="xref">${content}</a>`;
        }
      }

      if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
        const fn = doc.footnoteMap[run.footnoteId];
        const epubAttr = isEpub ? ' epub:type="noteref"' : '';
        content += `<a id="ref-${fn.id}" href="#${fn.id}" class="fn-ref"${epubAttr}><sup>${fn.number}</sup></a>`;
      }

      return content;
    })
    .join('');
}

function emitListHtml(
  items: ListItem[],
  doc: ManuscriptDocument,
  isEpub = false,
  currentSectionId?: string
): string {
  const lis = items
    .map((item) => {
      const children =
        item.children && item.children.length > 0
          ? emitListHtml(item.children, doc, isEpub, currentSectionId)
          : '';
      return `<li data-level="${item.level}"><span class="bullet-glyph" aria-hidden="true">${escapeXml(item.marker)}</span><span class="bullet-body">${emitRunsHtml(item.runs, doc, isEpub, currentSectionId)}</span>${children}</li>`;
    })
    .join('\n');
  return `<ul class="custom-list">\n${lis}\n</ul>`;
}

export function emitTableHtml(
  table: TableData,
  doc: ManuscriptDocument,
  isEpub = false,
  currentSectionId?: string
): string {
  const resolved = resolveTableGrid(table);
  const theadRows: string[] = [];
  const tbodyRows: string[] = [];

  for (const row of resolved) {
    const cellsHtml = row.slots
      .map((slot) => {
        if (slot.kind !== 'origin') return '';
        const tag = slot.cell.header ? 'th' : 'td';
        const attrs: string[] = [];
        if (slot.colSpan > 1) attrs.push(`colspan="${slot.colSpan}"`);
        if (slot.rowSpan > 1) attrs.push(`rowspan="${slot.rowSpan}"`);
        const classes: string[] = [];
        if (slot.cell.shaded) classes.push('shaded');
        if (slot.cell.align === 'right') classes.push('num-right');
        else if (slot.cell.align === 'center') classes.push('text-center');
        if (classes.length) attrs.push(`class="${classes.join(' ')}"`);

        const nested = slot.cell.nestedTable
          ? emitTableHtml(slot.cell.nestedTable, doc, isEpub, currentSectionId)
          : '';
        return `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>${emitRunsHtml(slot.cell.runs, doc, isEpub, currentSectionId)}${nested}</${tag}>`;
      })
      .join('');

    const tr = `<tr>${cellsHtml}</tr>`;
    if (row.isHeader) theadRows.push(tr);
    else tbodyRows.push(tr);
  }

  const cls = table.isNested ? 'data-table nested-table' : 'data-table';
  const idAttr = table.anchorId ? ` id="${escapeXml(table.anchorId)}"` : '';
  const caption = table.isNested ? '' : `<caption>${escapeXml(table.caption)}</caption>`;
  return `<table${idAttr} class="${cls}">${caption}${theadRows.length ? `<thead>${theadRows.join('')}</thead>` : ''}<tbody>${tbodyRows.join('')}</tbody></table>`;
}

export function emitBlockHtml(
  block: ContentBlock,
  doc: ManuscriptDocument,
  options: { isEpub?: boolean; imageMode: 'base64' | 'relative' | 'placeholder'; sectionId?: string }
): string {
  const isEpub = Boolean(options.isEpub);
  const secId = options.sectionId;
  switch (block.type) {
    case 'dropcap-paragraph': {
      const first = escapeXml(block.leadIn.charAt(0));
      const rest = escapeXml(block.leadIn.slice(1));
      const noDrop =
        doc.metadata.direction === 'rtl' ||
        getLanguageOption(doc.metadata.languageCode).disableDropCapFloat;
      if (noDrop) {
        return `<p id="${escapeXml(block.id)}" class="flush"><strong class="lead-in">${escapeXml(block.leadIn)}</strong>${emitRunsHtml(block.runs, doc, isEpub, secId)}</p>`;
      }
      return `<p id="${escapeXml(block.id)}" class="dropcap"><span class="dc-initial">${first}</span><span class="small-caps lead-in">${rest}</span>${emitRunsHtml(block.runs, doc, isEpub, secId)}</p>`;
    }
    case 'paragraph':
      return `<p id="${escapeXml(block.id)}" class="${block.indent ? 'indent' : 'flush'}">${emitRunsHtml(block.runs, doc, isEpub, secId)}</p>`;
    case 'subheading':
      return `<h${block.level + 1} id="${escapeXml(block.id)}">${escapeXml(block.text)}</h${block.level + 1}>`;
    case 'field-report':
      return [
        `<section id="${escapeXml(block.id)}" class="field-report">`,
        `<div class="report-head"><span>${escapeXml(block.classification)}</span><span>${escapeXml(block.referenceCode)}</span><span>${escapeXml(block.station)}</span></div>`,
        ...block.lines.map((line) => `<div class="report-line">${emitRunsHtml(line, doc, isEpub, secId)}</div>`),
        `</section>`,
      ].join('\n');
    case 'letter':
      return [
        `<article id="${escapeXml(block.id)}" class="epistolary-letter">`,
        `<p class="letter-date">${escapeXml(block.dateline)}</p>`,
        `<p class="letter-salutation">${escapeXml(block.salutation)}</p>`,
        ...block.paragraphs.map((p) => `<p class="letter-body">${emitRunsHtml(p, doc, isEpub, secId)}</p>`),
        `<p class="letter-signoff">${escapeXml(block.signoff)}</p>`,
        `<p class="letter-sig">${escapeXml(block.signature)}</p>`,
        `</article>`,
      ].join('\n');
    case 'blockquote':
      return `<blockquote id="${escapeXml(block.id)}"><p>${emitRunsHtml(block.runs, doc, isEpub, secId)}</p>${block.attribution ? `<footer>${escapeXml(block.attribution)}</footer>` : ''}</blockquote>`;
    case 'list':
      return `${block.title ? `<p id="${escapeXml(block.id)}" class="list-title">${escapeXml(block.title)}</p>\n` : ''}${emitListHtml(block.items, doc, isEpub, secId)}`;
    case 'table':
      return emitTableHtml(block.table, doc, isEpub, secId);
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return '';
      const src =
        options.imageMode === 'base64'
          ? plate.dataUrl
          : options.imageMode === 'relative'
          ? `../images/${plate.filename}`
          : `data:${plate.mimeType};base64,[${(plate.pngBytes.byteLength / 1024).toFixed(1)} KB full-res archival plate omitted in quick preview]`;
      const cls = plate.inlineSpot ? 'figure-plate spot-plate' : 'figure-plate';
      return `<figure id="${escapeXml(block.anchorId || block.id)}" class="${cls}"><img src="${src}" alt="${escapeXml(plate.alt)}" width="${plate.width}" height="${plate.height}"/><figcaption><strong>${escapeXml(block.figureNumber)} — </strong>${escapeXml(block.caption)}</figcaption></figure>`;
    }
    case 'equation':
      return [
        `<figure id="${escapeXml(block.anchorId)}" class="equation-block">`,
        `<div class="equation-title">${escapeXml(block.title)}</div>`,
        `<div class="equation-row"><div class="equation-math">${block.mathMl}</div><span class="equation-num">${escapeXml(block.numberLabel)}</span></div>`,
        block.notes ? `<figcaption class="equation-notes">${escapeXml(block.notes)}</figcaption>` : '',
        `</figure>`,
      ].join('\n');
    case 'bibliography-entry':
      return `<p id="${escapeXml(block.anchorId)}" class="bib-entry"><strong class="bib-key">${escapeXml(block.citeKey)}</strong> ${escapeXml(block.authors)} (${escapeXml(block.year)}). <em>${escapeXml(block.title)}</em> ${escapeXml(block.publication)} <code class="bib-id">${escapeXml(block.identifier)}</code></p>`;
    case 'index-group': {
      const items = block.entries
        .map((entry) => {
          const locs = entry.locators
            .map(
              (loc) =>
                `<a href="${resolveCrossRefHref(loc.targetId, loc.targetSectionId, secId, isEpub)}" class="xref">${escapeXml(loc.label)}</a>`
            )
            .join(', ');
          const subs =
            entry.subentries && entry.subentries.length > 0
              ? `<ul class="index-sublist">${entry.subentries
                  .map(
                    (s) =>
                      `<li>${escapeXml(s.term)}, ${s.locators
                        .map(
                          (loc) =>
                            `<a href="${resolveCrossRefHref(loc.targetId, loc.targetSectionId, secId, isEpub)}" class="xref">${escapeXml(loc.label)}</a>`
                        )
                        .join(', ')}</li>`
                  )
                  .join('')}</ul>`
              : '';
          return `<li><strong>${escapeXml(entry.term)}</strong>, ${locs}${entry.seeAlso ? ` <em class="c-muted">(${escapeXml(entry.seeAlso)})</em>` : ''}${subs}</li>`;
        })
        .join('\n');
      return `<section id="${escapeXml(block.id)}" class="index-group"><h4>${escapeXml(block.letter)}</h4><ul class="index-list">${items}</ul></section>`;
    }
    case 'ornament':
      return `<div class="scene-ornament" role="separator">${escapeXml(block.glyph)}</div>`;
    case 'unicode-specimen':
      return [
        `<section id="${escapeXml(block.id)}" class="unicode-specimen">`,
        `<div class="specimen-title"><strong>${escapeXml(block.title)}</strong> <span>(${escapeXml(block.scriptLabel)})</span></div>`,
        `<p class="specimen-sample">${emitRunsHtml(block.runs, doc, isEpub, secId)}</p>`,
        `<p class="specimen-notes">${escapeXml(block.notes)}</p>`,
        `</section>`,
      ].join('\n');
  }
}

export const SHARED_EDITORIAL_CSS = `
@page { margin: 2.2cm; }
* { box-sizing: border-box; }
body {
  font-family: "EB Garamond", "Noto Serif SC", "Noto Serif TC", "Noto Serif JP", "Noto Serif KR", "Noto Serif Devanagari", "Noto Serif Bengali", "Noto Serif Thai", "Noto Serif Hebrew", "Noto Naskh Arabic", Georgia, "Times New Roman", serif;
  font-size: 11pt;
  line-height: 1.44;
  color: #18181B;
  background: #FFFFFF;
  margin: 0 auto;
  max-width: 44rem;
  padding: 2rem 1.5rem 4rem;
}
h1, h2, h3, h4 { font-weight: 700; color: #18181B; break-after: avoid; }
h1 { font-size: 2rem; margin: 0.25rem 0 0.5rem; line-height: 1.15; }
h3 { font-family: "Plus Jakarta Sans", -apple-system, sans-serif; font-size: 1.1rem; margin: 1.75rem 0 0.6rem; }
p { margin: 0 0 0.75rem; orphans: 2; widows: 2; }
p.indent { text-indent: 1.4em; }
.small-caps { font-variant-caps: small-caps; letter-spacing: 0.04em; }
.all-caps { text-transform: uppercase; letter-spacing: 0.06em; }
.dotted-ul { text-decoration: underline dotted; }
.c-muted { color: #52525B; }
.c-accent { color: #1D4ED8; }
.c-crimson { color: #B91C1C; }
code { font-family: "Courier Prime", "JetBrains Mono", monospace; font-size: 0.9em; background: #F1F1EE; padding: 0.05em 0.25em; }
.title-page { text-align: center; padding: 4rem 1rem 3rem; border-bottom: 1px solid #E4E4E7; margin-bottom: 3rem; page-break-after: always; }
.title-series { font-family: sans-serif; font-size: 0.78rem; letter-spacing: 0.08em; color: #1D4ED8; text-transform: uppercase; }
.title-main { font-size: 2.6rem; margin: 0.6rem 0; }
.title-sub { font-style: italic; color: #52525B; font-size: 1.15rem; margin-bottom: 1.5rem; }
.chapter-header { border-bottom: 1px solid #D4D4D8; padding-bottom: 0.75rem; margin: 2.5rem 0 1.5rem; page-break-before: always; }
.chapter-kicker { font-family: sans-serif; font-size: 0.85rem; color: #1D4ED8; font-variant-caps: small-caps; letter-spacing: 0.06em; margin: 0; }
.chapter-meta { font-family: sans-serif; font-size: 0.82rem; color: #52525B; margin: 0.35rem 0 0; }
.dropcap .dc-initial { float: left; font-size: 3.1rem; line-height: 0.82; padding: 0.15rem 0.45rem 0.05rem 0; font-weight: 700; color: #1D4ED8; }
.dropcap .lead-in { font-weight: 600; }
.field-report { font-family: "Courier Prime", monospace; font-size: 0.86rem; background: #F8F8F6; border: 1px solid #D4D4D8; padding: 0.85rem 1rem; margin: 1.25rem 0; }
.report-head { display: flex; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; font-weight: 700; color: #1D4ED8; border-bottom: 1px solid #E4E4E7; padding-bottom: 0.4rem; margin-bottom: 0.5rem; }
.report-line { margin: 0.2rem 0; white-space: pre-wrap; }
.epistolary-letter { font-style: italic; margin: 1.35rem 1.5rem; padding: 1rem 1.25rem; border-top: 1px solid #E4E4E7; border-bottom: 1px solid #E4E4E7; }
.letter-date { text-align: right; color: #52525B; font-size: 0.92rem; }
.letter-sig { font-weight: 700; margin-top: 0.25rem; }
blockquote { margin: 1.25rem 1.75rem; color: #52525B; font-style: italic; }
blockquote footer { text-align: right; font-style: normal; font-size: 0.85rem; margin-top: 0.35rem; }
.list-title { font-family: sans-serif; font-weight: 600; font-size: 0.92rem; margin: 1.2rem 0 0.4rem; }
ul.custom-list { list-style: none; padding-left: 1.35rem; margin: 0.35rem 0 0.85rem; }
ul.custom-list li { margin: 0.35rem 0; position: relative; }
.bullet-glyph { position: absolute; left: -1.25rem; color: #1D4ED8; }
.data-table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; font-size: 0.92rem; font-variant-numeric: tabular-nums; }
.data-table caption { text-align: left; font-family: sans-serif; font-weight: 600; font-size: 0.88rem; margin-bottom: 0.45rem; }
.data-table th, .data-table td { border: 1px solid #D4D4D8; padding: 0.45rem 0.55rem; vertical-align: top; text-align: left; }
.data-table .shaded { background: #F1F1EE; }
.data-table .num-right { text-align: right; font-family: "Courier Prime", monospace; }
.data-table .text-center { text-align: center; }
.nested-table { margin: 0.45rem 0 0; font-size: 0.84rem; }
.figure-plate { margin: 1.5rem 0; text-align: center; break-inside: avoid; }
.figure-plate img { max-width: 100%; height: auto; border: 1px solid #E4E4E7; }
.figure-plate.spot-plate img { max-width: 220px; }
.figure-plate figcaption { font-family: sans-serif; font-size: 0.84rem; color: #52525B; margin-top: 0.45rem; }
.scene-ornament { text-align: center; color: #52525B; font-size: 1.1rem; margin: 1.5rem 0; letter-spacing: 0.15em; }
.unicode-specimen { border: 1px solid #D4D4D8; padding: 0.85rem 1rem; margin: 1.25rem 0; background: #FAFAF8; }
.specimen-title { font-family: sans-serif; font-size: 0.88rem; color: #1D4ED8; margin-bottom: 0.4rem; }
.specimen-notes { font-family: sans-serif; font-size: 0.8rem; color: #52525B; margin: 0.35rem 0 0; }
.fn-ref { color: #1D4ED8; text-decoration: none; font-weight: 600; padding-left: 1px; }
.xref { color: #1D4ED8; text-decoration: underline; text-underline-offset: 2px; }
.equation-block { margin: 1.35rem 0; padding: 0.9rem 1rem; border: 1px solid #D4D4D8; background: #FAFAF8; break-inside: avoid; }
.equation-title { font-family: sans-serif; font-size: 0.82rem; font-weight: 600; color: #1D4ED8; margin-bottom: 0.5rem; }
.equation-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.equation-math { flex: 1; text-align: center; overflow-x: auto; font-size: 1.05rem; }
.equation-num { font-family: "Courier Prime", monospace; font-weight: 700; color: #1D4ED8; font-size: 0.92rem; white-space: nowrap; }
.equation-notes { font-family: sans-serif; font-size: 0.8rem; color: #52525B; margin-top: 0.5rem; font-style: italic; }
.bib-entry { padding-left: 1.75rem; text-indent: -1.75rem; margin: 0 0 0.65rem; font-size: 0.95rem; }
.bib-key { font-family: "Courier Prime", monospace; color: #1D4ED8; font-size: 0.86rem; }
.bib-id { font-size: 0.82rem; color: #52525B; }
.index-columns { column-count: 2; column-gap: 2rem; }
.index-group { break-inside: avoid; margin-bottom: 1rem; }
.index-group h4 { font-family: sans-serif; font-size: 0.95rem; color: #1D4ED8; border-bottom: 1px solid #D4D4D8; padding-bottom: 0.15rem; margin: 0 0 0.45rem; }
.index-list, .index-sublist { list-style: none; padding: 0; margin: 0; font-size: 0.88rem; }
.index-list > li { margin: 0.3rem 0; }
.index-sublist { padding-left: 1.1rem; margin-top: 0.15rem; color: #52525B; }
.chapter-footnotes { border-top: 1px solid #D4D4D8; margin-top: 2rem; padding-top: 0.75rem; font-size: 0.88rem; color: #52525B; }
.chapter-footnotes aside { margin: 0.35rem 0; }
[dir="rtl"] .data-table caption,
[dir="rtl"] .data-table th,
[dir="rtl"] .data-table td { text-align: right; }
[dir="rtl"] .data-table .num-right { text-align: left; }
[dir="rtl"] ul.custom-list { padding-left: 0; padding-right: 1.35rem; }
[dir="rtl"] .bullet-glyph { left: auto; right: -1.25rem; }
[dir="rtl"] .bib-entry { padding-left: 0; padding-right: 1.75rem; text-indent: -1.75rem; }
[dir="rtl"] .index-sublist { padding-left: 0; padding-right: 1.1rem; }
[dir="rtl"] .letter-date,
[dir="rtl"] blockquote footer { text-align: left; }
`;

export function emitSectionHtmlBody(
  section: ChapterSection,
  doc: ManuscriptDocument,
  options: { isEpub?: boolean; imageMode: 'base64' | 'relative' | 'placeholder' }
): string {
  const blockOpts = { ...options, sectionId: section.id };
  const isIndex = section.kind === 'index';
  let blocksHtml: string;
  if (isIndex) {
    const leadBlocks = section.blocks.filter((b) => b.type !== 'index-group');
    const groupBlocks = section.blocks.filter((b) => b.type === 'index-group');
    blocksHtml = [
      ...leadBlocks.map((b) => emitBlockHtml(b, doc, blockOpts)),
      `<div class="index-columns">`,
      ...groupBlocks.map((b) => emitBlockHtml(b, doc, blockOpts)),
      `</div>`,
    ].join('\n');
  } else {
    blocksHtml = section.blocks.map((b) => emitBlockHtml(b, doc, blockOpts)).join('\n');
  }

  const chapterFns = doc.footnotes.filter((fn) => fn.chapterId === section.id);
  const fnsHtml =
    chapterFns.length > 0
      ? `<section class="chapter-footnotes">${chapterFns
          .map(
            (fn) =>
              `<aside id="${fn.id}"${options.isEpub ? ' epub:type="footnote"' : ''}><strong>${fn.number}.</strong> ${emitRunsHtml(fn.runs, doc, options.isEpub, section.id)} <a href="#ref-${fn.id}">↩</a></aside>`
          )
          .join('\n')}</section>`
      : '';

  const epubType =
    options.isEpub && section.kind === 'bibliography'
      ? ' epub:type="bibliography"'
      : options.isEpub && section.kind === 'index'
      ? ' epub:type="index"'
      : '';

  return [
    `<section id="${section.id}" lang="${doc.metadata.language}" dir="${doc.metadata.direction}"${epubType}>`,
    `<header class="chapter-header">`,
    `<p class="chapter-kicker">${escapeXml(section.numberLabel)}</p>`,
    `<h1>${escapeXml(section.title)}</h1>`,
    `<p class="chapter-meta">${escapeXml(section.dateline)} · ${escapeXml(section.location)}</p>`,
    `</header>`,
    blocksHtml,
    fnsHtml,
    `</section>`,
  ].join('\n');
}

function emitSeededMoleHtml(doc: ManuscriptDocument): string {
  const lines = getSeededMoleLines(doc.config.size ?? doc.metadata.size ?? 'small');
  const paragraphs = lines
    .map((line) => (line.length === 0 ? '    <p class="mole-line"></p>' : `    <p class="mole-line">${escapeXml(line)}</p>`))
    .join('\n');

  return `<!doctype html>
<html lang="${SEEDED_MOLE_META.bcp47}" dir="${SEEDED_MOLE_META.direction}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeXml(SEEDED_MOLE_META.title)} — ${escapeXml(SEEDED_MOLE_META.subtitle)}</title>
  <meta name="author" content="${escapeXml(SEEDED_MOLE_META.author)}" />
  <style>${SHARED_EDITORIAL_CSS}
.mole-line { white-space: pre-wrap; margin: 0; min-height: 1.2em; }
  </style>
</head>
<body>
  <main>
${paragraphs}
  </main>
</body>
</html>`;
}

export function emitFullHtml(doc: ManuscriptDocument, options?: ProducerEmitOptions): string {
  const ctx = options ? resolveProducerContext(options, doc.metadata.languageCode) : null;
  if (ctx?.effectiveTraps.has('seeded-mole')) {
    return emitSeededMoleHtml(doc);
  }
  if (ctx?.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  const legacyCssOverride = ctx?.legacyFontEncoding
    ? `\nbody, h1, h2, h3, p, td, th, li, blockquote, figcaption { font-family: "${ctx.legacyFontEncoding.fontName.replace(/"/g, '\\"')}", serif; text-transform: none; font-variant-caps: normal; }`
    : '';
  const tocLinks = doc.sections
    .map(
      (s) =>
        `<li><a href="#${s.id}">${escapeXml(s.numberLabel)} — ${escapeXml(s.title)}</a> <span>(${s.wordCount} words)</span></li>`
    )
    .join('\n');

  const body = doc.sections
    .map((sec) => emitSectionHtmlBody(sec, doc, { isEpub: false, imageMode: 'base64' }))
    .join('\n');

  return `<!doctype html>
<html lang="${doc.metadata.language}" dir="${doc.metadata.direction}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeXml(doc.metadata.title)} — ${escapeXml(doc.metadata.subtitle)}</title>
  <meta name="author" content="${escapeXml(doc.metadata.author)}" />
  <style>${SHARED_EDITORIAL_CSS}${legacyCssOverride}</style>
</head>
<body>
  <header class="title-page">
    <p class="title-series">${escapeXml(doc.metadata.series)}</p>
    <h1 class="title-main">${escapeXml(doc.metadata.title)}</h1>
    <p class="title-sub">${escapeXml(doc.metadata.subtitle)}</p>
    <p><strong>${escapeXml(doc.metadata.author)}</strong> · ${escapeXml(doc.metadata.imprint)} · ISBN ${escapeXml(doc.metadata.isbn)}</p>
    <p class="c-muted">${doc.stats.totalWords} words · ${doc.stats.totalFootnotes} footnotes · ${doc.stats.totalTables} tables (${doc.stats.nestedTableCount} nested) · ${doc.stats.totalPlates} embedded plates</p>
  </header>
  <nav aria-label="Table of Contents">
    <h2>Contents</h2>
    <ol>${tocLinks}</ol>
  </nav>
  <main>
${body}
  </main>
</body>
</html>`;
}

export function emitChapterHtmlPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  return [
    `<!-- Standalone HTML5 excerpt for ${section.numberLabel} (${section.wordCount.toLocaleString()} words) -->`,
    emitSectionHtmlBody(section, doc, { isEpub: false, imageMode: 'placeholder' }),
  ].join('\n');
}
