import {
  ChapterSection,
  ManuscriptDocument,
  SeriesVolumeNumber,
} from '../types/manuscript';
import { parseCanonMarkdown, type ParsedCanonData } from './canonParser';
import {
  type ContinuityAuditReport,
  runContinuityAuditAgent,
} from './continuityAuditAgent';
import { runEReaderPreflight } from './ereaderProfiles';
import { CHEKHOV_ARTIFACTS, SERIES_CHARACTERS } from './seriesData';

export type CharacterDepthTier =
  | 'Three-Dimensional'
  | 'Developing'
  | 'Flat / Needs Depth';

export interface CharacterDepthDimensions {
  agency: number; // 0 - 100
  voiceDistinctiveness: number; // 0 - 100
  tellConsistency: number; // 0 - 100
  motivationStakes: number; // 0 - 100
  arcEvolution: number; // 0 - 100
  relationalDepth: number; // 0 - 100
}

export interface CharacterRelationshipEdge {
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  sharedChapters: number;
  chapterIds: string[];
  dynamicLabel: 'Primary Foil / Alliance' | 'Recurring Counterpart' | 'Brief Intersection';
}

export interface CharacterDepthProfile {
  id: string;
  name: string;
  role: string;
  source: 'canon' | 'series-bible' | 'manuscript-discovered';
  depthScore: number; // 0 - 100 weighted composite
  depthTier: CharacterDepthTier;
  dimensions: CharacterDepthDimensions;
  totalMentions: number;
  chaptersAppearing: number;
  totalChapters: number;
  actDistribution: { act1: number; act2: number; act3: number };
  activeVerbRatio: number; // 0 - 1
  dialoguePresenceRatio: number; // 0 - 1
  distinctiveVocabRatio: number; // 0 - 1
  physicalTell: string;
  tellEvidenceCount: number;
  carriedWoundsOrStakes: string[];
  antiResetVerified: boolean;
  editorialNotes: string[];
  strongestDimension: keyof CharacterDepthDimensions;
  weakestDimension: keyof CharacterDepthDimensions;
}

export interface KnowledgeMatrixEntry {
  id: string;
  factOrArtifact: string;
  category: string;
  discoveredVolume: SeriesVolumeNumber;
  discoveredChapterId: string;
  earliestMentionChapterId: string | null;
  earliestMentionChapterNum: number | null;
  discoveredChapterNum: number;
  status: 'earned' | 'potential-leak' | 'unreferenced-in-volume';
  knownBy: string[];
  note: string;
}

export interface CharacterDepthReport {
  generatedAtIso: string;
  volumeNumber: SeriesVolumeNumber;
  castCount: number;
  avgDepthScore: number;
  threeDimensionalCount: number;
  developingCount: number;
  flatCount: number;
  profiles: CharacterDepthProfile[];
  relationships: CharacterRelationshipEdge[];
  knowledgeMatrix: KnowledgeMatrixEntry[];
  boardRecommendations: string[];
}

export type EditorialVerdict =
  | 'approved-for-typesetting'
  | 'conditional-revision'
  | 'hold-continuity-blockers';

export interface EditorialBoardGate {
  id: string;
  label: string;
  ownerRole: string;
  score: number;
  status: 'pass' | 'warn' | 'fail';
  summary: string;
}

export interface EditorialBoardDossier {
  generatedAtIso: string;
  verdict: EditorialVerdict;
  verdictLabel: string;
  compositeScore: number;
  volumeNumber: SeriesVolumeNumber;
  language: string;
  wordCount: number;
  gates: EditorialBoardGate[];
  characterDepth: CharacterDepthReport;
  auditSummary: {
    overallHealthScore: number;
    errorCount: number;
    warningCount: number;
    infoCount: number;
    readingEase: number;
    gradeLevel: number;
    readabilityScale: string;
    escalationSlope: number;
    curveVerdict: string;
    scenePlateauCount: number;
    canonValid: boolean;
    kindlePreflightStatus: 'ready' | 'warnings' | 'action-required';
  };
  boardSummaryMarkdown: string;
}

const ACTIVE_AGENCY_VERBS = [
  'decided', 'confronted', 'refused', 'uncovered', 'unlocked', 'forged', 'smuggled',
  'traced', 'intercepted', 'demanded', 'verified', 'measured', 'altered', 'burned',
  'crossed', 'exposed', 'testified', 'secured', 'escaped', 'signaled', 'calculated',
  'investigated', 'challenged', 'broke', 'hid', 'retrieved', 'proved', 'switched',
  'chose', 'risked', 'entered', 'locked', 'opened', 'signed', 'checked', 'compared',
  'noted', 'recorded', 'filed', 'handed', 'flagged', 'aligned', 'struck', 'placed',
];

