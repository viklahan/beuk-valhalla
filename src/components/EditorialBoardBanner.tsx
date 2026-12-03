import { AlertTriangle, CheckCircle2, Download, FileJson, ShieldCheck } from 'lucide-react';
import type { EditorialBoardDossier } from '../engine/editorialBoardEngine';
import { Tooltip } from './Tooltip';

interface EditorialBoardBannerProps {
  dossier: EditorialBoardDossier;
  onSelectGate?: (gateId: string) => void;
}

function triggerLocalDownload(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

export function EditorialBoardBanner({ dossier, onSelectGate }: EditorialBoardBannerProps) {
  const verdictStyles =
    dossier.verdict === 'approved-for-typesetting'
      ? {
          border: 'border-[#15803D]/35',
          badgeBg: 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]/25',
          Icon: ShieldCheck,
        }
      : dossier.verdict === 'conditional-revision'
      ? {
          border: 'border-[#D97706]/35',
          badgeBg: 'bg-[#FEF3C7]/70 text-[#92400E] border-[#D97706]/30',
          Icon: AlertTriangle,
        }
      : {
          border: 'border-[#DC2626]/35',
          badgeBg: 'bg-[#FEF2F2] text-[#B91C1C] border-[#DC2626]/30',
          Icon: AlertTriangle,
        };

  const VerdictIcon = verdictStyles.Icon;

  return (
    <section
      aria-label="Editorial Board Production Sign-Off Dossier"
      className={`bg-white border ${verdictStyles.border} rounded-md overflow-hidden`}
    >
      <div className="px-5 py-4 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <VerdictIcon
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              dossier.verdict === 'approved-for-typesetting'
                ? 'text-[#15803D]'
                : dossier.verdict === 'conditional-revision'
                ? 'text-[#B45309]'
                : 'text-[#B91C1C]'
            }`}
            aria-hidden="true"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-base font-semibold text-[#18181B]">
                Editorial Board Sign-Off Dossier
              </h2>
              <span
                className={`font-mono text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${verdictStyles.badgeBg}`}
              >
                {dossier.verdictLabel}
              </span>
            </div>
            <p className="text-xs text-[#52525B] mt-0.5">
              Composite Board Score:{' '}
              <strong className="font-mono text-[#18181B]">{dossier.compositeScore}/100</strong> ·
              6 deterministic editorial gates evaluated offline (also accessible via{' '}
              <code className="font-mono text-[#1D4ED8]">POST /api/v1/editorial/audit</code>).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Tooltip content="Export the complete Editorial Board sign-off dossier as a Markdown report" side="bottom">
            <button
              type="button"
              onClick={() =>
                triggerLocalDownload(
                  dossier.boardSummaryMarkdown,
                  `editorial-board-dossier-vol${dossier.volumeNumber}.md`,
                  'text/markdown;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F8F8F6] hover:bg-[#F1F1EE] border border-[#D4D4D8] text-[#18181B] rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Board Dossier (.md)</span>
            </button>
          </Tooltip>
          <Tooltip content="Export the structured Editorial Board JSON payload (same schema returned to BEUK STUDIO)" side="bottom">
            <button
              type="button"
              onClick={() =>
                triggerLocalDownload(
                  JSON.stringify(dossier, null, 2),
                  `editorial-board-dossier-vol${dossier.volumeNumber}.json`,
                  'application/json;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-[#F8F8F6] border border-[#D4D4D8] text-[#18181B] rounded transition-colors"
            >
              <FileJson className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
          </Tooltip>
        </div>
      </div>

      {/* 6 Board Sign-Off Gates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-[#E4E4E7]">
        {dossier.gates.map((gate) => {
          const statusColor =
            gate.status === 'pass'
              ? 'text-[#15803D]'
              : gate.status === 'warn'
              ? 'text-[#B45309]'
              : 'text-[#B91C1C]';
          return (
            <button
              key={gate.id}
              type="button"
              onClick={() => onSelectGate?.(gate.id)}
              className="bg-white hover:bg-[#FAFAF9] text-left p-3.5 transition-colors flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#18181B] truncate">{gate.label}</p>
                  <p className="font-mono text-[10px] text-[#71717A]">{gate.ownerRole}</p>
                </div>
                <div className="text-right shrink-0 font-mono tabular-nums">
                  <span className={`text-xs font-semibold ${statusColor}`}>{gate.score}/100</span>
                  <span className={`block text-[9px] uppercase font-semibold ${statusColor}`}>
                    {gate.status === 'pass' ? (
                      <span className="inline-flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> PASS
                      </span>
                    ) : (
                      gate.status
                    )}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#52525B] leading-snug">{gate.summary}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
