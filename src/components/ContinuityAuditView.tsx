import { type ChangeEvent, type DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  Lightbulb,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ContinuityAuditFinding,
  PacingPlateauSpan,
  runContinuityAuditAgent,
} from '../engine/continuityAuditAgent';
import { DEFAULT_CANON_MD } from '../engine/canonSource';
import {
  importCanonFile,
  importManuscriptFile,
  type ImportedDocumentMeta,
  type ImportedManuscriptResult,
} from '../engine/documentImporter';
import { buildEditorialBoardDossier } from '../engine/editorialBoardEngine';
import { getLanguageOption } from '../engine/languagePacks';
import { CHEKHOV_ARTIFACTS, SERIES_TITLE_BY_LANG } from '../engine/seriesData';
import {
  DEFAULT_LLM_PROVIDERS,
  fetchLlmProviders,
  LlmProviderId,
  LlmProvidersResponse,
  LlmReviewRequest,
  LlmReviewResponse,
  requestLlmEditorialReview,
} from '../lib/apiClient';
import {
  ChapterSection,
  ManuscriptDocument,
  SeriesVolumeNumber,
  StressTestConfig,
} from '../types/manuscript';
import { CharacterDepthPanel } from './CharacterDepthPanel';
import { EditorialBoardBanner } from './EditorialBoardBanner';
import { InfoTip, Tooltip } from './Tooltip';

interface ContinuityAuditViewProps {
  doc: ManuscriptDocument;
  activeSection: ChapterSection;
  baseConfig?: StressTestConfig;
  canonMarkdown: string;
  onChangeCanonMarkdown: (next: string) => void;
  onJumpToVolumeChapter: (
    volume: SeriesVolumeNumber,
    chapterId: string,
    blockId?: string
  ) => void;
  onOpenPreview?: () => void;
  importedMeta?: ImportedDocumentMeta | null;
  onImportManuscript?: (result: ImportedManuscriptResult) => void;
  onClearImportedManuscript?: () => void;
  llmStatus?: LlmProvidersResponse;
  onRefreshLlmStatus?: () => void;
}

type AuditTab =
  | 'overview'
  | 'character-depth'
  | 'readability'
  | 'escalation'
  | 'canon'
  | 'continuity'
  | 'standards';

type FindingTriageStatus = 'open' | 'in-review' | 'resolved' | 'waived';

type ReadabilityScope = 'manuscript' | 'section';
type EscalationGranularity = 'scene' | 'chapter';
type EscalationActFilter = 'all' | 1 | 2 | 3;
type CanonSeverityFilter = 'all' | 'error' | 'warning';
type SelectedEditorialEngine = 'offline' | LlmProviderId;

interface ChartDatum {
  key: string;
  xLabel: string;
  title: string;
  subtitle: string;
  chapterId: string;
  blockId?: string;
  chapterRoman: string;
  act: 1 | 2 | 3;
  tensionScore: number;
  targetScore: number;
  deltaFromPrev: number;
  stakesDrivers: string[];
  pacingFlag: string;
  inPlateau: boolean;
  plateauId?: string;
  wordCount?: number;
}

interface CustomEscalationTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartDatum }>;
  plateausById: Map<string, PacingPlateauSpan>;
  granularity: EscalationGranularity;
}

