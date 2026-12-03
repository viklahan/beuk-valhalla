import { Download, Loader2 } from 'lucide-react';
import {
  DEFAULT_LLM_PROVIDERS,
  type LlmOverallStatus,
  type LlmProviderConnectionStatus,
  type LlmProvidersResponse,
} from '../lib/apiClient';
import { Tooltip } from './Tooltip';

export type WorkspaceView =
  | 'preview'
  | 'ereaders'
  | 'series'
  | 'timeline'
  | 'audit'
  | 'saas'
  | 'parity'
  | 'matrix'
  | 'inspector';

interface TopBarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onDownloadSuite: () => void;
  downloadLabel: string;
  isExporting: boolean;
  llmStatus?: LlmProvidersResponse;
}

const NAV_ITEMS: { id: WorkspaceView; label: string; tip: string }[] = [
  { id: 'preview', label: 'Preview', tip: 'Typeset manuscript reader with ruler, baseline grid, and Read Aloud' },
  { id: 'ereaders', label: 'eReaders', tip: 'Open all 9 target eReaders (Kindle Previewer 4.0.5, Apple Books, Kobo, NOOK, Google Play, reMarkable, PocketBook, Tolino, Thorium) with live publishing checks' },
  { id: 'series', label: 'Series', tip: 'Trilogy overview, cast continuity, Chekhov artifacts, and volume handoffs' },
  { id: 'timeline', label: 'Timeline', tip: '1908–1963 One-Clock chronology and character age-math audit parsed from CANON.md' },
  { id: 'audit', label: 'Editorial Board', tip: 'Deterministic Continuity Editor, 6D Character Depth Checker, Readability, Escalation & Canon Validation' },
  { id: 'saas', label: 'API & BYOK', tip: 'Central BYOK LLM vault (Top 5) & BEUK STUDIO SaaS REST API v1 gateway with live tester' },
  { id: 'parity', label: 'Parity', tip: 'Side-by-side layout and pagination parity inspection across export formats' },
  { id: 'matrix', label: 'Matrix', tip: 'Cross-format feature support matrix across RTF, DOCX, ODT, HTML, MD, TXT & EPUB' },
  { id: 'inspector', label: 'Inspector', tip: 'Inspect raw emitted markup and binary structure for the active chapter' },
];

const OVERALL_STATUS_META: Record<
  LlmOverallStatus,
  {
    dotClass: string;
    badgeTextClass: string;
    headingLabel: string;
  }
> = {
  active: {
    dotClass: 'bg-[#15803D]',
    badgeTextClass: 'text-[#86EFAC]',
    headingLabel: 'Active',
  },
  reauth_needed: {
    dotClass: 'bg-[#D97706]',
    badgeTextClass: 'text-[#FCD34D]',
    headingLabel: 'Re-auth needed',
  },
  offline: {
    dotClass: 'bg-[#71717A]',
    badgeTextClass: 'text-[#D4D4D8]',
    headingLabel: 'Zero-AI Offline',
  },
};

const PROVIDER_STATUS_LABEL: Record<
  LlmProviderConnectionStatus,
  { label: string; colorClass: string }
> = {
  active: { label: 'Active', colorClass: 'text-[#86EFAC]' },
  reauth_needed: { label: 'Re-auth', colorClass: 'text-[#FCD34D]' },
  unconfigured: { label: 'Not set', colorClass: 'text-[#A1A1AA]' },
};

