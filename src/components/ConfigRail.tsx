import { ALL_EUROPEAN_LANGUAGES } from '../engine/europeanLanguagePacks';
import { ALL_INDIAN_SCHEDULED_LANGUAGES } from '../engine/indianLanguagePacks';
import { LANGUAGE_OPTIONS } from '../engine/languagePacks';
import { getVolumeInfo, SERIES_VOLUMES, VOLUME_ORDER } from '../engine/seriesData';
import {
  BundleFormatSelection,
  ExportFormatId,
  ManuscriptDocument,
  ManuscriptLanguage,
  SeriesVolumeNumber,
  StressTestConfig,
} from '../types/manuscript';
import { DocumentMetadataWidget } from './DocumentMetadataWidget';
import { InfoTip, Tooltip } from './Tooltip';

interface ConfigRailProps {
  doc: ManuscriptDocument;
  config: StressTestConfig;
  activeChapterId: string;
  onChangeConfig: (next: StressTestConfig) => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenSeriesView: () => void;
  onOpenTimelineView: () => void;
  onOpenAuditView: () => void;
}

const FEATURE_TOGGLES: {
  key: keyof Pick<
    StressTestConfig,
    | 'includeScholarlyApparatus'
    | 'includeFootnotes'
    | 'includeNestedTables'
    | 'includeDeepBullets'
    | 'includeUnicodeEdgeCases'
    | 'includeEmbeddedPlates'
    | 'includeRunningHeaders'
    | 'includeDropCaps'
  >;
  label: string;
  detail: string;
}[] = [
  {
    key: 'includeScholarlyApparatus',
    label: 'Equations, Figures, Bib & Index',
    detail: '24 equations, 13 figures, X-refs, Bib & Index',
  },
  {
    key: 'includeFootnotes',
    label: 'Footnotes & Table Notes',
    detail: 'Bidirectional critical apparatus',
  },
  { key: 'includeNestedTables', label: 'Nested & Merged Tables', detail: 'colspan, rowspan, sub-tables' },
  { key: 'includeDeepBullets', label: '4-Level Custom Bullets', detail: '◆ ◇ ❧ ▸ list hierarchy' },
  { key: 'includeUnicodeEdgeCases', label: 'Extreme Unicode & RTL', detail: 'Devanagari, CJK, Cyrillic, BiDi, SMP' },
  { key: 'includeEmbeddedPlates', label: 'High-Res Archival Plates', detail: '5 full-res JPEG photographs' },
  { key: 'includeRunningHeaders', label: 'Recto / Verso Headers', detail: 'Facing-page folios' },
  { key: 'includeDropCaps', label: 'Drop Caps & Small Caps', detail: 'Opening chapter lead-ins' },
];

const BUNDLE_FORMATS: { id: ExportFormatId; ext: string; note: string }[] = [
  { id: 'rtf', ext: '.rtf', note: 'RTF 1.9' },
  { id: 'docx', ext: '.docx', note: 'OOXML' },
  { id: 'odt', ext: '.odt', note: 'ODF 1.3' },
  { id: 'html', ext: '.html', note: 'HTML5' },
  { id: 'md', ext: '.md', note: 'Pandoc' },
  { id: 'txt', ext: '.txt', note: 'UTF-8' },
  { id: 'epub', ext: '.epub', note: 'Ref EPUB 3' },
];

