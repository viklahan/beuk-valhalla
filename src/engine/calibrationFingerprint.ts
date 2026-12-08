import JSZip from 'jszip';

export interface DocxStyleFingerprint {
  styleId: string;
  name: string | null;
  basedOn: string | null;
  outlineLvl: number | null;
  pageBreakBefore: boolean;
}

export interface DocxStructuralFingerprint {
  format: 'docx';
  styles: DocxStyleFingerprint[];
  usedParagraphStyleIds: string[];
  hasDirectParagraphOutlineLvl: boolean;
  tocForm: 'field' | 'typed' | 'both' | 'none';
  pageBreakForms: Array<'empty-br-page' | 'style-pageBreakBefore' | 'sectPr-break'>;
  usesNumPr: boolean;
  hasAppXml: boolean;
  appXmlApplication: string | null;
}

export interface OdtStructuralFingerprint {
  format: 'odt';
  headingOutlineLevels: number[];
  stylesWithOutlineLevel: Array<{
    name: string;
    parentStyle: string | null;
    defaultOutlineLevel: number | null;
  }>;
  metaGenerator: string | null;
}

export interface RtfStructuralFingerprint {
  format: 'rtf';
  outlineLevels: number[];
  usesStyleS1: boolean;
  usesPageBreaks: boolean;
}

export type StructuralFingerprint =
  | DocxStructuralFingerprint
  | OdtStructuralFingerprint
  | RtfStructuralFingerprint;

export async function extractDocxFingerprint(
  bytes: Uint8Array
): Promise<DocxStructuralFingerprint> {
  const zip = await JSZip.loadAsync(bytes);
  const stylesXml = (await zip.file('word/styles.xml')?.async('string')) ?? '';
  const documentXml = (await zip.file('word/document.xml')?.async('string')) ?? '';
  const appXml = (await zip.file('docProps/app.xml')?.async('string')) ?? null;

  const styles: DocxStyleFingerprint[] = [];
  const styleRegex = /<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g;
  let match: RegExpExecArray | null;
  while ((match = styleRegex.exec(stylesXml)) !== null) {
    const attrs = match[1];
    const inner = match[2];
    const idMatch = attrs.match(/w:styleId="([^"]+)"/);
    if (!idMatch) continue;
    const nameMatch = inner.match(/<w:name\b[^>]*w:val="([^"]+)"/);
    const basedMatch = inner.match(/<w:basedOn\b[^>]*w:val="([^"]+)"/);
    const outlineMatch = inner.match(/<w:outlineLvl\b[^>]*w:val="(\d+)"/);
    const pageBreakBefore = /<w:pageBreakBefore\b/.test(inner);
    styles.push({
      styleId: idMatch[1],
      name: nameMatch ? nameMatch[1] : null,
      basedOn: basedMatch ? basedMatch[1] : null,
      outlineLvl: outlineMatch ? Number(outlineMatch[1]) : null,
      pageBreakBefore,
    });
  }
  styles.sort((a, b) => a.styleId.localeCompare(b.styleId));

  const usedStyles = new Set<string>();
  const pStyleRegex = /<w:pStyle\b[^>]*w:val="([^"]+)"/g;
  while ((match = pStyleRegex.exec(documentXml)) !== null) {
    usedStyles.add(match[1]);
  }

  const hasDirectParagraphOutlineLvl = /<w:pPr>[\s\S]*?<w:outlineLvl\b[^>]*w:val="\d+"/.test(
    documentXml
  );

  const hasTocField =
    /<w:instrText\b[^>]*>[^<]*\bTOC\b/i.test(documentXml) &&
    /<w:fldChar\b[^>]*w:fldCharType="begin"/.test(documentXml);
  const tocStyleIds = new Set(
    styles
      .filter((s) => /^toc/i.test(s.styleId) || (s.name && /^toc\s*\d/i.test(s.name)))
      .map((s) => s.styleId)
  );
  const hasTypedToc =
    !hasTocField &&
    Array.from(usedStyles).some((sid) => tocStyleIds.has(sid) || /^TOC\d$/i.test(sid));

  const tocForm: DocxStructuralFingerprint['tocForm'] =
    hasTocField && Array.from(usedStyles).some((s) => /^TOC\d$/i.test(s))
      ? 'field'
      : hasTocField
      ? 'field'
      : hasTypedToc
      ? 'typed'
      : 'none';

  const pageBreakForms: DocxStructuralFingerprint['pageBreakForms'] = [];
  if (/<w:p>\s*(?:<w:pPr>[\s\S]*?<\/w:pPr>\s*)?<w:r>\s*<w:br\b[^>]*w:type="page"\s*\/>\s*<\/w:r>\s*<\/w:p>/.test(documentXml)) {
    pageBreakForms.push('empty-br-page');
  }
  if (styles.some((s) => s.pageBreakBefore)) {
    pageBreakForms.push('style-pageBreakBefore');
  }
  if (/<w:pPr>[\s\S]*?<w:sectPr\b/.test(documentXml)) {
    pageBreakForms.push('sectPr-break');
  }

  const usesNumPr = /<w:numPr>/.test(documentXml);
  const appMatch = appXml ? appXml.match(/<Application>([^<]*)<\/Application>/) : null;

  return {
    format: 'docx',
    styles,
    usedParagraphStyleIds: Array.from(usedStyles).sort(),
    hasDirectParagraphOutlineLvl,
    tocForm,
    pageBreakForms: pageBreakForms.sort(),
    usesNumPr,
    hasAppXml: appXml !== null,
    appXmlApplication: appMatch ? appMatch[1].trim() : null,
  };
}

