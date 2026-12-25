import {
  ChapterSection,
  ContentBlock,
  GeometricPlate,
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
import {
  applyTitleTraps,
  BACK_MATTER_SECTIONS,
  buildTypedTocEntries,
  DEDICATION_TEXT,
  ENGLISH_CHAPTER_WORDS,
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
import { escapeXml, resolveTableGrid } from './tableGridHelper';

function docxBookmarkName(raw: string): string {
  return raw.replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40);
}

function docxBookmarkXml(raw: string | undefined, state: { bkmk: number }): string {
  if (!raw) return '';
  state.bkmk += 1;
  const id = state.bkmk;
  return `<w:bookmarkStart w:id="${id}" w:name="${docxBookmarkName(raw)}"/><w:bookmarkEnd w:id="${id}"/>`;
}

function emitRunsDocx(
  runs: InlineRun[],
  doc: ManuscriptDocument,
  baseMono = false,
  ctx?: ResolvedProducerContext
): string {
  const isGoogleDocs = ctx?.producer === 'google-docs';
  const legacyFont = ctx?.legacyFontEncoding ? escapeXml(ctx.legacyFontEncoding.fontName) : null;
  return runs
    .map((run) => {
      const rPr: string[] = [];
      if (legacyFont && !run.mono && !baseMono) {
        rPr.push(`<w:rFonts w:ascii="${legacyFont}" w:hAnsi="${legacyFont}" w:cs="${legacyFont}"/>`);
        if (isGoogleDocs) {
          rPr.push('<w:sz w:val="22"/>');
          if (!run.color && !run.xref) rPr.push('<w:color w:val="000000"/>');
        }
      } else if (isGoogleDocs && !run.mono && !baseMono) {
        rPr.push('<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>');
        rPr.push('<w:sz w:val="22"/>');
        if (!run.color && !run.xref) rPr.push('<w:color w:val="000000"/>');
      }
      if (run.bold) rPr.push('<w:b/>');
      if (run.italic) rPr.push('<w:i/>');
      if (run.underline || run.xref) rPr.push('<w:u w:val="single"/>');
      if (run.dottedUnderline) rPr.push('<w:u w:val="dotted"/>');
      if (run.strike) rPr.push('<w:strike/>');
      if (run.smallCaps && !legacyFont) rPr.push('<w:smallCaps/>');
      if (run.allCaps && !legacyFont) rPr.push('<w:caps/>');
      if (run.superscript) rPr.push('<w:vertAlign w:val="superscript"/>');
      if (run.subscript) rPr.push('<w:vertAlign w:val="subscript"/>');
      if (run.mono || baseMono) {
        rPr.push('<w:rFonts w:ascii="Courier Prime" w:hAnsi="Courier Prime" w:cs="Courier Prime"/>');
        rPr.push('<w:sz w:val="19"/>');
      }
      if (run.rtl) rPr.push('<w:rtl/>');
      if (run.color === 'muted') rPr.push('<w:color w:val="52525B"/>');
      else if (run.color === 'accent' || run.xref) rPr.push('<w:color w:val="1D4ED8"/>');
      else if (run.color === 'crimson') rPr.push('<w:color w:val="B91C1C"/>');

      const rPrXml = rPr.length > 0 ? `<w:rPr>${rPr.join('')}</w:rPr>` : '';
      let out = '';
      if (run.text) {
        const runXml = `<w:r>${rPrXml}<w:t xml:space="preserve">${escapeXml(run.text)}</w:t></w:r>`;
        if (run.xref) {
          out += `<w:hyperlink w:anchor="${docxBookmarkName(run.xref.targetId)}">${runXml}</w:hyperlink>`;
        } else {
          out += runXml;
        }
      }
      if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
        const fnNum = doc.footnoteMap[run.footnoteId].number;
        out += `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="${fnNum}"/></w:r>`;
      }
      return out;
    })
    .join('');
}

function emitListDocx(items: ListItem[], doc: ManuscriptDocument, ctx?: ResolvedProducerContext): string {
  const out: string[] = [];
  const walk = (nodes: ListItem[]) => {
    for (const item of nodes) {
      const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
      out.push(
        `<w:p><w:pPr>${bidi}<w:numPr><w:ilvl w:val="${item.level}"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="80"/></w:pPr>${emitRunsDocx(item.runs, doc, false, ctx)}</w:p>`
      );
      if (item.children) walk(item.children);
    }
  };
  walk(items);
  return out.join('\n');
}

function emitTableDocx(table: TableData, doc: ManuscriptDocument, ctx?: ResolvedProducerContext): string {
  const totalDxa = table.isNested ? 3200 : 9000;
  const colWidths = table.columnWidthsPct.map((pct) => Math.round((pct / 100) * totalDxa));
  const resolved = resolveTableGrid(table);

  const gridCols = colWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const borders =
    '<w:tblBorders>' +
    '<w:top w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>' +
    '<w:left w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>' +
    '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>' +
    '<w:right w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>' +
    '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E4E4E7"/>' +
    '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E4E4E7"/>' +
    '</w:tblBorders>';

  const rowsXml = resolved
    .map((row) => {
      const trPr: string[] = [];
      if (row.isHeader) trPr.push('<w:tblHeader/>');
      if (row.keepTogether) trPr.push('<w:cantSplit/>');

      const cellsXml: string[] = [];
      for (const slot of row.slots) {
        if (slot.kind === 'hmerge-cont') continue;
        if (slot.kind === 'vmerge-cont') {
          const w = colWidths[slot.colIndex] || 1800;
          cellsXml.push(
            `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:vMerge/></w:tcPr><w:p/></w:tc>`
          );
          continue;
        }

        let cellW = 0;
        for (let k = 0; k < slot.colSpan; k++) {
          cellW += colWidths[slot.colIndex + k] || 1800;
        }
        const tcPr: string[] = [`<w:tcW w:w="${cellW}" w:type="dxa"/>`];
        if (slot.colSpan > 1) tcPr.push(`<w:gridSpan w:val="${slot.colSpan}"/>`);
        if (slot.rowSpan > 1) tcPr.push('<w:vMerge w:val="restart"/>');
        if (slot.cell.shaded) tcPr.push('<w:shd w:val="clear" w:color="auto" w:fill="F1F1EE"/>');

        const jc =
          slot.cell.align === 'right'
            ? '<w:jc w:val="right"/>'
            : slot.cell.align === 'center'
            ? '<w:jc w:val="center"/>'
            : '';

        const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
        const mainP = `<w:p><w:pPr>${bidi}${jc}<w:spacing w:before="40" w:after="40"/></w:pPr>${emitRunsDocx(slot.cell.runs, doc, false, ctx)}</w:p>`;
        const nestedXml = slot.cell.nestedTable
          ? emitTableDocx(slot.cell.nestedTable, doc, ctx) + '<w:p/>'
          : '';

        cellsXml.push(`<w:tc><w:tcPr>${tcPr.join('')}</w:tcPr>${mainP}${nestedXml}</w:tc>`);
      }

      return `<w:tr>${trPr.length ? `<w:trPr>${trPr.join('')}</w:trPr>` : ''}${cellsXml.join('')}</w:tr>`;
    })
    .join('\n');

  const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
  const bidiVisual = doc.metadata.direction === 'rtl' ? '<w:bidiVisual/>' : '';
  const captionXml = table.isNested
    ? ''
    : `<w:p><w:pPr>${bidi}<w:keepNext/><w:spacing w:before="200" w:after="80"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="19"/></w:rPr><w:t>${escapeXml(table.caption)}</w:t></w:r></w:p>\n`;

  return `${captionXml}<w:tbl><w:tblPr>${bidiVisual}<w:tblW w:w="${totalDxa}" w:type="dxa"/>${borders}</w:tblPr><w:tblGrid>${gridCols}</w:tblGrid>${rowsXml}</w:tbl>`;
}

