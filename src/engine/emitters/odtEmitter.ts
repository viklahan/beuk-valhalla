import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  TableData,
} from '../../types/manuscript';
import {
  DeterministicZipEntry,
  FIXED_TIMESTAMP_ISO,
  generateDeterministicZip,
} from '../determinism';
import { escapeXml, resolveTableGrid } from './tableGridHelper';
import {
  applyTitleTraps,
  BACK_MATTER_SECTIONS,
  buildTypedTocEntries,
  DEDICATION_TEXT,
  FICTIONAL_CONTACT_BLOCK_LINES,
  getSeededMoleLines,
  PREFACE_PARAGRAPHS,
  PREFACE_TITLE,
  resolveProducerContext,
  sectionDisplayTitle,
  SEEDED_MOLE_META,
  transformDocumentForLegacyFont,
  type ProducerEmitOptions,
  type ResolvedProducerContext,
} from '../producers';

function styleNameForRun(run: InlineRun): string | null {
  if (run.bold && run.italic) return 'T_BoldItalic';
  if (run.bold) return 'T_Bold';
  if (run.italic) return 'T_Italic';
  if (run.strike) return 'T_Strike';
  if (run.underline || run.dottedUnderline) return 'T_Underline';
  if (run.smallCaps) return 'T_SmallCaps';
  if (run.superscript) return 'T_Super';
  if (run.subscript) return 'T_Sub';
  if (run.mono) return 'T_Mono';
  if (run.color === 'accent') return 'T_Accent';
  if (run.color === 'crimson') return 'T_Crimson';
  return null;
}

function emitRunsOdt(runs: InlineRun[], doc: ManuscriptDocument): string {
  return runs
    .map((run) => {
      let out = '';
      if (run.text) {
        const s = styleNameForRun(run);
        // ODF collapses a run of spaces in text; the field report's padded labels keep theirs as <text:s/>.
        const escaped = escapeXml(run.text).replace(/ {2,}/g, (m) => ` <text:s text:c="${m.length - 1}"/>`);
        const styled = s ? `<text:span text:style-name="${s}">${escaped}</text:span>` : escaped;
        out += run.xref
          ? `<text:a xlink:type="simple" xlink:href="#${escapeXml(run.xref.targetId)}">${styled}</text:a>`
          : styled;
      }
      if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
        const fn = doc.footnoteMap[run.footnoteId];
        out +=
          `<text:note text:id="ftn${fn.number}" text:note-class="footnote">` +
          `<text:note-citation>${fn.number}</text:note-citation>` +
          `<text:note-body><text:p text:style-name="Footnote">${emitRunsOdt(fn.runs, doc)}</text:p></text:note-body>` +
          `</text:note>`;
      }
      return out;
    })
    .join('');
}

function emitListOdt(items: ListItem[], doc: ManuscriptDocument, depth = 0): string {
  const styleAttr = depth === 0 ? ' text:style-name="L_CustomBullets"' : '';
  const body = items
    .map((item) => {
      const childXml = item.children && item.children.length > 0 ? emitListOdt(item.children, doc, depth + 1) : '';
      return `<text:list-item><text:p text:style-name="P_Body">${emitRunsOdt(item.runs, doc)}</text:p>${childXml}</text:list-item>`;
    })
    .join('\n');
  return `<text:list${styleAttr}>${body}</text:list>`;
}

function emitTableOdt(table: TableData, doc: ManuscriptDocument): string {
  const resolved = resolveTableGrid(table);
  const colsXml = table.columnWidthsPct
    .map((_, idx) => `<table:table-column table:style-name="TblCol_${idx % 4}"/>`)
    .join('');

  const headerRows: string[] = [];
  const bodyRows: string[] = [];

  for (const row of resolved) {
    const cellsXml = row.slots
      .map((slot) => {
        if (slot.kind === 'hmerge-cont' || slot.kind === 'vmerge-cont') {
          return '<table:covered-table-cell/>';
        }
        const attrs: string[] = [
          `table:style-name="${slot.cell.shaded ? 'TblCell_Shaded' : 'TblCell_Base'}"`,
          'office:value-type="string"',
        ];
        if (slot.colSpan > 1) attrs.push(`table:number-columns-spanned="${slot.colSpan}"`);
        if (slot.rowSpan > 1) attrs.push(`table:number-rows-spanned="${slot.rowSpan}"`);

        const pStyle = slot.cell.align === 'right' ? 'P_CellRight' : 'P_CellLeft';
        const mainP = `<text:p text:style-name="${pStyle}">${emitRunsOdt(slot.cell.runs, doc)}</text:p>`;
        const nested = slot.cell.nestedTable ? emitTableOdt(slot.cell.nestedTable, doc) : '';

        return `<table:table-cell ${attrs.join(' ')}>${mainP}${nested}</table:table-cell>`;
      })
      .join('');

    const rowXml = `<table:table-row>${cellsXml}</table:table-row>`;
    if (row.isHeader) headerRows.push(rowXml);
    else bodyRows.push(rowXml);
  }

  const caption = table.isNested
    ? ''
    : `<text:p text:style-name="P_TableCaption"><text:bookmark text:name="${escapeXml(table.anchorId || table.id)}"/>${escapeXml(table.caption)}</text:p>\n`;

  const thead = headerRows.length ? `<table:table-header-rows>${headerRows.join('')}</table:table-header-rows>` : '';

  return `${caption}<table:table table:name="${escapeXml(table.id)}" table:style-name="Tbl_Base">${colsXml}${thead}${bodyRows.join('')}</table:table>`;
}

