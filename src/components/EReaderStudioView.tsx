import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Battery,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Minus,
  Monitor,
  Plus,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tablet,
  Wifi,
  X,
} from 'lucide-react';
import {
  CheckStatus,
  EREADER_PROFILES,
  EReaderDeviceVariant,
  EReaderId,
  EReaderProfile,
  EReaderThemeId,
  getEReaderProfile,
  runEReaderPreflight,
  ScreenOptics,
} from '../engine/ereaderProfiles';
import { LANGUAGE_OPTIONS } from '../engine/languagePacks';
import {
  ChapterSection,
  ContentBlock,
  ExportFormatId,
  FootnoteEntry,
  InlineRun,
  ManuscriptDocument,
} from '../types/manuscript';
import { InfoTip, Tooltip } from './Tooltip';

interface EReaderStudioViewProps {
  doc: ManuscriptDocument;
  section: ChapterSection;
  onSelectChapter: (chapterId: string) => void;
  onDownloadSingle: (format: ExportFormatId) => void;
  isExporting: boolean;
}

type CategoryFilter = 'all' | EReaderProfile['category'];

const NO_DROPCAP_LANGS = new Set(
  LANGUAGE_OPTIONS.filter((opt) => opt.disableDropCapFloat || opt.direction === 'rtl').map(
    (opt) => opt.code
  )
);

const SCREEN_THEME_STYLES: Record<
  EReaderThemeId,
  { bg: string; text: string; muted: string; border: string; subtle: string; accent: string }
> = {
  light: {
    bg: '#F7F7F5',
    text: '#141413',
    muted: '#52524E',
    border: '#DDDCD6',
    subtle: '#ECECE7',
    accent: '#1D4ED8',
  },
  warm: {
    bg: '#F3EFE4',
    text: '#1C1914',
    muted: '#615748',
    border: '#DCD4C2',
    subtle: '#E9E2D1',
    accent: '#1D4ED8',
  },
  sepia: {
    bg: '#EFE4CE',
    text: '#2B2115',
    muted: '#6D5B45',
    border: '#D6C6A8',
    subtle: '#E5D7BC',
    accent: '#92400E',
  },
  night: {
    bg: '#131416',
    text: '#E6E6E2',
    muted: '#9A9AA0',
    border: '#2B2C30',
    subtle: '#1E2024',
    accent: '#60A5FA',
  },
};

function getOpticsFilterClass(optics: ScreenOptics, theme: EReaderThemeId): string {
  if (theme === 'night') return '';
  if (optics === 'eink-bw') return 'grayscale contrast-[1.06]';
  if (optics === 'eink-color') return 'saturate-[0.58] contrast-[0.96]';
  if (optics === 'paper-canvas') return 'saturate-[0.72] contrast-[0.98]';
  return '';
}

function estimateBlockUnits(block: ContentBlock): number {
  if (block.type === 'paragraph') {
    const words = block.runs.map((r) => r.text).join('').trim().split(/\s+/).length;
    return Math.max(25, words);
  }
  if (block.type === 'dropcap-paragraph') {
    const words = `${block.leadIn} ${block.runs.map((r) => r.text).join('')}`
      .trim()
      .split(/\s+/).length;
    return Math.max(35, words + 15);
  }
  if (block.type === 'subheading') return 26;
  if (block.type === 'blockquote') {
    const words = block.runs.map((r) => r.text).join('').trim().split(/\s+/).length;
    return Math.max(30, words + 14);
  }
  if (block.type === 'field-report' || block.type === 'letter') return 110;
  if (block.type === 'table') return 140;
  if (block.type === 'plate') return 170;
  if (block.type === 'equation') return 70;
  if (block.type === 'list') return Math.max(55, block.items.length * 22);
  if (block.type === 'ornament') return 18;
  return 45;
}

/**
 * Paginate a ChapterSection's blocks into realistic screen-sized reader pages
 * based on device dimensions, font size, and single vs. two-column spread mode.
 */
function paginateSectionBlocks(
  blocks: ContentBlock[],
  wordsPerPage: number
): ContentBlock[][] {
  if (blocks.length === 0) return [[]];
  const pages: ContentBlock[][] = [];
  let current: ContentBlock[] = [];
  let acc = 0;

  for (const blk of blocks) {
    const cost = estimateBlockUnits(blk);
    if (current.length > 0 && acc + cost > wordsPerPage) {
      pages.push(current);
      current = [blk];
      acc = cost;
    } else {
      current.push(blk);
      acc += cost;
    }
  }
  if (current.length > 0) {
    pages.push(current);
  }
  return pages;
}

function renderInlineRunsForReader(
  runs: InlineRun[],
  doc: ManuscriptDocument,
  onOpenFootnote: (fn: FootnoteEntry) => void,
  accentColor: string
): React.ReactNode {
  return runs.map((run, idx) => {
    let node: React.ReactNode = run.text;
    if (run.text) {
      if (run.mono) {
        node = <code className="font-mono text-[0.88em]">{node}</code>;
      }
      if (run.superscript) node = <sup>{node}</sup>;
      if (run.subscript) node = <sub>{node}</sub>;
      if (run.strike) node = <del className="opacity-75">{node}</del>;
      if (run.underline) node = <u className="underline-offset-2">{node}</u>;
      if (run.italic) node = <em>{node}</em>;
      if (run.bold) node = <strong className="font-semibold">{node}</strong>;
      if (run.smallCaps) node = <span className="small-caps">{node}</span>;
    }

    const fn = run.footnoteId ? doc.footnoteMap[run.footnoteId] : undefined;

    return (
      <React.Fragment key={idx}>
        {node}
        {fn && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFootnote(fn);
            }}
            style={{ color: accentColor }}
            className="align-super text-[0.72em] font-mono font-semibold px-0.5 hover:underline cursor-pointer"
            aria-label={`Open footnote ${fn.number}`}
          >
            [{fn.number}]
          </button>
        )}
      </React.Fragment>
    );
  });
}

