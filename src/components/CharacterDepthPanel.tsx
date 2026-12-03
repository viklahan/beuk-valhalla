import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  GitBranch,
  Layers,
  Users,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import type {
  CharacterDepthDimensions,
  CharacterDepthReport,
} from '../engine/editorialBoardEngine';
import type { SeriesVolumeNumber } from '../types/manuscript';
import { InfoTip } from './Tooltip';

interface CharacterDepthPanelProps {
  depthReport: CharacterDepthReport;
  activeVolume: SeriesVolumeNumber;
  onJumpToVolumeChapter: (
    volume: SeriesVolumeNumber,
    chapterId: string,
    blockId?: string
  ) => void;
}

const DIMENSION_LABELS: Record<keyof CharacterDepthDimensions, string> = {
  agency: 'Agency & Decision',
  voiceDistinctiveness: 'Voice Distinctiveness',
  tellConsistency: 'Tell Consistency',
  motivationStakes: 'Motivation & Stakes',
  arcEvolution: 'Arc (Anti-Reset)',
  relationalDepth: 'Relational Depth',
};

export function CharacterDepthPanel({
  depthReport,
  activeVolume,
  onJumpToVolumeChapter,
}: CharacterDepthPanelProps) {
  const [selectedCharId, setSelectedCharId] = useState<string>(
    () => depthReport.profiles[0]?.id ?? ''
  );

  const selectedProfile = useMemo(() => {
    return (
      depthReport.profiles.find((p) => p.id === selectedCharId) ??
      depthReport.profiles[0] ??
      null
    );
  }, [depthReport.profiles, selectedCharId]);

  const radarData = useMemo(() => {
    if (!selectedProfile) return [];
    return (Object.keys(DIMENSION_LABELS) as Array<keyof CharacterDepthDimensions>).map(
      (key) => ({
        dimension: DIMENSION_LABELS[key],
        score: selectedProfile.dimensions[key],
        benchmark: 80,
      })
    );
  }, [selectedProfile]);

  const leakCount = depthReport.knowledgeMatrix.filter(
    (entry) => entry.status === 'potential-leak'
  ).length;

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E4E7] rounded-md p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#52525B]">Avg Cast Depth</span>
            <Users className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
            {depthReport.avgDepthScore}
            <span className="text-xs font-normal text-[#52525B]">/100</span>
          </p>
          <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
            {depthReport.castCount} profiled characters
          </p>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded-md p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#52525B]">Depth Tiers</span>
            <Layers className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
            {depthReport.threeDimensionalCount}
            <span className="text-xs font-normal text-[#15803D] ml-1.5">3D</span>
          </p>
          <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
            {depthReport.developingCount} developing · {depthReport.flatCount} flat
          </p>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded-md p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#52525B]">Relational Web</span>
            <GitBranch className="w-4 h-4 text-[#18181B]" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#18181B] mt-2">
            {depthReport.relationships.length}
          </p>
          <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
            co-occurrence dynamics
          </p>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded-md p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#52525B]">Knowledge Matrix</span>
            {leakCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
            )}
          </div>
          <p
            className={`font-mono text-2xl font-semibold tabular-nums mt-2 ${
              leakCount > 0 ? 'text-[#B45309]' : 'text-[#15803D]'
            }`}
          >
            {leakCount}
            <span className="text-xs font-normal text-[#52525B] ml-1.5">leaks</span>
          </p>
          <p className="text-[11px] text-[#52525B] mt-1 font-mono tabular-nums">
            {depthReport.knowledgeMatrix.length} tracked facts/artifacts
          </p>
        </div>
      </section>

      {/* Main 6-Dimension Character Inspector */}
      {selectedProfile ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cast List */}
          <div className="lg:col-span-4 bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Cast Depth Roster
              </h3>
              <InfoTip content="Deterministic 6-dimension character depth analysis works on both trilogy volumes and imported/BEUK STUDIO manuscripts with zero AI." />
            </div>
            <div className="divide-y divide-[#F1F1EE] max-h-[460px] overflow-y-auto">
              {depthReport.profiles.map((profile) => {
                const active = profile.id === selectedProfile.id;
                const tierColor =
                  profile.depthTier === 'Three-Dimensional'
                    ? 'text-[#15803D]'
                    : profile.depthTier === 'Developing'
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]';
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setSelectedCharId(profile.id)}
                    className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                      active ? 'bg-[#EFF6FF]/75' : 'hover:bg-[#FAFAF9]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#18181B] truncate">
                        {profile.name}
                      </p>
                      <p className="text-[11px] text-[#52525B] truncate">{profile.role}</p>
                      <p className="font-mono text-[10px] text-[#71717A] mt-0.5 tabular-nums">
                        {profile.chaptersAppearing}/{profile.totalChapters} ch ·{' '}
                        {profile.totalMentions} mentions
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#18181B]">
                        {profile.depthScore}
                      </p>
                      <p className={`font-mono text-[10px] uppercase font-medium ${tierColor}`}>
                        {profile.depthTier === 'Three-Dimensional'
                          ? '3D'
                          : profile.depthTier === 'Developing'
                          ? 'Dev'
                          : 'Flat'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Character 6-Dimension Radar + Evidence */}
          <div className="lg:col-span-8 bg-white border border-[#E4E4E7] rounded-md p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F1F1EE]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-editorial text-lg font-semibold text-[#18181B]">
                    {selectedProfile.name}
                  </h3>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded border border-[#E4E4E7] bg-[#FAFAF9] text-[#52525B]">
                    {selectedProfile.source}
                  </span>
                </div>
                <p className="text-xs text-[#52525B] mt-0.5">{selectedProfile.role}</p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-xl font-semibold text-[#18181B]">
                  {selectedProfile.depthScore}
                  <span className="text-xs font-normal text-[#71717A]">/100</span>
                </p>
                <p
                  className={`text-[11px] font-semibold ${
                    selectedProfile.depthTier === 'Three-Dimensional'
                      ? 'text-[#15803D]'
                      : selectedProfile.depthTier === 'Developing'
                      ? 'text-[#B45309]'
                      : 'text-[#B91C1C]'
                  }`}
                >
                  {selectedProfile.depthTier}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              {/* Recharts 6D Radar */}
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="74%">
                    <PolarGrid stroke="#E4E4E7" />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fontSize: 10, fill: '#52525B' }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fontSize: 9, fill: '#A1A1AA' }}
                    />
                    <Radar
                      name="Benchmark"
                      dataKey="benchmark"
                      stroke="#A1A1AA"
                      strokeDasharray="3 3"
                      fill="transparent"
                    />
                    <Radar
                      name={selectedProfile.name}
                      dataKey="score"
                      stroke="#1D4ED8"
                      fill="#1D4ED8"
                      fillOpacity={0.18}
                    />
                    <RechartsTooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* 6-Dimension Bars */}
              <div className="space-y-2.5">
                {(
                  Object.keys(DIMENSION_LABELS) as Array<keyof CharacterDepthDimensions>
                ).map((dimKey) => {
                  const score = selectedProfile.dimensions[dimKey];
                  const barColor =
                    score >= 80
                      ? 'bg-[#15803D]'
                      : score >= 62
                      ? 'bg-[#1D4ED8]'
                      : 'bg-[#D97706]';
                  return (
                    <div key={dimKey} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#18181B]">
                          {DIMENSION_LABELS[dimKey]}
                        </span>
                        <span className="font-mono tabular-nums text-[#52525B]">{score}/100</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#F1F1EE] rounded overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded`}
                          style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Empirical Metrics + Tell & Anti-Reset Check */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#F1F1EE] font-mono text-[11px] tabular-nums">
              <div className="p-2.5 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                <span className="block text-[10px] text-[#71717A] uppercase">Act Spread</span>
                <span className="font-semibold text-[#18181B]">
                  I:{selectedProfile.actDistribution.act1} · II:
                  {selectedProfile.actDistribution.act2} · III:
                  {selectedProfile.actDistribution.act3}
                </span>
              </div>
              <div className="p-2.5 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                <span className="block text-[10px] text-[#71717A] uppercase">Active Verbs</span>
                <span className="font-semibold text-[#18181B]">
                  {Math.round(selectedProfile.activeVerbRatio * 100)}%
                </span>
              </div>
              <div className="p-2.5 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                <span className="block text-[10px] text-[#71717A] uppercase">Dialogue Scenes</span>
                <span className="font-semibold text-[#18181B]">
                  {Math.round(selectedProfile.dialoguePresenceRatio * 100)}%
                </span>
              </div>
              <div className="p-2.5 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                <span className="block text-[10px] text-[#71717A] uppercase">Anti-Reset Arc</span>
                <span
                  className={`font-semibold ${
                    selectedProfile.antiResetVerified ? 'text-[#15803D]' : 'text-[#B45309]'
                  }`}
                >
                  {selectedProfile.antiResetVerified ? 'Verified' : 'Needs Review'}
                </span>
              </div>
            </div>

            {/* Physical Tell & Editorial Notes */}
            <div className="space-y-2.5 pt-2">
              {selectedProfile.physicalTell && (
                <p className="text-xs text-[#52525B]">
                  <span className="font-semibold text-[#18181B]">Tracked Physical Tell:</span>{' '}
                  {selectedProfile.physicalTell}{' '}
                  <span className="font-mono text-[11px] text-[#71717A]">
                    ({selectedProfile.tellEvidenceCount} chapter matches)
                  </span>
                </p>
              )}
              {selectedProfile.editorialNotes.length > 0 && (
                <ul className="space-y-1.5 bg-[#FAFAF9] border border-[#E4E4E7] rounded p-3 text-xs text-[#52525B]">
                  {selectedProfile.editorialNotes.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">
                      • {note}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="bg-white border border-[#E4E4E7] rounded-md p-6 text-xs text-[#52525B]">
          No recurring character entities were detected in the current manuscript.
        </div>
      )}

      {/* Relationship Web & Knowledge Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Cast Relationship Co-Occurrence Matrix */}
        <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Cast Relationship Co-Occurrence Web
            </h3>
            <span className="font-mono text-[10px] text-[#71717A]">
              {depthReport.relationships.length} edges
            </span>
          </div>
          {depthReport.relationships.length === 0 ? (
            <p className="p-4 text-xs text-[#52525B]">
              No multi-character shared chapter intersections detected yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#F1F1EE] max-h-72 overflow-y-auto">
              {depthReport.relationships.slice(0, 12).map((edge) => (
                <li
                  key={`${edge.sourceId}-${edge.targetId}`}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#18181B] truncate">
                      {edge.sourceName} <span className="text-[#A1A1AA]">↔</span> {edge.targetName}
                    </p>
                    <p className="text-[11px] text-[#52525B]">{edge.dynamicLabel}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#1D4ED8] shrink-0 tabular-nums">
                    {edge.sharedChapters} {edge.sharedChapters === 1 ? 'ch' : 'chs'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Knowledge Matrix (Who Knows What, When) */}
        <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Knowledge Matrix (Who Knows What, When)
              </h3>
              <InfoTip content="Verifies that characters only act on artifacts, ciphers, or secrets after they are discovered on the page—catching omniscient leaks early." />
            </div>
            <span className="font-mono text-[10px] text-[#71717A]">
              {leakCount === 0 ? 'Zero Leaks' : `${leakCount} Potential Leak(s)`}
            </span>
          </div>
          <ul className="divide-y divide-[#F1F1EE] max-h-72 overflow-y-auto">
            {depthReport.knowledgeMatrix.map((item) => (
              <li
                key={item.id}
                className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    {item.status === 'potential-leak' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    )}
                    <span className="font-medium text-[#18181B] truncate">
                      {item.factOrArtifact}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#52525B] leading-snug">{item.note}</p>
                </div>
                {item.earliestMentionChapterId && (
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToVolumeChapter(activeVolume, item.earliestMentionChapterId!)
                    }
                    className="inline-flex items-center gap-0.5 text-[11px] font-mono text-[#1D4ED8] hover:underline shrink-0"
                  >
                    <span>{item.earliestMentionChapterId.toUpperCase()}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
