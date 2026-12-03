import { ReactNode, useId, useState } from 'react';
import { HelpCircle } from 'lucide-react';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
export type TooltipAlign = 'center' | 'end';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: TooltipSide;
  align?: TooltipAlign;
  maxWidthClass?: string;
  className?: string;
}

const POSITION_CLASSES: Record<TooltipSide, Record<TooltipAlign, string>> = {
  top: {
    center: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    end: 'bottom-full right-0 mb-1.5',
  },
  bottom: {
    center: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    end: 'top-full right-0 mt-1.5',
  },
  left: {
    center: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
    end: 'right-full bottom-0 mr-1.5',
  },
  right: {
    center: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
    end: 'left-full bottom-0 ml-1.5',
  },
};

/**
 * Lightweight, keyboard-accessible archival editorial tooltip.
 * Triggers on hover and keyboard focus-within, with clean high-contrast ink styling.
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  maxWidthClass = 'max-w-[260px]',
  className = '',
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  if (content === null || content === undefined || (typeof content === 'string' && !content.trim())) {
    return <>{children}</>;
  }

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-describedby={open ? tooltipId : undefined}
    >
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        aria-hidden={!open}
        className={`pointer-events-none absolute z-50 ${POSITION_CLASSES[side][align]} w-max ${maxWidthClass} rounded bg-[#18181B] px-2.5 py-2 text-[11px] font-normal normal-case tracking-normal leading-snug text-white shadow-md transition-opacity duration-150 text-left ${
          open ? 'opacity-100' : 'opacity-0 invisible'
        }`}
      >
        {content}
      </span>
    </span>
  );
}

interface InfoTipProps {
  content: string;
  side?: TooltipSide;
  label?: string;
}

/**
 * Subtle focusable editorial info icon for explaining formulas, rules, and indicators.
 */
export function InfoTip({
  content,
  side = 'top',
  label = 'More information',
}: InfoTipProps) {
  return (
    <Tooltip content={content} side={side}>
      <button
        type="button"
        aria-label={label}
        className="inline-flex items-center justify-center text-[#71717A] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] rounded-full transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