function emitPlateDocx(
  plate: GeometricPlate,
  relId: string,
  figureNumber: string,
  caption: string,
  drawingCounter: number,
  bookmarkXml: string
): string {
  // 1 pixel at 96 DPI = 9525 EMUs; cap width at ~5.6 inches (5120000 EMUs) or 2.2 in for inline spot
  const maxCx = plate.inlineSpot ? 2000000 : 5120000;
  const rawCx = plate.width * 9525;
  const scale = rawCx > maxCx ? maxCx / rawCx : 1;
  const cx = Math.round(rawCx * scale);
  const cy = Math.round(plate.height * 9525 * scale);

  return [
    `<w:p><w:pPr><w:jc w:val="center"/><w:keepNext/><w:spacing w:before="200" w:after="80"/></w:pPr>${bookmarkXml}`,
    `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">`,
    `<wp:extent cx="${cx}" cy="${cy}"/>`,
    `<wp:docPr id="${drawingCounter}" name="${escapeXml(plate.title)}" descr="${escapeXml(plate.alt)}"/>`,
    `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">`,
    `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">`,
    `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">`,
    `<pic:nvPicPr><pic:cNvPr id="${drawingCounter}" name="${escapeXml(plate.filename)}"/><pic:cNvPicPr/></pic:nvPicPr>`,
    `<pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`,
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>`,
    `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`,
    `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="200"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="18"/><w:color w:val="52525B"/></w:rPr><w:t xml:space="preserve">${escapeXml(figureNumber)} — </w:t></w:r><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(caption)}</w:t></w:r></w:p>`,
  ].join('');
}

function getBodyStyleTag(ctx?: ResolvedProducerContext): string {
  if (!ctx || ctx.isReferenceClean) return '';
  if (ctx.producer === 'pages-observed') return '<w:pStyle w:val="Body"/>';
  if (ctx.producer === 'custom-styles') return '<w:pStyle w:val="ManuscriptBody"/>';
  return '';
}

function getSubheadingXml(
  text: string,
  bidi: string,
  ctx?: ResolvedProducerContext
): string {
  if (!ctx || ctx.isReferenceClean) {
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading2"/><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
  }
  if (ctx.effectiveTraps.has('no-structure-signals')) {
    const plainStyle = ctx.producer === 'pages-observed' ? 'Body' : 'Normal';
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="${plainStyle}"/></w:pPr><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
  }
  if (ctx.producer === 'pages-observed') {
    // The 2026-12-08 observed file had NO Heading 2 style; every sub-heading is plain Body (bold run).
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Body"/><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
  }
  if (ctx.producer === 'hand-formatted' || ctx.producer === 'scrivener-compile') {
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:before="200" w:after="80"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="26"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
  }
  if (ctx.producer === 'typed-only') {
    const outText = ctx.legacyFontEncoding ? text : text.toUpperCase();
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr><w:r><w:t>${escapeXml(outText)}</w:t></w:r></w:p>`;
  }
  if (ctx.producer === 'custom-styles') {
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="SubHeadingCustom"/><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
  }
  return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading2"/><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function emitBlockDocx(
  block: ContentBlock,
  doc: ManuscriptDocument,
  plateRelMap: Record<string, string>,
  drawingState: { count: number; bkmk: number },
  ctx?: ResolvedProducerContext
): string {
  const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
  const bodyStyle = getBodyStyleTag(ctx);
  const addEmptySpacer = Boolean(ctx && !ctx.isReferenceClean && ctx.effectiveTraps.has('empty-paragraph-spacing'));
  const spacerXml = addEmptySpacer
    ? `\n<w:p><w:pPr>${bodyStyle || '<w:pStyle w:val="Normal"/>'}</w:pPr></w:p>`
    : '';

  switch (block.type) {
    case 'dropcap-paragraph': {
      const firstChar = block.leadIn.charAt(0);
      const restLead = block.leadIn.slice(1);
      return (
        `<w:p><w:pPr>${bodyStyle}${bidi}<w:widowControl/><w:spacing w:after="140" w:line="330" w:lineRule="auto"/></w:pPr>` +
        `<w:r><w:rPr><w:b/><w:sz w:val="44"/><w:color w:val="1D4ED8"/></w:rPr><w:t>${escapeXml(firstChar)}</w:t></w:r>` +
        `<w:r><w:rPr><w:smallCaps/><w:b/></w:rPr><w:t xml:space="preserve">${escapeXml(restLead)}</w:t></w:r>` +
        `${emitRunsDocx(block.runs, doc, false, ctx)}</w:p>${spacerXml}`
      );
    }
    case 'paragraph': {
      const ind = block.indent ? '<w:ind w:firstLine="360"/>' : '';
      return `<w:p><w:pPr>${bodyStyle}${bidi}<w:widowControl/>${ind}<w:spacing w:after="120" w:line="330" w:lineRule="auto"/></w:pPr>${emitRunsDocx(block.runs, doc, false, ctx)}</w:p>${spacerXml}`;
    }
    case 'subheading':
      return getSubheadingXml(block.text, bidi, ctx);
    case 'field-report': {
      const shd = '<w:shd w:val="clear" w:color="auto" w:fill="F8F8F6"/>';
      const ind = '<w:ind w:left="240" w:right="240"/>';
      const header = `<w:p><w:pPr>${bodyStyle}${shd}${ind}<w:keepNext/><w:spacing w:before="180" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:rFonts w:ascii="Courier Prime" w:hAnsi="Courier Prime"/><w:sz w:val="18"/></w:rPr><w:t>${escapeXml(`${block.classification} | ${block.referenceCode} | ${block.station}`)}</w:t></w:r></w:p>`;
      const lines = block.lines
        .map(
          (line, idx) =>
            `<w:p><w:pPr>${bodyStyle}${shd}${ind}<w:spacing w:after="${idx === block.lines.length - 1 ? 180 : 40}"/></w:pPr>${emitRunsDocx(line, doc, true, ctx)}</w:p>`
        )
        .join('\n');
      return `${header}\n${lines}`;
    }
    case 'letter': {
      const ind = '<w:ind w:left="480" w:right="480"/>';
      return [
        `<w:p><w:pPr>${bodyStyle}${bidi}${ind}<w:jc w:val="right"/><w:spacing w:before="180" w:after="80"/></w:pPr><w:r><w:rPr><w:i/></w:rPr><w:t>${escapeXml(block.dateline)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr>${bodyStyle}${bidi}${ind}<w:spacing w:after="80"/></w:pPr><w:r><w:rPr><w:i/></w:rPr><w:t>${escapeXml(block.salutation)}</w:t></w:r></w:p>`,
        ...block.paragraphs.map(
          (p) => `<w:p><w:pPr>${bodyStyle}${bidi}${ind}<w:ind w:firstLine="240"/><w:spacing w:after="100"/></w:pPr>${emitRunsDocx(p, doc, false, ctx)}</w:p>`
        ),
        `<w:p><w:pPr>${bodyStyle}${bidi}${ind}<w:spacing w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:i/></w:rPr><w:t>${escapeXml(block.signoff)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr>${bodyStyle}${bidi}${ind}<w:spacing w:after="200"/></w:pPr><w:r><w:rPr><w:b/><w:i/></w:rPr><w:t>${escapeXml(block.signature)}</w:t></w:r></w:p>`,
      ].join('\n');
    }
    case 'blockquote': {
      const parts = [
        `<w:p><w:pPr>${bodyStyle}${bidi}<w:ind w:left="540" w:right="540"/><w:spacing w:before="140" w:after="60"/></w:pPr><w:r><w:rPr><w:i/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(block.runs.map((r) => r.text).join(''))}</w:t></w:r></w:p>`,
      ];
      if (block.attribution) {
        parts.push(
          `<w:p><w:pPr>${bodyStyle}${bidi}<w:ind w:left="540" w:right="540"/><w:jc w:val="right"/><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(block.attribution)}</w:t></w:r></w:p>`
        );
      }
      return parts.join('\n');
    }
    case 'list': {
      const head = block.title
        ? `<w:p><w:pPr>${bodyStyle}${bidi}<w:keepNext/><w:spacing w:before="160" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(block.title)}</w:t></w:r></w:p>\n`
        : '';
      return head + emitListDocx(block.items, doc, ctx);
    }
    case 'table':
      return (
        `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>${docxBookmarkXml(block.table.anchorId || block.table.id, drawingState)}</w:p>\n` +
        emitTableDocx(block.table, doc, ctx)
      );
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      const relId = plateRelMap[block.plateId];
      if (!plate || !relId) return '';
      drawingState.count += 1;
      return emitPlateDocx(
        plate,
        relId,
        block.figureNumber,
        block.caption,
        drawingState.count,
        docxBookmarkXml(block.anchorId || block.id, drawingState)
      );
    }
    case 'equation': {
      const bkmk = docxBookmarkXml(block.anchorId, drawingState);
      const parts = [
        `<w:p><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="40"/></w:pPr>${bkmk}<w:r><w:rPr><w:b/><w:sz w:val="18"/><w:color w:val="1D4ED8"/></w:rPr><w:t>${escapeXml(block.title)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F8F8F6"/><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr>` +
          `<m:oMathPara><m:oMath><m:r><m:t xml:space="preserve">${escapeXml(block.unicodeDisplay)}</m:t></m:r></m:oMath></m:oMathPara>` +
          `<w:r><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">   ${escapeXml(block.numberLabel)}</w:t></w:r></w:p>`,
      ];
      if (block.notes) {
        parts.push(
          `<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(block.notes)}</w:t></w:r></w:p>`
        );
      }
      return parts.join('\n');
    }
    case 'bibliography-entry': {
      const bkmk = docxBookmarkXml(block.anchorId, drawingState);
      return (
        `<w:p><w:pPr><w:ind w:left="480" w:hanging="480"/><w:spacing w:after="100"/></w:pPr>${bkmk}` +
        `<w:r><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:rFonts w:ascii="Courier Prime" w:hAnsi="Courier Prime"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">${escapeXml(block.citeKey)} </w:t></w:r>` +
        `<w:r><w:t xml:space="preserve">${escapeXml(`${block.authors} (${block.year}). `)}</w:t></w:r>` +
        `<w:r><w:rPr><w:i/></w:rPr><w:t xml:space="preserve">${escapeXml(block.title)} </w:t></w:r>` +
        `<w:r><w:t xml:space="preserve">${escapeXml(block.publication)} </w:t></w:r>` +
        `<w:r><w:rPr><w:color w:val="52525B"/><w:rFonts w:ascii="Courier Prime" w:hAnsi="Courier Prime"/><w:sz w:val="17"/></w:rPr><w:t>${escapeXml(block.identifier)}</w:t></w:r></w:p>`
      );
    }
    case 'index-group': {
      const out: string[] = [
        `<w:p><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="D4D4D8"/></w:pBdr><w:spacing w:before="180" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:sz w:val="22"/></w:rPr><w:t>${escapeXml(block.letter)}</w:t></w:r></w:p>`,
      ];
      for (const entry of block.entries) {
        const locsXml = entry.locators
          .map(
            (loc) =>
              `<w:hyperlink w:anchor="${docxBookmarkName(loc.targetId)}"><w:r><w:rPr><w:color w:val="1D4ED8"/><w:u w:val="single"/><w:sz w:val="19"/></w:rPr><w:t>${escapeXml(loc.label)}</w:t></w:r></w:hyperlink>`
          )
          .join(`<w:r><w:t xml:space="preserve">, </w:t></w:r>`);
        out.push(
          `<w:p><w:pPr><w:ind w:left="320" w:hanging="320"/><w:spacing w:after="50"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${escapeXml(entry.term)}, </w:t></w:r>${locsXml}${entry.seeAlso ? `<w:r><w:rPr><w:i/><w:color w:val="52525B"/></w:rPr><w:t xml:space="preserve"> (${escapeXml(entry.seeAlso)})</w:t></w:r>` : ''}</w:p>`
        );
        if (entry.subentries) {
          for (const sub of entry.subentries) {
            const subXml = sub.locators
              .map(
                (loc) =>
                  `<w:hyperlink w:anchor="${docxBookmarkName(loc.targetId)}"><w:r><w:rPr><w:color w:val="1D4ED8"/><w:u w:val="single"/><w:sz w:val="18"/></w:rPr><w:t>${escapeXml(loc.label)}</w:t></w:r></w:hyperlink>`
              )
              .join(`<w:r><w:t xml:space="preserve">, </w:t></w:r>`);
            out.push(
              `<w:p><w:pPr><w:ind w:left="560" w:hanging="200"/><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">— ${escapeXml(sub.term)}, </w:t></w:r>${subXml}</w:p>`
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
      return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="180" w:after="180"/></w:pPr><w:r><w:rPr><w:sz w:val="24"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(glyph)}</w:t></w:r></w:p>`;
    }
    case 'unicode-specimen':
      return [
        `<w:p><w:pPr><w:ind w:left="240" w:right="240"/><w:keepNext/><w:spacing w:before="160" w:after="40"/></w:pPr>${docxBookmarkXml(block.id, drawingState)}<w:r><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:sz w:val="19"/></w:rPr><w:t>${escapeXml(`${block.title} (${block.scriptLabel})`)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr><w:ind w:left="240" w:right="240"/><w:spacing w:after="60"/></w:pPr>${emitRunsDocx(block.runs, doc, false, ctx)}</w:p>`,
        `<w:p><w:pPr><w:ind w:left="240" w:right="240"/><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(block.notes)}</w:t></w:r></w:p>`,
      ].join('\n');
  }
}

function emitSectionDocxXmlReference(
  section: ChapterSection,
  idx: number,
  doc: ManuscriptDocument,
  plateRelMap: Record<string, string>,
  drawingState: { count: number; bkmk: number }
): string {
  const parts: string[] = [];
  const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
  if (idx === 0) {
    parts.push(
      `<w:p><w:pPr>${bidi}<w:jc w:val="center"/><w:spacing w:before="480" w:after="120"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="1D4ED8"/></w:rPr><w:t>${escapeXml(doc.metadata.series.toUpperCase())}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="56"/></w:rPr><w:t>${escapeXml(doc.metadata.title)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="26"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(doc.metadata.subtitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:jc w:val="center"/><w:spacing w:after="360"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(`${doc.metadata.author} · ${doc.metadata.imprint} · ISBN ${doc.metadata.isbn}`)}</w:t></w:r></w:p>`,
      `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`
    );
  } else {
    parts.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`);
  }

  parts.push(
    `<w:p><w:pPr>${bidi}<w:keepNext/><w:spacing w:before="200" w:after="40"/></w:pPr>${docxBookmarkXml(section.id, drawingState)}<w:r><w:rPr><w:smallCaps/><w:color w:val="1D4ED8"/><w:sz w:val="19"/></w:rPr><w:t>${escapeXml(section.numberLabel)}</w:t></w:r></w:p>`,
    `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading1"/><w:keepNext/><w:spacing w:after="80"/></w:pPr><w:r><w:t>${escapeXml(section.title)}</w:t></w:r></w:p>`,
    `<w:p><w:pPr>${bidi}<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="6" w:color="D4D4D8"/></w:pBdr><w:spacing w:after="240"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(`${section.dateline} — ${section.location}`)}</w:t></w:r></w:p>`
  );

  for (const b of section.blocks) {
    parts.push(emitBlockDocx(b, doc, plateRelMap, drawingState));
  }
  return parts.join('\n');
}

function buildProducerStylesXml(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext,
  bcp47: string,
  bidi: string
): string {
  const needsTocStyle =
    ctx.effectiveTraps.has('typed-toc-page-numbers') ||
    ctx.effectiveTraps.has('toc-field-not-updated') ||
    ctx.producer === 'word-win' ||
    ctx.producer === 'word-mac' ||
    ctx.producer === 'pages-observed';

  const tocStyleDef = needsTocStyle
    ? `\n  <w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="${ctx.producer === 'pages-observed' || ctx.effectiveTraps.has('typed-toc-page-numbers') ? 'TOC 1' : 'toc 1'}"/><w:basedOn w:val="${ctx.producer === 'pages-observed' ? 'Body' : 'Normal'}"/><w:rPr><w:sz w:val="22"/></w:rPr></w:style>`
    : '';

  const footnoteStyles = [
    `  <w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/><w:sz w:val="18"/><w:color w:val="1D4ED8"/></w:rPr></w:style>`,
    `  <w:style w:type="paragraph" w:styleId="FootnoteText"><w:name w:val="footnote text"/><w:basedOn w:val="${ctx.producer === 'pages-observed' ? 'Default' : 'Normal'}"/><w:rPr><w:sz w:val="18"/></w:rPr></w:style>`,
  ].join('\n');

  const legacyFont = ctx.legacyFontEncoding ? escapeXml(ctx.legacyFontEncoding.fontName) : null;
  const f = (fallback: string) => legacyFont ?? fallback;

  const pagesFootnoteStyles =
    doc.footnotes.length > 0 ? `\n${footnoteStyles}` : '';

  if (ctx.producer === 'pages-observed') {
    // Observed 2026-12-08 file defines ONLY Default, Body, Heading (outlineLvl=0), and TOC 1
    // (plus footnote styles only when the book has footnotes). Zero Heading1..Heading9 styles.
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('Georgia')}" w:hAnsi="${f('Georgia')}" w:cs="${f('Georgia')}"/><w:sz w:val="22"/><w:color w:val="18181B"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Default"><w:name w:val="Default"/></w:style>
  <w:style w:type="paragraph" w:styleId="Body"><w:name w:val="Body"/><w:basedOn w:val="Default"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading"><w:name w:val="Heading"/><w:basedOn w:val="Body"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>${tocStyleDef}${pagesFootnoteStyles}
</w:styles>`;
  }

  if (ctx.producer === 'word-win' || ctx.producer === 'word-mac') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('Calibri')}" w:hAnsi="${f('Calibri')}" w:cs="${f('Calibri')}"/><w:sz w:val="22"/><w:color w:val="18181B"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pageBreakBefore/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="2F5496"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="2F5496"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="1F3763"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="TOCHeading"><w:name w:val="TOC Heading"/><w:basedOn w:val="Heading1"/><w:pPr><w:outlineLvl w:val="9"/></w:pPr></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
  }

  if (ctx.producer === 'google-docs') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('Arial')}" w:hAnsi="${f('Arial')}" w:cs="${f('Arial')}"/><w:sz w:val="22"/><w:color w:val="000000"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:sz w:val="52"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="30"/><w:color w:val="666666"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:sz w:val="40"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:sz w:val="32"/></w:rPr></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
  }

  if (ctx.producer === 'libreoffice') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('Liberation Serif')}" w:hAnsi="${f('Liberation Serif')}" w:cs="${f('Liberation Serif')}"/><w:sz w:val="24"/><w:color w:val="000000"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading"><w:name w:val="Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:rFonts w:ascii="${f('Liberation Sans')}" w:hAnsi="${f('Liberation Sans')}"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="Heading 1"/><w:basedOn w:val="Heading"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="ChapterHeadingLO"><w:name w:val="Chapter Heading"/><w:basedOn w:val="Heading"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="Heading 2"/><w:basedOn w:val="Heading"/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
  }

  if (ctx.producer === 'custom-styles') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('EB Garamond')}" w:hAnsi="${f('EB Garamond')}" w:cs="${f('EB Garamond')}"/><w:sz w:val="22"/><w:color w:val="18181B"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="120" w:line="320" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="ManuscriptBody"><w:name w:val="Manuscript Body"/><w:basedOn w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="BaseChapterHeading"><w:name w:val="Base Chapter Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="CT"><w:name w:val="Chapter Title"/><w:basedOn w:val="BaseChapterHeading"/><w:rPr><w:b/><w:sz w:val="38"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="SubHeadingCustom"><w:name w:val="Section Subhead"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
  }

  if (
    ctx.producer === 'scrivener-compile' ||
    ctx.producer === 'hand-formatted' ||
    ctx.producer === 'typed-only'
  ) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('Times New Roman')}" w:hAnsi="${f('Times New Roman')}" w:cs="${f('Times New Roman')}"/><w:sz w:val="24"/><w:color w:val="000000"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
  }

  // Reference + explicit traps fallback
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${f('EB Garamond')}" w:hAnsi="${f('EB Garamond')}" w:cs="${f('EB Garamond')}"/><w:sz w:val="22"/><w:color w:val="18181B"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="120" w:line="330" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="38"/><w:color w:val="18181B"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="${f('Plus Jakarta Sans')}" w:hAnsi="${f('Plus Jakarta Sans')}"/><w:b/><w:sz w:val="26"/><w:color w:val="18181B"/></w:rPr></w:style>${tocStyleDef}
${footnoteStyles}
</w:styles>`;
}

function buildAppXml(ctx: ResolvedProducerContext): string | null {
  if (ctx.producer === 'word-win') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Microsoft Office Word</Application>
  <AppVersion>16.0000</AppVersion>
  <Company></Company>
</Properties>`;
  }
  if (ctx.producer === 'word-mac') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Microsoft Macintosh Word</Application>
  <AppVersion>16.0000</AppVersion>
  <Company></Company>
</Properties>`;
  }
  if (ctx.producer === 'libreoffice') {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>LibreOffice/24.8</Application>
  <Company></Company>
</Properties>`;
  }
  return null;
}

function emitProducerHeadingDocx(
  title: string,
  chapterOrdinal: number,
  isLastChapter: boolean,
  isChapter: boolean,
  bookmarkXml: string,
  bidi: string,
  ctx: ResolvedProducerContext,
  sectionIndex: number
): string {
  if (ctx.effectiveTraps.has('no-structure-signals')) {
    const plainStyle = ctx.producer === 'pages-observed' ? 'Body' : 'Normal';
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="${plainStyle}"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
  }

  switch (ctx.producer) {
    case 'pages-observed':
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;

    case 'word-win':
    case 'word-mac':
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading1"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;

    case 'google-docs': {
      const gFont = ctx.legacyFontEncoding ? escapeXml(ctx.legacyFontEncoding.fontName) : 'Arial';
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading1"/><w:spacing w:before="320" w:after="120"/></w:pPr>${bookmarkXml}<w:r><w:rPr><w:rFonts w:ascii="${gFont}" w:hAnsi="${gFont}"/><w:sz w:val="40"/><w:color w:val="000000"/></w:rPr><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
    }

    case 'libreoffice': {
      const styleId = isChapter && chapterOrdinal % 2 === 0 ? 'ChapterHeadingLO' : 'Heading1';
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="${styleId}"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
    }

    case 'custom-styles': {
      if (isLastChapter) {
        // Direct paragraph outlineLvl with NO heading style!
        return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:outlineLvl w:val="0"/><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr>${bookmarkXml}<w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
      }
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="CT"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
    }

    case 'scrivener-compile': {
      if (isChapter) {
        const word = ENGLISH_CHAPTER_WORDS[chapterOrdinal - 1] ?? String(chapterOrdinal);
        return [
          `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:before="480" w:after="120"/></w:pPr>${bookmarkXml}<w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t>${escapeXml(`Chapter ${word}`)}</w:t></w:r></w:p>`,
          `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t>${escapeXml(title)}</w:t></w:r></w:p>`,
        ].join('\n');
      }
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:before="360" w:after="180"/></w:pPr>${bookmarkXml}<w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
    }

    case 'hand-formatted': {
      const label = isChapter
        ? `CHAPTER ${chapterOrdinal}`
        : ctx.legacyFontEncoding
          ? title
          : title.toUpperCase();
      const lines = [
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:before="480" w:after="120"/></w:pPr>${bookmarkXml}<w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>${escapeXml(label)}</w:t></w:r></w:p>`,
      ];
      if (isChapter) {
        lines.push(
          `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="30"/></w:rPr><w:t>${escapeXml(title)}</w:t></w:r></w:p>`
        );
      }
      return lines.join('\n');
    }

    case 'typed-only': {
      const upperOrRaw = ctx.legacyFontEncoding ? title : title.toUpperCase();
      const text = isChapter
        ? sectionIndex % 2 === 0
          ? `${chapterOrdinal}. ${title}`
          : upperOrRaw
        : upperOrRaw;
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
    }

    default:
      return `<w:p><w:pPr>${bidi}<w:pStyle w:val="Heading1"/><w:keepNext/><w:spacing w:after="80"/></w:pPr>${bookmarkXml}<w:r><w:t>${escapeXml(title)}</w:t></w:r></w:p>`;
  }
}