const PASSIVE_RECEPTION_VERBS = [
  'waited', 'watched', 'listened', 'wondered', 'hoped', 'seemed', 'appeared',
  'remained', 'stood', 'sat', 'heard', 'felt', 'noticed', 'was told', 'was given',
  'was forced', 'watched as', 'let', 'allowed', 'accepted',
];

const STAKES_MOTIVATION_CUES = [
  'warrant', 'suspended', 'burned', 'splint', 'fracture', 'wound', 'bruised',
  'watch-list', 'watchlist', 'amnesty', 'compromise', 'oath', 'guilt', 'duty',
  'tribunal', 'raid', 'expulsion', 'smuggle', 'blackmail', 'secret', 'betray',
  'protect', 'save', 'evidence', 'proof', 'truth', 'cost', 'consequence', 'risk',
  'deadline', 'quarantine', 'arrest', 'alias', 'forged', 'counterfeit',
];

const NON_CHARACTER_CAPITALIZED = new Set([
  'The', 'This', 'That', 'These', 'Those', 'When', 'Where', 'While', 'Before',
  'After', 'During', 'Under', 'Over', 'Between', 'Through', 'Inside', 'Outside',
  'Chapter', 'Volume', 'Section', 'Appendix', 'Table', 'Figure', 'Plate', 'Note',
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December', 'Vienna', 'Graz', 'Trieste',
  'Venice', 'Zurich', 'Basel', 'Bern', 'Geneva', 'Milan', 'Innsbruck', 'Prague',
  'Brno', 'Munich', 'Stuttgart', 'Gotthard', 'Adriatic', 'Alpine', 'Meridian',
  'Northbridge', 'Archival', 'Press', 'Station', 'Central', 'European', 'Swiss',
  'Austrian', 'Italian', 'German', 'French', 'British', 'Soviet', 'Cold', 'War',
  'From', 'Subject', 'Classification', 'Date', 'Dear', 'Cross', 'Reference',
]);

function extractSectionText(section: ChapterSection): string {
  const chunks: string[] = [section.title, section.location, section.dateline];
  for (const block of section.blocks) {
    if (block.type === 'paragraph') {
      chunks.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'dropcap-paragraph') {
      chunks.push(`${block.leadIn} ${block.runs.map((r) => r.text).join('')}`);
    } else if (block.type === 'blockquote') {
      chunks.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'letter') {
      chunks.push(block.salutation);
      for (const p of block.paragraphs) {
        chunks.push(p.map((r) => r.text).join(''));
      }
    } else if (block.type === 'field-report') {
      for (const line of block.lines) {
        chunks.push(line.map((r) => r.text).join(''));
      }
    }
  }
  return chunks.join(' ');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
}

function extractNameTokens(fullName: string): string[] {
  const cleaned = fullName.replace(/^(Dr\.|Inspector|Prof\.|Mr\.|Mrs\.|Ms\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter((p) => p.length >= 3);
  const tokens = new Set<string>([cleaned]);
  for (const part of parts) {
    tokens.add(part);
  }
  return Array.from(tokens);
}

function discoverManuscriptCharacters(
  chapterTexts: Array<{ section: ChapterSection; text: string }>,
  existingNames: Set<string>
): Array<{ id: string; name: string; role: string }> {
  const candidateCounts = new Map<string, number>();
  const namePattern = /\b([A-Z][a-zà-öø-ÿ]{2,16}\s+[A-Z][a-zà-öø-ÿ]{2,18})\b/g;

  for (const { text } of chapterTexts) {
    let match: RegExpExecArray | null;
    while ((match = namePattern.exec(text)) !== null) {
      const candidate = match[1].trim();
      const [first, second] = candidate.split(/\s+/);
      if (NON_CHARACTER_CAPITALIZED.has(first) || NON_CHARACTER_CAPITALIZED.has(second)) {
        continue;
      }
      if (existingNames.has(candidate.toLowerCase())) continue;
      candidateCounts.set(candidate, (candidateCounts.get(candidate) ?? 0) + 1);
    }
  }

  return Array.from(candidateCounts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name], idx) => ({
      id: `ms-char-${idx + 1}`,
      name,
      role: 'Manuscript-Detected Recurring Character',
    }));
}

