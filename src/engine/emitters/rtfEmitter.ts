import {
  ChapterSection,
  ContentBlock,
  GeometricPlate,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  ManuscriptLanguage,
  TableData,
} from '../../types/manuscript';
import { resolveTableGrid } from './tableGridHelper';
import { EUROPEAN_RTF_LCID_MAP } from '../europeanLanguagePacks';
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

const RTF_LCID_MAP: Record<ManuscriptLanguage, number> = {
  en: 1033,
  de: 1031,
  zh: 2052,
  'zh-tw': 1028,
  hi: 1081,
  mr: 1102,
  fr: 1036,
  es: 3082,
  ja: 1041,
  ar: 1025,
  ru: 1049,
  ko: 1042,
  he: 1037,
  fa: 1065,
  th: 1054,
  vi: 1066,
  bn: 1093,
  el: 1032,
  pt: 1046,
  // Eighth Schedule Indian languages
  ta: 1097,
  te: 1098,
  kn: 1099,
  ml: 1100,
  gu: 1095,
  pa: 1094,
  or: 1096,
  as: 1101,
  ur: 2080,
  sa: 1103,
  ks: 1120,
  sd: 1113,
  ne: 1121,
  kok: 1111,
  mai: 1149,
  doi: 1129,
  brx: 1147,
  mni: 1112,
  sat: 1152,
  ...EUROPEAN_RTF_LCID_MAP,
};

function rtfBookmarkId(raw: string): string {
  return raw.replace(/[^A-Za-z0-9_]/g, '_');
}

function rtfBookmarkTag(raw?: string): string {
  if (!raw) return '';
  const id = rtfBookmarkId(raw);
  return `{\\*\\bkmkstart ${id}}{\\*\\bkmkend ${id}}`;
}

// RTF 1.9 spec-compliant text encoder supporting signed 16-bit \uN? escapes & UTF-16 surrogate pairs
export function encodeRtfText(str: string): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code === 0x5c) {
      out += '\\\\';
    } else if (code === 0x7b) {
      out += '\\{';
    } else if (code === 0x7d) {
      out += '\\}';
    } else if (code === 0x0a) {
      out += '\\line ';
    } else if (code === 0x09) {
      out += '\\tab ';
    } else if (code === 0x00a0) {
      out += '\\~';
    } else if (code === 0x2011) {
      out += '\\_';
    } else if (code === 0x00ad) {
      out += '\\-';
    } else if (code === 0x2014) {
      out += '\\emdash ';
    } else if (code === 0x2013) {
      out += '\\endash ';
    } else if (code === 0x2018) {
      out += '\\lquote ';
    } else if (code === 0x2019) {
      out += '\\rquote ';
    } else if (code === 0x201c) {
      out += '\\ldblquote ';
    } else if (code === 0x201d) {
      out += '\\rdblquote ';
    } else if (code >= 0x20 && code <= 0x7e) {
      out += str[i];
    } else {
      // Signed 16-bit integer per RTF 1.9 spec (-32768 to 32767);
      // UTF-16 surrogate pairs (JS charCodeAt high + low) are naturally emitted as two signed 16-bit \u escapes!
      const signed = code > 32767 ? code - 65536 : code;
      out += `\\u${signed}?`;
    }
  }
  return out;
}

const HEX_TABLE: string[] = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
const RTF_HEX_CACHE = new WeakMap<Uint8Array, string>();

function bytesToHex(bytes: Uint8Array): string {
  const cached = RTF_HEX_CACHE.get(bytes);
  if (cached !== undefined) return cached;

  const lineCount = Math.ceil(bytes.length / 64);
  const chunks: string[] = new Array(lineCount);

  if (typeof Buffer !== 'undefined') {
    const fullHex = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('hex');
    for (let i = 0, c = 0; i < fullHex.length; i += 128, c++) {
      chunks[c] = fullHex.slice(i, i + 128);
    }
  } else {
    for (let c = 0; c < lineCount; c++) {
      const start = c * 64;
      const end = Math.min(start + 64, bytes.length);
      let line = '';
      for (let i = start; i < end; i++) {
        line += HEX_TABLE[bytes[i]];
      }
      chunks[c] = line;
    }
  }

  const result = chunks.join('\n');
  RTF_HEX_CACHE.set(bytes, result);
  return result;
}

