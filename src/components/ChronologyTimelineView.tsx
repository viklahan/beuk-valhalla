import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Copy,
  Check,
  Download,
  FileCode2,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CanonEventCategory,
  CanonTimelineEvent,
  computeExactAgeAtDate,
  computeSignedAgeAtDate,
  formatArchivalDate,
  parseCanonMarkdown,
  verifyCanonAgeMath,
} from '../engine/canonParser';
import { DEFAULT_CANON_MD } from '../engine/canonSource';
import { SERIES_TITLE_BY_LANG, SERIES_VOLUMES, VOLUME_ORDER } from '../engine/seriesData';
import { getLanguageOption } from '../engine/languagePacks';
import { ManuscriptDocument, ManuscriptLanguage, SeriesVolumeNumber } from '../types/manuscript';
import { Tooltip } from './Tooltip';

interface ChronologyTimelineViewProps {
  language: ManuscriptLanguage;
  doc?: ManuscriptDocument;
  canonMarkdown: string;
  onChangeCanonMarkdown: (next: string) => void;
  onJumpToVolumeChapter: (volume: SeriesVolumeNumber, chapterId: string, blockId?: string) => void;
  onOpenAuditAgent?: () => void;
}

type TimelineFilter =
  | 'all'
  | 'inconsistent'
  | 'birth'
  | 'life-event'
  | 'vol-1'
  | 'vol-2'
  | 'vol-3'
  | 'handoff';

const CATEGORY_LABELS: Record<CanonEventCategory, string> = {
  birth: 'Birth',
  'life-event': 'Life Event',
  appearance: 'Volume Scene',
  handoff: 'Volume Handoff',
};

const RULER_TICKS = [1908, 1920, 1930, 1938, 1950, 1963];
const SERIES_ANCHOR_DATE = '1962-10-14';