function emitEmptyHeadingParagraphDocx(bidi: string, ctx: ResolvedProducerContext): string {
  const styleId =
    ctx.producer === 'pages-observed'
      ? 'Heading'
      : ctx.producer === 'custom-styles'
      ? 'CT'
      : ctx.producer === 'hand-formatted' ||
        ctx.producer === 'scrivener-compile' ||
        ctx.producer === 'typed-only'
      ? 'Normal'
      : 'Heading1';
  return `<w:p><w:pPr>${bidi}<w:pStyle w:val="${styleId}"/></w:pPr></w:p>`;
}

function emitWordTocFieldDocx(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext,
  bidi: string
): string {
  const stale = ctx.effectiveTraps.has('toc-field-not-updated');
  const entries = buildTypedTocEntries(doc, ctx);
  const headingStyle =
    ctx.producer === 'word-win' || ctx.producer === 'word-mac'
      ? 'TOCHeading'
      : ctx.producer === 'pages-observed'
      ? 'Body'
      : 'Normal';

  const cachedParagraphs = entries.map((e, i) => {
    const label = stale
      ? `Draft Section ${i + 1} (Unupdated Working Title)`
      : e.title;
    const pg = stale ? String(99 + i * 3) : e.pageLabel;
    return `<w:p><w:pPr>${bidi}<w:pStyle w:val="TOC1"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(label)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${escapeXml(pg)}</w:t></w:r></w:p>`;
  });

  return [
    `<w:p><w:pPr>${bidi}<w:pStyle w:val="${headingStyle}"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>Contents</w:t></w:r></w:p>`,
    `<w:p><w:pPr>${bidi}<w:pStyle w:val="TOC1"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r></w:p>`,
    ...cachedParagraphs,
    `<w:p><w:pPr>${bidi}<w:pStyle w:val="TOC1"/></w:pPr><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`,
  ].join('\n');
}

