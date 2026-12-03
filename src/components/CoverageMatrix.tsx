import { useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { InspectorFormatId, ManuscriptDocument } from '../types/manuscript';

interface CoverageMatrixProps {
  doc: ManuscriptDocument;
  onJumpToPreview: (chapterId: string, blockId?: string) => void;
  onJumpToInspector: (chapterId: string, format: InspectorFormatId) => void;
}

type SpecimenCategory = 'all' | 'typography' | 'structure' | 'headers' | 'media';

interface MatrixRow {
  id: string;
  category: Exclude<SpecimenCategory, 'all'>;
  feature: string;
  countLabel: string;
  enabled: boolean;
  chapterId: string;
  blockId?: string;
  defaultFormat: InspectorFormatId;
  support: {
    rtf: string;
    docx: string;
    odt: string;
    html: string;
    md: string;
    txt: string;
  };
}

export function CoverageMatrix({
  doc,
  onJumpToPreview,
  onJumpToInspector,
}: CoverageMatrixProps) {
  const [category, setCategory] = useState<SpecimenCategory>('all');

  const rows: MatrixRow[] = [
    {
      id: 'multi-volume-series',
      category: 'structure',
      feature: 'Multi-Volume Interconnected Trilogy (Vol I–III + Cast Continuity & Handoffs)',
      countLabel: `Active: Vol. ${doc.metadata.volumeRoman || 'I'} · ${doc.config.boxSetVolumes.length}/3 in Box Set`,
      enabled: true,
      chapterId: 'front-matter',
      blockId: 'fm-handoff-sub',
      defaultFormat: 'html',
      support: {
        rtf: 'Vol I–III + Handoff tables',
        docx: 'Per-vol ISBN & continuity',
        odt: 'Per-vol ODF + Cast table',
        html: 'Vol I–III + Series Bible',
        md: 'Vol folders + Bible .txt',
        txt: 'CONTINUITY_BIBLE.txt',
      },
    },
    {
      id: 'word-scale',
      category: 'typography',
      feature: `${doc.config.targetWordCount.toLocaleString()}+ Word Continuous Editorial Novel`,
      countLabel: `${doc.stats.totalWords.toLocaleString()} words`,
      enabled: doc.stats.totalWords >= doc.config.targetWordCount,
      chapterId: 'ch-01',
      blockId: 'ch-01-open',
      defaultFormat: 'rtf',
      support: {
        rtf: 'Native 12-chapter flow',
        docx: 'Native OOXML body',
        odt: 'Native ODF text',
        html: 'Single-file HTML5',
        md: 'Pandoc UTF-8',
        txt: '78-col wrapped UTF-8',
      },
    },
    {
      id: 'drop-caps',
      category: 'typography',
      feature: 'Drop Caps & Small-Caps Lead-Ins',
      countLabel: `${doc.config.includeDropCaps ? doc.stats.totalChapters : 0} openers`,
      enabled: doc.config.includeDropCaps,
      chapterId: 'ch-01',
      blockId: 'ch-01-open',
      defaultFormat: 'rtf',
      support: {
        rtf: '\\fs44 + \\scaps',
        docx: '44-half-pt + <w:smallCaps/>',
        odt: 'T_DropChar + T_SmallCaps',
        html: 'Float initial + CSS',
        md: 'Bold caps lead-in',
        txt: 'Uppercase lead-in',
      },
    },
    {
      id: 'inline-stack',
      category: 'typography',
      feature: 'Nested Inline Formatting (Bold, Italic, Strike, Super/Sub, Mono)',
      countLabel: `${doc.stats.totalParagraphs} paragraphs`,
      enabled: true,
      chapterId: 'app-b',
      blockId: 'app-b-p-1',
      defaultFormat: 'rtf',
      support: {
        rtf: '\\b \\i \\ul \\uld \\strike \\super',
        docx: '<w:b/><w:i/><w:strike/>',
        odt: '<text:span> styles',
        html: 'Semantic tags + CSS',
        md: 'GFM + inline HTML',
        txt: 'Plain + [STRUCK]',
      },
    },
    {
      id: 'custom-bullets',
      category: 'structure',
      feature: '4-Level Custom Unicode Bullet Lists (◆ ◇ ❧ ▸)',
      countLabel: `${doc.stats.totalListItems} items`,
      enabled: doc.config.includeDeepBullets,
      chapterId: 'ch-01',
      blockId: 'ch-01-list-1',
      defaultFormat: 'rtf',
      support: {
        rtf: '\\listtable + \\ilvl0..3',
        docx: 'numbering.xml 4 levels',
        odt: 'L_CustomBullets',
        html: 'Nested <ul> + glyphs',
        md: 'Indented - glyph',
        txt: 'Indented Unicode',
      },
    },
    {
      id: 'nested-tables',
      category: 'structure',
      feature: 'Merged Cells & Deeply Nested Sub-Tables',
      countLabel: `${doc.stats.totalTables} tables (${doc.stats.nestedTableCount} nested)`,
      enabled: doc.config.includeNestedTables,
      chapterId: 'ch-01',
      blockId: 'ch-01-tbl-block',
      defaultFormat: 'rtf',
      support: {
        rtf: '\\nesttableprops + \\clvmgf',
        docx: 'Nested <w:tbl> + gridSpan',
        odt: 'Nested <table:table>',
        html: 'Nested <table> + spans',
        md: 'Embedded HTML table',
        txt: 'Unicode box-drawn',
      },
    },
    {
      id: 'reports-letters',
      category: 'structure',
      feature: 'Monospaced Teletype Field Reports & Epistolary Letters',
      countLabel: `${doc.stats.fieldReportCount} reports · ${doc.stats.letterCount} letters`,
      enabled: true,
      chapterId: 'ch-02',
      blockId: 'ch-02-report-1',
      defaultFormat: 'docx',
      support: {
        rtf: 'Courier \\f2 + \\cbpat7',
        docx: 'Courier Prime + <w:shd>',
        odt: 'P_ReportLine + Letter',
        html: 'Styled <section>',
        md: 'Fenced code + quote',
        txt: 'Ruled teletype block',
      },
    },
    {
      id: 'running-headers',
      category: 'headers',
      feature: 'Alternating Verso/Recto Running Headers & Page Folios',
      countLabel: doc.config.includeRunningHeaders ? 'Enabled (facingp)' : 'Disabled',
      enabled: doc.config.includeRunningHeaders,
      chapterId: 'ch-03',
      defaultFormat: 'rtf',
      support: {
        rtf: '\\facingp \\headerl \\headerr',
        docx: 'header1/2 + footer1 XML',
        odt: 'Master page headers',
        html: '@page print rules',
        md: 'YAML metadata',
        txt: 'Chapter rule banners',
      },
    },
    {
      id: 'footnotes',
      category: 'headers',
      feature: '1,000+ Bidirectional Critical Footnotes (Including Table Notes)',
      countLabel: `${doc.stats.totalFootnotes.toLocaleString()} footnotes`,
      enabled: doc.config.includeFootnotes,
      chapterId: 'ch-01',
      blockId: 'ch-01-open',
      defaultFormat: 'rtf',
      support: {
        rtf: 'Native \\footnote blocks',
        docx: 'word/footnotes.xml',
        odt: '<text:note footnote>',
        html: 'Bidirectional <aside>',
        md: 'Pandoc [^fn-N]',
        txt: '[N] + end apparatus',
      },
    },
    {
      id: 'display-equations',
      category: 'structure',
      feature: 'Numbered Display Equations (MathML 3.0 / OMML / LaTeX)',
      countLabel: `${doc.stats.totalEquations} equations`,
      enabled: doc.config.includeScholarlyApparatus,
      chapterId: 'ch-01',
      blockId: 'eq-1-1',
      defaultFormat: 'html',
      support: {
        rtf: 'Unicode math + \\bkmkstart',
        docx: 'Native OMML <m:oMathPara>',
        odt: 'P_Equation + bookmark',
        html: 'MathML 3.0 + EPUB mathml',
        md: '$$ LaTeX \\tag{} $$',
        txt: 'Framed Unicode + LaTeX',
      },
    },
    {
      id: 'figures-xrefs',
      category: 'structure',
      feature: 'Numbered Figures, List of Figures & Internal Cross-References',
      countLabel: `${doc.stats.totalFigures} figures · ${doc.stats.totalCrossRefs} links`,
      enabled: doc.config.includeScholarlyApparatus,
      chapterId: 'front',
      blockId: 'tbl-list-of-figures',
      defaultFormat: 'docx',
      support: {
        rtf: 'HYPERLINK \\l + bookmarks',
        docx: '<w:hyperlink w:anchor>',
        odt: '<text:a xlink:href>',
        html: 'Cross-file <a class="xref">',
        md: '[label](#anchorId)',
        txt: '[→ targetId] markers',
      },
    },
    {
      id: 'bibliography-index',
      category: 'headers',
      feature: 'Archival Bibliography & 2-Column Alphabetical Back-of-Book Index',
      countLabel: `${doc.stats.totalBibliographyEntries} refs · ${doc.stats.totalIndexEntries} index entries`,
      enabled: doc.config.includeScholarlyApparatus,
      chapterId: 'index',
      defaultFormat: 'html',
      support: {
        rtf: 'Hanging indent + links',
        docx: 'Bookmarks + locator links',
        odt: 'P_BibEntry + P_IndexEntry',
        html: 'epub:type=bibliography/index',
        md: 'Linked Markdown lists',
        txt: 'Grouped A–Z + citations',
      },
    },
    {
      id: 'embedded-plates',
      category: 'media',
      feature: 'Embedded Full-Resolution Archival Photographs (JPEG)',
      countLabel: `${doc.stats.totalPlates} plates (${
        doc.stats.totalPlateBytes >= 1024 * 1024
          ? `${(doc.stats.totalPlateBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${(doc.stats.totalPlateBytes / 1024).toFixed(1)} KB`
      })`,
      enabled: doc.config.includeEmbeddedPlates,
      chapterId: 'ch-01',
      blockId: 'fig-1-1',
      defaultFormat: 'rtf',
      support: {
        rtf: 'Binary \\pict\\jpegblip hex',
        docx: 'word/media/*.jpg',
        odt: 'Pictures/*.jpg',
        html: 'Base64 JPEG data URI',
        md: 'images/*.jpg in ZIP',
        txt: 'Boxed caption note',
      },
    },
    {
      id: 'devanagari-cjk-books',
      category: 'media',
      feature: 'German (Kapitel), Chinese (简体/繁體 第一章), Devanagari (अध्याय / प्रकरण) & Japanese',
      countLabel: `Active: ${doc.metadata.language}`,
      enabled: true,
      chapterId: 'ch-01',
      blockId: 'ch-01-open',
      defaultFormat: 'html',
      support: {
        rtf: 'Signed \\uN? Umlauts/CJK/Indic',
        docx: 'UTF-8 + Noto Serif SC/TC',
        odt: 'UTF-8 XML text',
        html: 'Noto Serif SC/TC/JP/Dev',
        md: 'UTF-8 native headings',
        txt: 'Raw UTF-8 chapter titles',
      },
    },
    {
      id: 'unicode-rtl-smp',
      category: 'media',
      feature: 'Extreme Unicode: Devanagari, CJK, Cyrillic, Greek, Arabic/Hebrew RTL & SMP',
      countLabel: `${doc.stats.unicodeSpecimenCount} specimens`,
      enabled: doc.config.includeUnicodeEdgeCases,
      chapterId: 'app-b',
      blockId: 'app-b-uni-2',
      defaultFormat: 'rtf',
      support: {
        rtf: 'Signed \\uN? + \\rtlch',
        docx: 'UTF-8 + <w:rtl/>',
        odt: 'UTF-8 XML text',
        html: 'UTF-8 + dir="rtl"',
        md: 'UTF-8 + dir="rtl"',
        txt: 'Raw UTF-8 preserved',
      },
    },
  ];

  const filtered =
    category === 'all' ? rows : rows.filter((r) => r.category === category);

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll bg-[#F8F8F6] px-8 py-7">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <p className="text-xs font-medium text-[#52525B]">
              Cross-Format Layout Integrity Verification ·{' '}
              <span className="font-mono text-[#1D4ED8]">
                {doc.metadata.language} ({doc.metadata.direction.toUpperCase()})
              </span>
            </p>
            <h1 className="font-editorial text-2xl font-semibold text-[#18181B] mt-1">
              Torture-Test Coverage Matrix
            </h1>
          </div>

          <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]">
            {(
              [
                { id: 'all', label: 'All Tests' },
                { id: 'typography', label: 'Typography' },
                { id: 'structure', label: 'Tables & Lists' },
                { id: 'headers', label: 'Headers & Notes' },
                { id: 'media', label: 'Media & Unicode' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  category === tab.id
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Full-Resolution Archival Photograph Gallery Strip */}
        {doc.config.includeEmbeddedPlates && (
          <section className="mt-6 pb-6 border-b border-[#E4E4E7]">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#18181B]">
                Full-Resolution Archival Photographs ({doc.plates.length} JPEG Plates)
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#52525B]">
                Total raw JPEG payload:{' '}
                {doc.stats.totalPlateBytes >= 1024 * 1024
                  ? `${(doc.stats.totalPlateBytes / (1024 * 1024)).toFixed(2)} MB`
                  : `${(doc.stats.totalPlateBytes / 1024).toFixed(1)} KB`}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {doc.plates.map((plate) => (
                <div
                  key={plate.id}
                  className="bg-white border border-[#E4E4E7] rounded-md p-2.5 flex flex-col justify-between"
                >
                  <div className="aspect-[16/10] bg-[#F8F8F6] border border-[#E4E4E7] flex items-center justify-center overflow-hidden mb-2">
                    <img
                      src={plate.src || plate.dataUrl}
                      alt={plate.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p
                      dir={doc.metadata.direction}
                      lang={doc.metadata.language}
                      className={`text-xs font-medium text-[#18181B] truncate ${
                        doc.metadata.direction === 'rtl' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {plate.title.replace(/^[^—]+—\s*/, '')}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-[#52525B] mt-0.5">
                      {plate.width}×{plate.height} ·{' '}
                      {plate.pngBytes.byteLength > 0
                        ? `${(plate.pngBytes.byteLength / 1024).toFixed(0)} KB`
                        : 'Loading…'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Matrix Table */}
        <div className="mt-6 bg-white border border-[#E4E4E7] rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F1F1EE] border-b border-[#E4E4E7] text-[#18181B]">
                <th className="px-4 py-3 font-semibold min-w-[230px]">Stress-Test Specimen</th>
                <th className="px-3 py-3 font-semibold font-mono">.rtf</th>
                <th className="px-3 py-3 font-semibold font-mono">.docx</th>
                <th className="px-3 py-3 font-semibold font-mono">.odt</th>
                <th className="px-3 py-3 font-semibold font-mono">.html</th>
                <th className="px-3 py-3 font-semibold font-mono">.md</th>
                <th className="px-3 py-3 font-semibold font-mono">.txt</th>
                <th className="px-4 py-3 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-[#F8F8F6] transition-colors ${
                    !row.enabled ? 'opacity-50' : ''
                  }`}
                >
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium text-[#18181B]">{row.feature}</p>
                    <p className="font-mono text-[11px] tabular-nums text-[#52525B] mt-0.5">
                      {row.countLabel}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className={row.enabled ? 'text-[#15803D]' : 'text-[#B45309]'}>
                        {row.enabled ? 'Active' : 'Disabled in rail'}
                      </span>
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#18181B]">
                    {row.support.rtf}
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#18181B]">
                    {row.support.docx}
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#18181B]">
                    {row.support.odt}
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#52525B]">
                    {row.support.html}
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#52525B]">
                    {row.support.md}
                  </td>
                  <td className="px-3 py-3 align-top font-mono text-[11px] text-[#52525B]">
                    {row.support.txt}
                  </td>
                  <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpToPreview(row.chapterId, row.blockId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                      >
                        <span>View</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToInspector(row.chapterId, row.defaultFormat)}
                        title="Inspect raw source markup"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