function emitBlockOdt(
  block: ContentBlock,
  doc: ManuscriptDocument,
  ctx?: ResolvedProducerContext
): string {
  const spacer =
    ctx && !ctx.isReferenceClean && ctx.effectiveTraps.has('empty-paragraph-spacing')
      ? '\n<text:p text:style-name="P_Body"/>'
      : '';
  switch (block.type) {
    case 'dropcap-paragraph': {
      const first = block.leadIn.charAt(0);
      const rest = block.leadIn.slice(1);
      return `<text:p text:style-name="P_DropCap"><text:span text:style-name="T_DropChar">${escapeXml(first)}</text:span><text:span text:style-name="T_SmallCaps">${escapeXml(rest)}</text:span>${emitRunsOdt(block.runs, doc)}</text:p>${spacer}`;
    }
    case 'paragraph':
      return `<text:p text:style-name="${block.indent ? 'P_BodyIndent' : 'P_Body'}">${emitRunsOdt(block.runs, doc)}</text:p>${spacer}`;
    case 'subheading':
      if (ctx && !ctx.isReferenceClean && (ctx.effectiveTraps.has('no-structure-signals') || ctx.producer === 'hand-formatted')) {
        return `<text:p text:style-name="P_Body">${escapeXml(block.text)}</text:p>`;
      }
      return `<text:h text:style-name="Heading_20_2" text:outline-level="${block.level}">${escapeXml(block.text)}</text:h>`;
    case 'field-report': {
      const head = `<text:p text:style-name="P_ReportHead">${escapeXml(`${block.classification} | ${block.referenceCode} | ${block.station}`)}</text:p>`;
      const lines = block.lines
        .map((line) => `<text:p text:style-name="P_ReportLine">${emitRunsOdt(line, doc)}</text:p>`)
        .join('\n');
      return `${head}\n${lines}`;
    }
    case 'letter':
      return [
        `<text:p text:style-name="P_LetterRight">${escapeXml(block.dateline)}</text:p>`,
        `<text:p text:style-name="P_LetterBody">${escapeXml(block.salutation)}</text:p>`,
        ...block.paragraphs.map((p) => `<text:p text:style-name="P_LetterBody">${emitRunsOdt(p, doc)}</text:p>`),
        `<text:p text:style-name="P_LetterBody">${escapeXml(block.signoff)}</text:p>`,
        `<text:p text:style-name="P_LetterSig">${escapeXml(block.signature)}</text:p>`,
      ].join('\n');
    case 'blockquote':
      return [
        `<text:p text:style-name="P_Quote">${emitRunsOdt(block.runs, doc)}</text:p>`,
        block.attribution ? `<text:p text:style-name="P_QuoteAttr">${escapeXml(block.attribution)}</text:p>` : '',
      ].join('\n');
    case 'list': {
      const head = block.title
        ? `<text:p text:style-name="P_TableCaption">${escapeXml(block.title)}</text:p>\n`
        : '';
      return head + emitListOdt(block.items, doc, 0);
    }
    case 'table':
      return emitTableOdt(block.table, doc);
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return '';
      const widthCm = plate.inlineSpot ? 5.6 : 14.2;
      const heightCm = Number(((plate.height / plate.width) * widthCm).toFixed(2));
      return [
        `<text:p text:style-name="P_Center"><text:bookmark text:name="${escapeXml(block.anchorId || block.id)}"/><draw:frame draw:name="${escapeXml(plate.id)}" text:anchor-type="as-char" svg:width="${widthCm}cm" svg:height="${heightCm}cm"><draw:image xlink:href="Pictures/${plate.filename}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame></text:p>`,
        `<text:p text:style-name="P_FigureCaption"><text:span text:style-name="T_Bold">${escapeXml(block.figureNumber)} — </text:span>${escapeXml(block.caption)}</text:p>`,
      ].join('\n');
    }
    case 'equation':
      return [
        `<text:p text:style-name="P_SpecimenHead"><text:bookmark text:name="${escapeXml(block.anchorId)}"/>${escapeXml(block.title)}</text:p>`,
        `<text:p text:style-name="P_Equation"><text:span text:style-name="T_Mono">${escapeXml(block.unicodeDisplay)}</text:span>   <text:span text:style-name="T_Accent">${escapeXml(block.numberLabel)}</text:span></text:p>`,
        block.notes ? `<text:p text:style-name="P_FigureCaption">${escapeXml(block.notes)}</text:p>` : '',
      ].join('\n');
    case 'bibliography-entry':
      return (
        `<text:p text:style-name="P_BibEntry"><text:bookmark text:name="${escapeXml(block.anchorId)}"/>` +
        `<text:span text:style-name="T_Accent">${escapeXml(block.citeKey)}</text:span> ` +
        `${escapeXml(`${block.authors} (${block.year}). `)}` +
        `<text:span text:style-name="T_Italic">${escapeXml(block.title)}</text:span> ` +
        `${escapeXml(block.publication)} ` +
        `<text:span text:style-name="T_Mono">${escapeXml(block.identifier)}</text:span></text:p>`
      );
    case 'index-group': {
      const out = [`<text:p text:style-name="P_SpecimenHead">${escapeXml(block.letter)}</text:p>`];
      for (const entry of block.entries) {
        const locs = entry.locators
          .map(
            (loc) =>
              `<text:a xlink:type="simple" xlink:href="#${escapeXml(loc.targetId)}"><text:span text:style-name="T_Accent">${escapeXml(loc.label)}</text:span></text:a>`
          )
          .join(', ');
        out.push(
          `<text:p text:style-name="P_IndexEntry"><text:span text:style-name="T_Bold">${escapeXml(entry.term)}</text:span>, ${locs}${entry.seeAlso ? ` (<text:span text:style-name="T_Italic">${escapeXml(entry.seeAlso)}</text:span>)` : ''}</text:p>`
        );
        if (entry.subentries) {
          for (const sub of entry.subentries) {
            const subLocs = sub.locators
              .map(
                (loc) =>
                  `<text:a xlink:type="simple" xlink:href="#${escapeXml(loc.targetId)}"><text:span text:style-name="T_Accent">${escapeXml(loc.label)}</text:span></text:a>`
              )
              .join(', ');
            out.push(
              `<text:p text:style-name="P_IndexSubEntry">— ${escapeXml(sub.term)}, ${subLocs}</text:p>`
            );
          }
        }
      }
      return out.join('\n');
    }
    case 'ornament': {
      const glyph =
        ctx && (ctx.producer === 'hand-formatted' || ctx.producer === 'scrivener-compile')
          ? '* * *'
          : block.glyph;
      return `<text:p text:style-name="P_Ornament">${escapeXml(glyph)}</text:p>`;
    }
    case 'unicode-specimen':
      return [
        `<text:p text:style-name="P_SpecimenHead"><text:bookmark text:name="${escapeXml(block.id)}"/>${escapeXml(`${block.title} (${block.scriptLabel})`)}</text:p>`,
        `<text:p text:style-name="P_ReportLine">${emitRunsOdt(block.runs, doc)}</text:p>`,
        `<text:p text:style-name="P_FigureCaption">${escapeXml(block.notes)}</text:p>`,
      ].join('\n');
  }
}