export function TopBar({
  activeView,
  onSelectView,
  onDownloadSuite,
  downloadLabel,
  isExporting,
  llmStatus = DEFAULT_LLM_PROVIDERS,
}: TopBarProps) {
  const statusMeta = OVERALL_STATUS_META[llmStatus.overallStatus] ?? OVERALL_STATUS_META.offline;
  const geminiConfigured = llmStatus.providers.some(
    (provider) => provider.id === 'gemini' && provider.configured
  );

  const shortStatusLabel =
    llmStatus.overallStatus === 'reauth_needed'
      ? 'Re-auth needed'
      : llmStatus.overallStatus === 'active'
      ? `Active · ${llmStatus.configuredCount}/${llmStatus.providers.length}`
      : 'Offline · No AI';

  const llmTooltipContent = (
    <span className="block w-[276px] space-y-2">
      <span className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/15">
        <span className="font-semibold text-white">BYOK LLM Connection</span>
        <span className={`font-mono text-[10px] font-semibold uppercase ${statusMeta.badgeTextClass}`}>
          {statusMeta.headingLabel}
        </span>
      </span>

      <span className="block space-y-1">
        {llmStatus.providers.map((provider) => {
          const pMeta = PROVIDER_STATUS_LABEL[provider.status] ?? PROVIDER_STATUS_LABEL.unconfigured;
          return (
            <span
              key={provider.id}
              className="flex items-baseline justify-between gap-2 text-[10px] leading-snug"
            >
              <span className="min-w-0 truncate">
                <span className="font-medium text-white">{provider.label}</span>
                <span className="font-mono text-[#A1A1AA]"> · {provider.defaultModel}</span>
              </span>
              <span className={`font-mono shrink-0 uppercase ${pMeta.colorClass}`}>
                {pMeta.label}
              </span>
            </span>
          );
        })}
      </span>

      {geminiConfigured && llmStatus.ttsModel && (
        <span className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/15 text-[10px]">
          <span className="text-[#D4D4D8]">Cloud TTS Model</span>
          <span className="font-mono text-white">{llmStatus.ttsModel}</span>
        </span>
      )}

      <span className="block pt-1.5 border-t border-white/15 text-[10px] text-[#A1A1AA]">
        {llmStatus.overallStatus === 'reauth_needed'
          ? 'Verify server API key / token secrets. Click to open Central BYOK & SaaS API Hub.'
          : '100% Zero-AI offline ready. Click to open Central BYOK & BEUK STUDIO API Hub.'}
      </span>
    </span>
  );

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E4E4E7] px-6 flex items-center justify-between gap-6">
      {/* Zone 1: Single text element wordmark */}
      <Tooltip content="Return to Manuscript Preview (100% Zero-AI Offline Studio)" side="bottom">
        <button
          type="button"
          onClick={() => onSelectView('preview')}
          className="font-editorial text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          Beuk - Valhalla
        </button>
      </Tooltip>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav aria-label="Workspace views" className="flex items-center gap-5">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <Tooltip key={item.id} content={item.tip} side="bottom">
              <button
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                  isActive
                    ? 'text-[#18181B]'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
                {isActive && (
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

      {/* Zone 3: BYOK LLM status indicator + Primary Download action */}
      <div className="flex items-center gap-3 shrink-0">
        <Tooltip
          content={llmTooltipContent}
          side="bottom"
          align="end"
          maxWidthClass="max-w-[320px]"
        >
          <button
            type="button"
            onClick={() => onSelectView('saas')}
            aria-label={`BYOK LLM provider status: ${statusMeta.headingLabel} (${llmStatus.configuredCount} of ${llmStatus.providers.length} configured)`}
            className={`inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              llmStatus.overallStatus === 'reauth_needed'
                ? 'bg-[#FEF3C7]/60 border-[#D97706]/40 text-[#92400E] hover:border-[#D97706]'
                : 'bg-[#F8F8F6] border-[#E4E4E7] text-[#18181B] hover:border-[#A1A1AA]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}`}
            />
            <span className="font-mono text-[11px] tabular-nums">{shortStatusLabel}</span>
          </button>
        </Tooltip>

        <Tooltip
          content="Compile and download the selected volumes and publishing formats locally as a ZIP archive (works 100% offline)"
          side="bottom"
          align="end"
        >
          <button
            type="button"
            onClick={onDownloadSuite}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isExporting ? 'Compiling Suite…' : downloadLabel}</span>
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
