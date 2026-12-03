import { useState } from 'react';
import { ChapterSection, ManuscriptDocument } from '../types/manuscript';
import { InfoTip, Tooltip } from './Tooltip';

interface DocumentMetadataWidgetProps {
  doc: ManuscriptDocument;
  activeSection: ChapterSection;
  onOpenAuditAgent?: () => void;
}

type MetadataScope = 'manuscript' | 'section';

export function DocumentMetadataWidget({
  doc,
  activeSection,
  onOpenAuditAgent,
}: DocumentMetadataWidgetProps) {
  const [scope, setScope] = useState<MetadataScope>('manuscript');

  const isFull = scope === 'manuscript';

  const totalEmbeddedPlacements = doc.sections.reduce(
    (acc, sec) => acc + sec.plateIds.length,
    0
  );

  const wordCount = isFull ? doc.stats.totalWords : activeSection.wordCount;
  const footnoteCount = isFull ? doc.stats.totalFootnotes : activeSection.footnoteCount;
  const imageCount = isFull ? totalEmbeddedPlacements : activeSection.plateIds.length;
  const uniquePlateCount = isFull
    ? doc.stats.totalPlates
    : new Set(activeSection.plateIds).size;
  const imageBytes = isFull
    ? doc.stats.totalPlateBytes
    : Array.from(new Set(activeSection.plateIds)).reduce(
        (sum, id) => sum + (doc.plateMap[id]?.pngBytes.byteLength || 0),
        0
      );
  const tableCount = isFull ? doc.stats.totalTables : activeSection.tableCount;
  const nestedCount = isFull
    ? doc.stats.nestedTableCount
    : activeSection.hasNestedTable
    ? 1
    : 0;

  const equationCount = isFull ? doc.stats.totalEquations : activeSection.equationCount;
  const figureCount = isFull ? doc.stats.totalFigures : activeSection.figureCount;
  const crossRefCount = isFull ? doc.stats.totalCrossRefs : activeSection.crossRefCount;

  // Footnote density expressed as footnotes per 1,000 words
  const footnoteDensity = wordCount > 0 ? (footnoteCount / wordCount) * 1000 : 0;
  const wordsPerFootnote =
    footnoteCount > 0 ? Math.round(wordCount / footnoteCount) : null;
  const estPrintPages = Math.max(1, Math.round(wordCount / 275));

  // Normalize density meter cleanly against 25 / 1k words in 1,000+ stress mode or 5 / 1k in standard mode
  const densityCeiling = doc.config.footnoteMode === 'stress1000' ? 25 : 5;
  const densityFillPct = Math.min(100, Math.round((footnoteDensity / densityCeiling) * 100));

  return (
    <section
      aria-label="Document Metadata"
      className="px-4 py-4 border-b border-[#E4E4E7]"
    >
      {/* Header + Scope Segmented Control */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <h2 className="text-xs font-semibold text-[#18181B] whitespace-nowrap">
          Document Metadata
        </h2>
        <div
          role="group"
          aria-label="Metadata scope"
          className="inline-flex items-center p-0.5 bg-[#E6E6E2] rounded border border-[#D4D4D8]/80"
        >
          <Tooltip content="Aggregate word, plate, footnote, and scholarly counts across the entire active volume" side="bottom">
            <button
              type="button"
              onClick={() => setScope('manuscript')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-xs whitespace-nowrap transition-colors duration-150 ${
                isFull
                  ? 'bg-white text-[#18181B] shadow-2xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Full
            </button>
          </Tooltip>
          <Tooltip content="Show live counts for only the currently selected chapter or front/back matter section" side="bottom">
            <button
              type="button"
              onClick={() => setScope('section')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-xs whitespace-nowrap transition-colors duration-150 ${
                !isFull
                  ? 'bg-white text-[#18181B] shadow-2xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Section
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Clean Single-Elevation Archival Metadata Sheet */}
      <div className="bg-white border border-[#E4E4E7] rounded-md p-3">
        <div className="pb-2.5 border-b border-[#E4E4E7]">
          <p
            dir={doc.metadata.direction}
            lang={doc.metadata.language}
            className={`font-editorial text-sm font-semibold text-[#18181B] leading-snug truncate ${
              doc.metadata.direction === 'rtl' ? 'text-right' : 'text-left'
            }`}
          >
            {isFull ? doc.metadata.title : `${activeSection.numberLabel}: ${activeSection.title}`}
          </p>
          <p className="text-[11px] text-[#52525B] mt-0.5 truncate">
            {isFull
              ? `Vol. ${doc.metadata.volumeRoman || 'I'} · ${doc.metadata.language} (${doc.metadata.direction.toUpperCase()}) · ${doc.stats.totalSections} parts`
              : `Vol. ${doc.metadata.volumeRoman || 'I'} · ${doc.metadata.language} (${doc.metadata.direction.toUpperCase()}) · ${activeSection.location}`}
          </p>
        </div>

        {/* Primary Live Metrics */}
        <dl className="divide-y divide-[#F1F1EE] mt-1">
          {/* Total Word Count */}
          <div className="py-2 flex items-baseline justify-between gap-2">
            <div>
              <dt className="text-[11px] font-medium text-[#52525B]">Total Words</dt>
              <dd className="text-[10px] font-mono tabular-nums text-[#71717A]">
                ~{estPrintPages.toLocaleString()} print pp.
              </dd>
            </div>
            <dd className="font-mono text-sm font-semibold tabular-nums text-[#18181B]">
              {wordCount.toLocaleString()}
            </dd>
          </div>

          {/* Image Count */}
          <div className="py-2 flex items-baseline justify-between gap-2">
            <div>
              <dt className="text-[11px] font-medium text-[#52525B]">Image Count</dt>
              <dd className="text-[10px] font-mono tabular-nums text-[#71717A]">
                {uniquePlateCount} JPEG {uniquePlateCount === 1 ? 'plate' : 'plates'} ·{' '}
                {imageBytes >= 1024 * 1024
                  ? `${(imageBytes / (1024 * 1024)).toFixed(2)} MB`
                  : imageBytes > 0
                  ? `${(imageBytes / 1024).toFixed(1)} KB`
                  : 'Loading…'}
              </dd>
            </div>
            <dd className="font-mono text-sm font-semibold tabular-nums text-[#18181B]">
              {imageCount}
            </dd>
          </div>

          {/* Footnote Density */}
          <div className="py-2">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <dt className="text-[11px] font-medium text-[#52525B] inline-flex items-center gap-1">
                  <span>Footnote Density</span>
                  <InfoTip
                    side="right"
                    label="Footnote density explanation"
                    content="Bidirectional footnotes per 1,000 words. Stress mode targets ~25/1k words; standard literary mode targets ~5/1k."
                  />
                </dt>
                <dd className="text-[10px] font-mono tabular-nums text-[#71717A]">
                  {footnoteCount.toLocaleString()} {footnoteCount === 1 ? 'note' : 'notes'}
                  {wordsPerFootnote ? ` · 1 / ${wordsPerFootnote.toLocaleString()} w` : ' · disabled'}
                </dd>
              </div>
              <dd className="font-mono text-sm font-semibold tabular-nums text-[#1D4ED8]">
                {footnoteDensity.toFixed(2)}
                <span className="text-[10px] font-normal text-[#52525B]"> / 1k w</span>
              </dd>
            </div>
            <div
              className="mt-1.5 h-1 w-full bg-[#F1F1EE] rounded-full overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full w-full bg-[#1D4ED8] origin-left transition-transform duration-150"
                style={{ transform: `scaleX(${densityFillPct / 100})` }}
              />
            </div>
          </div>

          {/* Flesch-Kincaid & Continuity Audit Agent Handoff */}
          <div className="py-2 flex items-center justify-between gap-2">
            <div>
              <dt className="text-[11px] font-medium text-[#52525B]">Readability &amp; Audit</dt>
              <dd className="text-[10px] text-[#71717A]">
                Flesch-Kincaid, continuity &amp; escalation
              </dd>
            </div>
            {onOpenAuditAgent && (
              <Tooltip
                content="Open the Audit Agent for live Flesch-Kincaid scores, scene-by-scene conflict escalation, and CANON.md validation"
                side="right"
              >
                <button
                  type="button"
                  onClick={onOpenAuditAgent}
                  className="text-[11px] font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                >
                  Audit Agent →
                </button>
              </Tooltip>
            )}
          </div>

          {/* Compact Structural & Scholarly Footer Rows */}
          <div className="pt-2 space-y-1 text-[11px] text-[#52525B]">
            <div className="flex items-center justify-between">
              <span>Equations / Figures</span>
              <span className="font-mono font-medium tabular-nums text-[#18181B]">
                {equationCount} / {figureCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Cross-References</span>
              <span className="font-mono font-medium tabular-nums text-[#1D4ED8]">
                {crossRefCount.toLocaleString()} links
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Bib / Index Entries</span>
              <span className="font-mono font-medium tabular-nums text-[#18181B]">
                {doc.stats.totalBibliographyEntries} / {doc.stats.totalIndexEntries}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Tables / Nested</span>
              <span className="font-mono font-medium tabular-nums text-[#18181B]">
                {tableCount} / {nestedCount}
              </span>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