function emitSectionOdtXml(section: ChapterSection, idx: number, doc: ManuscriptDocument): string {
  const parts: string[] = [];
  if (idx === 0) {
    parts.push(
      `<text:p text:style-name="P_Center"><text:span text:style-name="T_Accent">${escapeXml(doc.metadata.series.toUpperCase())}</text:span></text:p>`,
      `<text:h text:style-name="Title" text:outline-level="1">${escapeXml(doc.metadata.title)}</text:h>`,
      `<text:p text:style-name="P_Center"><text:span text:style-name="T_Italic">${escapeXml(doc.metadata.subtitle)}</text:span></text:p>`,
      `<text:p text:style-name="P_Center">${escapeXml(`${doc.metadata.author} · ${doc.metadata.imprint} · ISBN ${doc.metadata.isbn}`)}</text:p>`
    );
  }
  parts.push(
    `<text:p text:style-name="${idx === 0 ? 'P_ChapterKickerFirst' : 'P_ChapterKicker'}"><text:bookmark text:name="${escapeXml(section.id)}"/>${escapeXml(section.numberLabel)}</text:p>`,
    `<text:h text:style-name="Heading_20_1" text:outline-level="1">${escapeXml(section.title)}</text:h>`,
    `<text:p text:style-name="P_Dateline">${escapeXml(`${section.dateline} — ${section.location}`)}</text:p>`
  );
  for (const b of section.blocks) {
    parts.push(emitBlockOdt(b, doc));
  }
  return parts.join('\n');
}