function emitInlineRuns(
  runs: InlineRun[],
  doc: ManuscriptDocument,
  baseFontIndex = 0,
  baseHalfPt = 22
): string {
  let out = '';
  for (const run of runs) {
    const controls: string[] = [];
    if (run.bold) controls.push('\\b');
    if (run.italic) controls.push('\\i');
    if (run.underline) controls.push('\\ul');
    if (run.dottedUnderline) controls.push('\\uld');
    if (run.strike) controls.push('\\strike');
    if (run.smallCaps) controls.push('\\scaps');
    if (run.allCaps) controls.push('\\caps');
    if (run.superscript) controls.push('\\super');
    if (run.subscript) controls.push('\\sub');
    if (run.mono) controls.push('\\f2\\fs19');
    if (run.rtl) controls.push('\\rtlch');
    if (run.color === 'muted') controls.push('\\cf2');
    else if (run.color === 'accent') controls.push('\\cf3');
    else if (run.color === 'crimson') controls.push('\\cf4');

    if (run.text) {
      let piece: string;
      if (controls.length > 0) {
        piece = `{${controls.join('')} ${encodeRtfText(run.text)}${run.rtl ? '\\ltrch' : ''}}`;
      } else {
        piece = encodeRtfText(run.text);
      }

      if (run.xref) {
        const bkmk = rtfBookmarkId(run.xref.targetId);
        out += `{\\field{\\*\\fldinst HYPERLINK \\\\l "${bkmk}"}{\\fldrslt {\\ul\\cf3 ${piece}}}}`;
      } else {
        out += piece;
      }
    }

    if (run.footnoteId && doc.footnoteMap[run.footnoteId]) {
      const fn = doc.footnoteMap[run.footnoteId];
      const fnBody = emitInlineRuns(fn.runs, doc, 0, 18);
      out += `{\\super \\chftn}{\\footnote \\pard\\plain\\s6\\f0\\fs18\\sl250\\slmult1 {\\super \\chftn} ${fnBody}}`;
    }
  }
  if (baseFontIndex !== 0 || baseHalfPt !== 22) {
    return `{\\f${baseFontIndex}\\fs${baseHalfPt} ${out}}`;
  }
  return out;
}

function emitPlateRtf(
  plate: GeometricPlate,
  figureNumber: string,
  caption: string,
  anchorId?: string
): string {
  const bkmk = rtfBookmarkTag(anchorId);
  if (plate.pngBytes.byteLength === 0) {
    return `\\pard\\plain\\qc\\f1\\fs18\\cf2\\sb120\\sa200 ${bkmk}{\\b ${encodeRtfText(figureNumber)} — }${encodeRtfText(caption)}\\par`;
  }
  // Convert pixel dimensions to twips (96 DPI -> 15 twips per px), cap width to ~5.8 inches (8200 twips) or 2.2 in for inline spot
  const maxWidthTwips = plate.inlineSpot ? 3200 : 8200;
  const rawW = plate.width * 15;
  const scale = rawW > maxWidthTwips ? maxWidthTwips / rawW : 1;
  const goalW = Math.round(rawW * scale);
  const goalH = Math.round(plate.height * 15 * scale);
  const hex = bytesToHex(plate.pngBytes);
  const blipTag = plate.mimeType === 'image/jpeg' ? '\\jpegblip' : '\\pngblip';

  return [
    `\\pard\\plain\\qc\\sb240\\sa100\\keepn ${bkmk}`,
    `{\\pict${blipTag}\\picw${plate.width}\\pich${plate.height}\\picwgoal${goalW}\\pichgoal${goalH}`,
    hex,
    `}\\par`,
    `\\pard\\plain\\qc\\f1\\fs18\\cf2\\sb60\\sa240 {\\b ${encodeRtfText(figureNumber)} — }${encodeRtfText(caption)}\\par`,
  ].join('\n');
}

function emitListItemsRtf(items: ListItem[], doc: ManuscriptDocument): string {
  const out: string[] = [];
  const walk = (nodes: ListItem[]) => {
    for (const item of nodes) {
      const level = item.level; // 0..3
      const li = 480 + level * 360;
      const fi = -260;
      out.push(
        `\\pard\\plain\\f0\\fs22\\sl310\\slmult1\\ls1\\ilvl${level}\\li${li}\\fi${fi}\\sa80 ` +
          `{\\listtext\\f3 ${encodeRtfText(item.marker)}\\tab}${emitInlineRuns(item.runs, doc)}\\par`
      );
      if (item.children && item.children.length > 0) {
        walk(item.children);
      }
    }
  };
  walk(items);
  return out.join('\n');
}

function buildCellDefs(
  table: TableData,
  slots: ReturnType<typeof resolveTableGrid>[number]['slots'],
  totalWidthTwips: number
): string {
  const colWidths = table.columnWidthsPct.map((pct) => Math.round((pct / 100) * totalWidthTwips));
  let x = 0;
  const defs: string[] = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const w = colWidths[slot.colIndex] || 1800;
    x += w;

    if (slot.kind === 'hmerge-cont') {
      continue;
    }

    // If horizontal span > 1, advance x across spanned columns
    let cellRight = x;
    if (slot.kind === 'origin' && slot.colSpan > 1) {
      for (let k = 1; k < slot.colSpan; k++) {
        cellRight += colWidths[slot.colIndex + k] || 1800;
      }
      x = cellRight;
      i += slot.colSpan - 1;
    }

    const border =
      '\\clbrdrt\\brdrs\\brdrw10\\brdrcf5' +
      '\\clbrdrl\\brdrs\\brdrw10\\brdrcf5' +
      '\\clbrdrb\\brdrs\\brdrw10\\brdrcf5' +
      '\\clbrdrr\\brdrs\\brdrw10\\brdrcf5';

    let mergeCtrl = '';
    if (slot.kind === 'origin' && slot.rowSpan > 1) {
      mergeCtrl += '\\clvmgf';
    } else if (slot.kind === 'vmerge-cont') {
      mergeCtrl += '\\clvmrg';
    }

    let shade = '';
    if (slot.kind === 'origin' && slot.cell.shaded) {
      shade = '\\clcbpat6';
    }

    defs.push(`${border}${mergeCtrl}${shade}\\cellx${cellRight}`);
  }

  return defs.join('');
}

