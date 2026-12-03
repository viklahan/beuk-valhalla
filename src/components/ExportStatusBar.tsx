import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { ExportProgress } from '../types/manuscript';

interface ExportStatusBarProps {
  progress: ExportProgress;
  onDismiss: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ExportStatusBar({ progress, onDismiss }: ExportStatusBarProps) {
  if (progress.status === 'idle') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 w-full max-w-md bg-white border border-[#D4D4D8] rounded-lg shadow-lg p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {progress.status === 'compiling' && (
            <Loader2 className="w-4 h-4 text-[#1D4ED8] animate-spin mt-0.5 shrink-0" />
          )}
          {progress.status === 'complete' && (
            <CheckCircle2 className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" />
          )}
          {progress.status === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#18181B] truncate">
              {progress.stageLabel}
            </p>
            {progress.status === 'complete' && progress.totalBytes !== undefined && (
              <p className="text-xs text-[#52525B] mt-0.5 font-mono tabular-nums">
                {progress.wordCount?.toLocaleString()} words · {formatBytes(progress.totalBytes)}
              </p>
            )}
            {progress.status === 'error' && progress.errorMessage && (
              <p className="text-xs text-[#B91C1C] mt-0.5">{progress.errorMessage}</p>
            )}
          </div>
        </div>
        {progress.status !== 'compiling' && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close export summary"
            className="text-[#52525B] hover:text-[#18181B] p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {progress.status === 'compiling' && (
        <div className="mt-3">
          <div className="h-1.5 w-full bg-[#F1F1EE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-150"
              style={{ width: `${Math.max(4, Math.min(100, progress.percent))}%` }}
            />
          </div>
          <p className="text-[11px] font-mono tabular-nums text-[#52525B] mt-1 text-right">
            {progress.percent}%
          </p>
        </div>
      )}

      {progress.status === 'complete' && progress.files && progress.files.length > 1 && (
        <div className="mt-3 pt-2.5 border-t border-[#E4E4E7] max-h-40 overflow-y-auto manuscript-scroll">
          <p className="text-[11px] font-medium text-[#52525B] mb-1.5">
            Bundled Files Inside ZIP Folder
          </p>
          <ul className="space-y-1">
            {progress.files.map((f) => (
              <li
                key={f.filename}
                className="flex items-center justify-between text-xs font-mono tabular-nums"
              >
                <span className="text-[#18181B] truncate pr-2">{f.filename}</span>
                <span className="text-[#52525B] shrink-0">{formatBytes(f.bytes)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