export function emitChapterOdtXmlPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  const idx = doc.sections.findIndex((s) => s.id === section.id);
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" office:version="1.3">`,
    `  <!-- content.xml preview for ${escapeXml(section.numberLabel)} (${section.wordCount.toLocaleString()} words) -->`,
    `  <office:body><office:text>`,
    emitSectionOdtXml(section, idx === -1 ? 1 : idx, doc),
    `  </office:text></office:body>`,
    `</office:document-content>`,
  ].join('\n');
}

function emitProducerSectionsOdtXml(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext
): string {
  const parts: string[] = [];
  const noSignals = ctx.effectiveTraps.has('no-structure-signals');
  const bookTitle = applyTitleTraps(doc.metadata.title, true, ctx);

  // Title page
  const seriesLabel = ctx.legacyFontEncoding ? doc.metadata.series : doc.metadata.series.toUpperCase();
  parts.push(
    `<text:p text:style-name="P_Center"><text:span text:style-name="T_Accent">${escapeXml(seriesLabel)}</text:span></text:p>`,
    noSignals
      ? `<text:p text:style-name="P_Body">${escapeXml(bookTitle)}</text:p>`
      : `<text:h text:style-name="Title" text:outline-level="1">${escapeXml(bookTitle)}</text:h>`,
    `<text:p text:style-name="P_Center"><text:span text:style-name="T_Italic">${escapeXml(doc.metadata.subtitle)}</text:span></text:p>`,
    `<text:p text:style-name="P_Center">${escapeXml(`${doc.metadata.author} · ${doc.metadata.imprint} · ISBN ${doc.metadata.isbn}`)}</text:p>`
  );

  if (ctx.effectiveTraps.has('contact-block-on-title-page')) {
    for (const line of FICTIONAL_CONTACT_BLOCK_LINES) {
      parts.push(`<text:p text:style-name="P_Body">${escapeXml(line)}</text:p>`);
    }
  }

  if (ctx.profile.includesDedication) {
    parts.push(
      `<text:p text:style-name="P_Body">Dedication</text:p>`,
      `<text:p text:style-name="P_Body">${escapeXml(DEDICATION_TEXT)}</text:p>`
    );
  }

  if (!noSignals && ctx.effectiveTraps.has('typed-toc-page-numbers')) {
    parts.push(`<text:p text:style-name="P_TableCaption">Contents</text:p>`);
    for (const entry of buildTypedTocEntries(doc, ctx)) {
      parts.push(`<text:p text:style-name="TOC_20_1">${escapeXml(entry.glued)}</text:p>`);
    }
  }

  const emitHeading = (title: string, chapterOrdinal: number, isChapter: boolean, id?: string) => {
    const bkmk = id ? `<text:bookmark text:name="${escapeXml(id)}"/>` : '';
    if (noSignals) {
      return `<text:p text:style-name="P_Body">${bkmk}${escapeXml(title)}</text:p>`;
    }
    if (ctx.producer === 'hand-formatted') {
      const line = isChapter ? `CHAPTER ${chapterOrdinal}: ${title}` : title;
      return `<text:p text:style-name="P_Center">${bkmk}<text:span text:style-name="T_Bold">${escapeXml(line)}</text:span></text:p>`;
    }
    const styleName =
      ctx.producer === 'libreoffice' && isChapter && chapterOrdinal % 2 === 0
        ? 'Chapter_20_Heading'
        : 'Heading_20_1';
    return `<text:h text:style-name="${styleName}" text:outline-level="1">${bkmk}${escapeXml(title)}</text:h>`;
  };

  if (ctx.effectiveTraps.has('preface-first')) {
    parts.push(emitHeading(PREFACE_TITLE, 0, false));
    for (const para of PREFACE_PARAGRAPHS) {
      parts.push(`<text:p text:style-name="P_Body">${escapeXml(para)}</text:p>`);
    }
  }

  let chapterOrdinal = 0;
  doc.sections.forEach((sec, idx) => {
    const isChapter = sec.kind === 'chapter';
    if (isChapter) chapterOrdinal += 1;
    if (isChapter && chapterOrdinal === 1 && ctx.effectiveTraps.has('heading-without-text')) {
      parts.push(`<text:h text:style-name="Heading_20_1" text:outline-level="1"/>`);
    }
    if (!noSignals && ctx.producer !== 'hand-formatted') {
      parts.push(
        `<text:p text:style-name="${idx === 0 ? 'P_ChapterKickerFirst' : 'P_ChapterKicker'}">${escapeXml(sec.numberLabel)}</text:p>`
      );
    }
    parts.push(
      emitHeading(sectionDisplayTitle(sec, chapterOrdinal, ctx), chapterOrdinal, isChapter, sec.id),
      `<text:p text:style-name="P_Dateline">${escapeXml(`${sec.dateline} — ${sec.location}`)}</text:p>`
    );
    for (const b of sec.blocks) {
      parts.push(emitBlockOdt(b, doc, ctx));
    }
  });

  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    for (const back of BACK_MATTER_SECTIONS) {
      parts.push(emitHeading(back.title, 0, false));
      for (const para of back.paragraphs) {
        parts.push(`<text:p text:style-name="P_Body">${escapeXml(para)}</text:p>`);
      }
    }
  }

  return parts.join('\n');
}