function emitNestedTableRtf(subTable: TableData, doc: ManuscriptDocument, parentCellWidthTwips: number): string {
  const resolved = resolveTableGrid(subTable);
  const width = Math.max(2400, parentCellWidthTwips - 240);
  const out: string[] = [];

  for (const row of resolved) {
    const cellDefs = buildCellDefs(subTable, row.slots, width);
    const rowProps = `\\trowd\\trgaph80\\trleft0${row.isHeader ? '\\trhdr' : ''}\\trkeep${cellDefs}`;

    for (let i = 0; i < row.slots.length; i++) {
      const slot = row.slots[i];
      if (slot.kind === 'hmerge-cont') continue;
      if (slot.kind === 'vmerge-cont') {
        out.push(`\\pard\\plain\\intbl\\itap2\\f1\\fs17 \\nestcell`);
      } else {
        const align = slot.cell.align === 'right' ? '\\qr' : slot.cell.align === 'center' ? '\\qc' : '\\ql';
        out.push(
          `\\pard\\plain\\intbl\\itap2${align}\\f1\\fs17\\sb40\\sa40 ${emitInlineRuns(slot.cell.runs, doc, 1, 17)}\\nestcell`
        );
      }
    }
    out.push(`{\\*\\nesttableprops ${rowProps}}\\nestrow`);
  }

  return out.join('\n');
}

function emitTableRtf(table: TableData, doc: ManuscriptDocument): string {
  const totalWidthTwips = 9000; // ~6.25 inches
  const resolved = resolveTableGrid(table);
  const out: string[] = [];

  out.push(
    `\\pard\\plain\\f1\\fs19\\b\\cf1\\sb200\\sa100\\keepn ${rtfBookmarkTag(table.anchorId || table.id)}${encodeRtfText(table.caption)}\\par`
  );

  for (const row of resolved) {
    const cellDefs = buildCellDefs(table, row.slots, totalWidthTwips);
    out.push(`\\trowd\\trgaph108\\trleft0${row.isHeader ? '\\trhdr' : ''}${row.keepTogether ? '\\trkeep' : ''}${cellDefs}`);

    for (let i = 0; i < row.slots.length; i++) {
      const slot = row.slots[i];
      if (slot.kind === 'hmerge-cont') continue;

      if (slot.kind === 'vmerge-cont') {
        out.push(`\\pard\\plain\\intbl\\f0\\fs19 \\cell`);
        continue;
      }

      const align = slot.cell.align === 'right' ? '\\qr' : slot.cell.align === 'center' ? '\\qc' : '\\ql';
      const cellContent = emitInlineRuns(slot.cell.runs, doc, 0, 19);

      if (slot.cell.nestedTable) {
        const colPct = table.columnWidthsPct[slot.colIndex] || 34;
        const cellTwips = Math.round((colPct / 100) * totalWidthTwips);
        out.push(`\\pard\\plain\\intbl${align}\\f0\\fs19\\sb60\\sa60 ${cellContent}\\par`);
        out.push(emitNestedTableRtf(slot.cell.nestedTable, doc, cellTwips));
        out.push(`\\pard\\plain\\intbl\\f0\\fs19 \\cell`);
      } else {
        out.push(`\\pard\\plain\\intbl${align}\\f0\\fs19\\sb70\\sa70 ${cellContent}\\cell`);
      }
    }

    out.push('\\row');
  }

  out.push('\\pard\\plain\\sa160\\par');
  return out.join('\n');
}

