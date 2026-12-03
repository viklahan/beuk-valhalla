import React, { useEffect, useState } from 'react';
import {
  ChapterSection,
  ContentBlock,
  FootnoteEntry,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  TableData,
} from '../types/manuscript';
import { resolveTableGrid } from '../engine/emitters/tableGridHelper';
import { LANGUAGE_OPTIONS } from '../engine/languagePacks';
import { isReadableBlockType } from './ReadAloudBar';

export type PaperTheme = 'paper' | 'sepia' | 'night';

interface ManuscriptRendererProps {
  doc: ManuscriptDocument;
  section: ChapterSection;
  theme: PaperTheme;
  showRunningHeaders?: boolean;
  highlightBlockId?: string | null;
  activeReadBlockId?: string | null;
  onSelectReadBlock?: (blockId: string) => void;
  onNavigateToTarget?: (sectionId: string, targetId?: string) => void;
}

const THEME_STYLES: Record<
  PaperTheme,
  {
    bg: string;
    text: string;
    muted: string;
    border: string;
    subtleBg: string;
    accent: string;
  }
> = {
  paper: {
    bg: 'bg-white',
    text: 'text-[#18181B]',
    muted: 'text-[#52525B]',
    border: 'border-[#E4E4E7]',
    subtleBg: 'bg-[#F8F8F6]',
    accent: 'text-[#1D4ED8]',
  },
  sepia: {
    bg: 'bg-[#F5EFE2]',
    text: 'text-[#2C241B]',
    muted: 'text-[#6B5D4D]',
    border: 'border-[#DDD2BE]',
    subtleBg: 'bg-[#EDE5D3]',
    accent: 'text-[#1D4ED8]',
  },
  night: {
    bg: 'bg-[#121316]',
    text: 'text-[#EAEAE6]',
    muted: 'text-[#A1A1AA]',
    border: 'border-[#27272A]',
    subtleBg: 'bg-[#1A1C20]',
    accent: 'text-[#60A5FA]',
  },
};

const NO_DROPCAP_FLOAT_LANGS = new Set(
  LANGUAGE_OPTIONS.filter((opt) => opt.disableDropCapFloat || opt.direction === 'rtl').map(
    (opt) => opt.code
  )
);

function renderRuns(
  runs: InlineRun[],
  doc: ManuscriptDocument,
  theme: PaperTheme,
  onSelectFootnote: (fn: FootnoteEntry) => void,
  onNavigateToTarget?: (sectionId: string, targetId?: string) => void
): React.ReactNode {
  const palette = THEME_STYLES[theme];
  return runs.map((run, idx) => {
    let node: React.ReactNode = run.text;

    if (run.text) {
      if (run.mono) {
        node = (
          <code
            className={`font-mono text-[0.86em] px-1 py-0.5 rounded-sm ${palette.subtleBg}`}
          >
            {node}
          </code>
        );
      }
      if (run.superscript) node = <sup>{node}</sup>;
      if (run.subscript) node = <sub>{node}</sub>;
      if (run.strike) node = <del className="opacity-80">{node}</del>;
      if (run.underline) node = <u className="underline-offset-2">{node}</u>;
      if (run.dottedUnderline) {
        node = <span className="underline decoration-dotted underline-offset-2">{node}</span>;
      }
      if (run.italic) node = <em>{node}</em>;
      if (run.bold) node = <strong className="font-semibold">{node}</strong>;

      const cls: string[] = [];
      if (run.smallCaps) cls.push('small-caps');
      if (run.allCaps) cls.push('uppercase tracking-wider');
      if (run.color === 'muted') cls.push(palette.muted);
      else if (run.color === 'accent') cls.push(palette.accent);
      else if (run.color === 'crimson') cls.push(theme === 'night' ? 'text-red-400' : 'text-[#B91C1C]');

      if (cls.length > 0 || run.rtl) {
        node = (
          <span
            className={cls.join(' ')}
            dir={run.rtl ? 'rtl' : undefined}
          >
            {node}
          </span>
        );
      }

      if (run.xref) {
        const xref = run.xref;
        node = (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigateToTarget?.(xref.targetSectionId, xref.targetId);
            }}
            title={`Jump to ${xref.targetId} (${xref.kind})`}
            className={`inline font-inherit underline decoration-dotted underline-offset-2 hover:decoration-solid cursor-pointer ${palette.accent}`}
          >
            {node}
          </button>
        );
      }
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
              onSelectFootnote(fn);
            }}
            title={`Inspect Footnote ${fn.number}`}
            className={`inline-flex items-center align-super text-[0.72em] font-mono font-semibold px-0.5 hover:underline ${palette.accent}`}
          >
            [{fn.number}]
          </button>
        )}
      </React.Fragment>
    );
  });
}