export async function extractOdtFingerprint(
  bytes: Uint8Array
): Promise<OdtStructuralFingerprint> {
  const zip = await JSZip.loadAsync(bytes);
  const contentXml = (await zip.file('content.xml')?.async('string')) ?? '';
  const stylesXml = (await zip.file('styles.xml')?.async('string')) ?? '';
  const metaXml = (await zip.file('meta.xml')?.async('string')) ?? '';

  const levels = new Set<number>();
  const hRegex = /<text:h\b[^>]*text:outline-level="(\d+)"/g;
  let match: RegExpExecArray | null;
  while ((match = hRegex.exec(contentXml)) !== null) {
    levels.add(Number(match[1]));
  }

  const stylesWithOutlineLevel: OdtStructuralFingerprint['stylesWithOutlineLevel'] = [];
  const styleRegex = /<style:style\b([^>]*)>/g;
  while ((match = styleRegex.exec(stylesXml)) !== null) {
    const attrs = match[1];
    const nameMatch = attrs.match(/style:name="([^"]+)"/);
    if (!nameMatch) continue;
    const parentMatch = attrs.match(/style:parent-style-name="([^"]+)"/);
    const lvlMatch = attrs.match(/style:default-outline-level="(\d+)"/);
    if (lvlMatch || parentMatch) {
      stylesWithOutlineLevel.push({
        name: nameMatch[1],
        parentStyle: parentMatch ? parentMatch[1] : null,
        defaultOutlineLevel: lvlMatch ? Number(lvlMatch[1]) : null,
      });
    }
  }
  stylesWithOutlineLevel.sort((a, b) => a.name.localeCompare(b.name));

  const genMatch = metaXml.match(/<meta:generator>([^<]*)<\/meta:generator>/);

  return {
    format: 'odt',
    headingOutlineLevels: Array.from(levels).sort((a, b) => a - b),
    stylesWithOutlineLevel,
    metaGenerator: genMatch ? genMatch[1].trim() : null,
  };
}

export function extractRtfFingerprint(rtfText: string): RtfStructuralFingerprint {
  const levels = new Set<number>();
  const regex = /\\outlinelevel(\d+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(rtfText)) !== null) {
    levels.add(Number(match[1]));
  }
  return {
    format: 'rtf',
    outlineLevels: Array.from(levels).sort((a, b) => a - b),
    usesStyleS1: /\\pard\\plain\\s1\b/.test(rtfText),
    usesPageBreaks: /\\page\b/.test(rtfText),
  };
}