function emitBlockRtf(block: ContentBlock, doc: ManuscriptDocument, includeFullImages: boolean): string {
  const rtlP = doc.metadata.direction === 'rtl' ? '\\rtlpar\\qr\\rtlch' : '';
  switch (block.type) {
    case 'dropcap-paragraph': {
      const firstChar = block.leadIn.charAt(0);
      const restLead = block.leadIn.slice(1);
      return (
        `\\pard\\plain${rtlP}\\f0\\fs22\\sl320\\slmult1\\sa140\\widctlpar ` +
        `{\\b\\fs44\\cf3 ${encodeRtfText(firstChar)}}` +
        `{\\scaps\\b ${encodeRtfText(restLead)}}` +
        `${emitInlineRuns(block.runs, doc)}\\par`
      );
    }
    case 'paragraph': {
      const fi = block.indent ? '\\fi360' : '\\fi0';
      return (
        `\\pard\\plain${rtlP}\\f0\\fs22\\sl320\\slmult1${fi}\\sa120\\widctlpar ` +
        `${emitInlineRuns(block.runs, doc)}\\par`
      );
    }
    case 'subheading': {
      const size = block.level === 2 ? 26 : 23;
      return (
        `\\pard\\plain${rtlP}\\s2\\f1\\fs${size}\\b\\cf1\\sb260\\sa100\\keepn ` +
        `${encodeRtfText(block.text)}\\par`
      );
    }
    case 'field-report': {
      const lines = [
        `\\pard\\plain\\s4\\f2\\fs18\\cbpat7\\brdrt\\brdrs\\brdrw10\\brdrcf5\\brdrb\\brdrs\\brdrw10\\brdrcf5\\brdrl\\brdrs\\brdrw10\\brdrcf5\\brdrr\\brdrs\\brdrw10\\brdrcf5\\li240\\ri240\\sb180\\sa60\\keepn ` +
          `{\\b\\cf3 ${encodeRtfText(block.classification)}}  |  {\\b ${encodeRtfText(block.referenceCode)}}  |  ${encodeRtfText(block.station)}\\par`,
        ...block.lines.map(
          (line, i) =>
            `\\pard\\plain\\s4\\f2\\fs18\\li240\\ri240${i === block.lines.length - 1 ? '\\sa180' : '\\sa40'} ` +
            `${emitInlineRuns(line, doc, 2, 18)}\\par`
        ),
      ];
      return lines.join('\n');
    }
    case 'letter': {
      const parts = [
        `\\pard\\plain${rtlP}\\f0\\i\\fs21\\qr\\li480\\ri480\\sb200\\sa80 ${encodeRtfText(block.dateline)}\\par`,
        `\\pard\\plain${rtlP}\\f0\\i\\fs21\\li480\\ri480\\sa100 ${encodeRtfText(block.salutation)}\\par`,
        ...block.paragraphs.map(
          (p) => `\\pard\\plain${rtlP}\\f0\\i\\fs21\\sl300\\slmult1\\li480\\ri480\\fi240\\sa100 ${emitInlineRuns(p, doc, 0, 21)}\\par`
        ),
        `\\pard\\plain${rtlP}\\f0\\i\\fs21\\li480\\ri480\\sb80\\sa40 ${encodeRtfText(block.signoff)}\\par`,
        `\\pard\\plain${rtlP}\\f0\\b\\i\\fs22\\li480\\ri480\\sa220 ${encodeRtfText(block.signature)}\\par`,
      ];
      return parts.join('\n');
    }
    case 'blockquote': {
      const out = [
        `\\pard\\plain${rtlP}\\s5\\f0\\i\\fs21\\sl300\\slmult1\\li540\\ri540\\sb160\\sa80\\cf2 ${emitInlineRuns(block.runs, doc, 0, 21)}\\par`,
      ];
      if (block.attribution) {
        out.push(
          `\\pard\\plain\\f1\\fs18\\cf2\\li540\\ri540\\qr\\sa180 ${encodeRtfText(block.attribution)}\\par`
        );
      }
      return out.join('\n');
    }
    case 'list': {
      const head = block.title
        ? `\\pard\\plain\\f1\\b\\fs20\\sb180\\sa80\\keepn ${encodeRtfText(block.title)}\\par\n`
        : '';
      return head + emitListItemsRtf(block.items, doc);
    }
    case 'table':
      return emitTableRtf(block.table, doc);
    case 'plate': {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return '';
      if (!includeFullImages) {
        const blipTag = plate.mimeType === 'image/jpeg' ? '\\jpegblip' : '\\pngblip';
        return `\\pard\\plain\\qc\\f2\\fs18\\cf3\\sb160\\sa160 ${rtfBookmarkTag(block.anchorId || block.id)}{\\pict${blipTag}\\picw${plate.width}\\pich${plate.height} ... [${(plate.pngBytes.byteLength / 1024).toFixed(1)} KB ${plate.mimeType} hex stream omitted in quick preview] ...}\\par`;
      }
      return emitPlateRtf(plate, block.figureNumber, block.caption, block.anchorId || block.id);
    }
    case 'equation': {
      const bkmk = rtfBookmarkTag(block.anchorId);
      const lines = [
        `\\pard\\plain\\f1\\b\\fs18\\cf3\\sb200\\sa60\\keepn ${bkmk}${encodeRtfText(block.title)}\\par`,
        `\\pard\\plain\\f2\\fs21\\cbpat7\\tqc\\tx4500\\tqr\\tx9000\\sb60\\sa60 \\tab ${encodeRtfText(block.unicodeDisplay)}\\tab {\\b\\cf3 ${encodeRtfText(block.numberLabel)}}\\par`,
      ];
      if (block.notes) {
        lines.push(`\\pard\\plain\\f1\\i\\fs17\\cf2\\sa180 ${encodeRtfText(block.notes)}\\par`);
      }
      return lines.join('\n');
    }
    case 'bibliography-entry': {
      const bkmk = rtfBookmarkTag(block.anchorId);
      return (
        `\\pard\\plain\\f0\\fs20\\sl290\\slmult1\\li480\\fi-480\\sa100\\widctlpar ${bkmk}` +
        `{\\f2\\b\\fs18\\cf3 ${encodeRtfText(block.citeKey)}} ` +
        `${encodeRtfText(block.authors)} (${encodeRtfText(block.year)}). ` +
        `{\\i ${encodeRtfText(block.title)}} ` +
        `${encodeRtfText(block.publication)} ` +
        `{\\f2\\fs17\\cf2 ${encodeRtfText(block.identifier)}}\\par`
      );
    }
    case 'index-group': {
      const lines: string[] = [
        `\\pard\\plain\\f1\\b\\fs22\\cf3\\sb200\\sa60\\keepn\\brdrb\\brdrs\\brdrw6\\brdrcf5 ${encodeRtfText(block.letter)}\\par`,
      ];
      for (const entry of block.entries) {
        const locLinks = entry.locators
          .map(
            (loc) =>
              `{\\field{\\*\\fldinst HYPERLINK \\\\l "${rtfBookmarkId(loc.targetId)}"}{\\fldrslt {\\ul\\cf3 ${encodeRtfText(loc.label)}}}}`
          )
          .join(', ');
        lines.push(
          `\\pard\\plain\\f0\\fs19\\li320\\fi-320\\sa50 {\\b ${encodeRtfText(entry.term)}}, ${locLinks}${entry.seeAlso ? ` ({\\i ${encodeRtfText(entry.seeAlso)}})` : ''}\\par`
        );
        if (entry.subentries) {
          for (const sub of entry.subentries) {
            const subLinks = sub.locators
              .map(
                (loc) =>
                  `{\\field{\\*\\fldinst HYPERLINK \\\\l "${rtfBookmarkId(loc.targetId)}"}{\\fldrslt {\\ul\\cf3 ${encodeRtfText(loc.label)}}}}`
              )
              .join(', ');
            lines.push(
              `\\pard\\plain\\f0\\fs18\\li600\\fi-240\\sa40 — ${encodeRtfText(sub.term)}, ${subLinks}\\par`
            );
          }
        }
      }
      return lines.join('\n');
    }
    case 'ornament':
      return `\\pard\\plain\\qc\\f3\\fs24\\cf2\\sb200\\sa200 ${encodeRtfText(block.glyph)}\\par`;
    case 'unicode-specimen':
      return [
        `\\pard\\plain\\f1\\b\\fs19\\cf3\\li240\\ri240\\sb180\\sa60\\keepn ${rtfBookmarkTag(block.id)}${encodeRtfText(block.title)} (${encodeRtfText(block.scriptLabel)})\\par`,
        `\\pard\\plain\\f0\\fs21\\sl300\\slmult1\\li240\\ri240\\sa60 ${emitInlineRuns(block.runs, doc, 0, 21)}\\par`,
        `\\pard\\plain\\f1\\fs17\\cf2\\li240\\ri240\\sa180 ${encodeRtfText(block.notes)}\\par`,
      ].join('\n');
  }
}

