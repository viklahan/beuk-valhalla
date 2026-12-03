import React, { useEffect, useRef, useState } from 'react';

export type RulerUnit = 'px' | 'in' | 'mm' | 'pt';

interface LayoutRulerOverlayProps {
  enabled: boolean;
  unit: RulerUnit;
  showBaselineGrid: boolean;
  marginX: number; // horizontal padding in px matching the page container
  marginY: number; // vertical padding in px matching the page container
  darkSurface?: boolean;
  children: React.ReactNode;
}

const UNIT_CONFIG: Record<
  RulerUnit,
  { pxPerMajor: number; minorDivisions: number; format: (px: number) => string; suffix: string }
> = {
  px: {
    pxPerMajor: 100,
    minorDivisions: 5,
    format: (px) => `${Math.round(px)}`,
    suffix: 'px',
  },
  in: {
    pxPerMajor: 96,
    minorDivisions: 8,
    format: (px) => (px / 96).toFixed(px % 96 === 0 ? 0 : 1),
    suffix: 'in',
  },
  mm: {
    pxPerMajor: 37.795 * 2, // 20mm major ticks
    minorDivisions: 4, // 5mm minor ticks
    format: (px) => `${Math.round(px / 3.7795)}`,
    suffix: 'mm',
  },
  pt: {
    pxPerMajor: 96, // 72pt = 1in = 96px
    minorDivisions: 6, // 12pt (1 pica) minor ticks
    format: (px) => `${Math.round((px * 72) / 96)}`,
    suffix: 'pt',
  },
};