export function ChronologyTimelineView({
  language,
  doc,
  canonMarkdown,
  onChangeCanonMarkdown,
  onJumpToVolumeChapter,
  onOpenAuditAgent,
}: ChronologyTimelineViewProps) {
  const [eraFilter, setEraFilter] = useState<TimelineFilter>('all');
  const [selectedCharId, setSelectedCharId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showCanonDrawer, setShowCanonDrawer] = useState<boolean>(false);
  const [showAuditDetails, setShowAuditDetails] = useState<boolean>(false);
  const [copiedCanon, setCopiedCanon] = useState<boolean>(false);

  const canon = useMemo(() => parseCanonMarkdown(canonMarkdown), [canonMarkdown]);
  const ageAudit = useMemo(() => verifyCanonAgeMath(canon, doc), [canon, doc]);
  const isModifiedCanon = canonMarkdown !== DEFAULT_CANON_MD;
  const langOption = getLanguageOption(language);
  const seriesTitle = SERIES_TITLE_BY_LANG[language] || canon.header.series;

  // Compute exact percentage along the 1908–1963 ruler
  const spanMin = Math.min(1908, canon.minYear);
  const spanMax = Math.max(1963, canon.maxYear);
  const yearToPct = (year: number): number => {
    if (spanMax <= spanMin) return 0;
    return Math.max(0, Math.min(100, ((year - spanMin) / (spanMax - spanMin)) * 100));
  };

  const inconsistentEventCount = useMemo(
    () => canon.events.filter((ev) => (ageAudit.issuesByEventId[ev.id]?.length ?? 0) > 0).length,
    [canon.events, ageAudit.issuesByEventId]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return canon.events.filter((ev) => {
      if (eraFilter === 'inconsistent' && !(ageAudit.issuesByEventId[ev.id]?.length)) return false;
      if (eraFilter === 'birth' && ev.category !== 'birth') return false;
      if (eraFilter === 'life-event' && ev.category !== 'life-event') return false;
      if (eraFilter === 'handoff' && ev.category !== 'handoff') return false;
      if (eraFilter === 'vol-1' && ev.volume !== 1) return false;
      if (eraFilter === 'vol-2' && ev.volume !== 2) return false;
      if (eraFilter === 'vol-3' && ev.volume !== 3) return false;

      if (selectedCharId !== 'all' && !ev.characterIds.includes(selectedCharId)) {
        return false;
      }

      if (q) {
        const charNames = ev.characterIds
          .map((cid) => canon.characterMap[cid]?.name || cid)
          .join(' ');
        const haystack =
          `${ev.date} ${ev.title} ${ev.summary} ${ev.location} ${ev.stationCode} ${ev.era} ${charNames}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [canon.events, canon.characterMap, ageAudit.issuesByEventId, eraFilter, selectedCharId, searchQuery]);

  // Group filtered events cleanly by Era while preserving chronological order
  const groupedEvents = useMemo(() => {
    const groups: { era: string; events: CanonTimelineEvent[] }[] = [];
    for (const ev of filteredEvents) {
      const last = groups[groups.length - 1];
      if (last && last.era === ev.era) {
        last.events.push(ev);
      } else {
        groups.push({ era: ev.era, events: [ev] });
      }
    }
    return groups;
  }, [filteredEvents]);

  const handleFocusEvent = (evId: string) => {
    setSelectedEventId(evId);
    const el = document.getElementById(`timeline-ev-${evId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCopyCanon = async () => {
    try {
      await navigator.clipboard.writeText(canonMarkdown);
      setCopiedCanon(true);
      setTimeout(() => setCopiedCanon(false), 1800);
    } catch {
      // Clipboard may be restricted in sandboxed iframes
    }
  };

  const handleDownloadCanon = () => {
    const blob = new Blob([canonMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CANON.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  const resetAllFilters = () => {
    setEraFilter('all');
    setSelectedCharId('all');
    setSearchQuery('');
    setSelectedEventId(null);
  };

  const birthCount = canon.events.filter((e) => e.category === 'birth').length;
  const lifeEventCount = canon.events.filter((e) => e.category === 'life-event').length;
  const volumeEventCount = canon.events.filter((e) => e.volume > 0).length;

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll bg-[#F8F8F6] px-8 py-7">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Zone */}
        <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
              <span>Series Chronology Timeline</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#1D4ED8]">CANON.md</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{canon.header.calendarSpan}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {canon.characters.length} characters / {canon.events.length} dated events
              </span>
              <span aria-hidden="true">·</span>
              <Tooltip
                content="Toggle live Age-Math and One-Clock chronology audit details comparing CANON.md birth dates against every event and manuscript chapter"
                side="bottom"
              >
                <button
                  type="button"
                  onClick={() => setShowAuditDetails((v) => !v)}
                  className={`inline-flex items-center gap-1 font-medium hover:underline ${
                    ageAudit.isConsistent
                      ? 'text-[#15803D]'
                      : ageAudit.hasErrors
                      ? 'text-[#B91C1C]'
                      : 'text-[#B45309]'
                  }`}
                >
                  {ageAudit.isConsistent ? (
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {ageAudit.isConsistent
                      ? 'Age Math & Manuscript Audit: Verified'
                      : `${ageAudit.issues.length} Date/Age ${
                          ageAudit.issues.length === 1 ? 'Inconsistency' : 'Inconsistencies'
                        }`}
                  </span>
                </button>
              </Tooltip>
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-[#18181B] mt-1">
              <span dir={langOption.direction} lang={langOption.bcp47}>
                {seriesTitle}
              </span>{' '}
              — Chronology &amp; Appearances
            </h1>
            <p className="text-xs text-[#52525B] mt-1 max-w-2xl leading-relaxed">
              Parsed live from <span className="font-mono text-[#18181B]">CANON.md</span>. Tracks
              character birth dates, age progression at every historical milestone, major life
              events, and all 36 cross-volume chapter appearances under the One-Clock continuity
              rule.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Tooltip
              content="Edit CANON.md inline to test date, birth-year, or sequel event math updates live"
              side="bottom"
            >
              <button
                type="button"
                onClick={() => setShowCanonDrawer((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  showCanonDrawer
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showCanonDrawer ? 'Hide CANON.md' : 'Edit CANON.md'}</span>
              </button>
            </Tooltip>
            <Tooltip content="Export the current CANON.md lore table locally as a Markdown file" side="bottom">
              <button
                type="button"
                onClick={handleDownloadCanon}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download CANON.md</span>
              </button>
            </Tooltip>
          </div>
        </header>

        {/* Live Editable CANON.md Source Drawer */}
        {showCanonDrawer && (
          <section
            aria-label="CANON.md Source Editor"
            className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden"
          >
            <div className="px-4 py-3 bg-[#F1F1EE] border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-[#18181B]">CANON.md</span>
                <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
                <span className="text-[#52525B]">
                  Live Markdown metadata source (edits immediately recompute ages &amp; timeline)
                </span>
                {isModifiedCanon && (
                  <>
                    <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
                    <span className="font-mono text-[#1D4ED8]">Modified</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isModifiedCanon && (
                  <button
                    type="button"
                    onClick={() => onChangeCanonMarkdown(DEFAULT_CANON_MD)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#52525B] bg-white border border-[#D4D4D8] hover:text-[#18181B] rounded transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyCanon}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#52525B] bg-white border border-[#D4D4D8] hover:text-[#18181B] rounded transition-colors whitespace-nowrap"
                >
                  {copiedCanon ? (
                    <Check className="w-3 h-3 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{copiedCanon ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <textarea
              aria-label="Edit CANON.md Markdown source"
              value={canonMarkdown}
              onChange={(e) => onChangeCanonMarkdown(e.target.value)}
              spellCheck={false}
              rows={14}
              className="w-full p-4 font-mono text-xs leading-relaxed text-[#18181B] bg-white focus:outline-none resize-y"
            />
            {canon.parseWarnings.length > 0 && (
              <div className="px-4 py-2.5 bg-[#FEF3C7]/60 border-t border-[#E4E4E7] text-xs text-[#92400E]">
                {canon.parseWarnings.join(' ')}
              </div>
            )}
          </section>
        )}

        {/* Quantitative Summary Strip */}
        <section
          aria-label="Canon Chronology Summary"
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <div className="bg-white border border-[#E4E4E7] rounded-md px-4 py-3">
            <p className="text-xs text-[#52525B]">Chronology Span</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#18181B] mt-0.5">
              {spanMin}–{spanMax}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-[#52525B] mt-0.5">
              {spanMax - spanMin} years tracked
            </p>
          </div>
          <div className="bg-white border border-[#E4E4E7] rounded-md px-4 py-3">
            <p className="text-xs text-[#52525B]">Birth Records &amp; Backstory</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#18181B] mt-0.5">
              {birthCount} / {lifeEventCount}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-[#52525B] mt-0.5">
              births · pre-series events
            </p>
          </div>
          <div className="bg-white border border-[#E4E4E7] rounded-md px-4 py-3">
            <p className="text-xs text-[#52525B]">Trilogy Narrative Events</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#1D4ED8] mt-0.5">
              {volumeEventCount}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-[#52525B] mt-0.5">
              Oct 1962 – Feb 1963 · 3 vols
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAuditDetails((v) => !v)}
            className={`text-left bg-white border rounded-md px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              ageAudit.hasErrors
                ? 'border-[#FCA5A5] bg-[#FEF2F2]/60 hover:border-[#B91C1C]'
                : ageAudit.warningCount > 0
                ? 'border-[#FCD34D] bg-[#FFFBEB]/60 hover:border-[#B45309]'
                : 'border-[#E4E4E7] hover:border-[#15803D]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#52525B]">Age Math &amp; Manuscript Audit</p>
              {ageAudit.isConsistent ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle
                  className={`w-3.5 h-3.5 shrink-0 ${
                    ageAudit.hasErrors ? 'text-[#B91C1C]' : 'text-[#B45309]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
            <p
              className={`font-mono text-lg font-semibold tabular-nums mt-0.5 ${
                ageAudit.isConsistent
                  ? 'text-[#15803D]'
                  : ageAudit.hasErrors
                  ? 'text-[#B91C1C]'
                  : 'text-[#B45309]'
              }`}
            >
              {ageAudit.isConsistent
                ? 'Verified'
                : ageAudit.hasErrors
                ? `${ageAudit.errorCount} ${ageAudit.errorCount === 1 ? 'Error' : 'Errors'}`
                : `${ageAudit.warningCount} ${ageAudit.warningCount === 1 ? 'Warning' : 'Warnings'}`}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-[#52525B] mt-0.5">
              {ageAudit.checkedAgePairs} age checks
              {ageAudit.auditedManuscriptChapters > 0
                ? ` · ${ageAudit.auditedManuscriptChapters} ms ch.`
                : ` · ${ageAudit.verifiedProseAges} prose ages`}
            </p>
          </button>
        </section>

        {/* Age-Math & Manuscript Audit Diagnostic Panel (auto-shown on inconsistencies or when expanded) */}
        {(ageAudit.issues.length > 0 || showAuditDetails) && (
          <section
            aria-label="Character Age Math and Manuscript Audit Diagnostics"
            className={`border rounded-md overflow-hidden ${
              ageAudit.hasErrors
                ? 'border-[#FCA5A5] bg-[#FEF2F2]/60'
                : ageAudit.warningCount > 0
                ? 'border-[#FCD34D] bg-[#FFFBEB]/70'
                : 'border-[#BBF7D0] bg-[#F0FDF4]/60'
            }`}
          >
            <div className="px-4 py-3 border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                {ageAudit.isConsistent ? (
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 ${
                      ageAudit.hasErrors ? 'text-[#B91C1C]' : 'text-[#B45309]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="font-semibold text-[#18181B]">
                  {ageAudit.isConsistent
                    ? 'CANON.md Age Math & Manuscript Chronology Verified'
                    : `Birth/Event Date Logic Inconsistencies Detected (${ageAudit.errorCount} ${
                        ageAudit.errorCount === 1 ? 'error' : 'errors'
                      }, ${ageAudit.warningCount} ${
                        ageAudit.warningCount === 1 ? 'warning' : 'warnings'
                      })`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {onOpenAuditAgent && (
                  <button
                    type="button"
                    onClick={onOpenAuditAgent}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-white border border-[#BFDBFE] hover:border-[#1D4ED8] rounded transition-colors whitespace-nowrap"
                  >
                    <span>Open Full Audit Agent</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
                {ageAudit.issues.length > 0 && !showCanonDrawer && (
                  <button
                    type="button"
                    onClick={() => setShowCanonDrawer(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded transition-colors whitespace-nowrap"
                  >
                    <FileCode2 className="w-3 h-3" aria-hidden="true" />
                    <span>Fix in CANON.md</span>
                  </button>
                )}
                {ageAudit.isConsistent && (
                  <button
                    type="button"
                    onClick={() => setShowAuditDetails(false)}
                    aria-label="Hide audit summary"
                    className="p-1 text-[#52525B] hover:text-[#18181B]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {ageAudit.isConsistent ? (
              <div className="px-4 py-3 text-xs text-[#166534] flex flex-wrap items-center justify-between gap-2">
                <p>
                  All {ageAudit.checkedCharacters} character birth records,{' '}
                  {ageAudit.checkedAgePairs} birth-to-event age calculations,{' '}
                  {ageAudit.verifiedProseAges} prose age statement
                  {ageAudit.verifiedProseAges === 1 ? '' : 's'}
                  {ageAudit.auditedManuscriptChapters > 0
                    ? `, and ${ageAudit.auditedManuscriptChapters} active manuscript chapters (Vol. ${
                        doc?.metadata.volumeRoman || 'I'
                      })`
                    : ''}{' '}
                  pass strict Gregorian date and One-Clock continuity auditing.
                </p>
                <span className="font-mono text-[11px] text-[#15803D]">0 conflicts</span>
              </div>
            ) : (
              <ul className="divide-y divide-black/10">
                {ageAudit.issues.map((issue) => (
                  <li
                    key={issue.id}
                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wide">
                        <span
                          className={`font-semibold ${
                            issue.severity === 'error' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                          }`}
                        >
                          {issue.severity}
                        </span>
                        <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
                        <span className="text-[#52525B]">
                          {issue.source === 'manuscript' ? 'Manuscript Audit' : 'CANON.md'}
                        </span>
                        <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
                        <span className="text-[#52525B]">{issue.code}</span>
                      </div>
                      <p className="text-[#18181B] mt-0.5 leading-relaxed">{issue.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {issue.eventId && (
                        <button
                          type="button"
                          onClick={() => handleFocusEvent(issue.eventId!)}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
                        >
                          Focus Event
                        </button>
                      )}
                      {issue.volume && issue.chapterId && (
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToVolumeChapter(issue.volume!, issue.chapterId!, `${issue.chapterId}-open`)
                          }
                          className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
                        >
                          <span>Open {issue.chapterId.toUpperCase()}</span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* 1. Character Birth Dates & Lifespan Swimlanes (1908–1963) */}
        <section aria-label="Character Lifespans and Birth Dates">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">
                1. Character Birth Dates &amp; Lifespan Chronology ({spanMin}–{spanMax})
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Click any character row to filter the timeline, or click any milestone marker to
                jump to that dated event below.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#52525B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rotate-45 bg-[#18181B]" aria-hidden="true" />
                <span>Birth</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#71717A]" aria-hidden="true" />
                <span>Life Event</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
                <span>Trilogy Window (1962–63)</span>
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
            {/* Axis Ruler Header */}
            <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] bg-[#F1F1EE] border-b border-[#E4E4E7]">
              <div className="px-4 py-2.5 text-[11px] font-semibold text-[#52525B] border-b lg:border-b-0 lg:border-r border-[#E4E4E7]">
                Character · Birth Date · Age (Oct 1962)
              </div>
              <div className="relative px-5 py-2.5 h-9 hidden lg:block">
                {RULER_TICKS.map((yr) => (
                  <span
                    key={yr}
                    style={{ left: `calc(1.25rem + (100% - 2.5rem) * ${yearToPct(yr) / 100})` }}
                    className="absolute top-2.5 -translate-x-1/2 font-mono text-[11px] tabular-nums text-[#52525B]"
                  >
                    {yr}
                  </span>
                ))}
              </div>
            </div>

            {/* Character Swimlanes */}
            <div className="divide-y divide-[#E4E4E7]">
              {canon.characters.map((ch) => {
                const ageAtStart = computeExactAgeAtDate(ch.birthDate, SERIES_ANCHOR_DATE);
                const charEvents = canon.events.filter((e) => e.characterIds.includes(ch.id));
                const charIssues = ageAudit.issuesByCharacterId[ch.id] || [];
                const charHasError = charIssues.some((i) => i.severity === 'error');
                const isSelected = selectedCharId === ch.id;
                const startPct = yearToPct(ch.birthYear);
                const endPct = yearToPct(spanMax);
                const trilogyStartPct = yearToPct(1962);

                return (
                  <div
                    key={ch.id}
                    className={`grid grid-cols-1 lg:grid-cols-[290px_1fr] transition-colors ${
                      charIssues.length > 0
                        ? charHasError
                          ? 'border-l-2 border-l-[#B91C1C] bg-[#FEF2F2]/40'
                          : 'border-l-2 border-l-[#B45309] bg-[#FFFBEB]/40'
                        : isSelected
                        ? 'bg-[#EFF6FF]/60'
                        : 'hover:bg-[#F8F8F6]'
                    }`}
                  >
                    {/* Left Identity Cell */}
                    <button
                      type="button"
                      onClick={() => setSelectedCharId(isSelected ? 'all' : ch.id)}
                      className="text-left px-4 py-3 lg:border-r border-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`font-editorial text-sm font-semibold ${
                            isSelected ? 'text-[#1D4ED8]' : 'text-[#18181B]'
                          }`}
                        >
                          {ch.name}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums font-medium shrink-0 ${
                            ageAtStart === null ? 'text-[#B91C1C]' : 'text-[#1D4ED8]'
                          }`}
                        >
                          {ageAtStart !== null ? `Age ${ageAtStart}` : 'Invalid'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#52525B] mt-0.5 font-mono tabular-nums">
                        <span>b. {formatArchivalDate(ch.birthDate)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate font-sans">{ch.birthplace}</span>
                      </div>
                      <p className="text-[11px] text-[#52525B] mt-0.5 truncate">{ch.role}</p>
                      {charIssues.length > 0 && (
                        <p
                          title={charIssues.map((i) => i.message).join(' | ')}
                          className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${
                            charHasError ? 'text-[#B91C1C]' : 'text-[#B45309]'
                          }`}
                        >
                          <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>
                            {charIssues.length}{' '}
                            {charIssues.length === 1 ? 'age/date conflict' : 'age/date conflicts'}
                          </span>
                        </p>
                      )}
                    </button>

                    {/* Right Lifespan Track */}
                    <div className="relative px-5 py-4 flex items-center min-h-[68px]">
                      {/* Shaded Trilogy Narrative Window (1962–1963) */}
                      <div
                        aria-hidden="true"
                        style={{
                          left: `calc(1.25rem + (100% - 2.5rem) * ${trilogyStartPct / 100})`,
                          width: `max(18px, calc((100% - 2.5rem) * ${(100 - trilogyStartPct) / 100}))`,
                        }}
                        className="absolute top-0 bottom-0 bg-[#1D4ED8]/[0.07] border-l border-[#1D4ED8]/25 pointer-events-none"
                      />

                      {/* Faint Baseline */}
                      <div className="relative w-full h-6 flex items-center">
                        <div className="w-full h-px bg-[#E4E4E7]" />

                        {/* Character Lifespan Span Bar */}
                        <div
                          style={{
                            left: `${startPct}%`,
                            width: `${Math.max(2, endPct - startPct)}%`,
                          }}
                          className={`absolute h-1.5 rounded-xs ${
                            charHasError
                              ? 'bg-[#B91C1C]/35'
                              : isSelected
                              ? 'bg-[#1D4ED8]/35'
                              : 'bg-[#D4D4D8]'
                          }`}
                        />

                        {/* Individual Dated Event Markers */}
                        {charEvents.map((ev) => {
                          const posPct = yearToPct(
                            ev.year + (ev.volume > 0 ? (ev.volume - 1) * 0.3 : 0)
                          );
                          const isBirth = ev.category === 'birth';
                          const isTrilogy = ev.volume > 0;
                          const evSignedAge = computeSignedAgeAtDate(ch.birthDate, ev.date);
                          const evIssues = ageAudit.issuesByEventId[ev.id] || [];
                          const hasEvIssue = evIssues.length > 0;

                          return (
                            <button
                              key={`${ch.id}-${ev.id}`}
                              type="button"
                              onClick={() => handleFocusEvent(ev.id)}
                              title={`${ev.date} (${
                                isBirth
                                  ? 'birth'
                                  : evSignedAge !== null
                                  ? `age ${evSignedAge}`
                                  : 'invalid date'
                              }) — ${ev.title}${hasEvIssue ? ` [CONFLICT: ${evIssues[0].message}]` : ''}`}
                              style={{ left: `${posPct}%` }}
                              className={`absolute -translate-x-1/2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] transition-transform hover:scale-125 ${
                                hasEvIssue
                                  ? 'w-3 h-3 rounded-xs bg-[#B91C1C] ring-2 ring-[#FCA5A5] border border-white'
                                  : isBirth
                                  ? 'w-3 h-3 rotate-45 bg-[#18181B] border border-white'
                                  : isTrilogy
                                  ? 'w-2.5 h-2.5 rounded-xs bg-[#1D4ED8] border border-white'
                                  : 'w-2.5 h-2.5 rounded-xs bg-[#71717A] border border-white'
                              }`}
                            >
                              <span className="sr-only">
                                {ev.date}: {ev.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. Cross-Volume Appearances Matrix (36 Chapters across Vol I, II, III) */}
        <section aria-label="Cross-Volume Chapter Appearances">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">
                2. Cross-Volume Appearance Matrix (36 Chapters · Volumes I–III)
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Every filled cell links directly to that character’s chapter appearance in the
                Manuscript Preview.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#52525B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
                <span>Lead POV (L)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-xs bg-[#52525B]" aria-hidden="true" />
                <span>Counterpart (C)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-xs bg-[#D4D4D8]" aria-hidden="true" />
                <span>Canon Event (E)</span>
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F1F1EE] border-b border-[#E4E4E7] text-[#18181B]">
                  <th className="px-4 py-2.5 font-semibold min-w-[180px] sticky left-0 bg-[#F1F1EE]">
                    Character
                  </th>
                  {VOLUME_ORDER.map((volNum) => (
                    <th
                      key={volNum}
                      className="px-3 py-2.5 font-semibold border-l border-[#E4E4E7] min-w-[235px]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span>Vol. {SERIES_VOLUMES[volNum].roman}</span>
                        <span className="font-mono text-[10px] font-normal text-[#52525B] tabular-nums">
                          Ch. I–XII
                        </span>
                      </div>
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-semibold text-right border-l border-[#E4E4E7] whitespace-nowrap">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {canon.characters.map((ch) => {
                  const slots = canon.appearancesByChar[ch.id] || [];
                  const totalAppearances = slots.filter((s) => s.role !== null).length;

                  return (
                    <tr key={ch.id} className="hover:bg-[#F8F8F6] transition-colors">
                      <td className="px-4 py-3 font-medium text-[#18181B] sticky left-0 bg-white">
                        <div className="font-editorial text-xs font-semibold">{ch.name}</div>
                        <div className="font-mono text-[10px] text-[#52525B] tabular-nums">
                          First: {ch.firstAppearance}
                        </div>
                      </td>

                      {VOLUME_ORDER.map((volNum) => {
                        const volSlots = slots.filter((s) => s.volume === volNum);
                        const volCount = volSlots.filter((s) => s.role !== null).length;
                        return (
                          <td
                            key={volNum}
                            className="px-3 py-2.5 border-l border-[#E4E4E7] align-middle"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="grid grid-cols-12 gap-1 flex-1">
                                {volSlots.map((slot) => {
                                  if (!slot.role) {
                                    return (
                                      <span
                                        key={slot.chapterId}
                                        title={`Vol. ${SERIES_VOLUMES[volNum].roman} Ch. ${slot.chapterRoman}: Not present`}
                                        className="h-5 rounded-xs bg-[#F1F1EE] border border-[#E4E4E7]/70 flex items-center justify-center font-mono text-[9px] text-[#A1A1AA]"
                                      >
                                        ·
                                      </span>
                                    );
                                  }

                                  const isLead = slot.role === 'lead';
                                  const isCounterpart = slot.role === 'counterpart';

                                  return (
                                    <button
                                      key={slot.chapterId}
                                      type="button"
                                      onClick={() =>
                                        onJumpToVolumeChapter(
                                          volNum,
                                          slot.chapterId,
                                          `${slot.chapterId}-continuity`
                                        )
                                      }
                                      title={`Open Vol. ${SERIES_VOLUMES[volNum].roman} Ch. ${slot.chapterRoman} (${slot.stationCode} · ${slot.dateline}): ${slot.chapterTitle} — ${
                                        isLead
                                          ? 'Lead POV'
                                          : isCounterpart
                                          ? 'Counterpart'
                                          : 'Canon Event'
                                      }`}
                                      className={`h-5 rounded-xs font-mono text-[9px] font-semibold flex items-center justify-center transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] ${
                                        isLead
                                          ? 'bg-[#1D4ED8] text-white'
                                          : isCounterpart
                                          ? 'bg-[#52525B] text-white'
                                          : 'bg-[#D4D4D8] text-[#18181B]'
                                      }`}
                                    >
                                      {slot.chapterNum}
                                    </button>
                                  );
                                })}
                              </div>
                              <span className="font-mono text-[10px] tabular-nums text-[#52525B] w-7 text-right shrink-0">
                                {volCount}/12
                              </span>
                            </div>
                          </td>
                        );
                      })}

                      <td className="px-3 py-3 text-right border-l border-[#E4E4E7] font-mono text-xs font-semibold tabular-nums text-[#1D4ED8] whitespace-nowrap">
                        {totalAppearances} / 36
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Master Chronological Event Spine */}
        <section aria-label="Master Chronological Event Spine">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">
                3. Master Chronological Event Ledger ({filteredEvents.length} shown)
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Character ages are calculated dynamically on every event date from{' '}
                <span className="font-mono">CANON.md</span> birth records.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search
                className="w-3.5 h-3.5 text-[#52525B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by event, year, city, station…"
                aria-label="Filter chronological events"
                className="w-full pl-8 pr-8 py-1.5 text-xs text-[#18181B] bg-white border border-[#D4D4D8] rounded-md focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52525B] hover:text-[#18181B]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Filter Controls (Era + Character) */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div
              role="group"
              aria-label="Filter by era or category"
              className="flex items-center flex-wrap gap-1 p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]"
            >
              {(
                [
                  { id: 'all', label: 'All Eras' },
                  ...(inconsistentEventCount > 0
                    ? [{ id: 'inconsistent' as const, label: `Conflicts (${inconsistentEventCount})` }]
                    : []),
                  { id: 'birth', label: 'Births' },
                  { id: 'life-event', label: 'Life Events' },
                  { id: 'vol-1', label: 'Vol. I' },
                  { id: 'vol-2', label: 'Vol. II' },
                  { id: 'vol-3', label: 'Vol. III' },
                  { id: 'handoff', label: 'Handoffs' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEraFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                    eraFilter === tab.id
                      ? tab.id === 'inconsistent'
                        ? 'bg-[#B91C1C] text-white shadow-2xs'
                        : 'bg-white text-[#18181B] shadow-2xs'
                      : tab.id === 'inconsistent'
                      ? 'text-[#B91C1C] hover:bg-[#FEE2E2]/60'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter by character"
              className="flex items-center flex-wrap gap-1 p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]"
            >
              <button
                type="button"
                onClick={() => setSelectedCharId('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  selectedCharId === 'all'
                    ? 'bg-white text-[#18181B] shadow-2xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                All Cast
              </button>
              {canon.characters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedCharId(ch.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                    selectedCharId === ch.id
                      ? 'bg-white text-[#18181B] shadow-2xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {ch.name.split(' ').slice(-1)[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State */}
          {groupedEvents.length === 0 ? (
            <div className="bg-white border border-[#E4E4E7] rounded-md p-10 text-center">
              <p className="font-editorial text-base font-semibold text-[#18181B]">
                No matching chronology records
              </p>
              <p className="text-xs text-[#52525B] mt-1">
                Adjust the era filter, character selection, or search query to view events from
                CANON.md.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedEvents.map((group) => (
                <div
                  key={group.era}
                  className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-[#F1F1EE] border-b border-[#E4E4E7] flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[#18181B]">{group.era}</h3>
                    <span className="font-mono text-[11px] tabular-nums text-[#52525B]">
                      {group.events.length} {group.events.length === 1 ? 'record' : 'records'}
                    </span>
                  </div>

                  <div className="divide-y divide-[#E4E4E7]">
                    {group.events.map((ev) => {
                      const isHighlighted = selectedEventId === ev.id;
                      const evIssues = ageAudit.issuesByEventId[ev.id] || [];
                      const evHasError = evIssues.some((i) => i.severity === 'error');
                      const evVolume: SeriesVolumeNumber | null =
                        ev.volume === 1 || ev.volume === 2 || ev.volume === 3 ? ev.volume : null;
                      const castWithAges = ev.characterIds.map((cid) => {
                        const profile = canon.characterMap[cid];
                        if (!profile) return `${cid} (unknown)`;
                        if (ev.category === 'birth') return `${profile.name} (born)`;
                        const signedAge = computeSignedAgeAtDate(profile.birthDate, ev.date);
                        if (signedAge === null) return `${profile.name} (invalid date)`;
                        if (signedAge < 0) return `${profile.name} (age ${signedAge} — pre-birth)`;
                        return `${profile.name} (age ${signedAge})`;
                      });

                      return (
                        <article
                          key={ev.id}
                          id={`timeline-ev-${ev.id}`}
                          className={`grid grid-cols-1 md:grid-cols-[155px_1fr_auto] gap-3 md:gap-5 px-4 py-3.5 transition-colors ${
                            evIssues.length > 0
                              ? evHasError
                                ? 'border-l-2 border-l-[#B91C1C] bg-[#FEF2F2]/50'
                                : 'border-l-2 border-l-[#B45309] bg-[#FFFBEB]/50'
                              : isHighlighted
                              ? 'bg-[#EFF6FF]/70'
                              : 'hover:bg-[#F8F8F6]'
                          }`}
                        >
                          {/* Date & Station Column */}
                          <div className="shrink-0">
                            <p className="font-mono text-xs font-semibold tabular-nums text-[#18181B]">
                              {formatArchivalDate(ev.date)}
                            </p>
                            <p className="font-mono text-[11px] tabular-nums text-[#52525B] mt-0.5">
                              {ev.date}
                              {ev.stationCode ? ` · ${ev.stationCode}` : ''}
                            </p>
                          </div>

                          {/* Event Details Column */}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#52525B]">
                              <span
                                className={
                                  ev.category === 'handoff'
                                    ? 'font-semibold text-[#1D4ED8]'
                                    : ev.category === 'birth'
                                    ? 'font-semibold text-[#18181B]'
                                    : 'font-medium text-[#52525B]'
                                }
                              >
                                {CATEGORY_LABELS[ev.category]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{ev.location}</span>
                              {evVolume !== null && ev.chapterId && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    Vol. {SERIES_VOLUMES[evVolume].roman} ·{' '}
                                    {ev.chapterId.toUpperCase()}
                                  </span>
                                </>
                              )}
                            </div>

                            <h4 className="font-editorial text-sm font-semibold text-[#18181B] mt-0.5">
                              {ev.title}
                            </h4>
                            <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                              {ev.summary}
                            </p>
                            {castWithAges.length > 0 && (
                              <p className="text-[11px] text-[#52525B] mt-1.5">
                                <span className="font-medium text-[#18181B]">Cast:</span>{' '}
                                <span className="tabular-nums">{castWithAges.join(' · ')}</span>
                              </p>
                            )}
                            {evIssues.length > 0 && (
                              <div
                                role="alert"
                                className={`mt-2 px-3 py-2 rounded border text-[11px] space-y-1 ${
                                  evHasError
                                    ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
                                    : 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
                                }`}
                              >
                                {evIssues.map((issue) => (
                                  <p key={issue.id} className="flex items-start gap-1.5 leading-snug">
                                    <AlertTriangle
                                      className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{issue.message}</span>
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Action Column */}
                          <div className="flex md:flex-col items-start md:items-end justify-start gap-1.5 shrink-0">
                            {evVolume !== null && ev.chapterId ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onJumpToVolumeChapter(
                                    evVolume,
                                    ev.chapterId!,
                                    `${ev.chapterId}-continuity`
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
                              >
                                <span>
                                  Open Vol. {SERIES_VOLUMES[evVolume].roman}{' '}
                                  {ev.chapterId.toUpperCase()}
                                </span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            ) : (
                              <span className="font-mono text-[11px] text-[#71717A] whitespace-nowrap">
                                Archival Canon
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
