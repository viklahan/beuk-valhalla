import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Download, Grid, Ruler, Volume2 } from 'lucide-react';
import {
  ChapterSection,
  ExportFormatId,
  ManuscriptDocument,
} from '../types/manuscript';
import { LayoutRulerOverlay, RulerUnit } from './LayoutRulerOverlay';
import { ManuscriptRenderer, PaperTheme } from './ManuscriptRenderer';
import { ReadAloudBar } from './ReadAloudBar';
import { Tooltip } from './Tooltip';

type ViewportProfile = 'eink' | 'tablet' | 'desktop';

interface PreviewWorkspaceProps {
  doc: ManuscriptDocument;
  section: ChapterSection;
  mode: 'preview' | 'parity';
  highlightBlockId: string | null;
  onSelectChapter: (id: string) => void;
  onNavigateToTarget: (sectionId: string, targetId?: string) => void;
  onDownloadSingle: (format: ExportFormatId) => void;
  isExporting: boolean;
  readAloudEnabled?: boolean;
  ttsCloudAvailable?: boolean;
}

const VIEWPORT_WIDTHS: Record<ViewportProfile, string> = {
  eink: 'max-w-[430px]',
  tablet: 'max-w-[680px]',
  desktop: 'max-w-[840px]',
};

const QUICK_EXPORTS: { id: ExportFormatId; label: string; detail: string }[] = [
  { id: 'rtf', label: 'Download .rtf', detail: 'RTF 1.9 Stress File' },
  { id: 'docx', label: 'Download .docx', detail: 'Word OOXML' },
  { id: 'odt', label: 'Download .odt', detail: 'OpenDocument 1.3' },
  { id: 'html', label: 'Download .html', detail: 'Standalone HTML5' },
  { id: 'md', label: 'Download .md', detail: 'Pandoc Markdown' },
  { id: 'txt', label: 'Download .txt', detail: 'Formatted UTF-8' },
  { id: 'epub', label: 'Download .epub', detail: 'Reference EPUB 3.0' },
];