function renderList(
  items: ListItem[],
  doc: ManuscriptDocument,
  theme: PaperTheme,
  onSelectFootnote: (fn: FootnoteEntry) => void,
  onNavigateToTarget?: (sectionId: string, targetId?: string) => void
): React.ReactNode {
  const palette = THEME_STYLES[theme];
  const isRtl = doc.metadata.direction === 'rtl';
  return (
    <ul className={`space-y-1.5 my-2 ${isRtl ? 'pr-5' : 'pl-5'}`}>
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span
            aria-hidden="true"
            className={`absolute ${isRtl ? '-right-5' : '-left-5'} top-0 select-none ${palette.accent}`}
          >
            {item.marker}
          </span>
          <div>{renderRuns(item.runs, doc, theme, onSelectFootnote, onNavigateToTarget)}</div>
          {item.children &&
            item.children.length > 0 &&
            renderList(item.children, doc, theme, onSelectFootnote, onNavigateToTarget)}
        </li>
      ))}
    </ul>
  );
}

function renderTable(
  table: TableData,
  doc: ManuscriptDocument,
  theme: PaperTheme,
  onSelectFootnote: (fn: FootnoteEntry) => void,
  onNavigateToTarget?: (sectionId: string, targetId?: string) => void
): React.ReactNode {
  const palette = THEME_STYLES[theme];
  const isRtl = doc.metadata.direction === 'rtl';
  const resolved = resolveTableGrid(table);
  const theadRows = resolved.filter((r) => r.isHeader);
  const tbodyRows = resolved.filter((r) => !r.isHeader);

  return (
    <div id={table.anchorId || undefined} className={table.isNested ? 'mt-2' : 'my-5 overflow-x-auto'}>
      {!table.isNested && (
        <p className={`font-sans text-xs font-semibold mb-1.5 ${palette.text}`}>
          {table.caption}
        </p>
      )}
      <table
        className={`w-full border-collapse ${isRtl ? 'text-right' : 'text-left'} ${
          table.isNested ? 'text-[12px]' : 'text-[13.5px]'
        } tabular-nums`}
      >
        {theadRows.length > 0 && (
          <thead>
            {theadRows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.slots.map((slot, sIdx) => {
                  if (slot.kind !== 'origin') return null;
                  return (
                    <th
                      key={sIdx}
                      colSpan={slot.colSpan > 1 ? slot.colSpan : undefined}
                      rowSpan={slot.rowSpan > 1 ? slot.rowSpan : undefined}
                      className={`border ${palette.border} ${palette.subtleBg} px-2.5 py-2 font-sans text-xs font-semibold align-top ${
                        slot.cell.align === 'right' ? 'text-right' : ''
                      }`}
                    >
                      {renderRuns(slot.cell.runs, doc, theme, onSelectFootnote, onNavigateToTarget)}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
        )}
        <tbody>
          {tbodyRows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.slots.map((slot, sIdx) => {
                if (slot.kind !== 'origin') return null;
                return (
                  <td
                    key={sIdx}
                    colSpan={slot.colSpan > 1 ? slot.colSpan : undefined}
                    rowSpan={slot.rowSpan > 1 ? slot.rowSpan : undefined}
                    className={`border ${palette.border} ${
                      slot.cell.shaded ? palette.subtleBg : ''
                    } px-2.5 py-2 align-top ${
                      slot.cell.align === 'right' ? 'text-right font-mono text-xs' : ''
                    }`}
                  >
                    <div>
                      {renderRuns(slot.cell.runs, doc, theme, onSelectFootnote, onNavigateToTarget)}
                    </div>
                    {slot.cell.nestedTable &&
                      renderTable(
                        slot.cell.nestedTable,
                        doc,
                        theme,
                        onSelectFootnote,
                        onNavigateToTarget
                      )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ManuscriptRenderer({
  doc,
  section,
  theme,
  showRunningHeaders = false,
  highlightBlockId,
  activeReadBlockId,
  onSelectReadBlock,
  onNavigateToTarget,
}: ManuscriptRendererProps) {
  const [activeFootnote, setActiveFootnote] = useState<FootnoteEntry | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showAllFootnotes, setShowAllFootnotes] = useState<boolean>(false);

  useEffect(() => {
    setShowAllFootnotes(false);
    setActiveFootnote(null);
  }, [section.id, doc.metadata.languageCode]);

  const palette = THEME_STYLES[theme];
  const sectionFootnotes = doc.footnotes.filter((fn) => fn.chapterId === section.id);
  const isRtl = doc.metadata.direction === 'rtl';
  const useDropCapFloat = !NO_DROPCAP_FLOAT_LANGS.has(doc.metadata.languageCode);

  const visibleFootnotes =
    showAllFootnotes || sectionFootnotes.length <= 25
      ? sectionFootnotes
      : sectionFootnotes.slice(0, 25);

  const isBlockHighlighted = (block: ContentBlock): boolean => {
    if (!highlightBlockId) return false;
    if (block.id === highlightBlockId) return true;
    if ('anchorId' in block && block.anchorId === highlightBlockId) return true;
    if (block.type === 'table' && block.table.anchorId === highlightBlockId) return true;
    return false;
  };

  const renderBlock = (block: ContentBlock) => {
    const isHighlighted = isBlockHighlighted(block);
    const isBeingRead = Boolean(activeReadBlockId && block.id === activeReadBlockId);
    const canClickToRead = Boolean(onSelectReadBlock && isReadableBlockType(block.type));

    const hlClass = isBeingRead
      ? theme === 'night'
        ? 'bg-[#1D4ED8]/20 ring-1 ring-[#60A5FA]/50 rounded-sm px-2.5 -mx-2.5 py-1.5 transition-colors'
        : 'bg-[#1D4ED8]/8 ring-1 ring-[#1D4ED8]/35 rounded-sm px-2.5 -mx-2.5 py-1.5 transition-colors'
      : isHighlighted
      ? 'ring-2 ring-[#1D4ED8] rounded-sm p-2 -mx-2'
      : canClickToRead
      ? 'cursor-pointer hover:bg-[#1D4ED8]/4 rounded-sm transition-colors'
      : '';

    const readClickProps = canClickToRead
      ? {
          onClick: () => onSelectReadBlock?.(block.id),
          title: 'Click to read aloud from here',
        }
      : {};

    switch (block.type) {
      case 'dropcap-paragraph':
        return (
          <p
            key={block.id}
            id={block.id}
            {...readClickProps}
            className={`${useDropCapFloat ? 'dropcap-paragraph' : ''} mb-4 leading-[1.72] ${hlClass}`}
          >
            <span className={`${useDropCapFloat ? 'small-caps' : ''} font-semibold`}>
              {block.leadIn}
            </span>
            {renderRuns(block.runs, doc, theme, setActiveFootnote, onNavigateToTarget)}
          </p>
        );
      case 'paragraph':
        return (
          <p
            key={block.id}
            id={block.id}
            {...readClickProps}
            className={`mb-3.5 leading-[1.72] ${block.indent ? 'indent-6' : ''} ${hlClass}`}
          >
            {renderRuns(block.runs, doc, theme, setActiveFootnote, onNavigateToTarget)}
          </p>
        );
      case 'subheading':
        return (
          <h3
            key={block.id}
            id={block.id}
            {...readClickProps}
            className={`font-sans text-base font-semibold tracking-tight mt-7 mb-2.5 ${palette.text} ${hlClass}`}
          >
            {block.text}
          </h3>
        );
      case 'field-report':
        return (
          <section
            key={block.id}
            id={block.id}
            className={`my-5 border ${palette.border} ${palette.subtleBg} px-4 py-3 font-mono text-[12.5px] leading-relaxed ${hlClass}`}
          >
            <div
              className={`flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b ${palette.border} font-semibold ${palette.accent}`}
            >
              <span>{block.classification}</span>
              <span>
                {block.referenceCode} · {block.station}
              </span>
            </div>
            <div className="space-y-1">
              {block.lines.map((line, i) => (
                <div key={i}>
                  {renderRuns(line, doc, theme, setActiveFootnote, onNavigateToTarget)}
                </div>
              ))}
            </div>
          </section>
        );
      case 'letter':
        return (
          <article
            key={block.id}
            id={block.id}
            {...readClickProps}
            className={`my-6 mx-4 sm:mx-8 py-4 border-y ${palette.border} italic ${hlClass}`}
          >
            <p className={`text-right text-sm not-italic mb-3 ${palette.muted}`}>
              {block.dateline}
            </p>
            <p className="mb-3">{block.salutation}</p>
            {block.paragraphs.map((p, idx) => (
              <p key={idx} className="mb-3 indent-5 leading-[1.65]">
                {renderRuns(p, doc, theme, setActiveFootnote, onNavigateToTarget)}
              </p>
            ))}
            <p className="mt-4">{block.signoff}</p>
            <p className="font-semibold mt-1">{block.signature}</p>
          </article>
        );
      case 'blockquote':
        return (
          <blockquote
            key={block.id}
            id={block.id}
            {...readClickProps}
            className={`my-5 mx-5 sm:mx-8 italic leading-[1.65] ${palette.muted} ${hlClass}`}
          >
            <p>{renderRuns(block.runs, doc, theme, setActiveFootnote, onNavigateToTarget)}</p>
            {block.attribution && (
              <footer className="not-italic text-right font-sans text-xs mt-1.5">
                {block.attribution}
              </footer>
            )}
          </blockquote>
        );
      case 'list':
        return (
          <div key={block.id} id={block.id} className={`my-5 ${hlClass}`}>
            {block.title && (
              <p className={`font-sans text-xs font-semibold mb-2 ${palette.text}`}>
                {block.title}
              </p>
            )}
            {renderList(block.items, doc, theme, setActiveFootnote, onNavigateToTarget)}
          </div>
        );
      case 'table':
        return (
          <div key={block.id} id={block.id} className={hlClass}>
            {renderTable(block.table, doc, theme, setActiveFootnote, onNavigateToTarget)}
          </div>
        );
      case 'plate': {
        const plate = doc.plateMap[block.plateId];
        if (!plate) return null;
        const imgFailed = failedImages[plate.id];
        return (
          <figure
            key={block.id}
            id={block.anchorId || block.id}
            className={`my-6 text-center ${hlClass}`}
          >
            {imgFailed ? (
              <div
                className={`mx-auto border ${palette.border} ${palette.subtleBg} px-6 py-10 text-xs font-sans ${palette.muted} ${
                  plate.inlineSpot ? 'max-w-[220px]' : 'w-full max-w-[580px]'
                }`}
              >
                <p className={`font-semibold ${palette.text}`}>{plate.title}</p>
                <p className="mt-1 font-mono text-[11px]">
                  {plate.filename} ({plate.width}×{plate.height})
                </p>
              </div>
            ) : (
              <img
                src={plate.src || plate.dataUrl}
                alt={plate.alt}
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((prev) => ({ ...prev, [plate.id]: true }))}
                className={`mx-auto border ${palette.border} ${
                  plate.inlineSpot ? 'max-w-[220px]' : 'w-full max-w-[580px]'
                } h-auto`}
              />
            )}
            <figcaption
              className={`font-sans text-xs mt-2.5 max-w-lg mx-auto leading-relaxed ${palette.muted}`}
            >
              <strong className={palette.text}>{block.figureNumber} — </strong>
              {block.caption}
              <span className="block font-mono text-[10px] mt-1 opacity-75">
                {plate.width}×{plate.height} px ·{' '}
                {plate.mimeType === 'image/jpeg' ? 'Full-Res JPEG' : 'PNG'}
                {plate.pngBytes.byteLength > 0
                  ? ` · ${(plate.pngBytes.byteLength / 1024).toFixed(0)} KB`
                  : ''}
                {block.anchorId ? ` · #${block.anchorId}` : ''}
              </span>
            </figcaption>
          </figure>
        );
      }
      case 'equation':
        return (
          <figure
            key={block.id}
            id={block.anchorId}
            className={`my-5 border ${palette.border} ${palette.subtleBg} px-4 py-3.5 ${hlClass}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2 font-sans text-[11px]">
              <span className={`font-semibold ${palette.text}`}>{block.title}</span>
              <span className={`font-mono ${palette.muted}`}>
                MathML 3.0 · OMML · #{block.anchorId}
              </span>
            </div>
            <div
              dir="ltr"
              className="flex items-center justify-between gap-4 py-2 px-2 overflow-x-auto"
            >
              <div className="flex-1 text-center font-editorial text-[17px] tracking-wide whitespace-nowrap">
                {block.unicodeDisplay}
              </div>
              <span className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${palette.accent}`}>
                {block.numberLabel}
              </span>
            </div>
            <div
              dir="ltr"
              className={`mt-1.5 pt-2 border-t ${palette.border} font-mono text-[11px] ${palette.muted} overflow-x-auto whitespace-nowrap`}
            >
              LaTeX: {block.latex}
            </div>
            {block.notes && (
              <figcaption className={`font-sans text-xs mt-1.5 leading-relaxed ${palette.muted}`}>
                {block.notes}
              </figcaption>
            )}
          </figure>
        );
      case 'bibliography-entry':
        return (
          <p
            key={block.id}
            id={block.anchorId}
            className={`mb-3 text-[14px] leading-[1.62] ${
              isRtl ? 'pr-6 -indent-6' : 'pl-6 -indent-6'
            } ${hlClass}`}
          >
            <strong className={`font-mono text-xs mr-1.5 ${palette.accent}`}>
              {block.citeKey}
            </strong>{' '}
            {block.authors} ({block.year}). <em>{block.title}</em>. {block.publication}.{' '}
            <code className={`font-mono text-[11.5px] ${palette.muted}`}>{block.identifier}</code>
          </p>
        );
      case 'index-group':
        return (
          <div key={block.id} id={block.id} className={`break-inside-avoid ${hlClass}`}>
            <h3
              className={`font-sans text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b ${palette.border} ${palette.accent}`}
            >
              {block.letter}
            </h3>
            <ul className="space-y-1.5 text-[13.5px] leading-snug">
              {block.entries.map((entry) => (
                <li key={entry.id}>
                  <div>
                    <span className="font-medium">{entry.term}</span>
                    {entry.locators.length > 0 && (
                      <span className={`font-mono text-[11.5px] ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>
                        {entry.locators.map((loc, lIdx) => (
                          <React.Fragment key={`${entry.id}-${lIdx}`}>
                            {lIdx > 0 && ', '}
                            <button
                              type="button"
                              onClick={() => onNavigateToTarget?.(loc.targetSectionId, loc.targetId)}
                              className={`hover:underline cursor-pointer ${palette.accent}`}
                            >
                              {loc.label}
                            </button>
                          </React.Fragment>
                        ))}
                      </span>
                    )}
                    {entry.seeAlso && (
                      <span className={`italic text-xs ${palette.muted} ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>
                        (See also {entry.seeAlso})
                      </span>
                    )}
                  </div>
                  {entry.subentries && entry.subentries.length > 0 && (
                    <ul className={`mt-1 space-y-0.5 text-[12.5px] ${isRtl ? 'pr-4' : 'pl-4'}`}>
                      {entry.subentries.map((sub, sIdx) => (
                        <li key={sIdx} className={palette.muted}>
                          <span>{sub.term}</span>
                          <span className={`font-mono text-[11px] ${isRtl ? 'mr-1.5' : 'ml-1.5'}`}>
                            {sub.locators.map((loc, slIdx) => (
                              <React.Fragment key={`${sIdx}-${slIdx}`}>
                                {slIdx > 0 && ', '}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onNavigateToTarget?.(loc.targetSectionId, loc.targetId)
                                  }
                                  className={`hover:underline cursor-pointer ${palette.accent}`}
                                >
                                  {loc.label}
                                </button>
                              </React.Fragment>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      case 'ornament':
        return (
          <div
            key={block.id}
            role="separator"
            className={`my-6 text-center tracking-[0.25em] text-base select-none ${palette.muted}`}
          >
            {block.glyph}
          </div>
        );
      case 'unicode-specimen':
        return (
          <section
            key={block.id}
            id={block.id}
            className={`my-5 border ${palette.border} ${palette.subtleBg} px-4 py-3 ${hlClass}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
              <p className={`font-sans text-xs font-semibold ${palette.accent}`}>
                {block.title}
              </p>
              <span className={`font-mono text-[11px] ${palette.muted}`}>
                {block.scriptLabel}
              </span>
            </div>
            <p className="leading-relaxed mb-1.5">
              {renderRuns(block.runs, doc, theme, setActiveFootnote, onNavigateToTarget)}
            </p>
            <p className={`font-sans text-xs ${palette.muted}`}>{block.notes}</p>
          </section>
        );
    }
  };

  const indexIntroBlocks =
    section.kind === 'index'
      ? section.blocks.filter((b) => b.type !== 'index-group')
      : [];
  const indexGroupBlocks =
    section.kind === 'index'
      ? section.blocks.filter((b) => b.type === 'index-group')
      : [];

  return (
    <div
      id={section.id}
      dir={doc.metadata.direction}
      lang={doc.metadata.language}
      className={`${palette.bg} ${palette.text} font-editorial text-[15.5px] transition-colors duration-150 relative ${
        isRtl ? 'text-right' : 'text-left'
      }`}
    >
      {/* Simulated Running Recto / Verso Header */}
      {showRunningHeaders && doc.config.includeRunningHeaders && (
        <div
          className={`flex items-center justify-between text-[11px] font-sans pb-3 mb-6 border-b ${palette.border} ${palette.muted}`}
        >
          <span className="small-caps">{doc.metadata.title}</span>
          <span className="italic truncate max-w-[60%]">{section.runningHeader}</span>
        </div>
      )}

      {/* Chapter Opener */}
      <header className={`pb-4 mb-6 border-b ${palette.border}`}>
        <p className={`font-sans text-xs font-semibold ${useDropCapFloat ? 'small-caps' : ''} ${palette.accent}`}>
          {section.numberLabel}
        </p>
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight leading-snug mt-1 text-balance">
          {section.title}
        </h1>
        <p className={`font-sans text-xs mt-2 ${palette.muted}`}>
          {section.dateline} · {section.location} ·{' '}
          <span className="font-mono tabular-nums">
            {section.wordCount.toLocaleString()} words
          </span>
        </p>
      </header>

      {/* Interactive Footnote Popover Banner */}
      {activeFootnote && (
        <div
          role="dialog"
          dir={doc.metadata.direction}
          lang={doc.metadata.language}
          aria-label={`Footnote ${activeFootnote.number}`}
          className={`sticky top-2 z-20 mb-5 border ${palette.border} ${palette.subtleBg} px-4 py-3 shadow-sm font-sans text-xs`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="leading-relaxed">
              <span className={`font-mono font-semibold mr-1.5 ${palette.accent}`}>
                Footnote [{activeFootnote.number}]
              </span>
              <span className={palette.text}>
                {renderRuns(
                  activeFootnote.runs,
                  doc,
                  theme,
                  setActiveFootnote,
                  onNavigateToTarget
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveFootnote(null)}
              className={`shrink-0 text-xs font-medium hover:underline ${palette.muted}`}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Chapter Content Blocks (2-Column Grid for Back-of-Book Index) */}
      {section.kind === 'index' ? (
        <div>
          {indexIntroBlocks.map(renderBlock)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 mt-5">
            {indexGroupBlocks.map(renderBlock)}
          </div>
        </div>
      ) : (
        <div>{section.blocks.map(renderBlock)}</div>
      )}

      {/* Chapter End Footnote Apparatus */}
      {sectionFootnotes.length > 0 && (
        <section className={`mt-10 pt-4 border-t ${palette.border} text-[13px] ${palette.muted}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h4 className={`font-sans text-xs font-semibold ${palette.text}`}>
              Chapter Footnotes ({sectionFootnotes.length.toLocaleString()})
            </h4>
            {sectionFootnotes.length > 25 && (
              <button
                type="button"
                onClick={() => setShowAllFootnotes((prev) => !prev)}
                className={`font-sans text-xs font-medium hover:underline ${palette.accent}`}
              >
                {showAllFootnotes
                  ? 'Show first 25 footnotes'
                  : `Expand all ${sectionFootnotes.length.toLocaleString()} footnotes`}
              </button>
            )}
          </div>
          <ol className="space-y-1.5">
            {visibleFootnotes.map((fn) => (
              <li key={fn.id} className="leading-relaxed">
                <span className={`font-mono text-xs font-semibold mr-1.5 ${palette.accent}`}>
                  [{fn.number}]
                </span>
                {renderRuns(fn.runs, doc, theme, setActiveFootnote, onNavigateToTarget)}
              </li>
            ))}
          </ol>
          {!showAllFootnotes && sectionFootnotes.length > 25 && (
            <button
              type="button"
              onClick={() => setShowAllFootnotes(true)}
              className={`mt-3 font-sans text-xs font-medium hover:underline ${palette.accent}`}
            >
              + {(sectionFootnotes.length - 25).toLocaleString()} more footnotes in this chapter (click any [N] in prose or expand all)
            </button>
          )}
        </section>
      )}

      {/* Simulated Folio Footer */}
      {showRunningHeaders && doc.config.includeRunningHeaders && (
        <div
          className={`mt-8 pt-3 border-t ${palette.border} flex items-center justify-between text-[11px] font-mono tabular-nums ${palette.muted}`}
        >
          <span>{doc.metadata.isbn}</span>
          <span>Folio · {section.numberLabel}</span>
        </div>
      )}
    </div>
  );
}