export function LayoutRulerOverlay({
  enabled,
  unit,
  showBaselineGrid,
  marginX,
  marginY,
  darkSurface = false,
  children,
}: LayoutRulerOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 900 });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;
    const el = containerRef.current;

    const update = () => {
      setSize({
        width: el.clientWidth,
        height: el.scrollHeight,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled) {
    return <>{children}</>;
  }

  const cfg = UNIT_CONFIG[unit];
  const rulerThickness = 24;
  const pageWidth = Math.max(200, size.width);
  const pageHeight = Math.max(300, Math.min(size.height, 4200)); // cap ticks for smooth perf on long chapters
  const contentMeasurePx = Math.max(0, pageWidth - marginX * 2);

  const hTicks: { pos: number; major: boolean; label?: string }[] = [];
  const stepH = cfg.pxPerMajor / cfg.minorDivisions;
  for (let i = 0; i * stepH <= pageWidth + 1; i++) {
    const pos = i * stepH;
    const isMajor = i % cfg.minorDivisions === 0;
    hTicks.push({
      pos,
      major: isMajor,
      label: isMajor ? cfg.format(pos) : undefined,
    });
  }

  const vTicks: { pos: number; major: boolean; label?: string }[] = [];
  const stepV = cfg.pxPerMajor / cfg.minorDivisions;
  for (let i = 0; i * stepV <= pageHeight + 1; i++) {
    const pos = i * stepV;
    const isMajor = i % cfg.minorDivisions === 0;
    vTicks.push({
      pos,
      major: isMajor,
      label: isMajor ? cfg.format(pos) : undefined,
    });
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    setCursor({ x, y });
  };

  const formatCoord = (px: number) => {
    if (unit === 'px') return `${Math.round(px)}`;
    if (unit === 'in') return (px / 96).toFixed(2);
    if (unit === 'mm') return (px / 3.7795).toFixed(0);
    return `${Math.round((px * 72) / 96)}`;
  };

  const rulerBg = darkSurface
    ? 'bg-[#18191D] text-[#A1A1AA] border-[#27272A]'
    : 'bg-[#F1F1EE] text-[#52525B] border-[#D4D4D8]';

  const tickColor = darkSurface ? 'bg-[#52525B]' : 'bg-[#A1A1AA]';
  const majorTickColor = darkSurface ? 'bg-[#A1A1AA]' : 'bg-[#52525B]';

  return (
    <div className="relative">
      {/* Top-Left Corner Unit Badge + Top Horizontal Ruler */}
      <div className={`sticky top-0 z-20 flex border-b ${rulerBg} select-none`}>
        <div
          style={{ width: rulerThickness, height: rulerThickness }}
          className={`shrink-0 border-r ${
            darkSurface ? 'border-[#27272A]' : 'border-[#D4D4D8]'
          } flex items-center justify-center font-mono text-[9px] font-semibold uppercase`}
          title={`Unit: ${unit}`}
        >
          {unit}
        </div>

        {/* Horizontal Tick Strip */}
        <div
          style={{ height: rulerThickness }}
          className="relative flex-1 overflow-hidden"
        >
          {hTicks.map((t, idx) => (
            <div
              key={idx}
              style={{ left: `${t.pos}px` }}
              className="absolute bottom-0 flex flex-col items-start"
            >
              {t.major && t.label && (
                <span className="font-mono text-[9px] tabular-nums leading-none pl-1 mb-0.5">
                  {t.label}
                </span>
              )}
              <span
                className={`block w-px ${
                  t.major ? `h-2.5 ${majorTickColor}` : `h-1.5 ${tickColor}`
                }`}
              />
            </div>
          ))}

          {/* Margin Shaded Indicators on Horizontal Ruler */}
          <div
            style={{ left: 0, width: `${marginX}px` }}
            className="absolute inset-y-0 bg-[#1D4ED8]/10 border-r border-[#1D4ED8]/60 pointer-events-none"
          />
          <div
            style={{ right: 0, width: `${marginX}px` }}
            className="absolute inset-y-0 bg-[#1D4ED8]/10 border-l border-[#1D4ED8]/60 pointer-events-none"
          />

          {/* Live Horizontal Cursor Marker */}
          {cursor && (
            <div
              style={{ transform: `translateX(${cursor.x}px)` }}
              className="absolute top-0 bottom-0 left-0 w-px bg-[#1D4ED8] pointer-events-none"
            />
          )}

          {/* Measure Readout Chip (unboxed monospace) */}
          <div
            className={`absolute right-2 top-0.5 px-1.5 py-0.5 font-mono text-[9px] tabular-nums ${
              darkSurface ? 'bg-[#18191D]/90 text-[#E4E4E7]' : 'bg-[#F1F1EE]/95 text-[#18181B]'
            }`}
          >
            {cursor
              ? `X ${formatCoord(cursor.x)} · Y ${formatCoord(cursor.y)} ${cfg.suffix}`
              : `W ${formatCoord(pageWidth)} · Measure ${formatCoord(contentMeasurePx)} ${cfg.suffix}`}
          </div>
        </div>
      </div>

      {/* Body Row: Left Vertical Ruler + Measured Page Surface */}
      <div className="flex relative">
        {/* Vertical Ruler */}
        <div
          style={{ width: rulerThickness }}
          className={`shrink-0 border-r ${rulerBg} relative overflow-hidden select-none`}
        >
          {vTicks.map((t, idx) => (
            <div
              key={idx}
              style={{ top: `${t.pos}px` }}
              className="absolute right-0 flex items-center"
            >
              {t.major && t.label && t.pos > 0 && (
                <span className="font-mono text-[8px] tabular-nums leading-none pr-0.5 -rotate-90 origin-center">
                  {t.label}
                </span>
              )}
              <span
                className={`block h-px ${
                  t.major ? `w-2.5 ${majorTickColor}` : `w-1.5 ${tickColor}`
                }`}
              />
            </div>
          ))}

          {/* Top Margin Band on Vertical Ruler */}
          <div
            style={{ top: 0, height: `${marginY}px` }}
            className="absolute inset-x-0 bg-[#1D4ED8]/10 border-b border-[#1D4ED8]/60 pointer-events-none"
          />

          {/* Live Vertical Cursor Marker */}
          {cursor && (
            <div
              style={{ transform: `translateY(${cursor.y}px)` }}
              className="absolute left-0 right-0 top-0 h-px bg-[#1D4ED8] pointer-events-none"
            />
          )}
        </div>

        {/* Page Content + Non-Interactive Guide Overlay */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setCursor(null)}
          className="relative flex-1 min-w-0"
        >
          {children}

          {/* Margin & Baseline Rhythm Guides */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {/* Left Margin Hairline Guide */}
            <div
              style={{ left: `${marginX}px` }}
              className="absolute top-0 bottom-0 w-px border-l border-dashed border-[#1D4ED8]/45"
            />
            {/* Right Margin Hairline Guide */}
            <div
              style={{ right: `${marginX}px` }}
              className="absolute top-0 bottom-0 w-px border-r border-dashed border-[#1D4ED8]/45"
            />
            {/* Top Margin Guide */}
            <div
              style={{ top: `${marginY}px` }}
              className="absolute left-0 right-0 h-px border-t border-dashed border-[#1D4ED8]/35"
            />
            {/* Center Gutter Axis Guide */}
            <div className="absolute top-0 bottom-0 left-1/2 w-px border-l border-dotted border-[#1D4ED8]/20" />

            {/* Optional 26px Typographic Baseline Rhythm Grid */}
            {showBaselineGrid && (
              <div
                style={{
                  left: `${marginX}px`,
                  right: `${marginX}px`,
                  top: `${marginY}px`,
                  bottom: `${marginY}px`,
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent, transparent 25px, rgba(29, 78, 216, 0.12) 25px, rgba(29, 78, 216, 0.12) 26px)',
                }}
                className="absolute"
              />
            )}

            {/* Subtle Cursor Crosshair Lines */}
            {cursor && (
              <>
                <div
                  style={{ transform: `translateX(${cursor.x}px)` }}
                  className="absolute top-0 bottom-0 left-0 w-px bg-[#1D4ED8]/20"
                />
                <div
                  style={{ transform: `translateY(${cursor.y}px)` }}
                  className="absolute left-0 right-0 top-0 h-px bg-[#1D4ED8]/20"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