function emitTypedTocDocx(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext,
  bidi: string
): string {
  const entries = buildTypedTocEntries(doc, ctx);
  const bodyStyle = ctx.producer === 'pages-observed' ? 'Body' : 'Normal';
  return [
    `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyle}"/><w:spacing w:before="200" w:after="120"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t>Contents</w:t></w:r></w:p>`,
    ...entries.map(
      (e) =>
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="TOC1"/></w:pPr><w:r><w:t>${escapeXml(e.glued)}</w:t></w:r></w:p>`
    ),
  ].join('\n');
}

function emitProducerDocumentBodyXml(
  doc: ManuscriptDocument,
  plateRelMap: Record<string, string>,
  drawingState: { count: number; bkmk: number },
  ctx: ResolvedProducerContext
): string {
  const parts: string[] = [];
  const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
  const noSignals = ctx.effectiveTraps.has('no-structure-signals');
  const usesEmptyPageBreak =
    !noSignals &&
    ctx.producer !== 'word-win' &&
    ctx.producer !== 'word-mac' &&
    ctx.producer !== 'typed-only';
  const usesWordSectionBreaks =
    !noSignals && (ctx.producer === 'word-win' || ctx.producer === 'word-mac');

  const pageBreakP = `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
  const wordSectBreakP = `<w:p><w:pPr><w:sectPr>${bidi}<w:type w:val="nextPage"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:pPr></w:p>`;

  const bookTitle = applyTitleTraps(doc.metadata.title, true, ctx);
  const bodyStyleId =
    ctx.producer === 'pages-observed'
      ? 'Body'
      : ctx.producer === 'custom-styles'
      ? 'ManuscriptBody'
      : 'Normal';

  // 1. Title Page
  if (ctx.producer === 'pages-observed') {
    parts.push(
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Body"/></w:pPr><w:r><w:t>${escapeXml(bookTitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Body"/></w:pPr><w:r><w:t>${escapeXml(doc.metadata.subtitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Body"/></w:pPr><w:r><w:t>${escapeXml(`By ${doc.metadata.author}`)}</w:t></w:r></w:p>`
    );
  } else if (ctx.producer === 'google-docs') {
    const gFont = ctx.legacyFontEncoding ? escapeXml(ctx.legacyFontEncoding.fontName) : 'Arial';
    parts.push(
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Title"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="${gFont}" w:hAnsi="${gFont}"/><w:sz w:val="52"/></w:rPr><w:t>${escapeXml(bookTitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Subtitle"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="${gFont}" w:hAnsi="${gFont}"/><w:sz w:val="30"/></w:rPr><w:t>${escapeXml(doc.metadata.subtitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="${gFont}" w:hAnsi="${gFont}"/><w:sz w:val="22"/></w:rPr><w:t>${escapeXml(`By ${doc.metadata.author} · ${doc.metadata.imprint}`)}</w:t></w:r></w:p>`
    );
  } else if (noSignals || ctx.producer === 'typed-only') {
    parts.push(
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr><w:r><w:t>${escapeXml(bookTitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr><w:r><w:t>${escapeXml(doc.metadata.subtitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="Normal"/></w:pPr><w:r><w:t>${escapeXml(`By ${doc.metadata.author}`)}</w:t></w:r></w:p>`
    );
  } else {
    const seriesLabel = ctx.legacyFontEncoding ? doc.metadata.series : doc.metadata.series.toUpperCase();
    parts.push(
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:jc w:val="center"/><w:spacing w:before="480" w:after="120"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="1D4ED8"/></w:rPr><w:t>${escapeXml(seriesLabel)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="56"/></w:rPr><w:t>${escapeXml(bookTitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="26"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(doc.metadata.subtitle)}</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:jc w:val="center"/><w:spacing w:after="360"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(`By ${doc.metadata.author} · ${doc.metadata.imprint} · ISBN ${doc.metadata.isbn}`)}</w:t></w:r></w:p>`
    );
  }

  if (ctx.effectiveTraps.has('contact-block-on-title-page')) {
    for (const line of FICTIONAL_CONTACT_BLOCK_LINES) {
      parts.push(
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/></w:pPr><w:r><w:t>${escapeXml(line)}</w:t></w:r></w:p>`
      );
    }
  }

  // 2. Dedication (plain Body paragraphs)
  if (ctx.profile.includesDedication) {
    if (usesEmptyPageBreak) parts.push(pageBreakP);
    parts.push(
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/></w:pPr><w:r><w:t>Dedication</w:t></w:r></w:p>`,
      `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/></w:pPr><w:r><w:t>${escapeXml(DEDICATION_TEXT)}</w:t></w:r></w:p>`
    );
  }

  // 3. Table of Contents (Word TOC field OR typed TOC 1 with glued page numbers)
  const emitTocField =
    !noSignals &&
    (ctx.producer === 'word-win' ||
      ctx.producer === 'word-mac' ||
      ctx.effectiveTraps.has('toc-field-not-updated'));
  const emitTypedToc =
    !noSignals && ctx.effectiveTraps.has('typed-toc-page-numbers');

  if (emitTocField) {
    if (usesWordSectionBreaks) parts.push(wordSectBreakP);
    else if (usesEmptyPageBreak) parts.push(pageBreakP);
    parts.push(emitWordTocFieldDocx(doc, ctx, bidi));
  }
  if (emitTypedToc) {
    if (usesEmptyPageBreak) parts.push(pageBreakP);
    parts.push(emitTypedTocDocx(doc, ctx, bidi));
  }

  // 4. Preface (same heading style as chapters!)
  if (ctx.effectiveTraps.has('preface-first')) {
    if (usesEmptyPageBreak) parts.push(pageBreakP);
    parts.push(
      emitProducerHeadingDocx(PREFACE_TITLE, 0, false, false, '', bidi, ctx, -1)
    );
    for (const para of PREFACE_PARAGRAPHS) {
      parts.push(
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/></w:pPr><w:r><w:t>${escapeXml(para)}</w:t></w:r></w:p>`
      );
    }
  }

  // 5. Core Manuscript Sections
  const totalChapters = doc.sections.filter((s) => s.kind === 'chapter').length;
  let chapterOrdinal = 0;
  let enteredBody = false;
  let enteredBack = false;

  doc.sections.forEach((sec, idx) => {
    const isChapter = sec.kind === 'chapter';
    if (isChapter) chapterOrdinal += 1;

    if (usesWordSectionBreaks && isChapter && !enteredBody) {
      enteredBody = true;
      parts.push(wordSectBreakP);
    } else if (usesWordSectionBreaks && !isChapter && sec.kind !== 'frontmatter' && !enteredBack) {
      enteredBack = true;
      parts.push(wordSectBreakP);
    } else if (usesEmptyPageBreak) {
      parts.push(pageBreakP);
    }

    if (isChapter && chapterOrdinal === 1 && ctx.effectiveTraps.has('heading-without-text')) {
      parts.push(emitEmptyHeadingParagraphDocx(bidi, ctx));
    }

    const displayTitle = sectionDisplayTitle(sec, chapterOrdinal, ctx);
    const bkmk = docxBookmarkXml(sec.id, drawingState);

    if (ctx.producer === 'pages-observed') {
      parts.push(
        emitProducerHeadingDocx(displayTitle, chapterOrdinal, false, isChapter, bkmk, bidi, ctx, idx),
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="Default"/></w:pPr><w:r><w:t>${escapeXml(`${sec.dateline} — ${sec.location}`)}</w:t></w:r></w:p>`
      );
    } else {
      if (
        !noSignals &&
        ctx.producer !== 'hand-formatted' &&
        ctx.producer !== 'scrivener-compile' &&
        ctx.producer !== 'typed-only'
      ) {
        parts.push(
          `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:keepNext/><w:spacing w:before="120" w:after="40"/></w:pPr><w:r><w:rPr><w:smallCaps/><w:color w:val="1D4ED8"/><w:sz w:val="19"/></w:rPr><w:t>${escapeXml(sec.numberLabel)}</w:t></w:r></w:p>`
        );
      }
      parts.push(
        emitProducerHeadingDocx(
          displayTitle,
          chapterOrdinal,
          isChapter && chapterOrdinal === totalChapters,
          isChapter,
          bkmk,
          bidi,
          ctx,
          idx
        ),
        `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/><w:spacing w:after="200"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(`${sec.dateline} — ${sec.location}`)}</w:t></w:r></w:p>`
      );
    }

    for (const b of sec.blocks) {
      parts.push(emitBlockDocx(b, doc, plateRelMap, drawingState, ctx));
    }
  });

  // 6. Back Matter (Acknowledgements, Afterword, Glossary under same heading style)
  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    if (usesWordSectionBreaks && !enteredBack) {
      parts.push(wordSectBreakP);
    }
    for (const back of BACK_MATTER_SECTIONS) {
      if (usesEmptyPageBreak) parts.push(pageBreakP);
      parts.push(
        emitProducerHeadingDocx(back.title, 0, false, false, '', bidi, ctx, 99)
      );
      for (const para of back.paragraphs) {
        parts.push(
          `<w:p><w:pPr>${bidi}<w:pStyle w:val="${bodyStyleId}"/></w:pPr><w:r><w:t>${escapeXml(para)}</w:t></w:r></w:p>`
        );
      }
    }
  }

  return parts.join('\n');
}

export function emitChapterDocxXmlPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  const plateRelMap: Record<string, string> = {};
  doc.plates.forEach((p, idx) => {
    plateRelMap[p.id] = `rIdImg${idx + 1}`;
  });
  const idx = doc.sections.findIndex((s) => s.id === section.id);
  const body = emitSectionDocxXmlReference(
    section,
    idx === -1 ? 1 : idx,
    doc,
    plateRelMap,
    { count: 0, bkmk: 0 }
  );
  return [
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">`,
    `  <!-- word/document.xml preview for ${escapeXml(section.numberLabel)} (${section.wordCount.toLocaleString()} words) -->`,
    `  <w:body>`,
    body,
    `  </w:body>`,
    `</w:document>`,
  ].join('\n');
}

async function emitSeededMoleDocxBlob(doc: ManuscriptDocument): Promise<Uint8Array> {
  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string) => {
    entries.push({ name, data });
  };

  addFile(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`
  );

  addFile(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`
  );

  addFile(
    'docProps/core.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(SEEDED_MOLE_META.title)}</dc:title>
  <dc:creator>${escapeXml(SEEDED_MOLE_META.author)}</dc:creator>
  <dc:subject>${escapeXml(SEEDED_MOLE_META.subtitle)}</dc:subject>
  <dc:language>${escapeXml(SEEDED_MOLE_META.bcp47)}</dc:language>
  <dc:description>Beuk - Valhalla seeded-mole whole-file structural stress specimen</dc:description>
  <dcterms:created xsi:type="dcterms:W3CDTF">${FIXED_TIMESTAMP_ISO}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${FIXED_TIMESTAMP_ISO}</dcterms:modified>
</cp:coreProperties>`
  );

  addFile(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`
  );

  addFile(
    'word/settings.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:defaultTabStop w:val="720"/>
</w:settings>`
  );

  addFile(
    'word/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="22"/><w:lang w:val="${escapeXml(SEEDED_MOLE_META.bcp47)}"/></w:rPr></w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>`
  );

  const lines = getSeededMoleLines(doc.config.size ?? doc.metadata.size ?? 'small');
  const bodyXml = lines
    .map((line) =>
      line.length === 0
        ? '<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr></w:p>'
        : `<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`
    )
    .join('\n');

  addFile(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
${bodyXml}
<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`
  );

  return generateDeterministicZip(entries);
}

export async function emitFullDocxBlob(
  doc: ManuscriptDocument,
  options?: ProducerEmitOptions
): Promise<Uint8Array> {
  const ctx = resolveProducerContext(options, doc.metadata.languageCode);
  if (ctx.effectiveTraps.has('seeded-mole')) {
    return emitSeededMoleDocxBlob(doc);
  }
  if (ctx.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  const entries: DeterministicZipEntry[] = [];
  const addFile = (name: string, data: Uint8Array | string) => {
    entries.push({ name, data });
  };

  const activePlates = doc.plates
    .filter((p) => p.pngBytes.byteLength > 0)
    .slice()
    .sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));

  const plateRelMap: Record<string, string> = {};
  const imageRels: string[] = [];
  activePlates.forEach((plate, idx) => {
    const rId = `rIdImg${idx + 1}`;
    plateRelMap[plate.id] = rId;
    addFile(`word/media/${plate.filename}`, plate.pngBytes);
    imageRels.push(
      `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${plate.filename}"/>`
    );
  });

  const appXml = ctx.isReferenceClean ? null : buildAppXml(ctx);
  if (appXml) {
    addFile('docProps/app.xml', appXml);
  }

  // [Content_Types].xml
  const appOverride = appXml
    ? `\n  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>`
    : '';
  addFile(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
  <Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${appOverride}
</Types>`
  );

  // _rels/.rels
  const appRel = appXml
    ? `\n  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>`
    : '';
  addFile(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>${appRel}
</Relationships>`
  );

  const bidi = doc.metadata.direction === 'rtl' ? '<w:bidi/>' : '';
  const bcp47 = escapeXml(doc.metadata.language);

  // docProps/core.xml with fixed deterministic timestamps
  addFile(
    'docProps/core.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(doc.metadata.title)}</dc:title>
  <dc:creator>${escapeXml(doc.metadata.author)}</dc:creator>
  <dc:subject>${escapeXml(doc.metadata.subtitle)}</dc:subject>
  <dc:language>${bcp47}</dc:language>
  <dc:description>Beuk - Valhalla Deterministic Test-Corpus Manuscript (${doc.stats.totalWords} words)</dc:description>
  <dcterms:created xsi:type="dcterms:W3CDTF">${FIXED_TIMESTAMP_ISO}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${FIXED_TIMESTAMP_ISO}</dcterms:modified>
</cp:coreProperties>`
  );

  // word/_rels/document.xml.rels
  addFile(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdNumbering" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
  <Relationship Id="rIdFootnotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>
  <Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  <Relationship Id="rIdHdrOdd" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdHdrEven" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>
  <Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  ${imageRels.join('\n  ')}
</Relationships>`
  );

  // word/settings.xml
  addFile(
    'word/settings.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${doc.config.includeRunningHeaders ? '<w:evenAndOddHeaders/>' : ''}
  <w:defaultTabStop w:val="720"/>
</w:settings>`
  );

  // word/styles.xml
  if (ctx.isReferenceClean) {
    addFile(
      'word/styles.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="EB Garamond" w:hAnsi="EB Garamond" w:cs="EB Garamond"/><w:sz w:val="22"/><w:color w:val="18181B"/><w:lang w:val="${bcp47}" w:eastAsia="${bcp47}" w:bidi="${bcp47}"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr>${bidi}<w:spacing w:after="120" w:line="330" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="38"/><w:color w:val="18181B"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="Plus Jakarta Sans" w:hAnsi="Plus Jakarta Sans"/><w:b/><w:sz w:val="26"/><w:color w:val="18181B"/></w:rPr></w:style>
  <w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/><w:sz w:val="18"/><w:color w:val="1D4ED8"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="FootnoteText"><w:name w:val="footnote text"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="18"/></w:rPr></w:style>
</w:styles>`
    );
  } else {
    addFile('word/styles.xml', buildProducerStylesXml(doc, ctx, bcp47, bidi));
  }

  // word/numbering.xml (4-level custom Unicode bullets: ◆ ◇ ❧ ▸)
  addFile(
    'word/numbering.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:multiLevelType w:val="hybridMultilevel"/>
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="◆"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="480" w:hanging="260"/></w:pPr></w:lvl>
    <w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="◇"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="840" w:hanging="260"/></w:pPr></w:lvl>
    <w:lvl w:ilvl="2"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="❧"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="1200" w:hanging="260"/></w:pPr></w:lvl>
    <w:lvl w:ilvl="3"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="▸"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="1560" w:hanging="260"/></w:pPr></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>`
  );

  // word/header1.xml (recto) & word/header2.xml (verso) & word/footer1.xml
  addFile(
    'word/header1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(doc.metadata.title)} — Recto Running Folio</w:t></w:r></w:p>
</w:hdr>`
  );
  addFile(
    'word/header2.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:smallCaps/><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:t>${escapeXml(doc.metadata.series)}</w:t></w:r></w:p>
</w:hdr>`
  );
  addFile(
    'word/footer1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:pPr><w:jc w:val="center"/></w:pPr>
    <w:r><w:rPr><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
    <w:r><w:rPr><w:sz w:val="17"/><w:color w:val="52525B"/></w:rPr><w:t xml:space="preserve"> / </w:t></w:r>
    <w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
  </w:p>
</w:ftr>`
  );

  // word/footnotes.xml
  const fnXmlItems = doc.footnotes
    .map(
      (fn) =>
        `<w:footnote w:id="${fn.number}"><w:p><w:pPr>${bidi}<w:pStyle w:val="FootnoteText"/></w:pPr><w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> </w:t></w:r>${emitRunsDocx(fn.runs, doc, false, ctx.isReferenceClean ? undefined : ctx)}</w:p></w:footnote>`
    )
    .join('\n');

  addFile(
    'word/footnotes.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>
  <w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>
  ${fnXmlItems}
</w:footnotes>`
  );

  // word/document.xml
  const drawingState = { count: 0, bkmk: 0 };
  const bodySections = ctx.isReferenceClean
    ? doc.sections
        .map((sec, idx) => emitSectionDocxXmlReference(sec, idx, doc, plateRelMap, drawingState))
        .join('\n')
    : emitProducerDocumentBodyXml(doc, plateRelMap, drawingState, ctx);

  const sectPr = doc.config.includeRunningHeaders
    ? `<w:sectPr>${bidi}<w:headerReference w:type="default" r:id="rIdHdrOdd"/><w:headerReference w:type="even" r:id="rIdHdrEven"/><w:footerReference w:type="default" r:id="rIdFtr"/><w:footerReference w:type="even" r:id="rIdFtr"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/><w:titlePg/></w:sectPr>`
    : `<w:sectPr>${bidi}<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>`;

  addFile(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
  <w:body>
${bodySections}
${sectPr}
  </w:body>
</w:document>`
  );

  return generateDeterministicZip(entries);
}