export function buildRtfHeader(doc: ManuscriptDocument, ctx?: ResolvedProducerContext): string {
  const lcid = RTF_LCID_MAP[doc.metadata.languageCode] ?? 1033;
  const legacyFont = ctx?.legacyFontEncoding ? encodeRtfText(ctx.legacyFontEncoding.fontName) : null;
  const f0 = legacyFont ? `{\\f0\\fnil\\fcharset0\\fprq2 ${legacyFont};}` : `{\\f0\\froman\\fcharset0\\fprq2 EB Garamond;}`;
  const f1 = legacyFont ? `{\\f1\\fnil\\fcharset0\\fprq2 ${legacyFont};}` : `{\\f1\\fswiss\\fcharset0\\fprq2 Plus Jakarta Sans;}`;
  return [
    `{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat\\deflang${lcid}\\deflangfe${lcid}`,
    `{\\fonttbl`,
    f0,
    f1,
    `{\\f2\\fmodern\\fcharset0\\fprq1 Courier Prime;}`,
    `{\\f3\\fnil\\fcharset0\\fprq2 Segoe UI Symbol;}`,
    `}`,
    `{\\colortbl ;\\red24\\green24\\blue27;\\red82\\green82\\blue91;\\red29\\green78\\blue216;\\red185\\green28\\blue28;\\red212\\green212\\blue216;\\red241\\green241\\blue238;\\red248\\green248\\blue246;}`,
    `{\\stylesheet`,
    `{\\s0\\f0\\fs22\\sl320\\slmult1\\widctlpar Normal;}`,
    `{\\s1\\f0\\b\\fs36\\sb360\\sa180\\keepn Heading 1;}`,
    `{\\s2\\f1\\b\\fs26\\sb260\\sa100\\keepn Heading 2;}`,
    `{\\s4\\f2\\fs18\\li240\\ri240 Field Report;}`,
    `{\\s5\\f0\\i\\fs21\\li540\\ri540 Blockquote;}`,
    `{\\s6\\f0\\fs18\\sl250\\slmult1 Footnote Text;}`,
    `}`,
    `{\\*\\listtable`,
    `{\\list\\listtemplateid1\\listhybrid`,
    `{\\listlevel\\levelnfc23\\leveljc0\\li480\\fi-260{\\leveltext\\'01\\u9670?;}{\\levelnumbers;}\\f3}`,
    `{\\listlevel\\levelnfc23\\leveljc0\\li840\\fi-260{\\leveltext\\'01\\u9671?;}{\\levelnumbers;}\\f3}`,
    `{\\listlevel\\levelnfc23\\leveljc0\\li1200\\fi-260{\\leveltext\\'01\\u10087?;}{\\levelnumbers;}\\f3}`,
    `{\\listlevel\\levelnfc23\\leveljc0\\li1560\\fi-260{\\leveltext\\'01\\u9656?;}{\\levelnumbers;}\\f3}`,
    `\\listid1}}`,
    `{\\*\\listoverridetable{\\listoverride\\listid1\\listoverridecount0\\ls1}}`,
    `{\\info`,
    `{\\title ${encodeRtfText(doc.metadata.title)}}`,
    `{\\author ${encodeRtfText(doc.metadata.author)}}`,
    `{\\subject ${encodeRtfText(doc.metadata.subtitle)}}`,
    doc.config.mode === 'sane'
      ? `{\\doccomm ${encodeRtfText(doc.metadata.title)} - ${encodeRtfText(doc.metadata.imprint)} (${doc.stats.totalWords} words, ${doc.metadata.language}, ${doc.metadata.direction.toUpperCase()})}`
      : `{\\doccomm Generated by Beuk - Valhalla Stress-Test Suite (${doc.stats.totalWords} words, ${doc.metadata.language}, ${doc.metadata.direction.toUpperCase()})}`,
    `}`,
    `\\paperw12240\\paperh15840\\margl1440\\margr1440\\margt1440\\margb1440\\widowctrl\\ftnbj\\fet0${doc.metadata.direction === 'rtl' ? '\\rtldoc' : ''}${doc.config.includeRunningHeaders ? '\\facingp' : ''}`,
  ].join('\n');
}