function parseChapterNumber(chapterId: string, fallbackIndex: number): number {
  const m = /(\d+)/.exec(chapterId);
  return m ? Number.parseInt(m[1], 10) : fallbackIndex + 1;
}

function clampScore(value: number): number {
  return Math.max(15, Math.min(100, Math.round(value)));
}

/**
 * Deterministic 6-Dimension Character Depth Checker + Relationship Web + Knowledge Matrix.
 * Runs 100% locally / zero-AI on both built-in trilogy volumes and external/imported manuscripts.
 */
export function analyzeCharacterDepth(
  doc: ManuscriptDocument,
  canonMarkdown: string,
  precomputedAudit?: ContinuityAuditReport
): CharacterDepthReport {
  const canon: ParsedCanonData = precomputedAudit?.canon ?? parseCanonMarkdown(canonMarkdown);
  const volumeNumber: SeriesVolumeNumber = doc.metadata.volumeNumber ?? 1;
  const isImported = Boolean(doc.metadata.isImported);

  const chapterSections = doc.sections.filter((s) => s.kind === 'chapter');
  const effectiveSections = chapterSections.length > 0 ? chapterSections : doc.sections;
  const chapterTexts = effectiveSections.map((section) => ({
    section,
    text: extractSectionText(section),
  }));

  // Build unified cast roster
  interface CastSeed {
    id: string;
    name: string;
    role: string;
    source: CharacterDepthProfile['source'];
    physicalTell: string;
    woundsOrStakes: string[];
    antiResetVerified: boolean;
  }

  const castSeeds: CastSeed[] = [];
  const seenNames = new Set<string>();

  if (!isImported) {
    for (const sc of SERIES_CHARACTERS) {
      const volState = sc.volumes[volumeNumber];
      const auditMatch = precomputedAudit?.characterAudits.find((c) => c.id === sc.id);
      castSeeds.push({
        id: sc.id,
        name: sc.name,
        role: sc.role,
        source: 'series-bible',
        physicalTell: sc.physicalTell,
        woundsOrStakes: [
          volState.physicalState,
          volState.aliasStatus,
          ...volState.carriedArtifacts.slice(0, 2),
        ].filter(Boolean),
        antiResetVerified: auditMatch ? auditMatch.moralArcAntiReset && auditMatch.woundCarryoverVerified : true,
      });
      seenNames.add(sc.name.toLowerCase());
      extractNameTokens(sc.name).forEach((t) => seenNames.add(t.toLowerCase()));
    }
  }

  // Merge any additional CANON.md characters not already in SERIES_CHARACTERS
  for (const cc of canon.characters) {
    if (seenNames.has(cc.name.toLowerCase())) continue;
    const auditMatch = precomputedAudit?.characterAudits.find((c) => c.id === cc.id);
    castSeeds.push({
      id: cc.id,
      name: cc.name,
      role: cc.role || 'Canon Cast Member',
      source: 'canon',
      physicalTell: cc.persistentTell || 'Behavioral tell recorded in CANON.md',
      woundsOrStakes: [cc.role, `Born ${cc.birthDate}`],
      antiResetVerified: auditMatch ? auditMatch.moralArcAntiReset : true,
    });
    seenNames.add(cc.name.toLowerCase());
    extractNameTokens(cc.name).forEach((t) => seenNames.add(t.toLowerCase()));
  }

  // For imported / external BEUK STUDIO manuscripts, discover recurring named entities automatically
  if (isImported || castSeeds.length === 0) {
    const discovered = discoverManuscriptCharacters(chapterTexts, seenNames);
    for (const d of discovered) {
      castSeeds.push({
        id: d.id,
        name: d.name,
        role: d.role,
        source: 'manuscript-discovered',
        physicalTell: 'Auto-detected recurring named character (define explicit tell in CANON.md)',
        woundsOrStakes: [],
        antiResetVerified: true,
      });
    }
  }

  // Compute global average sentence length for voice distinctiveness baseline
  const allSentences = chapterTexts.flatMap((ct) => splitSentences(ct.text));
  const globalAvgSentenceWords =
    allSentences.length > 0
      ? allSentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / allSentences.length
      : 18;

  // Map chapter appearances per character for relationship co-occurrence matrix
  const chapterPresenceMap = new Map<string, Set<string>>();

  const profiles: CharacterDepthProfile[] = castSeeds.map((seed) => {
    const tokens = extractNameTokens(seed.name);
    const tokenRegex = new RegExp(`\\b(${tokens.map(escapeRegExp).join('|')})\\b`, 'gi');
    const tellKeywords = seed.physicalTell
      .toLowerCase()
      .split(/[^a-zà-öø-ÿ0-9]+/)
      .filter((w) => w.length >= 5)
      .slice(0, 6);

    let totalMentions = 0;
    let activeVerbHits = 0;
    let passiveVerbHits = 0;
    let dialogueSentenceHits = 0;
    let matchedSentenceCount = 0;
    let matchedSentenceWordSum = 0;
    let stakesHits = 0;
    let tellEvidenceCount = 0;
    const uniqueWordsNearChar = new Set<string>();
    let totalWordsNearChar = 0;
    const appearingChapterIds = new Set<string>();
    const actDistribution = { act1: 0, act2: 0, act3: 0 };

    const totalCh = Math.max(1, chapterTexts.length);

    chapterTexts.forEach(({ section, text }, chIdx) => {
      const matches = text.match(tokenRegex);
      if (!matches || matches.length === 0) return;

      appearingChapterIds.add(section.id);
      totalMentions += matches.length;

      const frac = totalCh <= 1 ? 0.5 : chIdx / (totalCh - 1);
      if (frac < 0.34) actDistribution.act1 += matches.length;
      else if (frac < 0.67) actDistribution.act2 += matches.length;
      else actDistribution.act3 += matches.length;

      const sentences = splitSentences(text);
      for (const sentence of sentences) {
        tokenRegex.lastIndex = 0;
        if (!tokenRegex.test(sentence)) continue;
        matchedSentenceCount += 1;

        const words = sentence.toLowerCase().match(/[a-zà-öø-ÿ]{3,}/g) ?? [];
        matchedSentenceWordSum += words.length;
        totalWordsNearChar += words.length;
        words.forEach((w) => uniqueWordsNearChar.add(w));

        const lowerSent = sentence.toLowerCase();
        if (/["“”«»—]/.test(sentence) || /\b(said|asked|replied|whispered|murmured|insisted|warned|answered)\b/i.test(sentence)) {
          dialogueSentenceHits += 1;
        }
        for (const v of ACTIVE_AGENCY_VERBS) {
          if (lowerSent.includes(v)) {
            activeVerbHits += 1;
            break;
          }
        }
        for (const pv of PASSIVE_RECEPTION_VERBS) {
          if (lowerSent.includes(pv)) {
            passiveVerbHits += 1;
            break;
          }
        }
        for (const cue of STAKES_MOTIVATION_CUES) {
          if (lowerSent.includes(cue)) {
            stakesHits += 1;
            break;
          }
        }
        for (const tk of tellKeywords) {
          if (lowerSent.includes(tk)) {
            tellEvidenceCount += 1;
            break;
          }
        }
      }
    });

    chapterPresenceMap.set(seed.id, appearingChapterIds);

    // 1. Agency & Active Decision Ratio (0–100)
    const verbTotal = activeVerbHits + passiveVerbHits;
    const activeVerbRatio =
      verbTotal > 0 ? Number((activeVerbHits / verbTotal).toFixed(2)) : totalMentions > 0 ? 0.62 : 0.35;
    const agencyScore = clampScore(
      42 + activeVerbRatio * 48 + Math.min(10, Math.log2(Math.max(1, activeVerbHits + 1)) * 3)
    );

    // 2. Dialogue & Voice Distinctiveness (0–100)
    const dialoguePresenceRatio =
      matchedSentenceCount > 0
        ? Number((dialogueSentenceHits / matchedSentenceCount).toFixed(2))
        : 0;
    const distinctiveVocabRatio =
      totalWordsNearChar > 0
        ? Number(Math.min(1, uniqueWordsNearChar.size / Math.max(25, Math.min(totalWordsNearChar, 320))).toFixed(2))
        : 0.45;
    const charAvgSentenceWords =
      matchedSentenceCount > 0 ? matchedSentenceWordSum / matchedSentenceCount : globalAvgSentenceWords;
    const cadenceDivergence = Math.min(12, Math.abs(charAvgSentenceWords - globalAvgSentenceWords) * 2.2);
    const voiceDistinctivenessScore = clampScore(
      44 + dialoguePresenceRatio * 26 + distinctiveVocabRatio * 22 + cadenceDivergence
    );

    // 3. Behavioral Tell & Habit Consistency (0–100)
    const hasDefinedTell = seed.source !== 'manuscript-discovered' && seed.physicalTell.length > 10;
    const tellConsistencyScore = clampScore(
      (hasDefinedTell ? 68 : 42) +
        Math.min(24, tellEvidenceCount * 6) +
        (appearingChapterIds.size >= 3 ? 8 : appearingChapterIds.size * 2)
    );

    // 4. Motivation Clarity & Stakes (0–100)
    const stakesDensity = matchedSentenceCount > 0 ? stakesHits / matchedSentenceCount : 0;
    const canonStakesBonus = Math.min(16, seed.woundsOrStakes.length * 5);
    const motivationStakesScore = clampScore(48 + stakesDensity * 38 + canonStakesBonus);

    // 5. Arc Evolution & Anti-Reset Integrity (0–100)
    const actsCovered = [actDistribution.act1, actDistribution.act2, actDistribution.act3].filter(
      (c) => c > 0
    ).length;
    const canonEventsCount = canon.events.filter((ev) => ev.characterIds.includes(seed.id)).length;
    const arcEvolutionScore = clampScore(
      42 +
        actsCovered * 13 +
        (seed.antiResetVerified ? 14 : -15) +
        Math.min(10, canonEventsCount * 2)
    );

    // 6. Relational Density (preliminary; refined after pair loop below)
    const relationalBase = clampScore(
      48 + Math.min(32, appearingChapterIds.size * 4) + (canonEventsCount >= 3 ? 12 : canonEventsCount * 3)
    );

    const dimensions: CharacterDepthDimensions = {
      agency: agencyScore,
      voiceDistinctiveness: voiceDistinctivenessScore,
      tellConsistency: tellConsistencyScore,
      motivationStakes: motivationStakesScore,
      arcEvolution: arcEvolutionScore,
      relationalDepth: relationalBase,
    };

    const weightedScore = Math.round(
      dimensions.agency * 0.2 +
        dimensions.voiceDistinctiveness * 0.16 +
        dimensions.tellConsistency * 0.16 +
        dimensions.motivationStakes * 0.16 +
        dimensions.arcEvolution * 0.18 +
        dimensions.relationalDepth * 0.14
    );

    const depthTier: CharacterDepthTier =
      weightedScore >= 82
        ? 'Three-Dimensional'
        : weightedScore >= 65
        ? 'Developing'
        : 'Flat / Needs Depth';

    const dimEntries = Object.entries(dimensions) as Array<
      [keyof CharacterDepthDimensions, number]
    >;
    const strongestDimension = dimEntries.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
    const weakestDimension = dimEntries.reduce((a, b) => (b[1] < a[1] ? b : a))[0];

    const editorialNotes: string[] = [];
    if (dimensions.agency < 72) {
      editorialNotes.push(
        `Raise active decision-making for ${seed.name}: currently ${Math.round(activeVerbRatio * 100)}% active verbs; give them an irreversible choice before the midpoint.`
      );
    }
    if (dimensions.voiceDistinctiveness < 72) {
      editorialNotes.push(
        `Sharpen ${seed.name}’s dialogue cadence and distinctive lexical choices so their lines are identifiable without attribution tags.`
      );
    }
    if (dimensions.tellConsistency < 72) {
      editorialNotes.push(
        `Anchor ${seed.name}’s signature physical tell ("${seed.physicalTell.slice(0, 68)}") in at least two high-pressure scenes so behavioral continuity pays off.`
      );
    }
    if (actsCovered < 3 && totalCh >= 6) {
      editorialNotes.push(
        `${seed.name} appears in ${actsCovered}/3 acts (${appearingChapterIds.size}/${totalCh} chapters); add a brief bridge beat in the missing act to avoid sudden late-book re-entry.`
      );
    }
    if (editorialNotes.length === 0) {
      editorialNotes.push(
        `${seed.name} sustains three-dimensional depth across ${appearingChapterIds.size} chapters with verified anti-reset continuity and clear operational stakes.`
      );
    }

    return {
      id: seed.id,
      name: seed.name,
      role: seed.role,
      source: seed.source,
      depthScore: weightedScore,
      depthTier,
      dimensions,
      totalMentions,
      chaptersAppearing: appearingChapterIds.size,
      totalChapters: totalCh,
      actDistribution,
      activeVerbRatio,
      dialoguePresenceRatio,
      distinctiveVocabRatio,
      physicalTell: seed.physicalTell,
      tellEvidenceCount,
      carriedWoundsOrStakes: seed.woundsOrStakes,
      antiResetVerified: seed.antiResetVerified,
      editorialNotes,
      strongestDimension,
      weakestDimension,
    };
  });

  // Compute cast co-occurrence relationship network
  const relationships: CharacterRelationshipEdge[] = [];
  for (let i = 0; i < profiles.length; i++) {
    for (let j = i + 1; j < profiles.length; j++) {
      const a = profiles[i];
      const b = profiles[j];
      const setA = chapterPresenceMap.get(a.id) ?? new Set<string>();
      const setB = chapterPresenceMap.get(b.id) ?? new Set<string>();
      const shared = Array.from(setA).filter((cid) => setB.has(cid));
      if (shared.length > 0) {
        relationships.push({
          sourceId: a.id,
          sourceName: a.name,
          targetId: b.id,
          targetName: b.name,
          sharedChapters: shared.length,
          chapterIds: shared,
          dynamicLabel:
            shared.length >= 4
              ? 'Primary Foil / Alliance'
              : shared.length >= 2
              ? 'Recurring Counterpart'
              : 'Brief Intersection',
        });
      }
    }
  }
  relationships.sort((a, b) => b.sharedChapters - a.sharedChapters);

  // Build Knowledge Matrix Audit (Who knows what, when — flags premature omniscient leaks)
  const knowledgeMatrix: KnowledgeMatrixEntry[] = CHEKHOV_ARTIFACTS.map((art) => {
    const keywords = art.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 5)
      .slice(0, 3);
    let earliestIdx = -1;
    let earliestChId: string | null = null;
    const knownBySet = new Set<string>();

    for (let idx = 0; idx < chapterTexts.length; idx++) {
      const { section, text } = chapterTexts[idx];
      const lower = text.toLowerCase();
      if (keywords.length > 0 && keywords.some((kw) => lower.includes(kw))) {
        if (earliestIdx === -1) {
          earliestIdx = idx;
          earliestChId = section.id;
        }
        for (const p of profiles) {
          const tokens = extractNameTokens(p.name);
          if (tokens.some((t) => lower.includes(t.toLowerCase()))) {
            knownBySet.add(p.name);
          }
        }
      }
    }

    const plantedChNum = parseChapterNumber(art.planted.chapterId, 0);
    const earliestChNum =
      earliestIdx >= 0 && earliestChId ? parseChapterNumber(earliestChId, earliestIdx) : null;

    let status: KnowledgeMatrixEntry['status'] = 'earned';
    let note = `Introduced in Vol. ${art.planted.volume} (${art.planted.chapterId.toUpperCase()}) and tracked cleanly through payoff.`;

    if (earliestChNum === null) {
      status = 'unreferenced-in-volume';
      note = isImported
        ? 'Built-in series artifact not present in imported manuscript.'
        : `Planted in Vol. ${art.planted.volume} (${art.planted.chapterId.toUpperCase()}); not explicitly cited in this volume’s prose scan.`;
    } else if (
      !isImported &&
      volumeNumber === art.planted.volume &&
      earliestChNum < plantedChNum
    ) {
      status = 'potential-leak';
      note = `Referenced in ${(earliestChId ?? 'unknown').toUpperCase()} before canonical discovery in ${art.planted.chapterId.toUpperCase()}. Verify characters earned this knowledge on the page.`;
    }

    return {
      id: art.id,
      factOrArtifact: art.name,
      category: art.category,
      discoveredVolume: art.planted.volume,
      discoveredChapterId: art.planted.chapterId,
      earliestMentionChapterId: earliestChId,
      earliestMentionChapterNum: earliestChNum,
      discoveredChapterNum: plantedChNum,
      status,
      knownBy: Array.from(knownBySet),
      note,
    };
  });

  const avgDepthScore =
    profiles.length > 0
      ? Math.round(profiles.reduce((s, p) => s + p.depthScore, 0) / profiles.length)
      : 0;
  const threeDimensionalCount = profiles.filter((p) => p.depthTier === 'Three-Dimensional').length;
  const developingCount = profiles.filter((p) => p.depthTier === 'Developing').length;
  const flatCount = profiles.filter((p) => p.depthTier === 'Flat / Needs Depth').length;

  const boardRecommendations: string[] = [];
  if (flatCount > 0) {
    const flatNames = profiles
      .filter((p) => p.depthTier === 'Flat / Needs Depth')
      .map((p) => p.name)
      .join(', ');
    boardRecommendations.push(
      `Deepen ${flatCount} flat character profile(s) (${flatNames}) by adding active agency scenes, physical tells, and explicit stakes.`
    );
  }
  const leaks = knowledgeMatrix.filter((k) => k.status === 'potential-leak');
  if (leaks.length > 0) {
    boardRecommendations.push(
      `Audit ${leaks.length} potential Knowledge Matrix leak(s) (${leaks.map((l) => l.factOrArtifact).join(', ')}) so characters act strictly on on-page discoveries.`
    );
  }
  if (relationships.length === 0 && profiles.length >= 2) {
    boardRecommendations.push(
      'Increase cast convergence: principal characters rarely share chapters in the active manuscript.'
    );
  }
  if (boardRecommendations.length === 0) {
    boardRecommendations.push(
      `Cast depth averages ${avgDepthScore}/100 across ${profiles.length} profiled characters with ${relationships.length} verified relational intersections and zero Knowledge Matrix leaks.`
    );
  }

  return {
    generatedAtIso: new Date().toISOString(),
    volumeNumber,
    castCount: profiles.length,
    avgDepthScore,
    threeDimensionalCount,
    developingCount,
    flatCount,
    profiles,
    relationships,
    knowledgeMatrix,
    boardRecommendations,
  };
}