export function compareFingerprints(
  observed: StructuralFingerprint,
  valhalla: StructuralFingerprint
): string[] {
  const diffs: string[] = [];
  if (observed.format !== valhalla.format) {
    return [`Format mismatch: observed=${observed.format}, valhalla=${valhalla.format}`];
  }

  if (observed.format === 'docx' && valhalla.format === 'docx') {
    if (observed.hasAppXml !== valhalla.hasAppXml) {
      diffs.push(`docProps/app.xml presence: observed=${observed.hasAppXml}, valhalla=${valhalla.hasAppXml}`);
    } else if (observed.appXmlApplication !== valhalla.appXmlApplication) {
      diffs.push(
        `docProps/app.xml <Application>: observed=${JSON.stringify(observed.appXmlApplication)}, valhalla=${JSON.stringify(valhalla.appXmlApplication)}`
      );
    }
    if (observed.tocForm !== valhalla.tocForm) {
      diffs.push(`TOC form: observed=${observed.tocForm}, valhalla=${valhalla.tocForm}`);
    }
    if (observed.hasDirectParagraphOutlineLvl !== valhalla.hasDirectParagraphOutlineLvl) {
      diffs.push(
        `Direct paragraph w:outlineLvl: observed=${observed.hasDirectParagraphOutlineLvl}, valhalla=${valhalla.hasDirectParagraphOutlineLvl}`
      );
    }
    if (observed.usesNumPr !== valhalla.usesNumPr) {
      diffs.push(`Lists via w:numPr: observed=${observed.usesNumPr}, valhalla=${valhalla.usesNumPr}`);
    }
    if (observed.pageBreakForms.join(',') !== valhalla.pageBreakForms.join(',')) {
      diffs.push(
        `Page-break forms: observed=[${observed.pageBreakForms.join(', ')}], valhalla=[${valhalla.pageBreakForms.join(', ')}]`
      );
    }

    const obsStyleMap = new Map(observed.styles.map((s) => [s.styleId, s]));
    const valStyleMap = new Map(valhalla.styles.map((s) => [s.styleId, s]));
    const allIds = Array.from(new Set([...obsStyleMap.keys(), ...valStyleMap.keys()])).sort();
    for (const id of allIds) {
      const o = obsStyleMap.get(id);
      const v = valStyleMap.get(id);
      if (!o) {
        diffs.push(`Style "${id}" present in Valhalla profile but absent in observed file`);
      } else if (!v) {
        diffs.push(
          `Style "${id}" (name=${JSON.stringify(o.name)}, outlineLvl=${o.outlineLvl}) present in observed file but absent in Valhalla profile`
        );
      } else {
        if (o.name !== v.name) {
          diffs.push(`Style "${id}" name: observed=${JSON.stringify(o.name)}, valhalla=${JSON.stringify(v.name)}`);
        }
        if (o.outlineLvl !== v.outlineLvl) {
          diffs.push(`Style "${id}" w:outlineLvl: observed=${o.outlineLvl}, valhalla=${v.outlineLvl}`);
        }
        if (o.basedOn !== v.basedOn) {
          diffs.push(`Style "${id}" w:basedOn: observed=${JSON.stringify(o.basedOn)}, valhalla=${JSON.stringify(v.basedOn)}`);
        }
        if (o.pageBreakBefore !== v.pageBreakBefore) {
          diffs.push(
            `Style "${id}" w:pageBreakBefore: observed=${o.pageBreakBefore}, valhalla=${v.pageBreakBefore}`
          );
        }
      }
    }
  } else if (observed.format === 'odt' && valhalla.format === 'odt') {
    if (observed.headingOutlineLevels.join(',') !== valhalla.headingOutlineLevels.join(',')) {
      diffs.push(
        `ODT heading outline levels: observed=[${observed.headingOutlineLevels.join(',')}], valhalla=[${valhalla.headingOutlineLevels.join(',')}]`
      );
    }
    if (observed.metaGenerator !== valhalla.metaGenerator) {
      diffs.push(
        `ODT meta:generator: observed=${JSON.stringify(observed.metaGenerator)}, valhalla=${JSON.stringify(valhalla.metaGenerator)}`
      );
    }
  } else if (observed.format === 'rtf' && valhalla.format === 'rtf') {
    if (observed.outlineLevels.join(',') !== valhalla.outlineLevels.join(',')) {
      diffs.push(
        `RTF \\outlinelevel values: observed=[${observed.outlineLevels.join(',')}], valhalla=[${valhalla.outlineLevels.join(',')}]`
      );
    }
    if (observed.usesStyleS1 !== valhalla.usesStyleS1) {
      diffs.push(`RTF \\s1 heading style: observed=${observed.usesStyleS1}, valhalla=${valhalla.usesStyleS1}`);
    }
    if (observed.usesPageBreaks !== valhalla.usesPageBreaks) {
      diffs.push(`RTF \\page breaks: observed=${observed.usesPageBreaks}, valhalla=${valhalla.usesPageBreaks}`);
    }
  }

  return diffs;
}