function escapeOdtPreservingSpaces(raw: string): string {
  // ODF collapses consecutive ASCII spaces; preserve leading spaces and runs of 2+ spaces with <text:s/>.
  let escaped = escapeXml(raw);
  escaped = escaped.replace(/^ +/, (m) => `<text:s text:c="${m.length}"/>`);
  escaped = escaped.replace(/ {2,}/g, (m) => ` <text:s text:c="${m.length - 1}"/>`);
  return escaped;
}

async function emitSeededMoleOdtBlob(doc: ManuscriptDocument): Promise<Uint8Array> {
  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string, compression?: 'STORE' | 'DEFLATE') => {
    entries.push({ name, data, compression });
  };

  addFile('mimetype', 'application/vnd.oasis.opendocument.text', 'STORE');
  addFile(
    'META-INF/manifest.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`
  );
  addFile(
    'meta.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.3">
  <office:meta>
    <dc:title>${escapeXml(SEEDED_MOLE_META.title)}</dc:title>
    <dc:creator>${escapeXml(SEEDED_MOLE_META.author)}</dc:creator>
    <dc:subject>${escapeXml(SEEDED_MOLE_META.subtitle)}</dc:subject>
    <dc:language>${escapeXml(SEEDED_MOLE_META.bcp47)}</dc:language>
    <dc:description>Beuk - Valhalla seeded-mole ODF 1.3 stress specimen</dc:description>
    <meta:creation-date>${FIXED_TIMESTAMP_ISO}</meta:creation-date>
    <dc:date>${FIXED_TIMESTAMP_ISO}</dc:date>
  </office:meta>
</office:document-meta>`
  );
  addFile(
    'styles.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:text-properties style:font-name="Times New Roman" fo:font-size="11pt" fo:language="en" fo:country="US"/>
    </style:default-style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" fo:margin-top="2.4cm" fo:margin-bottom="2.4cm" fo:margin-left="2.4cm" fo:margin-right="2.4cm"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1"/>
  </office:master-styles>
</office:document-styles>`
  );

  const lines = getSeededMoleLines(doc.config.size ?? doc.metadata.size ?? 'small');
  const bodyXml = lines
    .map((line) =>
      line.length === 0
        ? '<text:p text:style-name="P_Body"/>'
        : `<text:p text:style-name="P_Body">${escapeOdtPreservingSpaces(line)}</text:p>`
    )
    .join('\n');

  addFile(
    'content.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P_Body" style:family="paragraph"/>
  </office:automatic-styles>
  <office:body>
    <office:text>
${bodyXml}
    </office:text>
  </office:body>
</office:document-content>`
  );

  return generateDeterministicZip(entries, 'mimetype');
}

export async function emitFullOdtBlob(
  doc: ManuscriptDocument,
  options?: ProducerEmitOptions
): Promise<Uint8Array> {
  const ctx = resolveProducerContext(options, doc.metadata.languageCode);
  if (ctx.effectiveTraps.has('seeded-mole')) {
    return emitSeededMoleOdtBlob(doc);
  }
  if (ctx.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string, compression?: 'STORE' | 'DEFLATE') => {
    entries.push({ name, data, compression });
  };

  // Per OASIS ODF 1.3 spec, `mimetype` MUST be the first entry and stored uncompressed (STORE)
  addFile('mimetype', 'application/vnd.oasis.opendocument.text', 'STORE');

  const activePlates = doc.plates
    .filter((p) => p.pngBytes.byteLength > 0)
    .slice()
    .sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));

  const picManifestEntries: string[] = [];
  for (const plate of activePlates) {
    addFile(`Pictures/${plate.filename}`, plate.pngBytes);
    picManifestEntries.push(
      `  <manifest:file-entry manifest:full-path="Pictures/${plate.filename}" manifest:media-type="${plate.mimeType}"/>`
    );
  }

  addFile(
    'META-INF/manifest.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
${picManifestEntries.join('\n')}
</manifest:manifest>`
  );

  const [bcpLang, bcpCountry = ''] = doc.metadata.language.split('-');
  const isRtl = doc.metadata.direction === 'rtl';
  const langAttrs = `fo:language="${escapeXml(bcpLang)}" style:language-complex="${escapeXml(bcpLang)}" style:language-asian="${escapeXml(bcpLang)}"${
    bcpCountry
      ? ` fo:country="${escapeXml(bcpCountry)}" style:country-complex="${escapeXml(bcpCountry)}" style:country-asian="${escapeXml(bcpCountry)}"`
      : ''
  }`;

  addFile(
    'meta.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.3">
  <office:meta>
    <dc:title>${escapeXml(doc.metadata.title)}</dc:title>
    <dc:creator>${escapeXml(doc.metadata.author)}</dc:creator>
    <dc:subject>${escapeXml(doc.metadata.subtitle)}</dc:subject>
    <dc:language>${escapeXml(doc.metadata.language)}</dc:language>
    <dc:description>Beuk - Valhalla ODF 1.3 Deterministic Test-Corpus Manuscript (${doc.stats.totalWords} words)</dc:description>
    <meta:creation-date>${FIXED_TIMESTAMP_ISO}</meta:creation-date>
    <dc:date>${FIXED_TIMESTAMP_ISO}</dc:date>${!ctx.isReferenceClean && ctx.producer === 'libreoffice' ? '\n    <meta:generator>LibreOffice/24.8</meta:generator>' : ''}
  </office:meta>
</office:document-meta>`
  );

  const legacyFontName = ctx.legacyFontEncoding ? escapeXml(ctx.legacyFontEncoding.fontName) : null;
  const defaultOdtFont = legacyFontName ?? 'EB Garamond';
  const headingOdtFont = legacyFontName ?? 'Liberation Sans';
  const fontFaceDecls = legacyFontName
    ? `\n  <office:font-face-decls>\n    <style:font-face style:name="${legacyFontName}" svg:font-family="'${legacyFontName}'"/>\n  </office:font-face-decls>`
    : '';
  const extraSvgNs = legacyFontName ? ' xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"' : '';

  const extraOdtStyles = !ctx.isReferenceClean
    ? [
        ctx.producer === 'libreoffice'
          ? `    <style:style style:name="Heading" style:family="paragraph"><style:paragraph-properties fo:keep-with-next="always"/><style:text-properties style:font-name="${headingOdtFont}"/></style:style>
    <style:style style:name="Chapter_20_Heading" style:display-name="Chapter Heading" style:family="paragraph" style:parent-style-name="Heading" style:default-outline-level="1"><style:paragraph-properties fo:keep-with-next="always" fo:margin-bottom="0.2cm"/><style:text-properties fo:font-size="19pt" fo:font-weight="bold"/></style:style>`
          : '',
        ctx.effectiveTraps.has('typed-toc-page-numbers')
          ? `    <style:style style:name="TOC_20_1" style:display-name="TOC 1" style:family="paragraph"><style:text-properties fo:font-size="11pt"/></style:style>`
          : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const heading1Attrs =
    !ctx.isReferenceClean && ctx.producer === 'libreoffice'
      ? `style:name="Heading_20_1" style:display-name="Heading 1" style:family="paragraph" style:parent-style-name="Heading" style:default-outline-level="1"`
      : `style:name="Heading_20_1" style:family="paragraph"`;

  addFile(
    'styles.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"${extraSvgNs} office:version="1.3">${fontFaceDecls}
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:paragraph-properties fo:line-height="142%" fo:orphans="2" fo:widows="2"${isRtl ? ' style:writing-mode="rl-tb"' : ''}/>
      <style:text-properties style:font-name="${defaultOdtFont}" fo:font-size="11pt" fo:color="#18181B" ${langAttrs}/>
    </style:default-style>
    <style:style style:name="Title" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="0.4cm" fo:margin-bottom="0.3cm"/><style:text-properties fo:font-size="26pt" fo:font-weight="bold"/></style:style>
    <style:style ${heading1Attrs}><style:paragraph-properties fo:keep-with-next="always" fo:margin-bottom="0.2cm"/><style:text-properties fo:font-size="19pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Heading_20_2" style:family="paragraph"><style:paragraph-properties fo:keep-with-next="always" fo:margin-top="0.5cm" fo:margin-bottom="0.2cm"/><style:text-properties fo:font-size="13pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Footnote" style:family="paragraph"><style:text-properties fo:font-size="9pt"/></style:style>${extraOdtStyles ? '\n' + extraOdtStyles : ''}
    <text:list-style style:name="L_CustomBullets">
      <text:list-level-style-bullet text:level="1" text:bullet-char="◆"><style:list-level-properties text:space-before="0.6cm" text:min-label-width="0.4cm"/></text:list-level-style-bullet>
      <text:list-level-style-bullet text:level="2" text:bullet-char="◇"><style:list-level-properties text:space-before="1.2cm" text:min-label-width="0.4cm"/></text:list-level-style-bullet>
      <text:list-level-style-bullet text:level="3" text:bullet-char="❧"><style:list-level-properties text:space-before="1.8cm" text:min-label-width="0.4cm"/></text:list-level-style-bullet>
      <text:list-level-style-bullet text:level="4" text:bullet-char="▸"><style:list-level-properties text:space-before="2.4cm" text:min-label-width="0.4cm"/></text:list-level-style-bullet>
    </text:list-style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" fo:margin-top="2.4cm" fo:margin-bottom="2.4cm" fo:margin-left="2.4cm" fo:margin-right="2.4cm"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1">
      ${
        doc.config.includeRunningHeaders
          ? `<style:header><text:p>${escapeXml(doc.metadata.title)} — Recto Folio</text:p></style:header>
      <style:header-left><text:p>${escapeXml(doc.metadata.series)}</text:p></style:header-left>
      <style:footer><text:p>Page <text:page-number/> of <text:page-count/></text:p></style:footer>`
          : ''
      }
    </style:master-page>
  </office:master-styles>
</office:document-styles>`
  );

  const sectionsXml = ctx.isReferenceClean
    ? doc.sections.map((sec, idx) => emitSectionOdtXml(sec, idx, doc)).join('\n')
    : emitProducerSectionsOdtXml(doc, ctx);

  addFile(
    'content.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="P_Body" style:family="paragraph"><style:paragraph-properties fo:margin-bottom="0.22cm"/></style:style>
    <style:style style:name="P_BodyIndent" style:family="paragraph"><style:paragraph-properties fo:text-indent="0.6cm" fo:margin-bottom="0.22cm"/></style:style>
    <style:style style:name="P_DropCap" style:family="paragraph"><style:paragraph-properties fo:margin-bottom="0.25cm"/></style:style>
    <style:style style:name="P_ChapterKickerFirst" style:family="paragraph"><style:paragraph-properties fo:break-before="page" fo:keep-with-next="always"/><style:text-properties fo:color="#1D4ED8" fo:font-variant="small-caps" fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_ChapterKicker" style:family="paragraph"><style:paragraph-properties fo:break-before="page" fo:keep-with-next="always"/><style:text-properties fo:color="#1D4ED8" fo:font-variant="small-caps" fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_Dateline" style:family="paragraph"><style:paragraph-properties fo:border-bottom="0.5pt solid #D4D4D8" fo:padding-bottom="0.15cm" fo:margin-bottom="0.45cm"/><style:text-properties fo:font-size="9pt" fo:color="#52525B"/></style:style>
    <style:style style:name="P_Center" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="0.25cm" fo:margin-bottom="0.2cm"/></style:style>
    <style:style style:name="P_Ornament" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="0.4cm" fo:margin-bottom="0.4cm"/><style:text-properties fo:font-size="12pt" fo:color="#52525B"/></style:style>
    <style:style style:name="P_FigureCaption" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.4cm"/><style:text-properties fo:font-size="9pt" fo:color="#52525B"/></style:style>
    <style:style style:name="P_TableCaption" style:family="paragraph"><style:paragraph-properties fo:keep-with-next="always" fo:margin-top="0.35cm" fo:margin-bottom="0.15cm"/><style:text-properties fo:font-weight="bold" fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_ReportHead" style:family="paragraph"><style:paragraph-properties fo:background-color="#F8F8F6" fo:margin-left="0.4cm" fo:margin-right="0.4cm" fo:margin-top="0.3cm" fo:padding="0.12cm"/><style:text-properties fo:font-family="Courier Prime" fo:font-size="9pt" fo:font-weight="bold" fo:color="#1D4ED8"/></style:style>
    <style:style style:name="P_ReportLine" style:family="paragraph"><style:paragraph-properties fo:background-color="#F8F8F6" fo:margin-left="0.4cm" fo:margin-right="0.4cm" fo:padding="0.06cm"/><style:text-properties fo:font-family="Courier Prime" fo:font-size="9pt"/></style:style>
    <style:style style:name="P_SpecimenHead" style:family="paragraph"><style:paragraph-properties fo:margin-left="0.4cm" fo:margin-top="0.3cm"/><style:text-properties fo:font-weight="bold" fo:font-size="9.5pt" fo:color="#1D4ED8"/></style:style>
    <style:style style:name="P_LetterRight" style:family="paragraph"><style:paragraph-properties fo:text-align="right" fo:margin-left="1cm" fo:margin-right="1cm" fo:margin-top="0.3cm"/><style:text-properties fo:font-style="italic"/></style:style>
    <style:style style:name="P_LetterBody" style:family="paragraph"><style:paragraph-properties fo:margin-left="1cm" fo:margin-right="1cm" fo:margin-bottom="0.18cm"/><style:text-properties fo:font-style="italic"/></style:style>
    <style:style style:name="P_LetterSig" style:family="paragraph"><style:paragraph-properties fo:margin-left="1cm" fo:margin-right="1cm" fo:margin-bottom="0.4cm"/><style:text-properties fo:font-style="italic" fo:font-weight="bold"/></style:style>
    <style:style style:name="P_Quote" style:family="paragraph"><style:paragraph-properties fo:margin-left="1cm" fo:margin-right="1cm" fo:margin-top="0.25cm"/><style:text-properties fo:font-style="italic" fo:color="#52525B"/></style:style>
    <style:style style:name="P_QuoteAttr" style:family="paragraph"><style:paragraph-properties fo:text-align="right" fo:margin-left="1cm" fo:margin-right="1cm" fo:margin-bottom="0.3cm"/><style:text-properties fo:font-size="9pt" fo:color="#52525B"/></style:style>
    <style:style style:name="P_CellLeft" style:family="paragraph"><style:paragraph-properties fo:text-align="${isRtl ? 'right' : 'left'}"/><style:text-properties fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_CellRight" style:family="paragraph"><style:paragraph-properties fo:text-align="${isRtl ? 'left' : 'right'}"/><style:text-properties fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_Equation" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:background-color="#F8F8F6" fo:padding="0.18cm" fo:margin-top="0.15cm" fo:margin-bottom="0.15cm"/><style:text-properties fo:font-size="10.5pt"/></style:style>
    <style:style style:name="P_BibEntry" style:family="paragraph"><style:paragraph-properties fo:margin-left="0.8cm" fo:text-indent="-0.8cm" fo:margin-bottom="0.18cm"/><style:text-properties fo:font-size="10pt"/></style:style>
    <style:style style:name="P_IndexEntry" style:family="paragraph"><style:paragraph-properties fo:margin-left="0.5cm" fo:text-indent="-0.5cm" fo:margin-bottom="0.08cm"/><style:text-properties fo:font-size="9.5pt"/></style:style>
    <style:style style:name="P_IndexSubEntry" style:family="paragraph"><style:paragraph-properties fo:margin-left="1.0cm" fo:text-indent="-0.3cm" fo:margin-bottom="0.06cm"/><style:text-properties fo:font-size="9pt"/></style:style>
    <style:style style:name="T_Bold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>
    <style:style style:name="T_Italic" style:family="text"><style:text-properties fo:font-style="italic"/></style:style>
    <style:style style:name="T_BoldItalic" style:family="text"><style:text-properties fo:font-weight="bold" fo:font-style="italic"/></style:style>
    <style:style style:name="T_Strike" style:family="text"><style:text-properties style:text-line-through-style="solid"/></style:style>
    <style:style style:name="T_Underline" style:family="text"><style:text-properties style:text-underline-style="solid"/></style:style>
    <style:style style:name="T_SmallCaps" style:family="text"><style:text-properties fo:font-variant="small-caps" fo:font-weight="bold"/></style:style>
    <style:style style:name="T_DropChar" style:family="text"><style:text-properties fo:font-size="22pt" fo:font-weight="bold" fo:color="#1D4ED8"/></style:style>
    <style:style style:name="T_Super" style:family="text"><style:text-properties style:text-position="super 65%"/></style:style>
    <style:style style:name="T_Sub" style:family="text"><style:text-properties style:text-position="sub 65%"/></style:style>
    <style:style style:name="T_Mono" style:family="text"><style:text-properties fo:font-family="Courier Prime" fo:font-size="9.5pt"/></style:style>
    <style:style style:name="T_Accent" style:family="text"><style:text-properties fo:color="#1D4ED8" fo:font-weight="bold"/></style:style>
    <style:style style:name="T_Crimson" style:family="text"><style:text-properties fo:color="#B91C1C"/></style:style>
    <style:style style:name="Tbl_Base" style:family="table"><style:table-properties style:width="16cm" table:align="margins"${isRtl ? ' style:writing-mode="rl-tb"' : ''}/></style:style>
    <style:style style:name="TblCol_0" style:family="table-column"><style:table-column-properties style:column-width="2.6cm"/></style:style>
    <style:style style:name="TblCol_1" style:family="table-column"><style:table-column-properties style:column-width="4.4cm"/></style:style>
    <style:style style:name="TblCol_2" style:family="table-column"><style:table-column-properties style:column-width="5.6cm"/></style:style>
    <style:style style:name="TblCol_3" style:family="table-column"><style:table-column-properties style:column-width="3.4cm"/></style:style>
    <style:style style:name="TblCell_Base" style:family="table-cell"><style:table-cell-properties fo:padding="0.14cm" fo:border="0.5pt solid #D4D4D8"/></style:style>
    <style:style style:name="TblCell_Shaded" style:family="table-cell"><style:table-cell-properties fo:padding="0.14cm" fo:border="0.5pt solid #D4D4D8" fo:background-color="#F1F1EE"/></style:style>
  </office:automatic-styles>
  <office:body>
    <office:text>
${sectionsXml}
    </office:text>
  </office:body>
</office:document-content>`
  );

  return generateDeterministicZip(entries, 'mimetype');
}