function EscalationChartTooltip({
  active,
  payload,
  plateausById,
  granularity,
}: CustomEscalationTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  const plateau = datum.plateauId ? plateausById.get(datum.plateauId) : undefined;

  return (
    <div className="bg-white border border-[#D4D4D8] rounded-md shadow-md p-3 max-w-[300px] text-xs space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#F1F1EE]">
        <div className="min-w-0">
          <p className="font-mono text-[10px] text-[#1D4ED8] uppercase">
            {granularity === 'scene' ? `Scene ${datum.xLabel}` : `Chapter ${datum.xLabel}`} · Act{' '}
            {datum.act}
          </p>
          <p className="font-editorial text-xs font-semibold text-[#18181B] truncate">
            {datum.title}
          </p>
          {granularity === 'scene' && (
            <p className="text-[10px] text-[#52525B] truncate">{datum.subtitle}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
        <div>
          <span className="block text-[10px] text-[#71717A]">Tension</span>
          <span className="font-semibold text-[#18181B]">{datum.tensionScore}/100</span>
        </div>
        <div>
          <span className="block text-[10px] text-[#71717A]">Freytag</span>
          <span className="text-[#52525B]">{datum.targetScore}/100</span>
        </div>
        <div>
          <span className="block text-[10px] text-[#71717A]">Delta</span>
          <span
            className={
              datum.deltaFromPrev > 0
                ? 'text-[#15803D]'
                : datum.deltaFromPrev < 0
                ? 'text-[#B45309]'
                : 'text-[#52525B]'
            }
          >
            {datum.deltaFromPrev > 0 ? `+${datum.deltaFromPrev}` : datum.deltaFromPrev}
          </span>
        </div>
      </div>

      {datum.stakesDrivers.length > 0 && (
        <p className="text-[11px] text-[#52525B] leading-snug">
          {datum.stakesDrivers.join(' · ')}
        </p>
      )}

      {plateau && (
        <div className="bg-[#FEF3C7]/70 border border-[#D97706]/30 rounded px-2 py-1.5 text-[11px] text-[#92400E] leading-snug">
          <span className="font-semibold block">
            Pacing Plateau ({plateau.startLabel}–{plateau.endLabel})
          </span>
          <span>
            Avg {plateau.avgTension}/100 across {plateau.beatCount}{' '}
            {plateau.granularity}s · Click point to inspect scene.
          </span>
        </div>
      )}
    </div>
  );
}

export function ContinuityAuditView({
  doc,
  activeSection,
  baseConfig,
  canonMarkdown,
  onChangeCanonMarkdown,
  onJumpToVolumeChapter,
  onOpenPreview,
  importedMeta,
  onImportManuscript,
  onClearImportedManuscript,
  llmStatus: llmStatusProp,
  onRefreshLlmStatus,
}: ContinuityAuditViewProps) {
  const [activeTab, setActiveTab] = useState<AuditTab>('overview');
  const [readabilityScope, setReadabilityScope] = useState<ReadabilityScope>('manuscript');
  const [domainFilter, setDomainFilter] = useState<'all' | ContinuityAuditFinding['domain']>('all');
  const [findingTriage, setFindingTriage] = useState<Record<string, FindingTriageStatus>>({});

  // Recharts Escalation Tab State
  const [escalationGranularity, setEscalationGranularity] =
    useState<EscalationGranularity>('scene');
  const [escalationActFilter, setEscalationActFilter] = useState<EscalationActFilter>('all');

  // Dedicated Canon Validation Tab State
  const [canonSeverityFilter, setCanonSeverityFilter] = useState<CanonSeverityFilter>('all');
  const [copiedCanon, setCopiedCanon] = useState<boolean>(false);

  // Local 100% Offline Document & Canon Import State
  const manuscriptInputRef = useRef<HTMLInputElement | null>(null);
  const canonInputRef = useRef<HTMLInputElement | null>(null);
  const [isImportingFile, setIsImportingFile] = useState<boolean>(false);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Optional Server-Side BYOK LLM Review State (defaults to 100% Zero-AI Offline Mode)
  const [localLlmStatus, setLocalLlmStatus] = useState<LlmProvidersResponse>(DEFAULT_LLM_PROVIDERS);
  const [selectedEngine, setSelectedEngine] = useState<SelectedEditorialEngine>('offline');
  const [reviewFocus, setReviewFocus] = useState<LlmReviewRequest['focus']>('overall');
  const [isRunningReview, setIsRunningReview] = useState<boolean>(false);
  const [llmReview, setLlmReview] = useState<LlmReviewResponse | null>(null);
  const [llmError, setLlmError] = useState<string | null>(null);

  const llmStatus = llmStatusProp ?? localLlmStatus;

  useEffect(() => {
    if (llmStatusProp) return;
    let mounted = true;
    void fetchLlmProviders().then((data) => {
      if (mounted) setLocalLlmStatus(data);
    });
    return () => {
      mounted = false;
    };
  }, [llmStatusProp]);

  const processManuscriptFile = async (file: File) => {
    if (!onImportManuscript) return;
    setIsImportingFile(true);
    setImportError(null);
    setImportNotice(null);
    try {
      const result = await importManuscriptFile(file, baseConfig ?? doc.config);
      onImportManuscript(result);
      setImportNotice(
        `Imported "${result.meta.fileName}" (${result.meta.detectedChapters} ${
          result.meta.detectedChapters === 1 ? 'chapter' : 'chapters'
        }, ${result.meta.wordCount.toLocaleString()} words) — auditing locally.`
      );
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Unable to parse the selected manuscript file.'
      );
    } finally {
      setIsImportingFile(false);
    }
  };

  const handleManuscriptInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void processManuscriptFile(file);
    }
  };

  const handleCanonInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    setImportNotice(null);
    try {
      const text = await importCanonFile(file);
      onChangeCanonMarkdown(text);
      setImportNotice(`Loaded "${file.name}" into the live CANON.md continuity validator.`);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Unable to read the selected CANON.md file.'
      );
    }
  };

  const handleDropZoneDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (/canon/i.test(file.name) && /\.(md|markdown|txt)$/i.test(file.name)) {
      void importCanonFile(file)
        .then((text) => {
          onChangeCanonMarkdown(text);
          setImportError(null);
          setImportNotice(`Loaded "${file.name}" into the live CANON.md continuity validator.`);
        })
        .catch((err) => {
          setImportError(err instanceof Error ? err.message : 'Unable to read CANON file.');
        });
      return;
    }
    void processManuscriptFile(file);
  };

  // Real-time deterministic continuity, lore logic, scene conflict escalation, Canon validation & Flesch-Kincaid audit
  const report = useMemo(
    () => runContinuityAuditAgent(canonMarkdown, doc, activeSection),
    [canonMarkdown, doc, activeSection]
  );

  // Full Editorial Board Sign-Off Dossier & 6-Dimension Character Depth Report (100% Zero-AI)
  const boardDossier = useMemo(
    () => buildEditorialBoardDossier(doc, canonMarkdown, report),
    [doc, canonMarkdown, report]
  );

  const handleSelectBoardGate = (gateId: string) => {
    if (gateId === 'gate-character-depth') setActiveTab('character-depth');
    else if (gateId === 'gate-continuity') setActiveTab('continuity');
    else if (gateId === 'gate-escalation') setActiveTab('escalation');
    else if (gateId === 'gate-readability') setActiveTab('readability');
    else if (gateId === 'gate-canon') setActiveTab('canon');
    else setActiveTab('standards');
  };

  const langOption = getLanguageOption(doc.metadata.languageCode);
  const seriesTitle = doc.metadata.isImported
    ? doc.metadata.title
    : SERIES_TITLE_BY_LANG[doc.metadata.languageCode] || report.canon.header.series;
  const isModifiedCanon = canonMarkdown !== DEFAULT_CANON_MD;

  const activeReadability =
    readabilityScope === 'manuscript'
      ? report.fullReadability
      : report.activeSectionReadability;

  const easeFillPct = Math.max(4, Math.min(100, Math.round(activeReadability.readingEase)));

  const filteredFindings = useMemo(() => {
    if (domainFilter === 'all') return report.findings;
    return report.findings.filter((f) => f.domain === domainFilter);
  }, [report.findings, domainFilter]);

  const passedStandards = report.goldStandards.filter((s) => s.status === 'pass').length;

  // Build Recharts data & active plateau spans based on Granularity + Act Filter
  const chartSeries = useMemo<ChartDatum[]>(() => {
    if (escalationGranularity === 'scene') {
      const filtered =
        escalationActFilter === 'all'
          ? report.conflictEscalation.scenePoints
          : report.conflictEscalation.scenePoints.filter((s) => s.act === escalationActFilter);
      return filtered.map((s) => ({
        key: s.sceneId,
        xLabel: s.shortLabel,
        title: s.sceneTitle,
        subtitle: `Ch. ${s.chapterRoman}: ${s.chapterTitle}`,
        chapterId: s.chapterId,
        blockId: s.blockId,
        chapterRoman: s.chapterRoman,
        act: s.act,
        tensionScore: s.tensionScore,
        targetScore: s.targetScore,
        deltaFromPrev: s.deltaFromPrev,
        stakesDrivers: s.stakesDrivers,
        pacingFlag: s.pacingFlag,
        inPlateau: s.inPlateau,
        plateauId: s.plateauId,
        wordCount: s.wordCount,
      }));
    }

    const filtered =
      escalationActFilter === 'all'
        ? report.conflictEscalation.chapters
        : report.conflictEscalation.chapters.filter((c) => c.act === escalationActFilter);
    return filtered.map((c) => ({
      key: c.chapterId,
      xLabel: c.roman,
      title: c.title,
      subtitle: `Act ${c.act}`,
      chapterId: c.chapterId,
      chapterRoman: c.roman,
      act: c.act,
      tensionScore: c.tensionScore,
      targetScore: c.targetScore,
      deltaFromPrev: c.deltaFromPrev,
      stakesDrivers: c.stakesDrivers,
      pacingFlag: c.pacingFlag,
      inPlateau: Boolean(c.inPlateau),
      plateauId: c.plateauId,
    }));
  }, [
    escalationGranularity,
    escalationActFilter,
    report.conflictEscalation.scenePoints,
    report.conflictEscalation.chapters,
  ]);

  const visibleLabelsSet = useMemo(
    () => new Set(chartSeries.map((d) => d.xLabel)),
    [chartSeries]
  );

  const activePlateaus = useMemo(() => {
    const raw =
      escalationGranularity === 'scene'
        ? report.conflictEscalation.scenePlateaus
        : report.conflictEscalation.chapterPlateaus;
    return raw.filter(
      (span) => visibleLabelsSet.has(span.startLabel) && visibleLabelsSet.has(span.endLabel)
    );
  }, [
    escalationGranularity,
    report.conflictEscalation.scenePlateaus,
    report.conflictEscalation.chapterPlateaus,
    visibleLabelsSet,
  ]);

  const plateausById = useMemo(() => {
    const map = new Map<string, PacingPlateauSpan>();
    for (const p of activePlateaus) {
      map.set(p.id, p);
    }
    return map;
  }, [activePlateaus]);

  // Act II and Act III opening labels for ReferenceLine dividers in All Volume view
  const act2StartLabel = useMemo(() => {
    if (escalationActFilter !== 'all') return null;
    return chartSeries.find((d) => d.act === 2)?.xLabel ?? null;
  }, [chartSeries, escalationActFilter]);

  const act3StartLabel = useMemo(() => {
    if (escalationActFilter !== 'all') return null;
    return chartSeries.find((d) => d.act === 3)?.xLabel ?? null;
  }, [chartSeries, escalationActFilter]);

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

  const selectedProviderMeta = useMemo(
    () => llmStatus.providers.find((p) => p.id === selectedEngine),
    [llmStatus.providers, selectedEngine]
  );

  const handleRunByokReview = async () => {
    if (selectedEngine === 'offline' || !selectedProviderMeta?.configured) return;
    setIsRunningReview(true);
    setLlmError(null);

    const plateauSummary =
      report.conflictEscalation.scenePlateaus.length > 0
        ? report.conflictEscalation.scenePlateaus
            .map(
              (p) =>
                `${p.startLabel}-${p.endLabel} (${p.chapterRange}, avg ${p.avgTension}/100, ${p.reason})`
            )
            .join('; ')
        : 'None detected';

    const findingsSummary =
      report.findings.length > 0
        ? report.findings
            .slice(0, 8)
            .map((f) => `[${f.severity.toUpperCase()}][${f.domain}] ${f.title}: ${f.message}`)
            .join('\n')
        : 'No deterministic errors or warnings detected.';

    const auditSummary = [
      `Volume: Vol. ${doc.metadata.volumeRoman || report.activeVolume} (${doc.metadata.title})`,
      `Word Count: ${doc.stats.totalWords.toLocaleString()} words`,
      `Editorial Health Score: ${report.overallHealthScore}/100`,
      `Readability (${report.fullReadability.scaleLabel}): Ease ${report.fullReadability.readingEase.toFixed(1)}, Grade ${report.fullReadability.gradeLevel.toFixed(1)}, Avg ${report.fullReadability.avgWordsPerSentence.toFixed(1)} w/s`,
      `Conflict Escalation: Slope ${report.conflictEscalation.escalationSlope} pts/ch, Act I=${report.conflictEscalation.actAverages.act1}, Act II=${report.conflictEscalation.actAverages.act2}, Act III=${report.conflictEscalation.actAverages.act3}, Peak Ch.${report.conflictEscalation.peakChapter.roman} (${report.conflictEscalation.peakChapter.tensionScore}/100)`,
      `Detected Scene Pacing Plateaus: ${plateauSummary}`,
      `Canon Validation: ${report.canonValidation.isValid ? 'Valid' : `${report.canonValidation.totalErrors} errors, ${report.canonValidation.totalWarnings} warnings`}`,
      `Key Findings:\n${findingsSummary}`,
    ].join('\n');

    const excerpt = canonMarkdown.slice(0, 2200);

    try {
      const response = await requestLlmEditorialReview({
        provider: selectedEngine,
        focus: reviewFocus,
        volumeTitle: `Vol. ${doc.metadata.volumeRoman || report.activeVolume} — ${doc.metadata.title}`,
        auditSummary,
        excerpt,
      });
      setLlmReview(response);
    } catch (err) {
      setLlmError(
        err instanceof Error
          ? err.message
          : 'Unable to complete BYOK review. Deterministic offline audit results remain active.'
      );
    } finally {
      setIsRunningReview(false);
      if (onRefreshLlmStatus) {
        onRefreshLlmStatus();
      } else {
        void fetchLlmProviders().then((data) => setLocalLlmStatus(data));
      }
    }
  };

  const TABS: { id: AuditTab; label: string; count?: number; tip: string }[] = [
    {
      id: 'overview',
      label: 'Board Dossier & Triage',
      count: report.suggestions.length,
      tip: 'Editorial Board 6-gate verdict, interactive continuity triage, narrative suggestions, and optional Top-5 BYOK review',
    },
    {
      id: 'character-depth',
      label: 'Character Depth',
      count: boardDossier.characterDepth.castCount,
      tip: '6-dimension Character Depth Checker (Agency, Voice, Tells, Stakes, Anti-Reset Arc, Relationships) & Knowledge Matrix leak audit',
    },
    {
      id: 'readability',
      label: 'Flesch-Kincaid & Prose',
      tip: 'Full-volume and per-chapter Flesch-Kincaid Reading Ease, Grade Level, sentence cadence, and sensory cliché scan',
    },
    {
      id: 'escalation',
      label: 'Conflict Escalation',
      count: report.conflictEscalation.scenePlateaus.length || undefined,
      tip: 'Interactive Recharts scene-by-scene and chapter conflict escalation curve with shaded pacing plateau diagnostics',
    },
    {
      id: 'canon',
      label: 'Canon Validation',
      count:
        report.canonValidation.totalErrors + report.canonValidation.totalWarnings || undefined,
      tip: 'Live side-by-side CANON.md editor with 5 real-time validation rule buckets and jump-to-chapter links',
    },
    {
      id: 'continuity',
      label: 'Continuity & Lore',
      tip: 'Cross-volume character anti-reset continuity, physical tells, wounds, and railway/harbor station geography',
    },
    {
      id: 'standards',
      label: 'Gold Standards',
      count: report.goldStandards.length,
      tip: 'Automated scorecard against Flesch-Kincaid, Freytag Three-Act, CMOS 18th ed., and the Series Writer Guidebook',
    },
  ];

  const totalScenePlateaus = report.conflictEscalation.scenePlateaus.length;

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll bg-[#F8F8F6] px-8 py-7">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
              <span>Editorial Continuity &amp; Readability Audit Agent</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#1D4ED8]">
                Vol. {doc.metadata.volumeRoman || report.activeVolume}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono uppercase">{doc.metadata.language}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {doc.stats.totalWords.toLocaleString()} words audited live
              </span>
              <span aria-hidden="true">·</span>
              <Tooltip
                content="Every audit check, Recharts escalation curve, Canon validator, and Flesch-Kincaid metric runs 100% locally without AI keys. Server-side BYOK LLMs are strictly optional."
                side="bottom"
              >
                <span className="font-mono text-[#15803D] cursor-help">
                  Zero-AI Offline Ready
                </span>
              </Tooltip>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  report.errorCount > 0
                    ? 'text-[#B91C1C]'
                    : report.warningCount > 0
                    ? 'text-[#B45309]'
                    : 'text-[#15803D]'
                }`}
              >
                {report.errorCount === 0 && report.warningCount === 0 ? (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {report.errorCount === 0 && report.warningCount === 0
                    ? 'All Lore, Timeline & Prose Checks Clear'
                    : `${report.errorCount} ${report.errorCount === 1 ? 'Error' : 'Errors'}, ${report.warningCount} ${report.warningCount === 1 ? 'Warning' : 'Warnings'}`}
                </span>
              </span>
            </div>

            <h1 className="font-editorial text-2xl font-semibold text-[#18181B] mt-1">
              <span dir={langOption.direction} lang={langOption.bcp47}>
                {seriesTitle}
              </span>{' '}
              — Real-Time Editorial Audit
            </h1>
            <p className="text-xs text-[#52525B] mt-1 max-w-3xl leading-relaxed">
              Continuously audits cross-volume character arcs, One-Clock plot timelines, historical
              accuracy, setting &amp; lore database logic, scene-by-scene conflict escalation, and
              Flesch-Kincaid readability—100% offline with optional BYOK LLM review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={manuscriptInputRef}
              type="file"
              accept=".md,.markdown,.txt,.docx,.html,.htm,.rtf"
              onChange={handleManuscriptInputChange}
              className="hidden"
              aria-label="Import manuscript file for Audit Agent"
            />
            <input
              ref={canonInputRef}
              type="file"
              accept=".md,.markdown,.txt"
              onChange={(e) => void handleCanonInputChange(e)}
              className="hidden"
              aria-label="Import CANON.md lore file"
            />

            {onImportManuscript && (
              <Tooltip
                content="Import a local manuscript (.md, .docx, .txt, .html, or .rtf) to audit continuity, conflict escalation, and readability 100% offline"
                side="bottom"
                align="end"
              >
                <button
                  type="button"
                  disabled={isImportingFile}
                  onClick={() => manuscriptInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {isImportingFile ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{isImportingFile ? 'Importing…' : 'Import Manuscript'}</span>
                </button>
              </Tooltip>
            )}

            <Tooltip
              content="Open the dedicated Canon Validation tab with a side-by-side live CANON.md editor"
              side="bottom"
              align="end"
            >
              <button
                type="button"
                onClick={() => setActiveTab('canon')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'canon'
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Canon Validator
                  {isModifiedCanon ? ' (Modified)' : ''}
                </span>
              </button>
            </Tooltip>
          </div>
        </header>

        {/* Local 100% Offline Document Import & Active Source Bar */}
        {onImportManuscript && (
          <section
            aria-label="Manuscript and Canon Document Importer"
            onDragOver={(e) => {
              e.preventDefault();
              if (!isDragActive) setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={handleDropZoneDrop}
            className={`rounded-md border px-4 py-3 transition-colors ${
              isDragActive
                ? 'bg-[#EFF6FF] border-[#1D4ED8] border-dashed'
                : importedMeta
                ? 'bg-white border-[#15803D]/40'
                : 'bg-white border-[#E4E4E7]'
            }`}
          >
            {importedMeta ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-[10px] uppercase font-semibold text-[#15803D]">
                        Imported {importedMeta.format}
                      </span>
                      <span className="font-semibold text-[#18181B] truncate">
                        {importedMeta.fileName}
                      </span>
                      <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
                      <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                        {importedMeta.detectedChapters}{' '}
                        {importedMeta.detectedChapters === 1 ? 'chapter' : 'chapters'} ·{' '}
                        {importedMeta.detectedScenes} scenes ·{' '}
                        {importedMeta.wordCount.toLocaleString()} words
                      </span>
                    </div>
                    <p className="text-[11px] text-[#52525B] mt-0.5">
                      Parsed 100% locally in your browser (never uploaded). Drop another file here to
                      replace, or import a matching <span className="font-mono">CANON.md</span> lore
                      database.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onOpenPreview && (
                    <Tooltip
                      content="Open your imported manuscript in the typeset Preview workspace"
                      side="bottom"
                    >
                      <button
                        type="button"
                        onClick={onOpenPreview}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                    </Tooltip>
                  )}

                  <Tooltip content="Load a custom CANON.md lore & timeline file for this manuscript" side="bottom">
                    <button
                      type="button"
                      onClick={() => canonInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] rounded transition-colors"
                    >
                      <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Import CANON.md</span>
                    </button>
                  </Tooltip>

                  <Tooltip content="Replace the imported manuscript with another local file" side="bottom">
                    <button
                      type="button"
                      onClick={() => manuscriptInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] rounded transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Replace File</span>
                    </button>
                  </Tooltip>

                  {onClearImportedManuscript && (
                    <Tooltip content="Clear imported draft and return to the built-in trilogy" side="bottom" align="end">
                      <button
                        type="button"
                        onClick={() => {
                          onClearImportedManuscript();
                          setImportNotice(null);
                          setImportError(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#B91C1C] bg-white border border-[#FCA5A5] hover:bg-[#FEF2F2] rounded transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Reset to Trilogy</span>
                      </button>
                    </Tooltip>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Upload className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <p className="text-xs text-[#52525B] leading-snug">
                    <span className="font-semibold text-[#18181B]">
                      Audit Your Own Manuscript:
                    </span>{' '}
                    Drag &amp; drop a <span className="font-mono text-[#18181B]">.md</span>,{' '}
                    <span className="font-mono text-[#18181B]">.docx</span>,{' '}
                    <span className="font-mono text-[#18181B]">.txt</span>,{' '}
                    <span className="font-mono text-[#18181B]">.html</span>, or{' '}
                    <span className="font-mono text-[#18181B]">.rtf</span> file here—processed 100%
                    offline in your browser with zero uploads.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Tooltip
                    content="Select a manuscript file from disk (.md, .docx, .txt, .html, .rtf)"
                    side="bottom"
                  >
                    <button
                      type="button"
                      disabled={isImportingFile}
                      onClick={() => manuscriptInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>Browse Manuscript</span>
                    </button>
                  </Tooltip>

                  <Tooltip
                    content="Import your own CANON.md character, birth-date, and timeline reference file"
                    side="bottom"
                    align="end"
                  >
                    <button
                      type="button"
                      onClick={() => canonInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] hover:border-[#1D4ED8] rounded transition-colors whitespace-nowrap"
                    >
                      <FileCode2 className="w-3 h-3" aria-hidden="true" />
                      <span>Import CANON.md</span>
                    </button>
                  </Tooltip>
                </div>
              </div>
            )}

            {importError && (
              <div
                role="alert"
                className="mt-2.5 flex items-center justify-between gap-2 bg-[#FEF2F2] border border-[#FCA5A5] rounded px-3 py-2 text-xs text-[#B91C1C]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{importError}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setImportError(null)}
                  aria-label="Dismiss import error"
                  className="text-[#B91C1C] hover:text-[#7F1D1D]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {importNotice && !importError && (
              <div className="mt-2.5 flex items-center justify-between gap-2 bg-[#F0FDF4] border border-[#86EFAC] rounded px-3 py-2 text-xs text-[#166534]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{importNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setImportNotice(null)}
                  aria-label="Dismiss import confirmation"
                  className="text-[#166534] hover:text-[#14532D]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* Executive KPI Summary Strip */}
        <section
          aria-label="Audit Agent Executive Metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* 1. Overall Editorial Health */}
          <div className="bg-white border border-[#E4E4E7] rounded-md p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#52525B] inline-flex items-center gap-1">
                <span>Editorial Health</span>
                <InfoTip
                  label="Editorial health formula"
                  content="Composite 0–100 score starting at 100 with deductions for continuity/lore errors (−14), warnings (−5), advisories (−2), and flat escalation curves (−8)."
                />
              </span>
              <ShieldCheck
                className={`w-4 h-4 ${
                  report.overallHealthScore >= 90
                    ? 'text-[#15803D]'
                    : report.overallHealthScore >= 75
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]'
                }`}
                aria-hidden="true"
              />
            </div>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
              {report.overallHealthScore}
              <span className="text-xs font-normal text-[#71717A]"> / 100</span>
            </p>
            <p className="text-[11px] text-[#52525B] mt-1">
              {passedStandards} / {report.goldStandards.length} gold standards passing
            </p>
          </div>

          {/* 2. Canon & Continuity Audit */}
          <Tooltip
            content="Click to open the dedicated Canon Validation tab and inspect all 5 live rule buckets"
            side="top"
            className="w-full"
          >
            <button
              type="button"
              onClick={() => setActiveTab('canon')}
              className="w-full text-left bg-white border border-[#E4E4E7] hover:border-[#1D4ED8] rounded-md p-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#52525B]">Canon &amp; Continuity</span>
                <Compass className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
              </div>
              <p
                className={`font-mono text-2xl font-semibold tabular-nums mt-2 ${
                  report.canonValidation.totalErrors > 0
                    ? 'text-[#B91C1C]'
                    : report.canonValidation.totalWarnings > 0
                    ? 'text-[#B45309]'
                    : 'text-[#15803D]'
                }`}
              >
                {report.canonValidation.totalErrors === 0 &&
                report.canonValidation.totalWarnings === 0
                  ? 'Verified'
                  : `${report.canonValidation.totalErrors}E · ${report.canonValidation.totalWarnings}W`}
              </p>
              <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
                {report.ageAudit.checkedAgePairs} age checks · {report.settingRows.length} stations
              </p>
            </button>
          </Tooltip>

          {/* 3. Flesch-Kincaid Readability */}
          <Tooltip
            content="Click to inspect full-volume and per-chapter Flesch-Kincaid Reading Ease, Grade Level, and prose cliché cadence"
            side="top"
            className="w-full"
          >
            <button
              type="button"
              onClick={() => setActiveTab('readability')}
              className="w-full text-left bg-white border border-[#E4E4E7] hover:border-[#1D4ED8] rounded-md p-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#52525B]">
                  {report.fullReadability.scaleLabel}
                </span>
                <BookOpenCheck className="w-4 h-4 text-[#18181B]" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
                {report.fullReadability.readingEase.toFixed(1)}
                <span className="text-xs font-normal text-[#52525B] ml-1.5">
                  Grade {report.fullReadability.gradeLevel.toFixed(1)}
                </span>
              </p>
              <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
                {report.fullReadability.bandLabel} ·{' '}
                {report.fullReadability.avgWordsPerSentence.toFixed(1)} w/s
              </p>
            </button>
          </Tooltip>

          {/* 4. Conflict Escalation Rate */}
          <Tooltip
            content="Click to open the interactive Recharts Scene-by-Scene Conflict Escalation chart and inspect shaded pacing plateau bands"
            side="top"
            className="w-full"
          >
            <button
              type="button"
              onClick={() => setActiveTab('escalation')}
              className="w-full text-left bg-white border border-[#E4E4E7] hover:border-[#1D4ED8] rounded-md p-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#52525B]">Conflict Escalation</span>
                <TrendingUp className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
                {report.conflictEscalation.escalationSlope >= 0 ? '+' : ''}
                {report.conflictEscalation.escalationSlope}
                <span className="text-xs font-normal text-[#52525B] ml-1">pts/ch</span>
              </p>
              <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
                {report.conflictEscalation.scenePoints.length} scenes · {totalScenePlateaus}{' '}
                {totalScenePlateaus === 1 ? 'plateau' : 'plateaus'}
              </p>
            </button>
          </Tooltip>
        </section>

        {/* Sub-Navigation Tabs */}
        <nav
          aria-label="Audit Agent sections"
          className="flex flex-wrap items-center gap-6 border-b border-[#E4E4E7]"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Tooltip key={tab.id} content={tab.tip} side="bottom">
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-[#18181B]' : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span className="ml-1.5 font-mono text-[11px] text-[#71717A] tabular-nums">
                      ({tab.count})
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1D4ED8]"
                    />
                  )}
                </button>
              </Tooltip>
            );
          })}
        </nav>

        {/* ================================================================
            TAB 1: OVERVIEW, SUGGESTIONS & OPTIONAL BYOK LLM SECOND OPINION
           ================================================================ */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Editorial Board 6-Gate Sign-Off Verdict & Exportable Dossier */}
            <EditorialBoardBanner
              dossier={boardDossier}
              onSelectGate={handleSelectBoardGate}
            />

            {/* Real-Time Continuity Findings Feed */}
            <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                    Real-Time Continuity, Timeline &amp; Lore Findings
                  </h2>
                  <p className="text-xs text-[#52525B]">
                    Live deterministic cross-check of CANON.md, Volumes I–III metadata, and active
                    manuscript prose.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', 'All'],
                      ['timeline', 'Timeline'],
                      ['lore', 'Historical/Lore'],
                      ['setting', 'Setting'],
                      ['character', 'Characters'],
                      ['readability', 'Readability'],
                      ['pacing', 'Pacing'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDomainFilter(key)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors ${
                        domainFilter === key
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-white text-[#52525B] border-[#E4E4E7] hover:text-[#18181B]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredFindings.length === 0 ? (
                <div className="p-6 flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#18181B]">
                      No continuity, historical, or lore contradictions detected
                      {domainFilter !== 'all' ? ` in ${domainFilter}` : ''}.
                    </p>
                    <p className="text-xs text-[#52525B] mt-1">
                      All {report.ageAudit.checkedCharacters} characters,{' '}
                      {report.ageAudit.checkedEvents} chronological events,{' '}
                      {report.settingRows.length} station coordinates, and{' '}
                      {CHEKHOV_ARTIFACTS.length} Chekhov artifact arcs remain internally consistent
                      across Volumes I–III. Open the{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTab('canon')}
                        className="font-mono text-[#1D4ED8] hover:underline"
                      >
                        Canon Validation
                      </button>{' '}
                      tab to edit <span className="font-mono">CANON.md</span> live and test rule
                      detection.
                    </p>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#F1F1EE]">
                  {filteredFindings.map((f) => {
                    const triageState: FindingTriageStatus = findingTriage[f.id] ?? 'open';
                    const isClosed = triageState === 'resolved' || triageState === 'waived';
                    return (
                      <li
                        key={f.id}
                        className={`px-5 py-3.5 flex flex-wrap items-start justify-between gap-3 transition-opacity ${
                          isClosed ? 'opacity-65 bg-[#FAFAF9]' : ''
                        }`}
                      >
                        <div className="space-y-1 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${
                                f.severity === 'error'
                                  ? 'text-[#B91C1C]'
                                  : f.severity === 'warning'
                                  ? 'text-[#B45309]'
                                  : 'text-[#52525B]'
                              }`}
                            >
                              {f.severity}
                            </span>
                            <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
                            <span className="font-mono text-[10px] uppercase text-[#52525B]">
                              {f.domain}
                            </span>
                            <span
                              className={`text-xs font-semibold text-[#18181B] ${
                                isClosed ? 'line-through' : ''
                              }`}
                            >
                              {f.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] leading-relaxed">{f.message}</p>
                          <p className="font-mono text-[10px] text-[#71717A]">
                            Standard: {f.standardRef}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label className="sr-only" htmlFor={`triage-${f.id}`}>
                            Editorial triage status for {f.title}
                          </label>
                          <select
                            id={`triage-${f.id}`}
                            value={triageState}
                            onChange={(e) =>
                              setFindingTriage((prev) => ({
                                ...prev,
                                [f.id]: e.target.value as FindingTriageStatus,
                              }))
                            }
                            className={`px-2 py-1 text-[11px] font-mono rounded border focus:outline-none focus:border-[#1D4ED8] ${
                              triageState === 'resolved'
                                ? 'bg-[#ECFDF5] border-[#15803D]/30 text-[#15803D]'
                                : triageState === 'waived'
                                ? 'bg-[#F4F4F5] border-[#D4D4D8] text-[#52525B]'
                                : triageState === 'in-review'
                                ? 'bg-[#EFF6FF] border-[#1D4ED8]/30 text-[#1D4ED8]'
                                : 'bg-white border-[#D4D4D8] text-[#18181B]'
                            }`}
                          >
                            <option value="open">Open</option>
                            <option value="in-review">In Review</option>
                            <option value="resolved">Resolved</option>
                            <option value="waived">Waived</option>
                          </select>

                          {f.chapterId && (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToVolumeChapter(f.volume || report.activeVolume, f.chapterId!)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded transition-colors shrink-0"
                            >
                              <span>
                                Vol. {f.volume || report.activeVolume} {f.chapterId.toUpperCase()}
                              </span>
                              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Prioritized Narrative Improvement Suggestions */}
            <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                    Narrative Improvement Suggestions
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                  {report.suggestions.length} deterministic recommendations
                </span>
              </div>

              <div className="divide-y divide-[#F1F1EE]">
                {report.suggestions.map((sug) => (
                  <article
                    key={sug.id}
                    className="px-5 py-4 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-mono text-[10px] uppercase font-semibold ${
                            sug.priority === 'high'
                              ? 'text-[#B91C1C]'
                              : sug.priority === 'medium'
                              ? 'text-[#B45309]'
                              : 'text-[#1D4ED8]'
                          }`}
                        >
                          {sug.priority} priority
                        </span>
                        <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
                        <span className="font-mono text-[10px] uppercase text-[#71717A]">
                          {sug.category}
                        </span>
                        <h3 className="text-sm font-semibold text-[#18181B]">{sug.title}</h3>
                      </div>
                      <p className="text-xs text-[#18181B] leading-relaxed">
                        {sug.recommendation}
                      </p>
                      <p className="text-xs text-[#52525B] leading-relaxed">{sug.rationale}</p>
                      <p className="font-mono text-[10px] text-[#71717A]">
                        Gold Standard: {sug.standardCited}
                      </p>
                    </div>

                    {sug.chapterId && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToVolumeChapter(sug.volume || report.activeVolume, sug.chapterId!)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors shrink-0"
                      >
                        <span>Open {sug.chapterId.toUpperCase()}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* Optional Server-Side BYOK — Top 5 LLM Second Opinion */}
            <section
              aria-label="Optional BYOK LLM Editorial Review"
              className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                    <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                      Editorial Engine &amp; Optional Top-5 LLM BYOK
                    </h2>
                    <InfoTip
                      label="BYOK LLM configuration details"
                      content="Beuk - Valhalla runs 100% offline with zero AI keys by default. To enable an optional LLM second opinion, add GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, MISTRAL_API_KEY, or XAI_API_KEY in your server .env or platform Secrets."
                    />
                  </div>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Defaults to Deterministic Offline Mode (No AI). Keys stay strictly server-side
                    via environment secrets—never stored in the browser.
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                  {llmStatus.configuredCount} / 5 BYOK providers configured
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Provider Selector Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {/* Always-Available Offline Deterministic Mode */}
                  <Tooltip
                    content="Zero-AI deterministic engine: all audits, Recharts escalation, Canon validation, and exports run locally with zero external API calls"
                    side="top"
                    className="w-full"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEngine('offline');
                        setLlmError(null);
                      }}
                      className={`w-full text-left p-3 rounded-md border transition-colors ${
                        selectedEngine === 'offline'
                          ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                          : 'bg-[#F8F8F6] border-[#E4E4E7] hover:border-[#A1A1AA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#18181B]">
                          Deterministic Offline
                        </span>
                        <span className="font-mono text-[10px] uppercase font-semibold text-[#15803D]">
                          Active Default
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-[#52525B] mt-1">
                        No AI · Local Pure-TS Engine
                      </p>
                    </button>
                  </Tooltip>

                  {/* Top 5 BYOK Providers */}
                  {llmStatus.providers.map((provider) => {
                    const isSelected = selectedEngine === provider.id;
                    const needsReauth = provider.status === 'reauth_needed';
                    return (
                      <Tooltip
                        key={provider.id}
                        content={
                          needsReauth
                            ? `${provider.label} (${provider.defaultModel}) returned an authentication error. Verify ${provider.envVarName} in your server environment and retry.`
                            : provider.configured
                            ? `${provider.label} (${provider.defaultModel}) is configured server-side via ${provider.envVarName}. Select to run an optional editorial second opinion.`
                            : `Set ${provider.envVarName} in your server .env or platform Secrets to enable ${provider.label} (${provider.defaultModel}).`
                        }
                        side="top"
                        className="w-full"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEngine(provider.id);
                            setLlmError(null);
                          }}
                          className={`w-full text-left p-3 rounded-md border transition-colors ${
                            isSelected
                              ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                              : needsReauth
                              ? 'bg-[#FEF3C7]/40 border-[#D97706]/50 hover:border-[#D97706]'
                              : 'bg-white border-[#E4E4E7] hover:border-[#A1A1AA]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#18181B]">
                              {provider.label}
                            </span>
                            <span
                              className={`font-mono text-[10px] uppercase font-semibold ${
                                needsReauth
                                  ? 'text-[#B45309]'
                                  : provider.configured
                                  ? 'text-[#15803D]'
                                  : 'text-[#71717A]'
                              }`}
                            >
                              {needsReauth
                                ? 'Re-auth needed'
                                : provider.configured
                                ? 'Active'
                                : 'Server ENV'}
                            </span>
                          </div>
                          <p className="font-mono text-[10px] text-[#52525B] mt-1 truncate">
                            {provider.defaultModel} · {provider.envVarName}
                          </p>
                        </button>
                      </Tooltip>
                    );
                  })}
                </div>

                {/* Action Bar when a BYOK Provider is Selected */}
                {selectedEngine === 'offline' ? (
                  <p className="text-xs text-[#52525B] bg-[#F8F8F6] border border-[#E4E4E7] rounded px-3.5 py-2.5">
                    Running in <span className="font-semibold text-[#18181B]">Zero-AI Offline Mode</span>.
                    All continuity findings, Flesch-Kincaid scores, scene-by-scene pacing plateaus,
                    and Canon Validation diagnostics above are computed deterministically on your
                    device with zero API calls.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F1EE]">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <label htmlFor="byok-focus-select" className="text-[#52525B] font-medium">
                        Review Focus:
                      </label>
                      <select
                        id="byok-focus-select"
                        value={reviewFocus}
                        onChange={(e) =>
                          setReviewFocus(e.target.value as LlmReviewRequest['focus'])
                        }
                        className="px-2.5 py-1.5 text-xs text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] rounded-md"
                      >
                        <option value="overall">Overall Editorial Audit</option>
                        <option value="pacing">Pacing Plateaus &amp; Escalation</option>
                        <option value="canon">CANON.md &amp; Historical Lore</option>
                        <option value="continuity">Character &amp; Setting Continuity</option>
                        <option value="readability">Flesch-Kincaid &amp; Prose Rhythm</option>
                      </select>
                      {selectedProviderMeta && !selectedProviderMeta.configured && (
                        <span className="font-mono text-[11px] text-[#B45309]">
                          Configure {selectedProviderMeta.envVarName} in server .env / Secrets
                        </span>
                      )}
                    </div>

                    <Tooltip
                      content={
                        selectedProviderMeta?.configured
                          ? `Send a bounded audit summary to ${selectedProviderMeta.label} through the server proxy`
                          : `Set ${selectedProviderMeta?.envVarName} on the server first to activate this provider`
                      }
                      side="top"
                    >
                      <button
                        type="button"
                        disabled={isRunningReview || !selectedProviderMeta?.configured}
                        onClick={() => void handleRunByokReview()}
                        className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-45 rounded-md transition-colors"
                      >
                        {isRunningReview ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isRunningReview
                            ? 'Requesting BYOK Review…'
                            : `Run ${selectedProviderMeta?.label || 'BYOK'} Review`}
                        </span>
                      </button>
                    </Tooltip>
                  </div>
                )}

                {llmError && (
                  <p role="alert" className="text-xs text-[#B91C1C] font-medium">
                    {llmError}
                  </p>
                )}

                {llmReview && (
                  <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#52525B]">
                      <span className="font-semibold text-[#18181B]">
                        {llmReview.providerLabel} ({llmReview.model}) · Focus: {llmReview.focus}
                      </span>
                      <span>{new Date(llmReview.generatedAtIso).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-xs text-[#18181B] leading-relaxed whitespace-pre-wrap">
                      {llmReview.review}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            TAB 2: FLESCH-KINCAID & PROSE RHYTHM
           ================================================================ */}
        {activeTab === 'readability' && (
          <div className="space-y-6">
            <section className="bg-white border border-[#E4E4E7] rounded-md p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
                <div>
                  <h2 className="font-editorial text-lg font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                    <span>Flesch-Kincaid &amp; Multilingual Readability Scorecard</span>
                    <InfoTip
                      label="Flesch-Kincaid formula explanation"
                      content="Flesch Reading Ease = 206.835 − 1.015(words/sentences) − 84.6(syllables/words). Grade Level = 0.39(words/sentences) + 11.8(syllables/words) − 15.59, calibrated per language."
                    />
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Real-time lexical density, syllable complexity, and sentence cadence checked
                    under the Editorial Audit Agent ({activeReadability.scaleLabel}).
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Readability analysis scope"
                  className="inline-flex items-center p-0.5 bg-[#E6E6E2] rounded border border-[#D4D4D8]/80"
                >
                  <Tooltip content="Score all prose across the full active volume" side="bottom">
                    <button
                      type="button"
                      onClick={() => setReadabilityScope('manuscript')}
                      className={`px-3 py-1 text-xs font-medium rounded-xs transition-colors ${
                        readabilityScope === 'manuscript'
                          ? 'bg-white text-[#18181B] shadow-2xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      Full Volume ({doc.stats.totalWords.toLocaleString()} w)
                    </button>
                  </Tooltip>
                  <Tooltip content="Score only the currently open manuscript chapter or section" side="bottom">
                    <button
                      type="button"
                      onClick={() => setReadabilityScope('section')}
                      className={`px-3 py-1 text-xs font-medium rounded-xs transition-colors ${
                        readabilityScope === 'section'
                          ? 'bg-white text-[#18181B] shadow-2xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      Active Section ({activeSection.numberLabel})
                    </button>
                  </Tooltip>
                </div>
              </div>

              {/* Primary Readability Metrics Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-3.5">
                  <p className="text-[11px] font-medium text-[#52525B]">Reading Ease</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-1">
                    {activeReadability.readingEase.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">{activeReadability.bandLabel}</p>
                </div>

                <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-3.5">
                  <p className="text-[11px] font-medium text-[#52525B]">Grade Level</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#1D4ED8] mt-1">
                    {activeReadability.gradeLevel.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">
                    Target {report.proseRhythm.targetGradeRange[0]}–
                    {report.proseRhythm.targetGradeRange[1]}
                  </p>
                </div>

                <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-3.5">
                  <p className="text-[11px] font-medium text-[#52525B]">Avg Words / Sentence</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-1">
                    {activeReadability.avgWordsPerSentence.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">
                    Range {report.proseRhythm.sentenceLengthRange.min}–
                    {report.proseRhythm.sentenceLengthRange.max} w/s
                  </p>
                </div>

                <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-3.5">
                  <p className="text-[11px] font-medium text-[#52525B]">Avg Syllables / Word</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-1">
                    {activeReadability.avgSyllablesPerWord.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">
                    {activeReadability.wordsAnalyzed.toLocaleString()} words sampled
                  </p>
                </div>

                <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded-md p-3.5">
                  <p className="text-[11px] font-medium text-[#52525B]">Cliché &amp; Drift Audit</p>
                  <p
                    className={`font-mono text-2xl font-semibold tabular-nums mt-1 ${
                      report.proseRhythm.totalClicheCount === 0
                        ? 'text-[#15803D]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {report.proseRhythm.totalClicheCount}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">
                    Grade spread ±{report.proseRhythm.gradeSpread.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* Ease Meter with Gold-Standard Target Band */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#18181B]">
                    Reading Ease Scale (0 = Graduate Dense · 100 = Elementary)
                  </span>
                  <span className="font-mono text-[11px] text-[#52525B]">
                    Literary Thriller Gold Band: {report.proseRhythm.targetEaseRange[0]}–
                    {report.proseRhythm.targetEaseRange[1]}
                  </span>
                </div>
                <div className="relative h-2.5 w-full bg-[#F1F1EE] rounded-full overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 bg-[#DBEAFE]"
                    style={{
                      left: `${report.proseRhythm.targetEaseRange[0]}%`,
                      width: `${
                        report.proseRhythm.targetEaseRange[1] -
                        report.proseRhythm.targetEaseRange[0]
                      }%`,
                    }}
                  />
                  <div
                    className="relative h-full bg-[#18181B] transition-all duration-150"
                    style={{ width: `${easeFillPct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Chapter-by-Chapter Readability Drift Table */}
            <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <div>
                  <h3 className="font-editorial text-base font-semibold text-[#18181B]">
                    Per-Chapter Flesch-Kincaid &amp; Cadence Drift (Vol.{' '}
                    {doc.metadata.volumeRoman || report.activeVolume})
                  </h3>
                  <p className="text-xs text-[#52525B]">
                    Detects chapters where prose suddenly spikes in grade complexity or flattens in
                    rhythm.
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F8F6] border-b border-[#E4E4E7] text-[11px] font-medium text-[#52525B]">
                      <th className="py-2.5 px-4">Chapter</th>
                      <th className="py-2.5 px-3 text-right">Words</th>
                      <th className="py-2.5 px-3 text-right">Ease</th>
                      <th className="py-2.5 px-3 text-right">Grade</th>
                      <th className="py-2.5 px-3 text-right">Words/Sent</th>
                      <th className="py-2.5 px-3 text-right">Syl/Word</th>
                      <th className="py-2.5 px-4">Band &amp; Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F1EE] text-xs">
                    {report.chapterReadability.map((ch) => (
                      <tr key={ch.chapterId} className="hover:bg-[#F8F8F6]/70">
                        <td className="py-2.5 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToVolumeChapter(report.activeVolume, ch.chapterId)
                            }
                            className="text-left hover:text-[#1D4ED8] font-medium text-[#18181B]"
                          >
                            <span className="font-mono text-[#52525B] mr-2">{ch.numberLabel}</span>
                            {ch.title}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#52525B]">
                          {ch.wordCount.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#18181B]">
                          {ch.readingEase.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#1D4ED8]">
                          {ch.gradeLevel.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#52525B]">
                          {ch.avgWordsPerSentence.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#52525B]">
                          {ch.avgSyllablesPerWord.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`font-mono text-[10px] uppercase font-semibold ${
                              ch.driftStatus === 'on-target'
                                ? 'text-[#15803D]'
                                : ch.driftStatus === 'dense'
                                ? 'text-[#B45309]'
                                : 'text-[#1D4ED8]'
                            }`}
                          >
                            {ch.bandLabel} · {ch.driftStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            TAB 3: RECHARTS SCENE-BY-SCENE & CHAPTER CONFLICT ESCALATION
           ================================================================ */}
        {activeTab === 'escalation' && (
          <div className="space-y-6">
            <section className="bg-white border border-[#E4E4E7] rounded-md p-5 space-y-5">
              {/* Chart Header + Granularity & Act Filter Controls */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
                <div>
                  <h2 className="font-editorial text-lg font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                    <span>
                      Conflict Escalation Curve — Vol.{' '}
                      {doc.metadata.volumeRoman || report.activeVolume}
                    </span>
                    <InfoTip
                      label="Conflict escalation chart explanation"
                      content="Plots computed stakes tension (0–100) against the Freytag Three-Act benchmark. Shaded amber bands highlight pacing plateaus where tension flattens across consecutive beats."
                    />
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    {escalationGranularity === 'scene'
                      ? `Mapping ${chartSeries.length} structural scenes across chapters. Click any point to jump directly to that scene block.`
                      : `Mapping ${chartSeries.length} chapter tension averages against the Freytag benchmark.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Granularity Segmented Control */}
                  <div
                    role="group"
                    aria-label="Chart granularity"
                    className="inline-flex items-center p-0.5 bg-[#E6E6E2] rounded border border-[#D4D4D8]/80"
                  >
                    <Tooltip content="Plot individual structural scenes across every chapter to spot mid-chapter pacing plateaus" side="bottom">
                      <button
                        type="button"
                        onClick={() => setEscalationGranularity('scene')}
                        className={`px-3 py-1 text-xs font-medium rounded-xs whitespace-nowrap transition-colors ${
                          escalationGranularity === 'scene'
                            ? 'bg-white text-[#1D4ED8] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        Scene-by-Scene
                      </button>
                    </Tooltip>
                    <Tooltip content="Aggregate tension into 12 chapter-level milestones across the volume" side="bottom">
                      <button
                        type="button"
                        onClick={() => setEscalationGranularity('chapter')}
                        className={`px-3 py-1 text-xs font-medium rounded-xs whitespace-nowrap transition-colors ${
                          escalationGranularity === 'chapter'
                            ? 'bg-white text-[#1D4ED8] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        Chapter
                      </button>
                    </Tooltip>
                  </div>

                  {/* Act Scope Filter */}
                  <div
                    role="group"
                    aria-label="Act filter"
                    className="inline-flex items-center p-0.5 bg-[#F1F1EE] rounded border border-[#E4E4E7]"
                  >
                    {(
                      [
                        ['all', 'All Volume'],
                        [1, 'Act I'],
                        [2, 'Act II'],
                        [3, 'Act III'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => setEscalationActFilter(val)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-xs whitespace-nowrap transition-colors ${
                          escalationActFilter === val
                            ? 'bg-white text-[#18181B] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Legend Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[#18181B]">
                    <span className="w-3 h-0.5 bg-[#1D4ED8] inline-block" />
                    Actual Tension
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#52525B]">
                    <span className="w-3 h-0.5 border-t border-dashed border-[#71717A] inline-block" />
                    Freytag Benchmark
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#92400E]">
                    <span className="w-3 h-2.5 bg-[#FEF3C7] border border-[#D97706]/50 inline-block rounded-xs" />
                    Pacing Plateau Band ({activePlateaus.length})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                    <span className="w-2 h-2 rounded-full bg-[#15803D] inline-block" />
                    Climax Peak
                  </span>
                </div>
                <span className="text-[#52525B] tabular-nums">
                  Slope {report.conflictEscalation.escalationSlope >= 0 ? '+' : ''}
                  {report.conflictEscalation.escalationSlope} pts/ch · Act I→III{' '}
                  {report.conflictEscalation.actLiftPercent >= 0 ? '+' : ''}
                  {report.conflictEscalation.actLiftPercent}%
                </span>
              </div>

              {/* Responsive Recharts ComposedChart */}
              <div className="w-full h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={chartSeries}
                    margin={{ top: 14, right: 18, left: -12, bottom: 8 }}
                    onClick={(state) => {
                      const activeLabel = state?.activeLabel;
                      if (!activeLabel) return;
                      const match = chartSeries.find((d) => d.xLabel === String(activeLabel));
                      if (match) {
                        onJumpToVolumeChapter(report.activeVolume, match.chapterId, match.blockId);
                      }
                    }}
                  >
                    <defs>
                      <linearGradient id="tensionAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid stroke="#E4E4E7" strokeDasharray="2 2" vertical={false} />

                    <XAxis
                      dataKey="xLabel"
                      tick={{ fontSize: 10, fill: '#52525B', fontFamily: 'monospace' }}
                      tickLine={false}
                      axisLine={{ stroke: '#D4D4D8' }}
                      interval={escalationGranularity === 'scene' && chartSeries.length > 24 ? 2 : 0}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tick={{ fontSize: 10, fill: '#71717A', fontFamily: 'monospace' }}
                      tickLine={false}
                      axisLine={false}
                    />

                    <RechartsTooltip
                      content={
                        <EscalationChartTooltip
                          plateausById={plateausById}
                          granularity={escalationGranularity}
                        />
                      }
                    />

                    {/* Shaded Amber Pacing Plateau Bands */}
                    {activePlateaus.map((span) => (
                      <ReferenceArea
                        key={span.id}
                        x1={span.startLabel}
                        x2={span.endLabel}
                        y1={0}
                        y2={100}
                        fill="#FEF3C7"
                        fillOpacity={0.65}
                        stroke="#D97706"
                        strokeOpacity={0.4}
                        strokeDasharray="3 3"
                      />
                    ))}

                    {/* Vertical Act Transition Markers */}
                    {act2StartLabel && (
                      <ReferenceLine
                        x={act2StartLabel}
                        stroke="#A1A1AA"
                        strokeDasharray="4 4"
                        label={{
                          value: 'ACT II',
                          position: 'insideTopRight',
                          fontSize: 9,
                          fill: '#71717A',
                          fontFamily: 'monospace',
                        }}
                      />
                    )}
                    {act3StartLabel && (
                      <ReferenceLine
                        x={act3StartLabel}
                        stroke="#A1A1AA"
                        strokeDasharray="4 4"
                        label={{
                          value: 'ACT III',
                          position: 'insideTopRight',
                          fontSize: 9,
                          fill: '#71717A',
                          fontFamily: 'monospace',
                        }}
                      />
                    )}

                    {/* Dashed Freytag Gold-Standard Target Curve */}
                    <Line
                      type="monotone"
                      dataKey="targetScore"
                      name="Freytag Target"
                      stroke="#71717A"
                      strokeWidth={1.5}
                      strokeDasharray="5 4"
                      dot={false}
                      activeDot={{ r: 3.5, fill: '#71717A' }}
                      isAnimationActive={false}
                    />

                    {/* Actual Scene/Chapter Tension Area + Line */}
                    <Area
                      type="monotone"
                      dataKey="tensionScore"
                      name="Tension Score"
                      stroke="#1D4ED8"
                      strokeWidth={2.2}
                      fill="url(#tensionAreaGrad)"
                      isAnimationActive={false}
                      dot={(props) => {
                        const { cx, cy, payload } = props as {
                          cx?: number;
                          cy?: number;
                          payload?: ChartDatum;
                        };
                        if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) {
                          return <g key="empty" />;
                        }
                        const fill =
                          payload.pacingFlag === 'peak'
                            ? '#15803D'
                            : payload.inPlateau || payload.pacingFlag === 'valley'
                            ? '#D97706'
                            : '#1D4ED8';
                        const r =
                          payload.pacingFlag === 'peak'
                            ? 5
                            : escalationGranularity === 'scene'
                            ? 3.2
                            : 4;
                        return (
                          <circle
                            key={payload.key}
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill={fill}
                            stroke="#FFFFFF"
                            strokeWidth={1.2}
                            className="cursor-pointer"
                          />
                        );
                      }}
                      activeDot={{
                        r: 5.5,
                        fill: '#1D4ED8',
                        stroke: '#FFFFFF',
                        strokeWidth: 2,
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Pacing Plateau Diagnostics Strip */}
              <div className="pt-4 border-t border-[#E4E4E7] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                    <span>Detected Pacing Plateaus ({escalationGranularity === 'scene' ? 'Scene-by-Scene' : 'Chapter'})</span>
                    <InfoTip
                      label="Pacing plateau heuristic"
                      content="Flags runs of 3+ consecutive scenes (or 2+ chapters) where tension varies within ±3 points below climax (80) or trails ≥8 points beneath the Freytag benchmark."
                    />
                  </h3>
                  <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                    {activePlateaus.length} flagged in current view
                  </span>
                </div>

                {activePlateaus.length === 0 ? (
                  <div className="bg-[#F8F8F6] border border-[#E4E4E7] rounded px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      No stagnant pacing plateaus detected in this scope—tension climbs cleanly
                      without sustained flat stretches.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activePlateaus.map((span) => (
                      <div
                        key={span.id}
                        className="bg-[#FEF3C7]/45 border border-[#D97706]/35 rounded-md p-3.5 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#92400E]">
                              {span.startLabel} → {span.endLabel} ({span.chapterRange})
                            </span>
                            <span className="font-mono text-[10px] uppercase text-[#B45309]">
                              {span.beatCount} {span.granularity}s · avg {span.avgTension} · Δ≤
                              {span.maxDelta}
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] leading-relaxed">
                            {span.editorialAdvice}
                          </p>
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToVolumeChapter(
                                report.activeVolume,
                                span.firstChapterId,
                                span.firstBlockId
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] hover:underline"
                          >
                            <span>Inspect Opening Scene</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Act Averages & Trilogy Sequel Escalation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#F1F1EE]">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#18181B]">
                    Three-Act Tension Progression (Active Volume)
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Act I (Ch I–IV)', val: report.conflictEscalation.actAverages.act1 },
                      {
                        label: 'Act II (Ch V–VIII)',
                        val: report.conflictEscalation.actAverages.act2,
                      },
                      {
                        label: 'Act III (Ch IX–XII)',
                        val: report.conflictEscalation.actAverages.act3,
                      },
                    ].map((a) => (
                      <div
                        key={a.label}
                        className="bg-[#F8F8F6] border border-[#E4E4E7] rounded p-2.5"
                      >
                        <p className="text-[10px] text-[#52525B]">{a.label}</p>
                        <p className="font-mono text-base font-semibold tabular-nums text-[#18181B] mt-0.5">
                          {a.val.toFixed(1)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#18181B]">
                      Cross-Sequel Trilogy Escalation (Vol I → III)
                    </h3>
                    <span className="font-mono text-[11px] text-[#15803D] tabular-nums">
                      {report.conflictEscalation.trilogyEscalationDelta >= 0 ? '+' : ''}
                      {report.conflictEscalation.trilogyEscalationDelta} pts Vol I→III
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {report.conflictEscalation.trilogyCurve.map((v) => (
                      <div
                        key={v.volume}
                        className={`border rounded p-2.5 ${
                          v.volume === report.activeVolume
                            ? 'bg-[#EFF6FF] border-[#1D4ED8]/40'
                            : 'bg-[#F8F8F6] border-[#E4E4E7]'
                        }`}
                      >
                        <p className="font-mono text-[10px] text-[#52525B]">Vol. {v.roman}</p>
                        <p className="font-mono text-base font-semibold tabular-nums text-[#18181B] mt-0.5">
                          {v.avgTension}
                          <span className="text-[10px] font-normal text-[#71717A]"> avg</span>
                        </p>
                        <p className="font-mono text-[10px] text-[#52525B] tabular-nums">
                          Peak {v.peakTension} · +{v.escalationSlope}/ch
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Scene / Chapter Breakdown Table */}
            <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <h3 className="font-editorial text-base font-semibold text-[#18181B]">
                  {escalationGranularity === 'scene'
                    ? 'Scene-by-Scene Tension & Plateau Breakdown'
                    : 'Chapter-by-Chapter Escalation Breakdown'}
                </h3>
                <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                  {chartSeries.length} rows
                </span>
              </div>
              <div className="overflow-x-auto max-h-[420px] overflow-y-auto manuscript-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#F8F8F6] z-10">
                    <tr className="border-b border-[#E4E4E7] text-[11px] font-medium text-[#52525B]">
                      <th className="py-2.5 px-4">
                        {escalationGranularity === 'scene' ? 'Scene' : 'Chapter'}
                      </th>
                      <th className="py-2.5 px-3 text-right">Tension</th>
                      <th className="py-2.5 px-3 text-right">Freytag</th>
                      <th className="py-2.5 px-3 text-right">Delta</th>
                      <th className="py-2.5 px-3 text-center">State</th>
                      <th className="py-2.5 px-4">Primary Drivers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F1EE]">
                    {chartSeries.map((pt) => (
                      <tr
                        key={pt.key}
                        className={
                          pt.inPlateau
                            ? 'bg-[#FEF3C7]/35 hover:bg-[#FEF3C7]/60'
                            : 'hover:bg-[#F8F8F6]/70'
                        }
                      >
                        <td className="py-2 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToVolumeChapter(report.activeVolume, pt.chapterId, pt.blockId)
                            }
                            className="font-medium text-[#18181B] hover:text-[#1D4ED8] text-left"
                          >
                            <span className="font-mono text-[#52525B] mr-2">
                              {escalationGranularity === 'scene' ? pt.xLabel : `Ch. ${pt.xLabel}`}
                            </span>
                            {pt.title}
                          </button>
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#18181B]">
                          {pt.tensionScore}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-[#71717A]">
                          {pt.targetScore}
                        </td>
                        <td
                          className={`py-2 px-3 text-right font-mono tabular-nums ${
                            pt.deltaFromPrev > 0
                              ? 'text-[#15803D]'
                              : pt.deltaFromPrev < 0
                              ? 'text-[#B45309]'
                              : 'text-[#71717A]'
                          }`}
                        >
                          {pt.deltaFromPrev > 0 ? `+${pt.deltaFromPrev}` : pt.deltaFromPrev}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span
                            className={`font-mono text-[10px] uppercase font-semibold ${
                              pt.pacingFlag === 'peak'
                                ? 'text-[#15803D]'
                                : pt.inPlateau || pt.pacingFlag === 'valley'
                                ? 'text-[#B45309]'
                                : pt.pacingFlag === 'rising'
                                ? 'text-[#1D4ED8]'
                                : 'text-[#52525B]'
                            }`}
                          >
                            {pt.inPlateau ? 'plateau' : pt.pacingFlag}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-[#52525B]">
                          {pt.stakesDrivers.join(' · ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            TAB 4: DEDICATED CANON VALIDATION TAB WITH LIVE EDITOR
           ================================================================ */}
        {activeTab === 'canon' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Live CANON.md Editor */}
              <section
                aria-label="Live CANON.md Editor"
                className="lg:col-span-6 bg-white border border-[#E4E4E7] rounded-md overflow-hidden flex flex-col"
              >
                <div className="px-4 py-3 bg-[#F1F1EE] border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <FileCode2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span className="font-mono font-semibold text-[#18181B]">CANON.md</span>
                    <span
                      className={`font-mono text-[10px] uppercase font-semibold ${
                        isModifiedCanon ? 'text-[#B45309]' : 'text-[#15803D]'
                      }`}
                    >
                      {isModifiedCanon ? 'Modified' : 'Canonical'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Tooltip content="Import a local CANON.md or .txt file from disk" side="bottom">
                      <button
                        type="button"
                        onClick={() => canonInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE]"
                      >
                        <Upload className="w-3 h-3" aria-hidden="true" />
                        <span>Import .md</span>
                      </button>
                    </Tooltip>

                    <Tooltip content="Copy current CANON.md source to clipboard" side="bottom">
                      <button
                        type="button"
                        onClick={() => void handleCopyCanon()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#18181B] bg-white border border-[#D4D4D8] rounded hover:border-[#1D4ED8]"
                      >
                        {copiedCanon ? (
                          <Check className="w-3 h-3 text-[#15803D]" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{copiedCanon ? 'Copied' : 'Copy'}</span>
                      </button>
                    </Tooltip>

                    <Tooltip content="Download current CANON.md file locally" side="bottom">
                      <button
                        type="button"
                        onClick={handleDownloadCanon}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#18181B] bg-white border border-[#D4D4D8] rounded hover:border-[#1D4ED8]"
                      >
                        <Download className="w-3 h-3" aria-hidden="true" />
                        <span>Export</span>
                      </button>
                    </Tooltip>

                    {isModifiedCanon && (
                      <Tooltip content="Restore the verified canonical CANON.md baseline" side="bottom">
                        <button
                          type="button"
                          onClick={() => onChangeCanonMarkdown(DEFAULT_CANON_MD)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#B91C1C] bg-white border border-[#FCA5A5] rounded hover:bg-[#FEF2F2]"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      </Tooltip>
                    )}
                  </div>
                </div>

                <div className="px-4 py-2 bg-[#F8F8F6] border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#52525B] tabular-nums">
                  <span>
                    {report.canonValidation.lineCount} lines ·{' '}
                    {report.canonValidation.characterCount} characters ·{' '}
                    {report.canonValidation.eventCount} events
                  </span>
                  <span>Live validation active</span>
                </div>

                <textarea
                  value={canonMarkdown}
                  onChange={(e) => onChangeCanonMarkdown(e.target.value)}
                  spellCheck={false}
                  aria-label="Live CANON.md editor"
                  className="w-full h-[540px] p-4 font-mono text-xs leading-relaxed text-[#18181B] bg-white focus:outline-none resize-y"
                />
              </section>

              {/* Right Column: Structured 5-Bucket Validation Scorecard */}
              <section
                aria-label="Canon Validation Scorecard"
                className="lg:col-span-6 space-y-4"
              >
                {/* Status & Severity Filter Bar */}
                <div className="bg-white border border-[#E4E4E7] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {report.canonValidation.isValid &&
                    report.canonValidation.totalWarnings === 0 ? (
                      <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 ${
                          report.canonValidation.totalErrors > 0
                            ? 'text-[#B91C1C]'
                            : 'text-[#B45309]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                        {report.canonValidation.isValid &&
                        report.canonValidation.totalWarnings === 0
                          ? 'Canon Database Validated'
                          : `${report.canonValidation.totalErrors} Error${
                              report.canonValidation.totalErrors === 1 ? '' : 's'
                            } · ${report.canonValidation.totalWarnings} Warning${
                              report.canonValidation.totalWarnings === 1 ? '' : 's'
                            }`}
                      </h2>
                      <p className="text-[11px] text-[#52525B]">
                        Edit any date, age, station code, or historical term on the left to test
                        instant rule verification.
                      </p>
                    </div>
                  </div>

                  <div
                    role="group"
                    aria-label="Filter canon issues by severity"
                    className="inline-flex items-center p-0.5 bg-[#F1F1EE] rounded border border-[#E4E4E7]"
                  >
                    {(
                      [
                        ['all', 'All'],
                        ['error', 'Errors'],
                        ['warning', 'Warnings'],
                      ] as const
                    ).map(([sev, label]) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setCanonSeverityFilter(sev)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-xs transition-colors ${
                          canonSeverityFilter === sev
                            ? 'bg-white text-[#18181B] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Five Categorized Validation Buckets */}
                <div className="space-y-3">
                  {report.canonValidation.buckets.map((bucket) => {
                    const visibleFindings = bucket.findings.filter((f) => {
                      if (canonSeverityFilter === 'all') return true;
                      return f.severity === canonSeverityFilter;
                    });

                    return (
                      <article
                        key={bucket.id}
                        className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden"
                      >
                        <div className="px-4 py-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-xs font-semibold text-[#18181B]">
                                {bucket.title}
                              </h3>
                              <InfoTip
                                label={`${bucket.title} details`}
                                content={`${bucket.description} Reference: ${bucket.standardRef}.`}
                              />
                            </div>
                            <p className="text-[11px] text-[#52525B] mt-0.5 leading-snug">
                              {bucket.description}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <span
                              className={`font-mono text-[10px] uppercase font-semibold ${
                                bucket.status === 'pass'
                                  ? 'text-[#15803D]'
                                  : bucket.status === 'warn'
                                  ? 'text-[#B45309]'
                                  : 'text-[#B91C1C]'
                              }`}
                            >
                              {bucket.status === 'pass'
                                ? 'PASS'
                                : `${bucket.errorCount}E · ${bucket.warningCount}W`}
                            </span>
                            <p className="font-mono text-[10px] text-[#71717A] tabular-nums">
                              {bucket.checkedCount} checked
                            </p>
                          </div>
                        </div>

                        {visibleFindings.length > 0 && (
                          <ul className="border-t border-[#F1F1EE] divide-y divide-[#F1F1EE] bg-[#F8F8F6]/60">
                            {visibleFindings.map((f) => (
                              <li
                                key={f.id}
                                className="px-4 py-2.5 flex items-start justify-between gap-3"
                              >
                                <div className="space-y-0.5 min-w-0">
                                  <p className="text-xs font-medium text-[#18181B]">
                                    <span
                                      className={`font-mono text-[10px] uppercase mr-1.5 ${
                                        f.severity === 'error'
                                          ? 'text-[#B91C1C]'
                                          : 'text-[#B45309]'
                                      }`}
                                    >
                                      [{f.severity}]
                                    </span>
                                    {f.title}
                                  </p>
                                  <p className="text-[11px] text-[#52525B] leading-relaxed">
                                    {f.message}
                                  </p>
                                </div>
                                {f.chapterId && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onJumpToVolumeChapter(
                                        f.volume || report.activeVolume,
                                        f.chapterId!
                                      )
                                    }
                                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                                  >
                                    <span>{f.chapterId.toUpperCase()}</span>
                                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 5: CHARACTERS, SETTING & LORE DATABASE CONSISTENCY
           ================================================================ */}
        {activeTab === 'continuity' && (
          <div className="space-y-6">
            {/* Character Development & Anti-Reset Continuity */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-editorial text-lg font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                  <span>Character Development &amp; Anti-Reset Continuity (Vols I–III)</span>
                  <InfoTip
                    label="Anti-reset moral arc explanation"
                    content="Verifies that physical injuries, behavioral tells, burned aliases, and moral compromises carry forward across sequels without convenient resets."
                  />
                </h2>
                <span className="font-mono text-xs text-[#52525B]">
                  {report.characterAudits.length} canonical characters audited
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.characterAudits.map((ch) => (
                  <article
                    key={ch.id}
                    className="bg-white border border-[#E4E4E7] rounded-md p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-editorial text-base font-semibold text-[#18181B]">
                          {ch.name}
                        </h3>
                        <p className="text-xs text-[#52525B]">
                          {ch.role} · Born <span className="font-mono">{ch.birthDate}</span>
                          {ch.ageAtSeriesStart !== null && (
                            <span> (Age {ch.ageAtSeriesStart} in Vol. I)</span>
                          )}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          ch.continuityScore >= 90
                            ? 'text-[#15803D]'
                            : ch.continuityScore >= 70
                            ? 'text-[#B45309]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {ch.continuityScore}/100
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#52525B]">
                      <span>Vols {ch.volumesPresent.join(', ') || 'None'}</span>
                      <span aria-hidden="true">·</span>
                      <span className={ch.tellConsistent ? 'text-[#15803D]' : 'text-[#B45309]'}>
                        Tell: {ch.tellConsistent ? 'Consistent' : 'Check'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={ch.woundCarryoverVerified ? 'text-[#15803D]' : 'text-[#B45309]'}
                      >
                        Wounds: {ch.woundCarryoverVerified ? 'Carried' : 'Review'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={ch.moralArcAntiReset ? 'text-[#15803D]' : 'text-[#B45309]'}>
                        Anti-Reset: {ch.moralArcAntiReset ? 'Verified' : 'Review'}
                      </span>
                    </div>

                    <p className="text-xs text-[#52525B] leading-relaxed">
                      <span className="font-medium text-[#18181B]">Tell:</span> {ch.tellSummary}
                    </p>
                    <p className="text-xs text-[#52525B] leading-relaxed">
                      <span className="font-medium text-[#18181B]">Arc:</span> {ch.arcSummary}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Setting & Station Geography Consistency Table */}
            <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <div>
                  <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                    Setting &amp; Cartographic Station Consistency
                  </h2>
                  <p className="text-xs text-[#52525B]">
                    Verifies every railway, harbor, and archive station code across CANON.md and
                    active manuscript chapter datelines.
                  </p>
                </div>
                <span className="font-mono text-xs text-[#52525B]">
                  {report.settingRows.length} stations
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8F8F6] border-b border-[#E4E4E7] text-[11px] font-medium text-[#52525B]">
                      <th className="py-2.5 px-4">Station</th>
                      <th className="py-2.5 px-3">Canonical City</th>
                      <th className="py-2.5 px-3">Region</th>
                      <th className="py-2.5 px-3 text-right">CANON</th>
                      <th className="py-2.5 px-3 text-right">Active MS</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-4">Audit Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F1EE]">
                    {report.settingRows.map((row) => (
                      <tr key={row.stationCode}>
                        <td className="py-2 px-4 font-mono font-semibold text-[#18181B]">
                          {row.stationCode}
                        </td>
                        <td className="py-2 px-3 text-[#18181B]">{row.canonicalCity}</td>
                        <td className="py-2 px-3 text-[#52525B]">{row.expectedRegion}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-[#52525B]">
                          {row.occurrencesInCanon}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-[#52525B]">
                          {row.occurrencesInManuscript}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`font-mono text-[10px] uppercase font-semibold ${
                              row.status === 'consistent'
                                ? 'text-[#15803D]'
                                : row.status === 'warning'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-[#52525B]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            TAB 6: EDITORIAL GOLD STANDARDS & WRITING RUBRIC
           ================================================================ */}
        {activeTab === 'standards' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#18181B]">
                  Gold-Standard Editorial &amp; Series Writing Rubric
                </h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Live automated evaluation against Flesch-Kincaid, Freytag Three-Act Escalation,
                  Chicago Manual of Style (18th ed.), and the Series Writer’s Editorial Guidebook.
                </p>
              </div>
              <span className="font-mono text-xs text-[#15803D]">
                {passedStandards} / {report.goldStandards.length} Passing
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.goldStandards.map((std) => (
                <article
                  key={std.id}
                  className="bg-white border border-[#E4E4E7] rounded-md p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#71717A]">
                        {std.category}
                      </span>
                      <h3 className="font-editorial text-sm font-semibold text-[#18181B]">
                        {std.name}
                      </h3>
                      <p className="text-[11px] text-[#52525B]">{std.framework}</p>
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase font-semibold shrink-0 ${
                        std.status === 'pass'
                          ? 'text-[#15803D]'
                          : std.status === 'warn'
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {std.status}
                    </span>
                  </div>

                  <div className="bg-[#F8F8F6] border border-[#F1F1EE] rounded px-3 py-2 space-y-1">
                    <p className="font-mono text-[11px] text-[#18181B] flex items-center gap-1.5">
                      <Activity className="w-3 h-3 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                      <span>{std.metricSummary}</span>
                    </p>
                    <p className="text-[11px] text-[#52525B]">
                      <span className="font-medium">Benchmark:</span> {std.benchmark}
                    </p>
                  </div>

                  <p className="text-xs text-[#52525B] leading-relaxed">{std.guidance}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================
            DEDICATED CHARACTER DEPTH CHECKER TAB (6D RADAR + RELATIONSHIPS + KNOWLEDGE MATRIX)
           ================================================================ */}
        {activeTab === 'character-depth' && (
          <CharacterDepthPanel
            depthReport={boardDossier.characterDepth}
            activeVolume={report.activeVolume}
            onJumpToVolumeChapter={onJumpToVolumeChapter}
          />
        )}
      </div>
    </div>
  );
}