function emitSectionRtf(
  section: ChapterSection,
  sectionIndex: number,
  doc: ManuscriptDocument,
  includeFullImages: boolean
): string {
  const chunks: string[] = [];
  const isRtl = doc.metadata.direction === 'rtl';
  const rtlSect = isRtl ? '\\rtlsect' : '';
  const rtlPar = isRtl ? '\\rtlpar' : '';
  const rtlAlign = isRtl ? '\\rtlpar\\qr' : '\\ql';

  if (sectionIndex > 0) {
    chunks.push(`\\sect\\sectd\\sbkpage\\widowctrl${rtlSect}`);
  } else {
    chunks.push(`\\sectd\\widowctrl${rtlSect}`);
  }

  if (doc.config.includeRunningHeaders) {
    chunks.push('\\titlepg');
    chunks.push(
      `{\\headerl \\pard\\plain${rtlAlign}\\f1\\fs17\\cf2\\scaps ${encodeRtfText(doc.metadata.title)}\\par}`
    );
    chunks.push(
      `{\\headerr \\pard\\plain${isRtl ? '\\rtlpar\\ql' : '\\qr'}\\f1\\fs17\\cf2\\i ${encodeRtfText(section.runningHeader)}\\par}`
    );
    chunks.push(
      `{\\footerl \\pard\\plain\\qc\\f1\\fs17\\cf2 {\\field{\\*\\fldinst PAGE}} of {\\field{\\*\\fldinst NUMPAGES}}\\par}`
    );
    chunks.push(
      `{\\footerr \\pard\\plain\\qc\\f1\\fs17\\cf2 {\\field{\\*\\fldinst PAGE}} of {\\field{\\*\\fldinst NUMPAGES}}\\par}`
    );
    chunks.push(
      `{\\footerf \\pard\\plain\\qc\\f1\\fs17\\cf2 {\\field{\\*\\fldinst PAGE}}\\par}`
    );
  }

  // Title page banner for front matter
  if (sectionIndex === 0) {
    chunks.push(
      `\\pard\\plain${rtlPar}\\qc\\f1\\fs18\\cf3\\sb480\\sa100 ${encodeRtfText(doc.metadata.series.toUpperCase())}\\par`,
      `\\pard\\plain${rtlPar}\\qc\\f0\\b\\fs56\\cf1\\sb120\\sa120 ${encodeRtfText(doc.metadata.title)}\\par`,
      `\\pard\\plain${rtlPar}\\qc\\f0\\i\\fs26\\cf2\\sa240 ${encodeRtfText(doc.metadata.subtitle)}\\par`,
      `\\pard\\plain${rtlPar}\\qc\\f1\\fs20\\cf1\\sa120 By ${encodeRtfText(doc.metadata.author)}\\par`,
      `\\pard\\plain${rtlPar}\\qc\\f1\\fs18\\cf2\\sa360 ${encodeRtfText(doc.metadata.imprint)}  ·  ISBN ${encodeRtfText(doc.metadata.isbn)}\\par`,
      `\\pard\\plain\\qc\\f3\\fs24\\cf2\\sa360 ${encodeRtfText('❦ ❧ ❦')}\\par\\page`
    );
  }

  // Chapter / Section opener
  chunks.push(
    `\\pard\\plain${rtlAlign}\\f1\\fs19\\cf3\\scaps\\sb240\\sa60\\keepn ${rtfBookmarkTag(section.id)}${encodeRtfText(section.numberLabel)}\\par`,
    `\\pard\\plain\\s1${rtlAlign}\\f0\\b\\fs38\\cf1\\sa80\\keepn ${encodeRtfText(section.title)}\\par`,
    `\\pard\\plain${rtlAlign}\\f1\\fs18\\cf2\\sa280\\brdrb\\brdrs\\brdrw8\\brdrcf5 ${encodeRtfText(section.dateline)}  —  ${encodeRtfText(section.location)}\\par`
  );

  for (const block of section.blocks) {
    chunks.push(emitBlockRtf(block, doc, includeFullImages));
  }

  return chunks.join('\n');
}