function ReaderDeviceMiniSketch({ profile }: { profile: EReaderProfile }) {
  const style = profile.variants[0]?.bezelStyle || 'kindle';
  const isColor =
    profile.variants[0]?.optics === 'eink-color' ||
    profile.variants[0]?.optics === 'oled-color' ||
    profile.variants[0]?.optics === 'paper-canvas';

  if (style === 'desktop' || (style === 'apple' && profile.variants[0]?.twoColumnDefault)) {
    return (
      <div
        aria-hidden="true"
        className="w-16 h-11 rounded border-2 border-[#27272A] bg-[#F7F7F5] p-1 flex gap-1 shadow-xs shrink-0"
      >
        <div className="flex-1 flex flex-col gap-0.5 justify-center">
          <span className="h-0.5 w-3/4 bg-[#18181B]/60 rounded-full" />
          <span className="h-0.5 w-full bg-[#71717A]/40 rounded-full" />
          <span className="h-0.5 w-5/6 bg-[#71717A]/40 rounded-full" />
          <span className="h-0.5 w-full bg-[#71717A]/40 rounded-full" />
        </div>
        <div className="w-px bg-[#D4D4D8]" />
        <div className="flex-1 flex flex-col gap-0.5 justify-center">
          <span className="h-0.5 w-full bg-[#71717A]/40 rounded-full" />
          <span className="h-0.5 w-4/5 bg-[#71717A]/40 rounded-full" />
          <span className="h-0.5 w-full bg-[#71717A]/40 rounded-full" />
          <span className={`h-1.5 w-full rounded-[1px] ${isColor ? 'bg-[#1D4ED8]/25' : 'bg-[#71717A]/25'}`} />
        </div>
      </div>
    );
  }

  if (style === 'kobo' || style === 'pocketbook' || style === 'tolino') {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-14 rounded-md border-2 border-[#27272A] bg-[#27272A] p-1 pr-2 flex items-stretch gap-1 shrink-0"
      >
        <div className="flex-1 bg-[#F4F3EE] rounded-[2px] p-1 flex flex-col justify-between">
          <div className="space-y-0.5">
            <span className="block h-0.5 w-3/4 bg-[#18181B]/65" />
            <span className="block h-0.5 w-full bg-[#71717A]/45" />
            <span className="block h-0.5 w-5/6 bg-[#71717A]/45" />
          </div>
          {isColor && <span className="block h-2 w-full bg-[#60A5FA]/35 rounded-[1px]" />}
        </div>
        <div className="w-1 flex flex-col justify-center gap-1">
          <span className="h-2.5 w-full bg-[#71717A] rounded-full" />
          <span className="h-2.5 w-full bg-[#71717A] rounded-full" />
        </div>
      </div>
    );
  }

  if (style === 'remarkable') {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-15 rounded-[3px] border border-[#A1A1AA] bg-[#E8E6E1] p-1 pl-2 flex shrink-0"
      >
        <div className="flex-1 bg-[#F7F6F2] border border-[#D4D4D8] p-1 flex flex-col gap-0.5">
          <span className="block h-0.5 w-2/3 bg-[#18181B]/60" />
          <span className="block h-0.5 w-full bg-[#71717A]/35" />
          <span className="block h-0.5 w-4/5 bg-[#71717A]/35" />
          <span className="block h-0.5 w-full bg-[#71717A]/35" />
        </div>
      </div>
    );
  }

  // Default Kindle / NOOK / Android upright frame with bottom chin
  return (
    <div
      aria-hidden="true"
      className="w-11 h-14 rounded-md border-2 border-[#18181B] bg-[#18181B] p-1 pb-2 flex flex-col shrink-0"
    >
      <div className="flex-1 bg-[#F4F4F0] rounded-[1px] p-1 flex flex-col gap-0.5">
        <span className="block h-0.5 w-3/4 bg-[#18181B]/65" />
        <span className="block h-0.5 w-full bg-[#71717A]/45" />
        <span className="block h-0.5 w-5/6 bg-[#71717A]/45" />
        <span className="block h-0.5 w-full bg-[#71717A]/45" />
      </div>
    </div>
  );
}

function StatusBadgeText({ status }: { status: CheckStatus }) {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#15803D]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Pass</span>
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#B45309]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Warn</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#B91C1C]">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Fail</span>
    </span>
  );
}