export function ConfigRail({
  doc,
  config,
  activeChapterId,
  onChangeConfig,
  onSelectChapter,
  onOpenSeriesView,
  onOpenTimelineView,
  onOpenAuditView,
}: ConfigRailProps) {
  const toggleFeature = (key: (typeof FEATURE_TOGGLES)[number]['key']) => {
    onChangeConfig({ ...config, [key]: !config[key] });
  };

  const toggleBoxSetVolume = (volNum: SeriesVolumeNumber) => {
    const exists = config.boxSetVolumes.includes(volNum);
    if (exists && config.boxSetVolumes.length === 1) return; // keep at least 1 volume selected
    const next = exists
      ? config.boxSetVolumes.filter((v) => v !== volNum)
      : ([...config.boxSetVolumes, volNum].sort((a, b) => a - b) as SeriesVolumeNumber[]);
    onChangeConfig({ ...config, boxSetVolumes: next });
  };

  const toggleFormat = (fmt: keyof BundleFormatSelection) => {
    const nextFormats = { ...config.formats, [fmt]: !config.formats[fmt] };
    // Keep at least one format selected so ZIP bundle is always valid
    const anyActive = Object.values(nextFormats).some(Boolean);
    if (!anyActive) return;
    onChangeConfig({ ...config, formats: nextFormats });
  };

  const applyFormatPreset = (preset: 'all' | 'office' | 'rtf-epub' | 'web-text') => {
    const presets: Record<typeof preset, BundleFormatSelection> = {
      all: { rtf: true, docx: true, odt: true, html: true, md: true, txt: true, epub: true },
      office: { rtf: true, docx: true, odt: true, html: false, md: false, txt: false, epub: false },
      'rtf-epub': { rtf: true, docx: false, odt: false, html: false, md: false, txt: false, epub: true },
      'web-text': { rtf: false, docx: false, odt: false, html: true, md: true, txt: true, epub: false },
    };
    onChangeConfig({ ...config, formats: presets[preset] });
  };

  const activeFormatCount = Object.values(config.formats).filter(Boolean).length;
  const activeSection =
    doc.sections.find((sec) => sec.id === activeChapterId) || doc.sections[0];
  const activeVolumeInfo = getVolumeInfo(config.volumeNumber || 1);

  return (
    <aside className="w-72 shrink-0 border-r border-[#E4E4E7] bg-[#F1F1EE] flex flex-col h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll">
      {/* Live Document Metadata Widget */}
      <DocumentMetadataWidget
        doc={doc}
        activeSection={activeSection}
        onOpenAuditAgent={onOpenAuditView}
      />

      {/* Multi-Volume Series & Box Set Panel */}
      <section aria-label="Series & Volumes" className="px-4 py-4 border-b border-[#E4E4E7]">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#18181B] inline-flex items-center gap-1">
            <span>Series &amp; Volumes</span>
            <InfoTip
              side="right"
              label="Series and volumes explanation"
              content="Switch the active volume in the editor or choose which volumes to bundle into a multi-volume ZIP box set."
            />
          </h3>
          <div className="flex items-center gap-1.5 text-[11px]">
            <Tooltip content="Open Trilogy Cast, Chekhov Artifacts & Volume Handoffs" side="top">
              <button
                type="button"
                onClick={onOpenSeriesView}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                Cast
              </button>
            </Tooltip>
            <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
            <Tooltip content="Open 1908–1963 One-Clock Chronology Timeline" side="top">
              <button
                type="button"
                onClick={onOpenTimelineView}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                Timeline
              </button>
            </Tooltip>
            <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
            <Tooltip content="Open Continuity, Conflict Escalation & Canon Validation Agent" side="top">
              <button
                type="button"
                onClick={onOpenAuditView}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                Audit
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Active Volume 3-Way Switcher */}
        <div
          role="group"
          aria-label="Active Series Volume"
          className="grid grid-cols-3 gap-1 p-0.5 bg-[#E6E6E2] rounded-md border border-[#D4D4D8]/80"
        >
          {VOLUME_ORDER.map((volNum) => {
            const vol = SERIES_VOLUMES[volNum];
            const isSelected = config.volumeNumber === volNum;
            return (
              <Tooltip
                key={volNum}
                content={`Switch workspace to Volume ${vol.roman}: ${vol.titleEn} (${vol.timelineSpan})`}
                side="top"
                className="w-full"
              >
                <button
                  type="button"
                  onClick={() => onChangeConfig({ ...config, volumeNumber: volNum })}
                  className={`w-full py-1.5 text-xs font-semibold rounded-xs whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-white text-[#1D4ED8] shadow-2xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  Vol. {vol.roman}
                </button>
              </Tooltip>
            );
          })}
        </div>

        <div className="mt-2 bg-white border border-[#E4E4E7] rounded-md px-2.5 py-2">
          <p
            dir={doc.metadata.direction}
            lang={doc.metadata.language}
            className={`font-editorial text-xs font-semibold text-[#18181B] truncate ${
              doc.metadata.direction === 'rtl' ? 'text-right' : 'text-left'
            }`}
          >
            {activeVolumeInfo.localizedTitle[config.language]}
          </p>
          <p className="font-mono text-[10px] text-[#52525B] mt-0.5 tabular-nums">
            {activeVolumeInfo.timelineSpan} · {activeVolumeInfo.isbn}
          </p>

          {/* Box Set Multi-Volume ZIP Inclusion Checkboxes */}
          <div className="mt-2 pt-2 border-t border-[#F1F1EE]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-[#52525B] inline-flex items-center gap-1">
                <span>ZIP Box Set</span>
                <InfoTip
                  side="right"
                  label="ZIP Box Set explanation"
                  content="Select 1 to 3 volumes to include together in the compiled ZIP export along with CANON.md."
                />
              </span>
              <span className="font-mono text-[10px] tabular-nums text-[#1D4ED8]">
                {config.boxSetVolumes.length} / 3 vols
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {VOLUME_ORDER.map((volNum) => {
                const vol = SERIES_VOLUMES[volNum];
                const checked = config.boxSetVolumes.includes(volNum);
                const disabled = checked && config.boxSetVolumes.length === 1;
                return (
                  <label
                    key={volNum}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#18181B] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleBoxSetVolume(volNum)}
                      className="accent-[#1D4ED8]"
                    />
                    <span>V.{vol.roman}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Manuscript Language & Script Selector */}
      <section aria-label="Manuscript Language" className="px-4 py-4 border-b border-[#E4E4E7]">
        <div className="flex items-baseline justify-between mb-2">
          <label htmlFor="manuscript-language-select" className="text-xs font-semibold text-[#18181B] inline-flex items-center gap-1">
            <span>Manuscript Language</span>
            <InfoTip
              side="right"
              label="Manuscript language explanation"
              content="Switch between 58 fully localized language packs (27 European languages, all 22 Indian Scheduled Languages, East Asian, and RTL scripts)."
            />
          </label>
          <Tooltip content={`BCP-47 language tag (${doc.metadata.language}) and writing direction (${doc.metadata.direction.toUpperCase()})`} side="left">
            <span className="font-mono text-[11px] text-[#1D4ED8] uppercase cursor-help">
              {doc.metadata.language} · {doc.metadata.direction.toUpperCase()}
            </span>
          </Tooltip>
        </div>

        {/* One-Click Quick Language Bar (EN / German / Simplified & Traditional Chinese) */}
        <div
          role="group"
          aria-label="Quick language presets"
          className="grid grid-cols-4 gap-1 mb-2 p-0.5 bg-[#E6E6E2] rounded-md border border-[#D4D4D8]/80"
        >
          {(
            [
              { code: 'en', label: 'EN' },
              { code: 'de', label: 'DE' },
              { code: 'zh', label: '中文简' },
              { code: 'zh-tw', label: '中文繁' },
            ] as const
          ).map((item) => {
            const isSelected = config.language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeConfig({ ...config, language: item.code })}
                className={`py-1 text-[11px] font-semibold rounded-xs whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-white text-[#1D4ED8] shadow-2xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <select
          id="manuscript-language-select"
          value={config.language}
          onChange={(e) =>
            onChangeConfig({ ...config, language: e.target.value as ManuscriptLanguage })
          }
          className="w-full px-2.5 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] rounded-md focus-visible:outline-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
        >
          <optgroup label="European Languages — 27 Languages">
            {LANGUAGE_OPTIONS.filter((opt) =>
              ALL_EUROPEAN_LANGUAGES.includes(opt.code)
            ).map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel} — {opt.englishLabel} ({opt.scriptTag})
              </option>
            ))}
          </optgroup>
          <optgroup label="Indian Languages — All 22 Scheduled">
            {LANGUAGE_OPTIONS.filter((opt) =>
              ALL_INDIAN_SCHEDULED_LANGUAGES.includes(opt.code)
            ).map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel} — {opt.englishLabel} ({opt.scriptTag})
              </option>
            ))}
          </optgroup>
          <optgroup label="Asian & Middle Eastern Languages">
            {LANGUAGE_OPTIONS.filter(
              (opt) =>
                !ALL_EUROPEAN_LANGUAGES.includes(opt.code) &&
                !ALL_INDIAN_SCHEDULED_LANGUAGES.includes(opt.code)
            ).map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel} — {opt.englishLabel} ({opt.scriptTag})
              </option>
            ))}
          </optgroup>
        </select>
        <p className="text-[11px] text-[#52525B] mt-1.5 leading-snug">
          Generates up to 100,000+ words across 58 languages (27 European &amp; all 22 Indian Scheduled Languages) with native scripts, tables, footnotes &amp; EPUB progression.
        </p>
      </section>

      {/* Word Count Target Slider */}
      <section className="px-4 py-4 border-b border-[#E4E4E7]">
        <div className="flex items-baseline justify-between">
          <label htmlFor="word-target-slider" className="text-xs font-semibold text-[#18181B] inline-flex items-center gap-1">
            <span>Target Word Count</span>
            <InfoTip
              side="right"
              label="Target word count explanation"
              content="Dynamically scales chapter scene expansions from 50,000 to 120,000 words locally with zero AI calls."
            />
          </label>
          <span className="font-mono text-xs font-medium tabular-nums text-[#1D4ED8]">
            {config.targetWordCount.toLocaleString()} w
          </span>
        </div>
        <input
          id="word-target-slider"
          type="range"
          min={50000}
          max={120000}
          step={5000}
          value={config.targetWordCount}
          onChange={(e) =>
            onChangeConfig({ ...config, targetWordCount: Number(e.target.value) })
          }
          className="w-full mt-2 accent-[#1D4ED8] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#52525B] mt-1">
          <span>50,000</span>
          <span>75,000</span>
          <span>100,000</span>
          <span>120,000</span>
        </div>
      </section>

      {/* Format Selection Panel for Zipped Output Bundle */}
      <section aria-label="Format Selection" className="px-4 py-4 border-b border-[#E4E4E7]">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#18181B]">Format Selection</h3>
          <span className="font-mono text-[11px] tabular-nums text-[#52525B]">
            {activeFormatCount} / 7 in ZIP
          </span>
        </div>

        {/* Quick Bundle Presets */}
        <div className="flex items-center gap-1 mb-2.5 text-[11px]">
          {(
            [
              { id: 'all', label: 'All', tip: 'Enable all 7 publishing formats in the ZIP bundle' },
              { id: 'office', label: 'Office', tip: 'Select RTF, DOCX, and ODT word-processor formats' },
              { id: 'rtf-epub', label: 'RTF+EPUB', tip: 'Select print-ready RTF and reflowable EPUB 3.0' },
              { id: 'web-text', label: 'Web/Txt', tip: 'Select HTML5, Pandoc Markdown, and UTF-8 plain text' },
            ] as const
          ).map((preset) => (
            <Tooltip key={preset.id} content={preset.tip} side="top">
              <button
                type="button"
                onClick={() => applyFormatPreset(preset.id)}
                className="px-2 py-1 rounded border border-[#D4D4D8] bg-white hover:border-[#1D4ED8] hover:text-[#1D4ED8] text-[#52525B] font-medium whitespace-nowrap transition-colors duration-150"
              >
                {preset.label}
              </button>
            </Tooltip>
          ))}
        </div>

        {/* Individual Format Toggle Switches */}
        <div className="bg-white border border-[#E4E4E7] rounded-md divide-y divide-[#F1F1EE]">
          {BUNDLE_FORMATS.map((fmt) => {
            const enabled = config.formats[fmt.id];
            const isOnlyActive = enabled && activeFormatCount === 1;
            return (
              <div
                key={fmt.id}
                className="flex items-center justify-between gap-2 px-2.5 py-2"
              >
                <div className="min-w-0 flex items-baseline gap-1.5">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      enabled ? 'text-[#18181B]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {fmt.ext}
                  </span>
                  <span className="text-[11px] text-[#52525B] truncate">{fmt.note}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`Include ${fmt.ext} (${fmt.note}) in zipped bundle`}
                  disabled={isOnlyActive}
                  onClick={() => toggleFormat(fmt.id)}
                  title={
                    isOnlyActive
                      ? 'At least one format must remain enabled'
                      : enabled
                      ? `Exclude ${fmt.ext} from ZIP`
                      : `Include ${fmt.ext} in ZIP`
                  }
                  className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] disabled:opacity-45 ${
                    enabled ? 'bg-[#1D4ED8]' : 'bg-[#D4D4D8]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-3 rounded-full bg-white shadow-2xs transition-transform duration-150 ${
                      enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Torture-Test Feature Toggles */}
      <section className="px-4 py-4 border-b border-[#E4E4E7]">
        <h3 className="text-xs font-semibold text-[#18181B] mb-2.5">
          Torture-Test Modules
        </h3>
        <div className="space-y-2">
          {FEATURE_TOGGLES.map((item) => {
            const checked = config[item.key];
            const detailText =
              item.key === 'includeFootnotes'
                ? `${doc.stats.totalFootnotes.toLocaleString()} bidirectional notes`
                : item.detail;
            return (
              <div key={item.key}>
                <label className="flex items-start gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeature(item.key)}
                    className="mt-0.5 accent-[#1D4ED8]"
                  />
                  <span className="leading-tight">
                    <span className="block text-xs font-medium text-[#18181B] group-hover:text-[#1D4ED8] transition-colors">
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-[#52525B] font-mono tabular-nums">
                      {detailText}
                    </span>
                  </span>
                </label>

                {item.key === 'includeFootnotes' && config.includeFootnotes && (
                  <div
                    role="group"
                    aria-label="Footnote density scale"
                    className="mt-1.5 ml-5 inline-flex items-center p-0.5 bg-[#E6E6E2] rounded border border-[#D4D4D8]/80"
                  >
                    <Tooltip content="Stress-test typesetters and EPUB readers with 1,000+ bidirectional footnotes" side="top">
                      <button
                        type="button"
                        onClick={() => onChangeConfig({ ...config, footnoteMode: 'stress1000' })}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded-xs whitespace-nowrap transition-colors ${
                          config.footnoteMode === 'stress1000'
                            ? 'bg-white text-[#1D4ED8] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        1,000+ Stress
                      </button>
                    </Tooltip>
                    <Tooltip content="Standard literary critical apparatus (~80 curated archival notes)" side="top">
                      <button
                        type="button"
                        onClick={() => onChangeConfig({ ...config, footnoteMode: 'standard' })}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded-xs whitespace-nowrap transition-colors ${
                          config.footnoteMode === 'standard'
                            ? 'bg-white text-[#18181B] shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        Standard (~80)
                      </button>
                    </Tooltip>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Manuscript Chapter Outline */}
      <section className="px-3 py-4 flex-1">
        <div className="flex items-baseline justify-between px-1 mb-2">
          <h3 className="text-xs font-semibold text-[#18181B]">Manuscript Outline</h3>
          <span className="font-mono text-[11px] tabular-nums text-[#52525B]">
            {doc.sections.length} parts
          </span>
        </div>
        <ul className="space-y-0.5">
          {doc.sections.map((sec) => {
            const isActive = sec.id === activeChapterId;
            return (
              <li key={sec.id}>
                <button
                  type="button"
                  onClick={() => onSelectChapter(sec.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                    isActive
                      ? 'bg-white text-[#18181B] border border-[#D4D4D8]'
                      : 'text-[#52525B] hover:bg-white/60 hover:text-[#18181B] border border-transparent'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      dir={doc.metadata.direction}
                      lang={doc.metadata.language}
                      className={`text-[11px] font-medium truncate ${
                        isActive ? 'text-[#1D4ED8]' : 'text-[#52525B]'
                      }`}
                    >
                      {sec.numberLabel}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#52525B] shrink-0">
                      {sec.wordCount.toLocaleString()}
                    </span>
                  </div>
                  <p
                    dir={doc.metadata.direction}
                    lang={doc.metadata.language}
                    className={`text-xs font-medium truncate mt-0.5 ${
                      doc.metadata.direction === 'rtl' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {sec.title}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