function emitProducerRtfBody(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext,
  includeFullImages: boolean
): string {
  const chunks: string[] = [];
  const isRtl = doc.metadata.direction === 'rtl';
  const rtlSect = isRtl ? '\\rtlsect' : '';
  const rtlPar = isRtl ? '\\rtlpar' : '';
  const rtlAlign = isRtl ? '\\rtlpar\\qr' : '\\ql';
  const noSignals = ctx.effectiveTraps.has('no-structure-signals');
  const bookTitle = applyTitleTraps(doc.metadata.title, true, ctx);

  chunks.push(`\\sectd\\widowctrl${rtlSect}`);

  // Title page
  chunks.push(
    `\\pard\\plain${rtlPar}\\qc\\f0\\b\\fs56\\cf1\\sb120\\sa120 ${encodeRtfText(bookTitle)}\\par`,
    `\\pard\\plain${rtlPar}\\qc\\f0\\i\\fs26\\cf2\\sa240 ${encodeRtfText(doc.metadata.subtitle)}\\par`,
    `\\pard\\plain${rtlPar}\\qc\\f1\\fs20\\cf1\\sa120 By ${encodeRtfText(doc.metadata.author)}\\par`
  );

  if (ctx.effectiveTraps.has('contact-block-on-title-page')) {
    for (const line of FICTIONAL_CONTACT_BLOCK_LINES) {
      chunks.push(`\\pard\\plain${rtlPar}\\f0\\fs22\\sa80 ${encodeRtfText(line)}\\par`);
    }
  }

  if (ctx.profile.includesDedication) {
    if (!noSignals) chunks.push('\\page');
    chunks.push(
      `\\pard\\plain${rtlPar}\\f0\\fs22\\sa120 Dedication\\par`,
      `\\pard\\plain${rtlPar}\\f0\\fs22\\sa200 ${encodeRtfText(DEDICATION_TEXT)}\\par`
    );
  }

  if (!noSignals && ctx.effectiveTraps.has('typed-toc-page-numbers')) {
    chunks.push('\\page');
    chunks.push(`\\pard\\plain${rtlAlign}\\f0\\b\\fs28\\sa120 Contents\\par`);
    for (const entry of buildTypedTocEntries(doc, ctx)) {
      chunks.push(`\\pard\\plain${rtlAlign}\\f0\\fs22\\sa60 ${encodeRtfText(entry.glued)}\\par`);
    }
  }

  const emitHeading = (title: string, chapterOrdinal: number, isChapter: boolean, id?: string) => {
    const bkmk = id ? rtfBookmarkTag(id) : '';
    if (noSignals) {
      return `\\pard\\plain\\s0${rtlAlign}\\f0\\fs22\\sa120 ${bkmk}${encodeRtfText(title)}\\par`;
    }
    if (ctx.producer === 'scrivener-compile') {
      if (isChapter) {
        const word = ENGLISH_CHAPTER_WORDS[chapterOrdinal - 1] ?? String(chapterOrdinal);
        return [
          `\\pard\\plain\\outlinelevel0\\qc\\f0\\b\\fs32\\sb360\\sa120 ${bkmk}${encodeRtfText(`Chapter ${word}`)}\\par`,
          `\\pard\\plain\\qc\\f0\\b\\fs28\\sa200 ${encodeRtfText(title)}\\par`,
        ].join('\n');
      }
      return `\\pard\\plain\\outlinelevel0\\qc\\f0\\b\\fs32\\sb360\\sa180 ${bkmk}${encodeRtfText(title)}\\par`;
    }
    if (ctx.producer === 'hand-formatted') {
      const label = isChapter
        ? `CHAPTER ${chapterOrdinal}`
        : ctx.legacyFontEncoding
          ? title
          : title.toUpperCase();
      return isChapter
        ? [
            `\\pard\\plain\\s0\\qc\\f0\\b\\fs36\\sb360\\sa100 ${bkmk}${encodeRtfText(label)}\\par`,
            `\\pard\\plain\\s0\\qc\\f0\\b\\fs30\\sa200 ${encodeRtfText(title)}\\par`,
          ].join('\n')
        : `\\pard\\plain\\s0\\qc\\f0\\b\\fs36\\sb360\\sa180 ${bkmk}${encodeRtfText(label)}\\par`;
    }
    return `\\pard\\plain\\s1\\outlinelevel0${rtlAlign}\\f0\\b\\fs38\\cf1\\sa80\\keepn ${bkmk}${encodeRtfText(title)}\\par`;
  };

  if (ctx.effectiveTraps.has('preface-first')) {
    if (!noSignals) chunks.push('\\page');
    chunks.push(emitHeading(PREFACE_TITLE, 0, false));
    for (const para of PREFACE_PARAGRAPHS) {
      chunks.push(`\\pard\\plain\\s0${rtlAlign}\\f0\\fs22\\sa120 ${encodeRtfText(para)}\\par`);
    }
  }

  let chapterOrdinal = 0;
  doc.sections.forEach((sec) => {
    const isChapter = sec.kind === 'chapter';
    if (isChapter) chapterOrdinal += 1;
    if (!noSignals) chunks.push('\\page');
    if (isChapter && chapterOrdinal === 1 && ctx.effectiveTraps.has('heading-without-text')) {
      chunks.push(`\\pard\\plain\\s1\\outlinelevel0${rtlAlign} \\par`);
    }
    chunks.push(
      emitHeading(sectionDisplayTitle(sec, chapterOrdinal, ctx), chapterOrdinal, isChapter, sec.id),
      `\\pard\\plain${rtlAlign}\\f1\\fs18\\cf2\\sa200 ${encodeRtfText(`${sec.dateline}  —  ${sec.location}`)}\\par`
    );
    for (const block of sec.blocks) {
      if (block.type === 'ornament' && (ctx.producer === 'hand-formatted' || ctx.producer === 'scrivener-compile')) {
        chunks.push(`\\pard\\plain\\qc\\f0\\fs24\\sb200\\sa200 * * *\\par`);
      } else {
        chunks.push(emitBlockRtf(block, doc, includeFullImages));
      }
      if (ctx.effectiveTraps.has('empty-paragraph-spacing') && (block.type === 'paragraph' || block.type === 'dropcap-paragraph')) {
        chunks.push(`\\pard\\plain\\s0 \\par`);
      }
    }
  });

  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    for (const back of BACK_MATTER_SECTIONS) {
      if (!noSignals) chunks.push('\\page');
      chunks.push(emitHeading(back.title, 0, false));
      for (const para of back.paragraphs) {
        chunks.push(`\\pard\\plain\\s0${rtlAlign}\\f0\\fs22\\sa120 ${encodeRtfText(para)}\\par`);
      }
    }
  }

  return chunks.join('\n');
}

