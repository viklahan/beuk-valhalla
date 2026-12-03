import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Download, Layers, Loader2 } from 'lucide-react';
import {
  CHEKHOV_ARTIFACTS,
  SERIES_CHARACTERS,
  SERIES_TITLE_BY_LANG,
  SERIES_VOLUMES,
  VOLUME_HANDOFF_BRIDGES,
  VOLUME_ORDER,
} from '../engine/seriesData';
import { getLanguageOption } from '../engine/languagePacks';
import { ManuscriptLanguage, SeriesVolumeNumber, StressTestConfig } from '../types/manuscript';

interface SeriesContinuityViewProps {
  config: StressTestConfig;
  language: ManuscriptLanguage;
  onSelectVolume: (volume: SeriesVolumeNumber) => void;
  onToggleBoxSetVolume: (volume: SeriesVolumeNumber) => void;
  onJumpToVolumeChapter: (volume: SeriesVolumeNumber, chapterId: string, blockId?: string) => void;
  onOpenTimeline: () => void;
  onExportBoxSet: () => void;
  isExporting: boolean;
}

export function SeriesContinuityView({
  config,
  language,
  onSelectVolume,
  onToggleBoxSetVolume,
  onJumpToVolumeChapter,
  onOpenTimeline,
  onExportBoxSet,
  isExporting,
}: SeriesContinuityViewProps) {
  const [selectedCharId, setSelectedCharId] = useState<string>('all');

  const langOption = getLanguageOption(language);
  const isRtl = langOption.direction === 'rtl';
  const seriesTitle = SERIES_TITLE_BY_LANG[language] || SERIES_TITLE_BY_LANG.en;
  const visibleCharacters =
    selectedCharId === 'all'
      ? SERIES_CHARACTERS
      : SERIES_CHARACTERS.filter((c) => c.id === selectedCharId);

  const selectedVolCount = config.boxSetVolumes.length;

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto manuscript-scroll bg-[#F8F8F6] px-8 py-7">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Bar */}
        <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <p className="text-xs font-medium text-[#52525B]">
              Multi-Volume Series Architecture · Master Anchor Calendar (14 Oct 1962 – 14 Feb 1963)
            </p>
            <h1
              dir={langOption.direction}
              lang={langOption.bcp47}
              className={`font-editorial text-2xl font-semibold text-[#18181B] mt-1 ${
                isRtl ? 'text-right' : 'text-left'
              }`}
            >
              {seriesTitle}
            </h1>
            <p className="text-xs text-[#52525B] mt-1 max-w-2xl leading-relaxed">
              Three continuous {config.targetWordCount.toLocaleString()}+ word volumes ({(config.targetWordCount * 3).toLocaleString()}+
              words combined) bound by one chronological clock, five interconnected characters with
              persistent physical tells and moral arcs, formal volume-to-volume handoff inventories,
              and five audited Chekhov’s Gun payoffs.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenTimeline}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4D8] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Chronology Timeline</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={isExporting || selectedVolCount === 0}
              onClick={onExportBoxSet}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-55 rounded-md transition-colors whitespace-nowrap"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                Export Box Set ({selectedVolCount} {selectedVolCount === 1 ? 'Vol' : 'Vols'} + CANON.md .zip)
              </span>
            </button>
          </div>
        </header>

        {/* 1. Three-Volume Trilogy Shelf */}
        <section aria-label="Series Volumes">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">
              1. Master Series Volumes &amp; Box Set Selection
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#52525B]">
              ~{(config.targetWordCount * selectedVolCount).toLocaleString()} combined words selected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {VOLUME_ORDER.map((volNum) => {
              const vol = SERIES_VOLUMES[volNum];
              const isActive = config.volumeNumber === volNum;
              const isInBoxSet = config.boxSetVolumes.includes(volNum);
              const isOnlyBoxVol = isInBoxSet && selectedVolCount === 1;

              return (
                <article
                  key={volNum}
                  className={`bg-white border rounded-md p-4 flex flex-col justify-between transition-colors ${
                    isActive ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20' : 'border-[#E4E4E7]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        dir={langOption.direction}
                        lang={langOption.bcp47}
                        className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]"
                      >
                        {vol.localizedVolumeTag[language]}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#52525B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isInBoxSet}
                          disabled={isOnlyBoxVol}
                          onChange={() => onToggleBoxSetVolume(volNum)}
                          className="accent-[#1D4ED8]"
                        />
                        <span>In Box Set</span>
                      </label>
                    </div>

                    <h3
                      dir={langOption.direction}
                      lang={langOption.bcp47}
                      className={`font-editorial text-lg font-semibold text-[#18181B] leading-snug ${
                        isRtl ? 'text-right' : 'text-left'
                      }`}
                    >
                      {vol.localizedTitle[language]}
                    </h3>
                    {language !== 'en' && (
                      <p className="text-[11px] text-[#52525B] mt-0.5">{vol.titleEn}</p>
                    )}

                    <p className="font-mono text-[11px] tabular-nums text-[#52525B] mt-2">
                      {vol.timelineSpan} · ISBN {vol.isbn}
                    </p>
                    <p className="text-xs text-[#52525B] mt-2 leading-relaxed">{vol.synopsis}</p>
                    <p className="font-mono text-[11px] text-[#71717A] mt-2.5 leading-snug">
                      Route: {vol.primaryRoute}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F1EE] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectVolume(volNum);
                        onJumpToVolumeChapter(volNum, 'ch-01', 'ch-01-open');
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        isActive ? 'text-[#1D4ED8]' : 'text-[#18181B] hover:text-[#1D4ED8]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isActive ? 'Open Active Volume' : `Load Volume ${vol.roman}`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onJumpToVolumeChapter(volNum, 'front-matter', 'fm-handoff-sub')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#18181B]"
                    >
                      <span>Handoff</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 2. Interconnected Character Matrix Across Volumes I–III */}
        <section aria-label="Interconnected Character Matrix">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">
                2. Interconnected Character Continuity &amp; Knowledge Matrix
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Every recurring character retains physical wounds, behavioral tells, burned aliases,
                carried artifacts, and page-earned knowledge across all three volumes.
              </p>
            </div>

            <div className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7] flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedCharId('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  selectedCharId === 'all'
                    ? 'bg-white text-[#18181B] shadow-2xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                All 5 Cast
              </button>
              {SERIES_CHARACTERS.map((char) => (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => setSelectedCharId(char.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                    selectedCharId === char.id
                      ? 'bg-white text-[#18181B] shadow-2xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {char.name.split(' ').slice(-1)[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {visibleCharacters.map((char) => (
              <div
                key={char.id}
                className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden"
              >
                <div className="px-4 py-3 bg-[#F1F1EE]/70 border-b border-[#E4E4E7] flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-base font-semibold text-[#18181B]">
                      {char.name}{' '}
                      <span className="font-sans text-xs font-normal text-[#52525B]">
                        — {char.role}
                      </span>
                    </h3>
                    <p className="text-xs text-[#52525B] mt-1">
                      <strong className="text-[#18181B]">Persistent Tell:</strong> {char.physicalTell}
                    </p>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      <strong className="text-[#18181B]">Anti-Reset Moral Arc:</strong>{' '}
                      {char.moralArcSummary}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E4E7]">
                  {VOLUME_ORDER.map((volNum) => {
                    const st = char.volumes[volNum];
                    const vol = SERIES_VOLUMES[volNum];
                    return (
                      <div key={volNum} className="p-4 text-xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#1D4ED8]">
                            Vol. {vol.roman} · {st.stationCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToVolumeChapter(volNum, st.keyChapterId, `${st.keyChapterId}-continuity`)
                            }
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1D4ED8] hover:underline"
                          >
                            <span>Inspect {st.keyChapterId.toUpperCase()}</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="font-semibold text-[#18181B]">{st.location}</p>
                        <p className="text-[#52525B]">
                          <strong className="text-[#18181B]">Status/Alias:</strong> {st.aliasStatus}
                        </p>
                        <p className="text-[#52525B]">
                          <strong className="text-[#18181B]">Physical State:</strong>{' '}
                          {st.physicalState}
                        </p>
                        <p className="text-[#52525B]">
                          <strong className="text-[#18181B]">Carried Items:</strong>{' '}
                          {st.carriedArtifacts.join(' · ')}
                        </p>
                        <p className="text-[#52525B]">
                          <strong className="text-[#18181B]">Earned Knowledge:</strong>{' '}
                          {st.knowledgeEarned}
                        </p>
                        <p className="text-[#52525B]">
                          <strong className="text-[#18181B]">Moral Shift:</strong>{' '}
                          {st.moralEvolution}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Volume-to-Volume Handoff Bridges (No Convenient Resets) */}
        <section aria-label="Volume-to-Volume Handoff Bridges">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">
              3. Volume-to-Volume Handoff Inventories (No Convenient Resets)
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Exact physical, operational, and inventory state carried across volume boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {VOLUME_HANDOFF_BRIDGES.map((bridge) => (
              <div
                key={`${bridge.fromVolume}-${bridge.toVolume}`}
                className="bg-white border border-[#E4E4E7] rounded-md p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F1F1EE]">
                  <div className="flex items-center gap-2 font-sans text-xs font-semibold text-[#18181B]">
                    <Layers className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span>Volume {SERIES_VOLUMES[bridge.fromVolume].roman}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#52525B]" aria-hidden="true" />
                    <span>Volume {SERIES_VOLUMES[bridge.toVolume].roman}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#1D4ED8]">
                    {bridge.handoffTimestamp}
                  </span>
                </div>

                <p className="text-xs font-medium text-[#18181B]">{bridge.handoffLocation}</p>
                <p className="text-xs text-[#52525B] leading-relaxed">{bridge.summary}</p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  Transit Constraint: {bridge.transitWindow}
                </p>

                <div>
                  <p className="text-[11px] font-semibold text-[#18181B] mb-1">
                    Active Fallout Honored on Page
                  </p>
                  <ul className="space-y-1 text-xs text-[#52525B] list-disc pl-4">
                    {bridge.falloutPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#F1F1EE]">
                  <p className="text-[11px] font-semibold text-[#18181B] mb-1">
                    Carried Inventory Verified
                  </p>
                  <p className="font-mono text-[11px] text-[#52525B] leading-relaxed">
                    {bridge.carriedInventory.join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Chekhov's Gun Plant-and-Payoff Audit Table */}
        <section aria-label="Chekhov's Gun Audit">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">
              4. Chekhov’s Gun Plant-and-Payoff Audit (Vol I → Vol II → Vol III)
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Every narrative object emphasized in Volume I escalates through Volume II and delivers
              a tangible plot payoff in Volume III.
            </p>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F1F1EE] border-b border-[#E4E4E7] text-[#18181B]">
                  <th className="px-4 py-3 font-semibold min-w-[200px]">Artifact / Tell</th>
                  <th className="px-4 py-3 font-semibold min-w-[220px]">Plant (Volume I)</th>
                  <th className="px-4 py-3 font-semibold min-w-[220px]">Escalation (Volume II)</th>
                  <th className="px-4 py-3 font-semibold min-w-[220px]">Payoff (Volume III)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {CHEKHOV_ARTIFACTS.map((art) => (
                  <tr key={art.id} className="hover:bg-[#F8F8F6] transition-colors">
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-[#18181B]">{art.name}</p>
                      <p className="font-mono text-[11px] text-[#52525B] mt-0.5">{art.category}</p>
                    </td>
                    {[art.planted, art.escalated, art.payoff].map((stage, sIdx) => (
                      <td key={sIdx} className="px-4 py-3 align-top text-[#52525B] leading-relaxed">
                        <p>{stage.detail}</p>
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToVolumeChapter(
                              stage.volume,
                              stage.chapterId,
                              `${stage.chapterId}-continuity`
                            )
                          }
                          className="mt-1.5 inline-flex items-center gap-0.5 font-mono text-[11px] font-medium text-[#1D4ED8] hover:underline"
                        >
                          <span>
                            Vol. {SERIES_VOLUMES[stage.volume].roman} · {stage.chapterId.toUpperCase()}
                          </span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