/**
 * Full Editorial Board Production Dossier combining Continuity Audit, Character Depth Checker,
 * Conflict Escalation, Readability, Canon Validation, and Kindle Previewer 4.0.5 Readiness.
 */
export function buildEditorialBoardDossier(
  doc: ManuscriptDocument,
  canonMarkdown: string,
  precomputedAudit?: ContinuityAuditReport
): EditorialBoardDossier {
  const audit = precomputedAudit ?? runContinuityAuditAgent(canonMarkdown, doc, doc.sections[0]);
  const characterDepth = analyzeCharacterDepth(doc, canonMarkdown, audit);
  const kindleReport = runEReaderPreflight('kindle', doc);

  const kindleScore =
    kindleReport.overallStatus === 'ready'
      ? 96
      : kindleReport.overallStatus === 'warnings'
      ? 80
      : 48;

  const pacingScore =
    audit.conflictEscalation.curveVerdict === 'strong-escalation'
      ? 94
      : audit.conflictEscalation.curveVerdict === 'moderate-escalation'
      ? 78
      : 54;

  const readabilityScore = audit.proseRhythm.withinGoldStandardBand
    ? Math.max(76, 95 - audit.proseRhythm.totalClicheCount * 4)
    : Math.max(60, 78 - audit.proseRhythm.totalClicheCount * 4);

  const canonScore = audit.canonValidation.isValid
    ? Math.max(75, 100 - audit.canonValidation.totalWarnings * 6)
    : Math.max(25, 70 - audit.canonValidation.totalErrors * 15);

  const gates: EditorialBoardGate[] = [
    {
      id: 'gate-continuity',
      label: 'Continuity & Timeline Integrity',
      ownerRole: 'Managing Continuity Editor',
      score: audit.overallHealthScore,
      status: audit.errorCount > 0 ? 'fail' : audit.warningCount > 2 ? 'warn' : 'pass',
      summary: `${audit.errorCount} blockers, ${audit.warningCount} warnings across One-Clock chronology, settings & lore.`,
    },
    {
      id: 'gate-character-depth',
      label: 'Character Depth & Knowledge Matrix',
      ownerRole: 'Developmental Fiction Editor',
      score: characterDepth.avgDepthScore,
      status:
        characterDepth.flatCount > 0
          ? 'fail'
          : characterDepth.avgDepthScore < 78
          ? 'warn'
          : 'pass',
      summary: `Avg depth ${characterDepth.avgDepthScore}/100 across ${characterDepth.castCount} characters (${characterDepth.threeDimensionalCount} three-dimensional).`,
    },
    {
      id: 'gate-escalation',
      label: 'Conflict Escalation & Pacing',
      ownerRole: 'Structural Story Editor',
      score: pacingScore,
      status:
        audit.conflictEscalation.curveVerdict === 'strong-escalation'
          ? 'pass'
          : audit.conflictEscalation.curveVerdict === 'moderate-escalation'
          ? 'warn'
          : 'fail',
      summary: `Slope ${audit.conflictEscalation.escalationSlope >= 0 ? '+' : ''}${audit.conflictEscalation.escalationSlope} pts/ch · ${audit.conflictEscalation.scenePlateaus.length} scene plateau(s).`,
    },
    {
      id: 'gate-readability',
      label: 'Prose Rhythm & Readability',
      ownerRole: 'Copy & Line Editor',
      score: readabilityScore,
      status:
        audit.proseRhythm.withinGoldStandardBand && audit.proseRhythm.totalClicheCount === 0
          ? 'pass'
          : 'warn',
      summary: `${audit.fullReadability.scaleLabel}: Ease ${audit.fullReadability.readingEase.toFixed(1)}, Grade ${audit.fullReadability.gradeLevel.toFixed(1)} · ${audit.proseRhythm.totalClicheCount} clichés.`,
    },
    {
      id: 'gate-canon',
      label: 'CANON.md Lore Validation',
      ownerRole: 'Series Lore Archivist',
      score: canonScore,
      status: audit.canonValidation.isValid
        ? audit.canonValidation.totalWarnings > 0
          ? 'warn'
          : 'pass'
        : 'fail',
      summary: `${audit.canonValidation.characterCount} cast, ${audit.canonValidation.eventCount} dated events · ${audit.canonValidation.totalErrors} schema/lore errors.`,
    },
    {
      id: 'gate-ereader',
      label: 'eReader & Kindle Previewer 4.0.5 Compliance',
      ownerRole: 'Production Typesetter',
      score: kindleScore,
      status:
        kindleReport.overallStatus === 'ready'
          ? 'pass'
          : kindleReport.overallStatus === 'warnings'
          ? 'warn'
          : 'fail',
      summary: `${kindleReport.passedCount} pass, ${kindleReport.warningCount} warn, ${kindleReport.failedCount} fail · Est. ${kindleReport.estimatedPackageMb} MB.`,
    },
  ];

  const compositeScore = Math.round(
    gates.reduce((sum, g) => sum + g.score, 0) / gates.length
  );

  const hasFail = gates.some((g) => g.status === 'fail');
  const hasWarn = gates.some((g) => g.status === 'warn');

  const verdict: EditorialVerdict = hasFail
    ? 'hold-continuity-blockers'
    : hasWarn || compositeScore < 85
    ? 'conditional-revision'
    : 'approved-for-typesetting';

  const verdictLabel =
    verdict === 'approved-for-typesetting'
      ? 'Approved for Typesetting & Distribution'
      : verdict === 'conditional-revision'
      ? 'Conditional Approval — Minor Editorial Polish Recommended'
      : 'Editorial Hold — Resolve Continuity / Depth Blockers Before Print';

  const mdLines = [
    `# Editorial Board Dossier — ${doc.metadata.title}`,
    `Generated: ${new Date().toISOString()} · Engine: Beuk - Valhalla (100% Zero-AI Deterministic)`,
    `Verdict: **${verdictLabel}** (Composite Score: ${compositeScore}/100)`,
    '',
    '## Board Gate Summary',
    ...gates.map(
      (g) => `- **[${g.status.toUpperCase()}] ${g.label}** (${g.ownerRole}): ${g.score}/100 — ${g.summary}`
    ),
    '',
    '## Character Depth Checker',
    ...characterDepth.profiles.map(
      (p) =>
        `- **${p.name}** (${p.role}) — **${p.depthScore}/100 (${p.depthTier})** · Agency ${p.dimensions.agency}, Voice ${p.dimensions.voiceDistinctiveness}, Tells ${p.dimensions.tellConsistency}, Stakes ${p.dimensions.motivationStakes}, Arc ${p.dimensions.arcEvolution}, Relations ${p.dimensions.relationalDepth}`
    ),
    '',
    '## Priority Recommendations',
    ...audit.suggestions
      .slice(0, 6)
      .map((s) => `- [${s.priority.toUpperCase()}] **${s.title}**: ${s.recommendation}`),
  ];

  return {
    generatedAtIso: new Date().toISOString(),
    verdict,
    verdictLabel,
    compositeScore,
    volumeNumber: audit.activeVolume,
    language: doc.metadata.languageCode,
    wordCount: doc.stats.totalWords,
    gates,
    characterDepth,
    auditSummary: {
      overallHealthScore: audit.overallHealthScore,
      errorCount: audit.errorCount,
      warningCount: audit.warningCount,
      infoCount: audit.infoCount,
      readingEase: Number(audit.fullReadability.readingEase.toFixed(1)),
      gradeLevel: Number(audit.fullReadability.gradeLevel.toFixed(1)),
      readabilityScale: audit.fullReadability.scaleLabel,
      escalationSlope: audit.conflictEscalation.escalationSlope,
      curveVerdict: audit.conflictEscalation.curveVerdict,
      scenePlateauCount: audit.conflictEscalation.scenePlateaus.length,
      canonValid: audit.canonValidation.isValid,
      kindlePreflightStatus: kindleReport.overallStatus,
    },
    boardSummaryMarkdown: mdLines.join('\n'),
  };
}