function emitSeededMoleRtf(doc: ManuscriptDocument): string {
  const header = [
    '{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat\\deflang1033\\uc1',
    '{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}}',
    '{\\stylesheet{\\s0\\f0\\fs22 Normal;}}',
    `{\\info{\\title ${encodeRtfText(SEEDED_MOLE_META.title)}}{\\author ${encodeRtfText(SEEDED_MOLE_META.author)}}}`,
    '\\paperw12240\\paperh15840\\margl1440\\margr1440\\margt1440\\margb1440\\sectd\\widowctrl',
  ].join('\n');

  const lines = getSeededMoleLines(doc.config.size ?? doc.metadata.size ?? 'small');
  const body = lines
    .map((line) =>
      line.length === 0
        ? '\\pard\\plain\\s0\\f0\\fs22 \\par'
        : `\\pard\\plain\\s0\\f0\\fs22 ${encodeRtfText(line)}\\par`
    )
    .join('\n');

  return `${header}\n${body}\n}`;
}

export function emitFullRtf(doc: ManuscriptDocument, options?: ProducerEmitOptions): string {
  const ctx = resolveProducerContext(options, doc.metadata.languageCode);
  if (ctx.effectiveTraps.has('seeded-mole')) {
    return emitSeededMoleRtf(doc);
  }
  if (ctx.legacyFontEncoding) {
    doc = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding).document;
  }
  if (ctx.isReferenceClean) {
    const parts: string[] = [buildRtfHeader(doc)];
    doc.sections.forEach((sec, idx) => {
      parts.push(emitSectionRtf(sec, idx, doc, true));
    });
    parts.push('}');
    return parts.join('\n');
  }
  return [buildRtfHeader(doc, ctx), emitProducerRtfBody(doc, ctx, true), '}'].join('\n');
}

export function emitChapterRtfPreview(section: ChapterSection, doc: ManuscriptDocument): string {
  const idx = doc.sections.findIndex((s) => s.id === section.id);
  return [
    buildRtfHeader(doc),
    `% --- Inspecting Section: ${section.numberLabel} (${section.wordCount.toLocaleString()} words) ---`,
    emitSectionRtf(section, idx === -1 ? 1 : idx, doc, false),
    '}',
  ].join('\n');
}