export function EReaderStudioView({
  doc,
  section,
  onSelectChapter,
  onDownloadSingle,
  isExporting,
}: EReaderStudioViewProps) {
  const [selectedReaderId, setSelectedReaderId] = useState<EReaderId | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  // Active reader controls
  const [variantId, setVariantId] = useState<string>('');
  const [fontId, setFontId] = useState<string>('');
  const [fontSizePx, setFontSizePx] = useState<number>(14);
  const [lineHeight, setLineHeight] = useState<number>(1.55);
  const [theme, setTheme] = useState<EReaderThemeId>('light');
  const [landscape, setLandscape] = useState<boolean>(false);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [activeFootnote, setActiveFootnote] = useState<FootnoteEntry | null>(null);
  const [checkFilter, setCheckFilter] = useState<'all' | 'issues'>('all');

  // Compute live preflight reports for ALL 9 eReaders so the directory grid displays real counts
  const allPreflights = useMemo(() => {
    const map = new Map<EReaderId, ReturnType<typeof runEReaderPreflight>>();
    for (const profile of EREADER_PROFILES) {
      map.set(profile.id, runEReaderPreflight(profile.id, doc));
    }
    return map;
  }, [doc]);

  const activeProfile = selectedReaderId ? getEReaderProfile(selectedReaderId) : null;

  // Reset variant, font, theme, and page when switching eReaders
  const openReader = (id: EReaderId) => {
    const prof = getEReaderProfile(id);
    setSelectedReaderId(id);
    setVariantId(prof.variants[0].id);
    setFontId(prof.defaultFontId);
    setTheme(prof.supportedThemes[0]);
    setLandscape(false);
    setPageIndex(0);
    setActiveFootnote(null);
    setCheckFilter('all');
  };

  // Reset page index when active chapter changes
  useEffect(() => {
    setPageIndex(0);
    setActiveFootnote(null);
  }, [section.id, selectedReaderId, variantId]);

  const activeVariant: EReaderDeviceVariant | null = useMemo(() => {
    if (!activeProfile) return null;
    return activeProfile.variants.find((v) => v.id === variantId) || activeProfile.variants[0];
  }, [activeProfile, variantId]);

  const activeFont = useMemo(() => {
    if (!activeProfile) return null;
    return activeProfile.fonts.find((f) => f.id === fontId) || activeProfile.fonts[0];
  }, [activeProfile, fontId]);

  const isTwoPageSpread = Boolean(
    activeVariant &&
      (activeVariant.twoColumnDefault ||
        (landscape && activeProfile?.supportsTwoColumnSpread))
  );

  // Compute realistic words-per-page based on viewport area and font size
  const wordsPerPage = useMemo(() => {
    if (!activeVariant) return 220;
    const w = landscape ? Math.max(activeVariant.widthPx, activeVariant.heightPx) : activeVariant.widthPx;
    const h = landscape ? Math.min(activeVariant.widthPx, activeVariant.heightPx) : activeVariant.heightPx;
    const areaFactor = (w * h) / (430 * 600);
    const fontFactor = (14 / fontSizePx) * (14 / fontSizePx);
    const spreadMult = isTwoPageSpread ? 1.55 : 1;
    return Math.max(115, Math.min(460, Math.round(190 * areaFactor * fontFactor * spreadMult)));
  }, [activeVariant, landscape, fontSizePx, isTwoPageSpread]);

  const pages = useMemo(
    () => paginateSectionBlocks(section.blocks, wordsPerPage),
    [section.blocks, wordsPerPage]
  );

  const safePageIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));
  const activePageBlocks = pages[safePageIndex] || [];

  const currentChapterIdx = doc.sections.findIndex((s) => s.id === section.id);
  const prevChapter = currentChapterIdx > 0 ? doc.sections[currentChapterIdx - 1] : null;
  const nextChapter =
    currentChapterIdx >= 0 && currentChapterIdx < doc.sections.length - 1
      ? doc.sections[currentChapterIdx + 1]
      : null;

  const handleTurnPrevPage = () => {
    setActiveFootnote(null);
    if (safePageIndex > 0) {
      setPageIndex(safePageIndex - 1);
    } else if (prevChapter) {
      onSelectChapter(prevChapter.id);
    }
  };

  const handleTurnNextPage = () => {
    setActiveFootnote(null);
    if (safePageIndex < pages.length - 1) {
      setPageIndex(safePageIndex + 1);
    } else if (nextChapter) {
      onSelectChapter(nextChapter.id);
    }
  };

  const disableDropCapFloat = NO_DROPCAP_LANGS.has(doc.metadata.languageCode);

  // =========================================================================
  // VIEW 1: ALL AVAILABLE eREADERS DIRECTORY
  // =========================================================================
  if (!activeProfile || !activeVariant || !activeFont) {
    const filteredProfiles =
      categoryFilter === 'all'
        ? EREADER_PROFILES
        : EREADER_PROFILES.filter((p) => p.category === categoryFilter);

    const readyCount = Array.from(allPreflights.values()).filter(
      (r) => r.overallStatus === 'ready'
    ).length;

    return (
      <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll bg-[#F8F8F6] px-8 py-7">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                <span>eReader Device Lab &amp; Publishing Pre-Flight</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#1D4ED8]">
                  {doc.metadata.isImported
                    ? `Imported (${doc.metadata.sourceFormat?.toUpperCase() || 'FILE'})`
                    : `Vol. ${doc.metadata.volumeRoman || 'I'}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {doc.stats.totalWords.toLocaleString()} words
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#15803D] tabular-nums">
                  {readyCount} / {EREADER_PROFILES.length} platforms clear
                </span>
              </div>

              <h1 className="font-editorial text-2xl font-semibold text-[#18181B] mt-1">
                {doc.metadata.title} — Target eReader Previewers
              </h1>
              <p className="text-xs text-[#52525B] mt-1 max-w-3xl leading-relaxed">
                Select any eReader below to launch its exact on-screen display, native typography,
                page-turn ergonomics, and live platform publishing checks (including Amazon Kindle
                Previewer 4.0.5, Apple Books Asset Guide 5.2, Kobo KEPUB, B&amp;N NOOK RMSDK, and
                EU EAA 2025).
              </p>
            </div>

            <div className="shrink-0">
              <Tooltip
                content="Compile and download a standards-compliant EPUB 3.0 package for testing in desktop previewers"
                side="bottom"
                align="end"
              >
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => onDownloadSingle('epub')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Export Reference .epub</span>
                </button>
              </Tooltip>
            </div>
          </header>

          {/* Category Filter Segmented Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', `All eReaders (${EREADER_PROFILES.length})`],
                  ['E-Ink Hardware', 'E-Ink Hardware'],
                  ['Color E-Ink', 'Color E-Ink'],
                  ['Tablet & Mobile', 'Tablet & Mobile'],
                  ['Desktop & W3C Reference', 'W3C & Desktop'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategoryFilter(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    categoryFilter === key
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#52525B] border-[#E4E4E7] hover:text-[#18181B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="font-mono text-[11px] text-[#52525B]">
              100% Zero-AI Offline Validation · Active Chapter: {section.numberLabel}
            </span>
          </div>

          {/* All Available eReaders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProfiles.map((profile) => {
              const preflight = allPreflights.get(profile.id)!;
              const verdictColor =
                preflight.overallStatus === 'action-required'
                  ? 'text-[#B91C1C]'
                  : preflight.overallStatus === 'warnings'
                  ? 'text-[#B45309]'
                  : 'text-[#15803D]';
              const verdictLabel =
                preflight.overallStatus === 'action-required'
                  ? `${preflight.failedCount} Fail · ${preflight.warningCount} Warn`
                  : preflight.overallStatus === 'warnings'
                  ? `${preflight.passedCount} Pass · ${preflight.warningCount} Warn`
                  : `All ${preflight.passedCount} Checks Pass`;

              return (
                <article
                  key={profile.id}
                  onClick={() => openReader(profile.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openReader(profile.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${profile.name} (${profile.previewerTool} ${profile.previewerVersion})`}
                  className="group bg-white border border-[#E4E4E7] hover:border-[#1D4ED8] rounded-md p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <div className="space-y-3">
                    {/* Top row: hardware sketch + title & official tool */}
                    <div className="flex items-start gap-3.5">
                      <ReaderDeviceMiniSketch profile={profile} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-[#52525B] truncate">
                          {profile.vendor} <span aria-hidden="true">·</span> {profile.category}
                        </p>
                        <h2 className="font-editorial text-base font-semibold text-[#18181B] group-hover:text-[#1D4ED8] transition-colors mt-0.5">
                          {profile.name}
                        </h2>
                        <p className="font-mono text-[11px] text-[#1D4ED8] mt-0.5">
                          {profile.previewerTool} {profile.previewerVersion}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#52525B] leading-relaxed">{profile.tagline}</p>

                    {/* Device variants & target format as clean unboxed metadata */}
                    <div className="text-[11px] text-[#52525B] space-y-1 pt-2 border-t border-[#F1F1EE]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#71717A]">Format</span>
                        <span className="font-mono text-[#18181B]">{profile.targetFormat}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#71717A]">Devices</span>
                        <span className="font-mono text-[#18181B] truncate">
                          {profile.variants.length} profiles ({profile.variants[0].label})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom live pre-flight summary + Open CTA */}
                  <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums ${verdictColor}`}>
                      {preflight.overallStatus === 'ready' ? (
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : preflight.overallStatus === 'warnings' ? (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{verdictLabel}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] group-hover:translate-x-0.5 transition-transform">
                      <span>Open Reader</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: EXACT ON-SCREEN eREADER SIMULATOR & PLATFORM STANDARDS INSPECTOR
  // =========================================================================
  const activePreflight = allPreflights.get(activeProfile.id)!;
  const visibleChecks =
    checkFilter === 'issues'
      ? activePreflight.checks.filter((c) => c.status !== 'pass')
      : activePreflight.checks;

  const screenPalette = SCREEN_THEME_STYLES[theme] || SCREEN_THEME_STYLES.light;
  const opticsClass = getOpticsFilterClass(activeVariant.optics, theme);

  // Compute displayed hardware viewport dimensions respecting Portrait/Landscape
  const rawW = landscape
    ? Math.max(activeVariant.widthPx, activeVariant.heightPx)
    : activeVariant.widthPx;
  const rawH = landscape
    ? Math.min(activeVariant.widthPx, activeVariant.heightPx)
    : activeVariant.heightPx;

  // Kindle Location & reading time calculation
  const totalBookLocs = Math.max(100, Math.round(doc.stats.totalWords / 15));
  const chapterProgressFrac = pages.length > 1 ? (safePageIndex + 1) / pages.length : 1;
  const approxPriorWords = doc.sections
    .slice(0, Math.max(0, currentChapterIdx))
    .reduce((sum, s) => sum + s.wordCount, 0);
  const currentBookWords = approxPriorWords + Math.round(section.wordCount * chapterProgressFrac);
  const currentLoc = Math.max(1, Math.min(totalBookLocs, Math.round(currentBookWords / 15)));
  const bookPct = Math.max(
    1,
    Math.min(100, Math.round((currentBookWords / Math.max(1, doc.stats.totalWords)) * 100))
  );
  const minsLeftInChapter = Math.max(
    1,
    Math.ceil((section.wordCount * (1 - safePageIndex / Math.max(1, pages.length))) / 235)
  );

  // Render manuscript blocks inside the exact reader viewport
  const renderBlockInsideReader = (block: ContentBlock, idx: number) => {
    if (block.type === 'subheading') {
      return (
        <h3
          key={block.id || idx}
          style={{ color: screenPalette.text }}
          className="font-semibold text-[1.08em] mt-4 mb-2 leading-snug"
        >
          {block.text}
        </h3>
      );
    }
    if (block.type === 'dropcap-paragraph') {
      const firstChar = block.leadIn.charAt(0);
      const restLead = block.leadIn.slice(1);
      return (
        <p key={block.id || idx} className="mb-3 text-justify hyphens-auto">
          {doc.config.includeDropCaps && !disableDropCapFloat ? (
            <>
              <span
                className="float-left font-semibold leading-[0.82] pr-1.5 pt-0.5"
                style={{ fontSize: '2.7em', color: screenPalette.text }}
              >
                {firstChar}
              </span>
              <span className="small-caps tracking-[0.04em]">{restLead}</span>
            </>
          ) : (
            <span className="font-semibold">{block.leadIn}</span>
          )}
          {renderInlineRunsForReader(block.runs, doc, setActiveFootnote, screenPalette.accent)}
        </p>
      );
    }
    if (block.type === 'paragraph') {
      return (
        <p
          key={block.id || idx}
          className={`mb-2.5 text-justify hyphens-auto ${block.indent ? 'indent-5' : ''}`}
        >
          {renderInlineRunsForReader(block.runs, doc, setActiveFootnote, screenPalette.accent)}
        </p>
      );
    }
    if (block.type === 'blockquote') {
      return (
        <blockquote
          key={block.id || idx}
          style={{
            borderColor: screenPalette.border,
            color: screenPalette.muted,
          }}
          className="my-3 px-3.5 py-2 border rounded-xs italic text-[0.95em]"
        >
          {renderInlineRunsForReader(block.runs, doc, setActiveFootnote, screenPalette.accent)}
          {block.attribution && (
            <span className="block not-italic text-[0.85em] mt-1 text-right">
              — {block.attribution}
            </span>
          )}
        </blockquote>
      );
    }
    if (block.type === 'field-report') {
      return (
        <div
          key={block.id || idx}
          style={{
            backgroundColor: screenPalette.subtle,
            borderColor: screenPalette.border,
          }}
          className="my-3 p-2.5 border rounded-xs font-mono text-[0.78em] leading-snug space-y-1"
        >
          <div className="flex justify-between gap-2 font-semibold">
            <span>{block.classification}</span>
            <span>{block.referenceCode}</span>
          </div>
          <div style={{ color: screenPalette.muted }}>
            {block.station} · {block.timestamp}
          </div>
          {block.lines.slice(0, 4).map((line, lIdx) => (
            <p key={lIdx}>
              {renderInlineRunsForReader(line, doc, setActiveFootnote, screenPalette.accent)}
            </p>
          ))}
        </div>
      );
    }
    if (block.type === 'letter') {
      return (
        <div
          key={block.id || idx}
          style={{ borderColor: screenPalette.border }}
          className="my-3 p-3 border rounded-xs italic text-[0.94em] space-y-1.5"
        >
          <p className="text-right not-italic text-[0.82em]" style={{ color: screenPalette.muted }}>
            {block.dateline}
          </p>
          <p>{block.salutation}</p>
          {block.paragraphs.slice(0, 2).map((p, pIdx) => (
            <p key={pIdx}>
              {renderInlineRunsForReader(p, doc, setActiveFootnote, screenPalette.accent)}
            </p>
          ))}
          <p className="text-right font-semibold not-italic">{block.signature}</p>
        </div>
      );
    }
    if (block.type === 'plate') {
      const plate = doc.plateMap[block.plateId];
      if (!plate) return null;
      return (
        <figure key={block.id || idx} className="my-3 text-center">
          <img
            src={plate.src}
            alt={plate.alt}
            referrerPolicy="no-referrer"
            className="w-full max-h-44 object-cover rounded-xs border"
            style={{ borderColor: screenPalette.border }}
          />
          <figcaption
            className="mt-1 text-[0.75em] italic"
            style={{ color: screenPalette.muted }}
          >
            {block.figureNumber}: {block.caption}
          </figcaption>
        </figure>
      );
    }
    if (block.type === 'table') {
      return (
        <div key={block.id || idx} className="my-3 overflow-x-auto">
          <p
            className="text-[0.75em] font-semibold mb-1"
            style={{ color: screenPalette.muted }}
          >
            {block.table.caption}
          </p>
          <table
            className="w-full border-collapse text-[0.75em]"
            style={{ borderColor: screenPalette.border }}
          >
            <tbody>
              {block.table.rows.slice(0, 5).map((row, rIdx) => (
                <tr
                  key={rIdx}
                  style={{
                    backgroundColor: row.isHeader ? screenPalette.subtle : 'transparent',
                    borderBottom: `1px solid ${screenPalette.border}`,
                  }}
                >
                  {row.cells.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-1.5 py-1 ${row.isHeader ? 'font-semibold' : ''}`}
                    >
                      {cell.runs.map((r) => r.text).join('')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (block.type === 'equation') {
      return (
        <div
          key={block.id || idx}
          style={{
            backgroundColor: screenPalette.subtle,
            borderColor: screenPalette.border,
          }}
          className="my-3 p-2.5 border rounded-xs text-center"
        >
          <p className="font-mono text-[0.86em]">{block.unicodeDisplay}</p>
          <p className="text-[0.72em] mt-1" style={{ color: screenPalette.muted }}>
            {block.numberLabel} · {block.title}
            {!activeProfile.supportsNativeMathMl && ' (Unicode fallback)'}
          </p>
        </div>
      );
    }
    if (block.type === 'ornament') {
      return (
        <div
          key={block.id || idx}
          className="my-3 text-center tracking-[0.4em] text-[0.9em]"
          style={{ color: screenPalette.muted }}
        >
          {block.glyph}
        </div>
      );
    }
    if (block.type === 'list') {
      return (
        <ul key={block.id || idx} className="my-2.5 pl-4 space-y-1 text-[0.94em] list-disc">
          {block.items.slice(0, 5).map((item) => (
            <li key={item.id}>{item.runs.map((r) => r.text).join('')}</li>
          ))}
        </ul>
      );
    }
    return null;
  };

  // Authentic Reader-Specific Header & Footer Chrome inside the device screen
  const renderDeviceScreenHeader = () => {
    if (activeProfile.locationFooterStyle === 'kindle-loc') {
      return (
        <div
          style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
          className="px-4 py-1.5 border-b flex items-center justify-between text-[10px] font-sans select-none"
        >
          <span className="truncate max-w-[60%]">{doc.metadata.title}</span>
          <span className="inline-flex items-center gap-2 font-mono tabular-nums shrink-0">
            <Wifi className="w-3 h-3" aria-hidden="true" />
            <span>94%</span>
            <Battery className="w-3.5 h-3.5" aria-hidden="true" />
            <span>13:45</span>
          </span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'apple-pages') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-6 pt-3 pb-1 flex items-center justify-between text-[10px] tracking-wide select-none"
        >
          <span className="truncate">{doc.metadata.title}</span>
          <span className="truncate">{section.numberLabel}</span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'kobo-chapter') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-5 pt-2.5 pb-1 text-center text-[10px] tracking-wide truncate select-none"
        >
          {section.numberLabel} — {section.title}
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'tolino-de') {
      return (
        <div
          style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
          className="px-4 py-1.5 border-b flex items-center justify-between text-[10px] select-none"
        >
          <span className="truncate">{section.title}</span>
          <span className="font-mono tabular-nums">13:45 · 96%</span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'remarkable-minimal') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-8 pt-4 pb-1 flex items-center justify-between text-[9px] font-mono uppercase tracking-wider select-none"
        >
          <span>{doc.metadata.title}</span>
          <span>{section.numberLabel}</span>
        </div>
      );
    }
    return (
      <div
        style={{ color: screenPalette.muted }}
        className="px-5 pt-2.5 pb-1 flex items-center justify-between text-[10px] select-none"
      >
        <span className="truncate">{doc.metadata.title}</span>
        <span className="font-mono tabular-nums">{section.numberLabel}</span>
      </div>
    );
  };

  const renderDeviceScreenFooter = () => {
    const pageNum = safePageIndex + 1;
    const totalPages = pages.length;

    if (activeProfile.locationFooterStyle === 'kindle-loc') {
      return (
        <div
          style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
          className="px-4 py-2 border-t flex items-center justify-between text-[10px] font-sans tabular-nums select-none"
        >
          <span>
            Loc {currentLoc.toLocaleString()} of {totalBookLocs.toLocaleString()} ·{' '}
            {minsLeftInChapter} min left in chapter
          </span>
          <span className="font-semibold">{bookPct}%</span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'apple-pages') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-6 py-2.5 flex items-center justify-between text-[10px] tabular-nums select-none"
        >
          <span>
            {Math.max(0, totalPages - pageNum)} pages left in chapter
          </span>
          <span>
            {pageNum} of {totalPages}
          </span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'kobo-chapter') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-5 py-2.5 text-center text-[10px] font-sans tabular-nums select-none space-y-1"
        >
          <div>
            Page {pageNum} of {totalPages} · {bookPct}% read
          </div>
          <div className="h-0.5 w-full bg-black/10 rounded-full overflow-hidden">
            <div className="h-full bg-current" style={{ width: `${bookPct}%` }} />
          </div>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'nook-rmsdk') {
      return (
        <div
          style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
          className="px-5 py-2 border-t flex items-center justify-between text-[10px] font-mono tabular-nums select-none"
        >
          <span>{section.numberLabel}</span>
          <span>
            RMSDK Page {pageNum} / {totalPages}
          </span>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'google-bar') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-5 py-2.5 space-y-1.5 text-[10px] tabular-nums select-none"
        >
          <div className="h-1 w-full bg-black/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${bookPct}%`, backgroundColor: '#1D4ED8' }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span>{section.title}</span>
            <span>
              Page {pageNum} of {totalPages} · {bookPct}%
            </span>
          </div>
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'remarkable-minimal') {
      return (
        <div
          style={{ color: screenPalette.muted }}
          className="px-8 py-3 text-center font-mono text-[10px] tabular-nums select-none"
        >
          {pageNum} / {totalPages}
        </div>
      );
    }
    if (activeProfile.locationFooterStyle === 'tolino-de') {
      return (
        <div
          style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
          className="px-4 py-2 border-t flex items-center justify-between text-[10px] tabular-nums select-none"
        >
          <span>
            Seite {pageNum} von {totalPages}
          </span>
          <span>{bookPct}%</span>
        </div>
      );
    }
    return (
      <div
        style={{ color: screenPalette.muted, borderColor: screenPalette.border }}
        className="px-5 py-2 border-t flex items-center justify-between text-[10px] font-mono tabular-nums select-none"
      >
        <span>
          {activeProfile.previewerTool} {activeProfile.previewerVersion}
        </span>
        <span>
          Page {pageNum} / {totalPages} ({bookPct}%)
        </span>
      </div>
    );
  };

  // Authentic Hardware Bezel Wrapper per Reader
  const bezelFrameClasses =
    activeVariant.bezelStyle === 'remarkable'
      ? 'bg-[#E5E3DD] border-2 border-[#B8B5AE] rounded-[10px] p-3 pl-7 shadow-lg'
      : activeVariant.bezelStyle === 'apple'
      ? 'bg-[#161618] border border-[#3F3F46] rounded-[22px] p-3.5 shadow-xl'
      : activeVariant.bezelStyle === 'desktop'
      ? 'bg-[#F1F1EE] border border-[#D4D4D8] rounded-lg p-2 shadow-lg'
      : activeVariant.bezelStyle === 'android'
      ? 'bg-[#1F2328] border border-[#3F3F46] rounded-[18px] p-3 shadow-xl'
      : 'bg-[#1B1C1E] border border-[#34363A] rounded-[16px] p-3.5 pb-6 shadow-xl';

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col bg-[#F8F8F6] min-w-0">
      {/* Top Exact-Reader Control Bar */}
      <div className="bg-white border-b border-[#E4E4E7] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedReaderId(null)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All eReaders</span>
          </button>

          {/* Instant Reader Switcher */}
          <label className="sr-only" htmlFor="ereader-switcher">
            Select target eReader
          </label>
          <select
            id="ereader-switcher"
            value={activeProfile.id}
            onChange={(e) => openReader(e.target.value as EReaderId)}
            className="px-2.5 py-1.5 text-xs font-semibold text-[#18181B] bg-white border border-[#D4D4D8] rounded-md focus:outline-2 focus:outline-[#1D4ED8]"
          >
            {EREADER_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.previewerTool} {p.previewerVersion})
              </option>
            ))}
          </select>

          {/* Device Variant Segmented Selector */}
          <div className="flex items-center gap-1 bg-[#F1F1EE] p-0.5 rounded-md">
            {activeProfile.variants.map((v) => {
              const active = v.id === activeVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Typography, Theme & Orientation Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Font Selector */}
          <label className="sr-only" htmlFor="ereader-font-select">
            Reader Font
          </label>
          <select
            id="ereader-font-select"
            value={activeFont.id}
            onChange={(e) => setFontId(e.target.value)}
            className="px-2 py-1 text-[11px] font-medium text-[#18181B] bg-white border border-[#D4D4D8] rounded"
          >
            {activeProfile.fonts.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Font Size */}
          <div className="inline-flex items-center border border-[#D4D4D8] rounded bg-white">
            <Tooltip content="Decrease reader font size" side="bottom">
              <button
                type="button"
                onClick={() => setFontSizePx((s) => Math.max(11, s - 1))}
                aria-label="Decrease font size"
                className="px-1.5 py-1 text-[#52525B] hover:text-[#18181B]"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
            </Tooltip>
            <span className="px-1.5 font-mono text-[11px] tabular-nums text-[#18181B]">
              {fontSizePx}px
            </span>
            <Tooltip content="Increase reader font size" side="bottom">
              <button
                type="button"
                onClick={() => setFontSizePx((s) => Math.min(20, s + 1))}
                aria-label="Increase font size"
                className="px-1.5 py-1 text-[#52525B] hover:text-[#18181B]"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>

          {/* Theme Switcher */}
          <div className="flex items-center gap-1 bg-[#F1F1EE] p-0.5 rounded">
            {activeProfile.supportedThemes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`px-2 py-1 text-[11px] font-medium capitalize rounded transition-colors ${
                  theme === t ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Portrait / Landscape Toggle */}
          <Tooltip content="Rotate device orientation (Portrait / Landscape)" side="bottom">
            <button
              type="button"
              onClick={() => setLandscape((l) => !l)}
              aria-label="Rotate device orientation"
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border transition-colors ${
                landscape
                  ? 'bg-[#18181B] text-white border-[#18181B]'
                  : 'bg-white text-[#52525B] border-[#D4D4D8] hover:text-[#18181B]'
              }`}
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>{landscape ? 'Landscape' : 'Portrait'}</span>
            </button>
          </Tooltip>

          {/* Line Spacing */}
          <Tooltip content="Cycle line leading (1.35x / 1.55x / 1.75x)" side="bottom">
            <button
              type="button"
              onClick={() =>
                setLineHeight((lh) => (lh < 1.45 ? 1.55 : lh < 1.65 ? 1.75 : 1.35))
              }
              className="px-2 py-1 font-mono text-[11px] text-[#52525B] bg-white border border-[#D4D4D8] hover:text-[#18181B] rounded tabular-nums"
            >
              LH {lineHeight.toFixed(2)}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Main Split Workspace: Center Exact Device Stage + Right Platform Pre-Flight Inspector */}
      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 overflow-hidden">
        {/* LEFT/CENTER: EXACT ON-SCREEN eREADER STAGE */}
        <section
          aria-label={`${activeProfile.name} live hardware preview`}
          className="xl:col-span-7 2xl:col-span-8 h-full overflow-y-auto manuscript-scroll bg-[#EFEFED] px-6 py-5 flex flex-col items-center justify-between gap-4"
        >
          {/* Official Desktop Previewer Wrapper Header (e.g., Kindle Previewer 4.0.5 shell) */}
          <div className="w-full max-w-[820px] bg-white border border-[#D4D4D8] rounded-md overflow-hidden shadow-xs">
            <div className="px-4 py-2 bg-[#18181B] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {activeVariant.widthPx < 390 ? (
                  <Smartphone className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
                ) : activeVariant.bezelStyle === 'desktop' ? (
                  <Monitor className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
                ) : (
                  <Tablet className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
                )}
                <span className="font-semibold truncate">
                  {activeProfile.previewerTool} {activeProfile.previewerVersion}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono text-[11px] text-[#D4D4D8] truncate">
                  {activeVariant.label} ({activeVariant.screenLabel})
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono text-[10px] text-[#D4D4D8] shrink-0">
                <span>{activeProfile.targetFormat}</span>
                <span aria-hidden="true">·</span>
                <span>{activeVariant.ppi} PPI</span>
              </div>
            </div>

            {/* Hardware Bezel + Screen Canvas Stage */}
            <div className="p-6 bg-[#E6E5E0] flex flex-col items-center justify-center">
              <div className="flex items-center gap-3 max-w-full">
                {/* Physical Left Turn Bar for NOOK */}
                {activeVariant.hasPhysicalButtons === 'both' && (
                  <Tooltip content="Physical NOOK Previous Page button" side="left">
                    <button
                      type="button"
                      onClick={handleTurnPrevPage}
                      aria-label="Previous page (hardware button)"
                      className="hidden sm:flex w-3 h-24 rounded-full bg-[#3F3F46] hover:bg-[#1D4ED8] transition-colors items-center justify-center"
                    />
                  </Tooltip>
                )}

                {/* Authentic Hardware Bezel */}
                <div
                  className={`relative transition-all duration-200 max-w-full ${bezelFrameClasses}`}
                  style={{
                    width: `min(100%, ${rawW + (activeVariant.hasPhysicalButtons === 'right' ? 46 : 28)}px)`,
                  }}
                >
                  {/* reMarkable Left Minimalist Stylus Rail Hint */}
                  {activeVariant.bezelStyle === 'remarkable' && (
                    <div
                      aria-hidden="true"
                      className="absolute left-1.5 top-8 flex flex-col items-center gap-3 text-[#71717A]"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-[#71717A]" />
                      <span className="w-2 h-0.5 bg-[#71717A]" />
                      <span className="w-2 h-0.5 bg-[#71717A]" />
                      <span className="w-2 h-0.5 bg-[#71717A]" />
                    </div>
                  )}

                  <div className="flex items-stretch gap-2.5">
                    {/* Actual E-Ink / OLED Screen Viewport */}
                    <div
                      className={`relative flex-1 flex flex-col overflow-hidden rounded-[3px] border border-black/15 ${opticsClass}`}
                      style={{
                        height: `${Math.min(640, rawH)}px`,
                        backgroundColor: screenPalette.bg,
                        color: screenPalette.text,
                        fontFamily: activeFont.cssFamily,
                      }}
                    >
                      {renderDeviceScreenHeader()}

                      {/* Interactive Page Body */}
                      <div
                        dir={doc.metadata.direction}
                        lang={doc.metadata.languageCode}
                        style={{
                          fontSize: `${fontSizePx}px`,
                          lineHeight,
                        }}
                        className={`relative flex-1 overflow-y-auto manuscript-scroll px-6 py-4 ${
                          isTwoPageSpread
                            ? 'columns-2 gap-8 [column-rule:1px_solid_rgba(0,0,0,0.08)]'
                            : ''
                        }`}
                      >
                        {/* Chapter Opening Header on Page 1 */}
                        {safePageIndex === 0 && (
                          <div className="mb-4 pb-3 border-b" style={{ borderColor: screenPalette.border }}>
                            <p
                              className="font-mono text-[0.72em] uppercase tracking-[0.14em]"
                              style={{ color: screenPalette.muted }}
                            >
                              {section.numberLabel}
                            </p>
                            <h2 className="text-[1.45em] font-semibold leading-tight mt-0.5">
                              {section.title}
                            </h2>
                            {section.dateline && (
                              <p
                                className="text-[0.78em] italic mt-1"
                                style={{ color: screenPalette.muted }}
                              >
                                {section.dateline}
                              </p>
                            )}
                          </div>
                        )}

                        {activePageBlocks.map((blk, i) => renderBlockInsideReader(blk, i))}
                      </div>

                      {/* Native Pop-Up / Inline Footnote Overlay */}
                      {activeFootnote && (
                        <div
                          role="dialog"
                          aria-label={`Footnote ${activeFootnote.number}`}
                          style={{
                            backgroundColor: screenPalette.bg,
                            borderColor: screenPalette.border,
                            color: screenPalette.text,
                          }}
                          className="absolute inset-x-4 bottom-10 z-20 p-3 rounded border shadow-lg text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-[10px] font-semibold uppercase">
                              {activeProfile.supportsPopupFootnotes
                                ? `${activeProfile.name} Pop-Up Footnote [${activeFootnote.number}]`
                                : `Endnote Jump [${activeFootnote.number}]`}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveFootnote(null)}
                              aria-label="Close footnote"
                              className="p-0.5 hover:opacity-75"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="leading-relaxed">
                            {activeFootnote.runs.map((r) => r.text).join('')}
                          </p>
                        </div>
                      )}

                      {renderDeviceScreenFooter()}
                    </div>

                    {/* Ergonomic Right-Edge Physical Page-Turn Buttons (Kobo Libra / PocketBook Era / Tolino Vision) */}
                    {activeVariant.hasPhysicalButtons === 'right' && (
                      <div className="w-6 flex flex-col items-center justify-center gap-4 shrink-0">
                        <Tooltip content="Physical Next Page hardware button" side="right">
                          <button
                            type="button"
                            onClick={handleTurnNextPage}
                            aria-label="Hardware next page button"
                            className="w-2.5 h-16 rounded-full bg-[#3F3F46] hover:bg-[#1D4ED8] transition-colors"
                          />
                        </Tooltip>
                        <Tooltip content="Physical Previous Page hardware button" side="right">
                          <button
                            type="button"
                            onClick={handleTurnPrevPage}
                            aria-label="Hardware previous page button"
                            className="w-2.5 h-16 rounded-full bg-[#3F3F46] hover:bg-[#1D4ED8] transition-colors"
                          />
                        </Tooltip>
                      </div>
                    )}
                  </div>

                  {/* Subtle Authentic Bottom Bezel Wordmark */}
                  {(activeVariant.bezelStyle === 'kindle' ||
                    activeVariant.bezelStyle === 'nook' ||
                    activeVariant.bezelStyle === 'kobo' ||
                    activeVariant.bezelStyle === 'pocketbook' ||
                    activeVariant.bezelStyle === 'tolino') && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1.5 text-center font-sans text-[10px] tracking-[0.22em] text-white/35 select-none lowercase"
                    >
                      {activeVariant.bezelStyle === 'kindle'
                        ? 'kindle'
                        : activeVariant.bezelStyle === 'nook'
                        ? 'nook'
                        : activeVariant.bezelStyle === 'kobo'
                        ? 'rakuten kobo'
                        : activeVariant.bezelStyle === 'tolino'
                        ? 'tolino'
                        : 'pocketbook'}
                    </div>
                  )}
                </div>

                {/* Physical Right Turn Bar for NOOK */}
                {activeVariant.hasPhysicalButtons === 'both' && (
                  <Tooltip content="Physical NOOK Next Page button" side="right">
                    <button
                      type="button"
                      onClick={handleTurnNextPage}
                      aria-label="Next page (hardware button)"
                      className="hidden sm:flex w-3 h-24 rounded-full bg-[#3F3F46] hover:bg-[#1D4ED8] transition-colors items-center justify-center"
                    />
                  </Tooltip>
                )}
              </div>

              {/* Page & Chapter Navigation Strip directly beneath the hardware frame */}
              <div className="mt-4 w-full max-w-[660px] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleTurnPrevPage}
                    disabled={safePageIndex === 0 && !prevChapter}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] disabled:opacity-40 rounded text-[#18181B] font-medium transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleTurnNextPage}
                    disabled={safePageIndex >= pages.length - 1 && !nextChapter}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] disabled:opacity-40 rounded text-[#18181B] font-medium transition-colors"
                  >
                    <span>Next Page</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor="ereader-chapter-select">
                    Jump to Chapter
                  </label>
                  <select
                    id="ereader-chapter-select"
                    value={section.id}
                    onChange={(e) => onSelectChapter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white border border-[#D4D4D8] rounded text-[#18181B] max-w-[240px]"
                  >
                    {doc.sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.numberLabel}: {s.title}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                    p. {safePageIndex + 1}/{pages.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: OFFICIAL PLATFORM CHECKS & PUBLISHING STANDARDS INSPECTOR */}
        <aside
          aria-label={`${activeProfile.previewerTool} publishing standards checks`}
          className="xl:col-span-5 2xl:col-span-4 h-full overflow-y-auto manuscript-scroll bg-white border-l border-[#E4E4E7] p-5 space-y-5"
        >
          {/* Inspector Header */}
          <div className="pb-4 border-b border-[#E4E4E7] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8]">
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {activePreflight.toolName} {activePreflight.toolVersion}
                </span>
              </div>
              <InfoTip
                label="How platform checks work"
                content="Runs deterministic pre-publishing checks directly against your active manuscript AST (chapters, XHTML chunk sizes, tables, MathML, footnotes, illustrations, language scripts, and metadata) 100% offline."
              />
            </div>

            <h2 className="font-editorial text-lg font-semibold text-[#18181B]">
              {activeProfile.name} Publishing Checks
            </h2>
            <p className="text-[11px] text-[#52525B] leading-relaxed">
              Standard: <span className="font-medium text-[#18181B]">{activePreflight.specReference}</span>
            </p>
          </div>

          {/* Verdict & Package Telemetry Summary */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded p-3">
              <span className="block text-[10px] text-[#52525B]">Pre-Flight Status</span>
              <span
                className={`block font-mono text-sm font-semibold mt-1 tabular-nums ${
                  activePreflight.overallStatus === 'ready'
                    ? 'text-[#15803D]'
                    : activePreflight.overallStatus === 'warnings'
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]'
                }`}
              >
                {activePreflight.overallStatus === 'ready'
                  ? 'Ready'
                  : activePreflight.overallStatus === 'warnings'
                  ? 'Warnings'
                  : 'Action Req.'}
              </span>
              <span className="block font-mono text-[10px] text-[#71717A] tabular-nums mt-0.5">
                {activePreflight.passedCount}P · {activePreflight.warningCount}W ·{' '}
                {activePreflight.failedCount}F
              </span>
            </div>

            <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded p-3">
              <span className="block text-[10px] text-[#52525B]">Est. Package</span>
              <span className="block font-mono text-sm font-semibold text-[#18181B] mt-1 tabular-nums">
                {activePreflight.estimatedPackageMb.toFixed(2)} MB
              </span>
              <span className="block font-mono text-[10px] text-[#71717A] mt-0.5 truncate">
                {activeProfile.targetFormat.split(' ')[0]}
              </span>
            </div>

            <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded p-3">
              <span className="block text-[10px] text-[#52525B]">Peak Chapter</span>
              <span className="block font-mono text-sm font-semibold text-[#18181B] mt-1 tabular-nums">
                {activePreflight.largestChapterKb} KB
              </span>
              <span className="block font-mono text-[10px] text-[#71717A] mt-0.5 truncate">
                {activePreflight.largestChapterId.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Filter Bar & Export EPUB */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-[#F1F1EE] p-0.5 rounded">
              <button
                type="button"
                onClick={() => setCheckFilter('all')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  checkFilter === 'all'
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                All Checks ({activePreflight.checks.length})
              </button>
              <button
                type="button"
                onClick={() => setCheckFilter('issues')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                  checkFilter === 'issues'
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                Issues ({activePreflight.warningCount + activePreflight.failedCount})
              </button>
            </div>

            <Tooltip
              content={`Export a standards-compliant .epub ready for ${activeProfile.previewerTool}`}
              side="bottom"
              align="end"
            >
              <button
                type="button"
                disabled={isExporting}
                onClick={() => onDownloadSingle('epub')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded transition-colors"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>Export .epub</span>
              </button>
            </Tooltip>
          </div>

          {/* Detailed Check List */}
          {visibleChecks.length === 0 ? (
            <div className="p-4 bg-[#F0FDF4] border border-[#86EFAC] rounded-md flex items-start gap-2.5 text-xs text-[#166534]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Zero warnings or failures detected for {activeProfile.name}. All{' '}
                {activePreflight.passedCount} platform publishing standards pass.
              </span>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-md">
              {visibleChecks.map((chk) => (
                <li key={chk.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase text-[#71717A]">
                        {chk.category}
                      </span>
                      <h3 className="text-xs font-semibold text-[#18181B] leading-snug">
                        {chk.title}
                      </h3>
                    </div>
                    <div className="shrink-0 pt-0.5">
                      <StatusBadgeText status={chk.status} />
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-[#18181B] bg-[#F8F8F6] px-2 py-1 rounded tabular-nums">
                    {chk.measured}
                  </p>

                  <p className="text-[11px] text-[#52525B] leading-relaxed">{chk.detail}</p>

                  {chk.remediation && (
                    <p className="text-[11px] text-[#92400E] bg-[#FEF3C7]/50 border border-[#D97706]/25 rounded px-2.5 py-1.5 leading-snug">
                      <span className="font-semibold">Fix:</span> {chk.remediation}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span className="font-mono text-[10px] text-[#71717A]">{chk.standard}</span>
                    {chk.chapterId && (
                      <button
                        type="button"
                        onClick={() => onSelectChapter(chk.chapterId!)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] hover:underline"
                      >
                        <span>Open {chk.chapterId.toUpperCase()}</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
