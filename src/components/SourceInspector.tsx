import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import {
  ChapterSection,
  InspectorFormatId,
  ManuscriptDocument,
} from '../types/manuscript';
import { emitChapterDocxXmlPreview } from '../engine/emitters/docxEmitter';
import { emitChapterHtmlPreview } from '../engine/emitters/htmlEmitter';
import { emitChapterMdPreview } from '../engine/emitters/markdownEmitter';
import { emitChapterOdtXmlPreview } from '../engine/emitters/odtEmitter';
import { emitChapterRtfPreview } from '../engine/emitters/rtfEmitter';
import { emitChapterTxtPreview } from '../engine/emitters/textEmitter';

interface SourceInspectorProps {
  doc: ManuscriptDocument;
  section: ChapterSection;
  activeFormat: InspectorFormatId;
  onChangeFormat: (fmt: InspectorFormatId) => void;
}

const FORMAT_TABS: { id: InspectorFormatId; label: string; spec: string }[] = [
  { id: 'rtf', label: 'RTF 1.9', spec: 'Control words, \\listtable, \\nesttableprops, \\uN?' },
  { id: 'docx', label: 'DOCX XML', spec: 'word/document.xml (OOXML)' },
  { id: 'odt', label: 'ODT XML', spec: 'content.xml (OASIS ODF 1.3)' },
  { id: 'html', label: 'HTML5', spec: 'Standalone semantic markup' },
  { id: 'md', label: 'Markdown', spec: 'Pandoc / GFM + footnotes' },
  { id: 'txt', label: 'Plain Text', spec: '78-col UTF-8 box tables' },
];

export function SourceInspector({
  doc,
  section,
  activeFormat,
  onChangeFormat,
}: SourceInspectorProps) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const sourceCode = useMemo(() => {
    switch (activeFormat) {
      case 'rtf':
        return emitChapterRtfPreview(section, doc);
      case 'docx':
        return emitChapterDocxXmlPreview(section, doc);
      case 'odt':
        return emitChapterOdtXmlPreview(section, doc);
      case 'html':
        return emitChapterHtmlPreview(section, doc);
      case 'md':
        return emitChapterMdPreview(section, doc);
      case 'txt':
        return emitChapterTxtPreview(section, doc);
    }
  }, [activeFormat, section, doc]);

  const lines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  const filteredLines = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lines.slice(0, 450).map((text, idx) => ({ num: idx + 1, text }));
    const matched: { num: number; text: string }[] = [];
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(q)) {
        matched.push({ num: i + 1, text: lines[i] });
        if (matched.length >= 450) break;
      }
    }
    return matched;
  }, [lines, query]);

  const activeTabMeta = FORMAT_TABS.find((t) => t.id === activeFormat)!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sourceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandbox fallback ignored gracefully
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem)] min-w-0 bg-[#F8F8F6]">
      {/* Format Tabs & Search Toolbar */}
      <div className="bg-white border-b border-[#E4E4E7] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]">
          {FORMAT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeFormat(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                activeFormat === tab.id
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#52525B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tags (e.g. \nesttable, \footnote, \u)"
              aria-label="Filter source markup lines"
              className="pl-8 pr-3 py-1.5 text-xs font-mono bg-[#F8F8F6] border border-[#D4D4D8] rounded-md w-64 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:bg-[#F8F8F6] rounded-md transition-colors whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#15803D]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#52525B]" />
            )}
            <span>{copied ? 'Copied' : 'Copy Section'}</span>
          </button>
        </div>
      </div>

      {/* Metadata Sub-strip */}
      <div className="px-6 py-2 bg-[#F1F1EE] border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B]">
        <div>
          <span
            dir={doc.metadata.direction}
            lang={doc.metadata.language}
            className="font-semibold text-[#18181B]"
          >
            {section.numberLabel}: {section.title}
          </span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span className="font-mono text-[11px] text-[#1D4ED8]">
            {doc.metadata.language} · {doc.metadata.direction.toUpperCase()}
          </span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>{activeTabMeta.spec}</span>
        </div>
        <div className="font-mono text-[11px] tabular-nums">
          {lines.length.toLocaleString()} lines · {(new TextEncoder().encode(sourceCode).byteLength / 1024).toFixed(1)} KB section excerpt
          {query.trim() ? ` · ${filteredLines.length} matching lines` : lines.length > 450 ? ' · showing first 450 lines' : ''}
        </div>
      </div>

      {/* Code Viewport */}
      <div className="flex-1 overflow-auto manuscript-scroll bg-[#141518] text-[#E4E4E7] p-5 font-mono text-[12px] leading-relaxed">
        {filteredLines.length === 0 ? (
          <p className="text-[#A1A1AA] text-xs">
            No lines match “{query}” in {section.numberLabel} ({activeTabMeta.label}).
          </p>
        ) : (
          <table className="w-full border-collapse">
            <tbody>
              {filteredLines.map((line) => (
                <tr key={line.num} className="hover:bg-white/[0.04]">
                  <td className="select-none pr-4 text-right text-[#71717A] tabular-nums align-top w-12">
                    {line.num}
                  </td>
                  <td className="whitespace-pre-wrap break-all text-[#F4F4F5]">
                    {line.text}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