export function PreviewWorkspace({
  doc,
  section,
  mode,
  highlightBlockId,
  onSelectChapter,
  onNavigateToTarget,
  onDownloadSingle,
  isExporting,
  readAloudEnabled = true,
  ttsCloudAvailable = false,
}: PreviewWorkspaceProps) {
  const [viewport, setViewport] = useState<ViewportProfile>('tablet');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('paper');
  const [showRuler, setShowRuler] = useState<boolean>(true);
  const [rulerUnit, setRulerUnit] = useState<RulerUnit>('in');
  const [showBaselineGrid, setShowBaselineGrid] = useState<boolean>(false);
  const [readAloudOpen, setReadAloudOpen] = useState<boolean>(false);
  const [activeReadBlockId, setActiveReadBlockId] = useState<string | null>(null);
  const [jumpReadBlockId, setJumpReadBlockId] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentIdx = doc.sections.findIndex((s) => s.id === section.id);
  const prevSec = currentIdx > 0 ? doc.sections[currentIdx - 1] : null;
  const nextSec = currentIdx < doc.sections.length - 1 ? doc.sections[currentIdx + 1] : null;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (highlightBlockId) {
      const el = document.getElementById(highlightBlockId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [highlightBlockId, section.id]);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] min-w-0 flex-1 bg-[#F8F8F6]">
      {/* Workspace Contextual Toolbar */}
      <div className="bg-white border-b border-[#E4E4E7] px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          {/* Chapter Prev/Next */}
          <div className="flex items-center gap-1">
            <Tooltip content="Previous manuscript section" side="bottom">
              <button
                type="button"
                disabled={!prevSec}
                onClick={() => prevSec && onSelectChapter(prevSec.id)}
                aria-label="Previous section"
                className="p-1.5 rounded border border-[#E4E4E7] text-[#18181B] hover:bg-[#F1F1EE] disabled:opacity-35 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="Next manuscript section" side="bottom">
              <button
                type="button"
                disabled={!nextSec}
                onClick={() => nextSec && onSelectChapter(nextSec.id)}
                aria-label="Next section"
                className="p-1.5 rounded border border-[#E4E4E7] text-[#18181B] hover:bg-[#F1F1EE] disabled:opacity-35 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>

          <div className="min-w-0 text-xs text-[#52525B] truncate">
            <span className="font-mono font-semibold text-[#1D4ED8] mr-1.5">
              Vol. {doc.metadata.volumeRoman || 'I'}
            </span>
            <span
              dir={doc.metadata.direction}
              lang={doc.metadata.language}
              className="font-semibold text-[#18181B]"
            >
              {section.numberLabel}
            </span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">{section.wordCount.toLocaleString()} words</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">{section.footnoteCount.toLocaleString()} footnotes</span>
            {section.equationCount > 0 && (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="font-mono tabular-nums">{section.equationCount} equations</span>
              </>
            )}
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">{section.tableCount} tables</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* PUBLIC-HOOK: feature-flags — Hide Read Aloud toggle when disabled via FEATURE_READ_ALOUD */}
          {readAloudEnabled && (
            <Tooltip
              content="Open Read Aloud bar (works 100% offline with Browser Speech, or optional Gemini Studio TTS)"
              side="bottom"
            >
              <button
                type="button"
                onClick={() => {
                  setReadAloudOpen((open) => {
                    if (open) {
                      setActiveReadBlockId(null);
                      setJumpReadBlockId(null);
                    }
                    return !open;
                  });
                }}
                aria-pressed={readAloudOpen}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                  readAloudOpen
                    ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1D4ED8]'
                    : 'bg-white border-[#D4D4D8] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Read Aloud</span>
              </button>
            </Tooltip>
          )}

          {/* Layout Ruler Overlay Controls */}
          <div className="flex items-center gap-1">
            <Tooltip content="Toggle precision print margin ruler around the manuscript page" side="bottom">
              <button
                type="button"
                onClick={() => setShowRuler((r) => !r)}
                aria-pressed={showRuler}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                  showRuler
                    ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1D4ED8]'
                    : 'bg-white border-[#D4D4D8] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ruler</span>
              </button>
            </Tooltip>

            {showRuler && (
              <>
                <Tooltip content="Switch ruler measurement units (inches, millimeters, typographic points, or pixels)" side="bottom">
                  <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]">
                    {(['in', 'mm', 'pt', 'px'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setRulerUnit(u)}
                        className={`px-1.5 py-1 font-mono text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                          rulerUnit === u
                            ? 'bg-white text-[#18181B] shadow-xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </Tooltip>

                <Tooltip content="Overlay 26px baseline rhythm grid to inspect vertical typographic alignment" side="bottom">
                  <button
                    type="button"
                    onClick={() => setShowBaselineGrid((g) => !g)}
                    aria-pressed={showBaselineGrid}
                    className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                      showBaselineGrid
                        ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1D4ED8]'
                        : 'bg-white border-[#D4D4D8] text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baseline</span>
                  </button>
                </Tooltip>
              </>
            )}
          </div>

          {/* Viewport Frame Switcher (Preview mode only) */}
          {mode === 'preview' && (
            <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]">
              {(
                [
                  { id: 'eink', label: 'E-Ink 6"' },
                  { id: 'tablet', label: 'Tablet' },
                  { id: 'desktop', label: 'Reflow' },
                ] as const
              ).map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                    viewport === vp.id
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {vp.label}
                </button>
              ))}
            </div>
          )}

          {/* Paper Theme Switcher */}
          <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]">
            {(
              [
                { id: 'paper', label: 'Paper' },
                { id: 'sepia', label: 'Sepia' },
                { id: 'night', label: 'Night' },
              ] as const
            ).map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setPaperTheme(th.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  paperTheme === th.id
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          {/* Single-Format Quick Download Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setExportMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:bg-[#F8F8F6] rounded-md transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#52525B]" />
              <span>Single File</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#52525B]" />
            </button>
            {exportMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-56 bg-white border border-[#D4D4D8] rounded-md shadow-md py-1 z-30">
                {QUICK_EXPORTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onDownloadSingle(item.id);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#F8F8F6] flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <span className="font-medium text-[#18181B]">{item.label}</span>
                    <span className="text-[11px] text-[#52525B]">{item.detail}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Read Aloud Bar (Zero-AI Offline Browser Speech + optional Gemini Studio TTS) */}
      {readAloudEnabled && readAloudOpen && (
        <ReadAloudBar
          section={section}
          language={doc.metadata.languageCode}
          jumpToBlockId={jumpReadBlockId}
          ttsCloudAvailable={ttsCloudAvailable}
          onActiveBlockChange={setActiveReadBlockId}
          onClose={() => {
            setReadAloudOpen(false);
            setActiveReadBlockId(null);
            setJumpReadBlockId(null);
          }}
        />
      )}

      {/* Main Preview Canvas */}
      {mode === 'preview' ? (
        <div className="flex-1 overflow-y-auto manuscript-scroll px-6 py-8">
          <div
            className={`mx-auto ${VIEWPORT_WIDTHS[viewport]} border border-[#D4D4D8] rounded-sm shadow-xs overflow-hidden transition-[max-width] duration-200`}
          >
            <LayoutRulerOverlay
              enabled={showRuler}
              unit={rulerUnit}
              showBaselineGrid={showBaselineGrid}
              marginX={viewport === 'eink' ? 32 : 48}
              marginY={40}
              darkSurface={paperTheme === 'night'}
            >
              <div
                dir={doc.metadata.direction}
                lang={doc.metadata.language}
                className={`${viewport === 'eink' ? 'px-8' : 'px-12'} py-10 ${
                  paperTheme === 'night'
                    ? 'bg-[#121316]'
                    : paperTheme === 'sepia'
                    ? 'bg-[#F5EFE2]'
                    : 'bg-white'
                }`}
              >
                <ManuscriptRenderer
                  doc={doc}
                  section={section}
                  theme={paperTheme}
                  showRunningHeaders={true}
                  highlightBlockId={highlightBlockId}
                  activeReadBlockId={activeReadBlockId}
                  onNavigateToTarget={onNavigateToTarget}
                  onSelectReadBlock={
                    readAloudOpen ? (blockId) => setJumpReadBlockId(blockId) : undefined
                  }
                />
              </div>
            </LayoutRulerOverlay>
          </div>
        </div>
      ) : (
        /* Side-by-Side Parity Mode: Simulated RTF/DOCX Print Page vs Reflowable EPUB Viewport */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E4E7] min-h-0 overflow-hidden">
          {/* Left Pane: Fixed-Page Print Layout (RTF / DOCX / ODT) */}
          <div className="flex flex-col min-h-0 overflow-hidden">
            <div className="px-5 py-2.5 bg-[#F1F1EE] border-b border-[#E4E4E7] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#18181B]">
                Paged Print Reference (RTF / DOCX / ODT)
              </span>
              <span className="font-mono text-[11px] text-[#52525B]">
                8.5×11 in · 1.0 in margins · facingp
              </span>
            </div>
            <div className="flex-1 overflow-y-auto manuscript-scroll p-6 bg-[#ECECE8]">
              <div className="mx-auto max-w-[620px] bg-white border border-[#D4D4D8] shadow-xs overflow-hidden">
                <LayoutRulerOverlay
                  enabled={showRuler}
                  unit={rulerUnit}
                  showBaselineGrid={showBaselineGrid}
                  marginX={40}
                  marginY={40}
                  darkSurface={false}
                >
                  <div
                    dir={doc.metadata.direction}
                    lang={doc.metadata.language}
                    className="px-10 py-10 bg-white"
                  >
                    <ManuscriptRenderer
                      doc={doc}
                      section={section}
                      theme="paper"
                      showRunningHeaders={true}
                      highlightBlockId={highlightBlockId}
                      activeReadBlockId={activeReadBlockId}
                      onNavigateToTarget={onNavigateToTarget}
                      onSelectReadBlock={
                        readAloudOpen ? (blockId) => setJumpReadBlockId(blockId) : undefined
                      }
                    />
                  </div>
                </LayoutRulerOverlay>
              </div>
            </div>
          </div>

          {/* Right Pane: Reflowable EPUB 3.0 Reader Simulation */}
          <div className="flex flex-col min-h-0 overflow-hidden">
            <div className="px-5 py-2.5 bg-[#F1F1EE] border-b border-[#E4E4E7] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#18181B]">
                Reflowable EPUB 3.0 Target Viewport
              </span>
              <span className="font-mono text-[11px] text-[#52525B]">
                6 in E-Ink measure · interactive noteref
              </span>
            </div>
            <div className="flex-1 overflow-y-auto manuscript-scroll p-6 bg-[#F8F8F6]">
              <div
                className={`mx-auto max-w-[430px] border border-[#D4D4D8] rounded-sm overflow-hidden ${
                  paperTheme === 'night'
                    ? 'bg-[#121316]'
                    : paperTheme === 'sepia'
                    ? 'bg-[#F5EFE2]'
                    : 'bg-white'
                }`}
              >
                <LayoutRulerOverlay
                  enabled={showRuler}
                  unit={rulerUnit}
                  showBaselineGrid={showBaselineGrid}
                  marginX={28}
                  marginY={32}
                  darkSurface={paperTheme === 'night'}
                >
                  <div
                    dir={doc.metadata.direction}
                    lang={doc.metadata.language}
                    className="px-7 py-8"
                  >
                    <ManuscriptRenderer
                      doc={doc}
                      section={section}
                      theme={paperTheme}
                      showRunningHeaders={false}
                      highlightBlockId={highlightBlockId}
                      activeReadBlockId={activeReadBlockId}
                      onNavigateToTarget={onNavigateToTarget}
                      onSelectReadBlock={
                        readAloudOpen ? (blockId) => setJumpReadBlockId(blockId) : undefined
                      }
                    />
                  </div>
                </LayoutRulerOverlay>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

