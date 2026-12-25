import type { ChapterSection, ManuscriptDocument } from '../../types/manuscript';
import { CUSTOM_STYLES_PROFILE } from './customStyles';
import { GOOGLE_DOCS_PROFILE } from './googleDocs';
import { HAND_FORMATTED_PROFILE } from './handFormatted';
import { resolveLegacyFontEncoding } from './legacyFontEncoding';
import { LIBREOFFICE_PROFILE } from './libreoffice';
import { PAGES_OBSERVED_PROFILE } from './pagesObserved';
import { REFERENCE_PROFILE } from './reference';
import { SCRIVENER_COMPILE_PROFILE } from './scrivenerCompile';
import { parseSeededMole } from './seededMole';
import { TRAP_CATALOGUE, TRAP_LIST } from './traps';
import { TYPED_ONLY_PROFILE } from './typedOnly';
import {
  ALL_PRODUCER_IDS,
  ALL_TRAP_IDS,
  BEUK_SECTION_TYPES,
  type BeukSectionType,
  type ExpectedBehaviour,
  type ExpectedSection,
  type ProducerEmitOptions,
  type ProducerId,
  type ProducerProfile,
  type ResolvedProducerContext,
  type StructureSignal,
  type TrapId,
} from './types';
import { WORD_MAC_PROFILE } from './wordMac';
import { WORD_WIN_PROFILE } from './wordWin';

export * from './types';
export { TRAP_CATALOGUE, TRAP_LIST };
export * from './seededMole';
export * from './legacyFontEncoding';

export const PRODUCER_PROFILES: Record<ProducerId, ProducerProfile> = {
  reference: REFERENCE_PROFILE,
  'pages-observed': PAGES_OBSERVED_PROFILE,
  'word-win': WORD_WIN_PROFILE,
  'word-mac': WORD_MAC_PROFILE,
  'google-docs': GOOGLE_DOCS_PROFILE,
  libreoffice: LIBREOFFICE_PROFILE,
  'custom-styles': CUSTOM_STYLES_PROFILE,
  'scrivener-compile': SCRIVENER_COMPILE_PROFILE,
  'hand-formatted': HAND_FORMATTED_PROFILE,
  'typed-only': TYPED_ONLY_PROFILE,
};

export const PRODUCER_PROFILE_LIST: ProducerProfile[] = ALL_PRODUCER_IDS.map(
  (id) => PRODUCER_PROFILES[id]
);

const ALIAS_MAP: Record<string, ProducerId> = {
  pages: 'pages-observed',
};

const VALID_PRODUCER_SET = new Set<string>(ALL_PRODUCER_IDS);
const VALID_TRAP_SET = new Set<string>(ALL_TRAP_IDS);
export const VALID_BEUK_SECTION_TYPE_SET = new Set<string>(BEUK_SECTION_TYPES);

export function resolveProducerId(raw: string): ProducerId {
  const key = raw.trim().toLowerCase();
  if (VALID_PRODUCER_SET.has(key)) return key as ProducerId;
  if (ALIAS_MAP[key]) return ALIAS_MAP[key];
  throw new Error(
    `Unknown producer "${raw}". Allowed: ${ALL_PRODUCER_IDS.join(', ')} (alias: pages -> pages-observed).`
  );
}

export function resolveTrapId(raw: string): TrapId {
  const key = raw.trim().toLowerCase();
  if (VALID_TRAP_SET.has(key)) return key as TrapId;
  throw new Error(`Unknown trap "${raw}". Allowed: ${ALL_TRAP_IDS.join(', ')}.`);
}

export function normalizeTraps(traps?: ReadonlyArray<TrapId>): TrapId[] {
  const unique = Array.from(new Set(traps ?? []));
  if (unique.includes('seeded-mole')) {
    return ['seeded-mole'];
  }
  return unique.sort();
}

export function resolveProducerContext(
  options?: ProducerEmitOptions,
  docLanguage?: ManuscriptDocument['metadata']['languageCode']
): ResolvedProducerContext {
  const producer: ProducerId = options?.producer ?? 'reference';
  const profile = PRODUCER_PROFILES[producer];
  const explicitTraps: TrapId[] = normalizeTraps(options?.traps);
  const isSeededMole = explicitTraps.includes('seeded-mole');
  const effectiveTraps = isSeededMole
    ? new Set<TrapId>(['seeded-mole'])
    : new Set<TrapId>([...profile.intrinsicTraps, ...explicitTraps]);

  const legacyFontEncoding = effectiveTraps.has('legacy-font-encoding')
    ? resolveLegacyFontEncoding(options?.legacyFont, docLanguage)
    : undefined;

  return {
    producer,
    profile,
    explicitTraps,
    effectiveTraps,
    isReferenceClean: producer === 'reference' && explicitTraps.length === 0,
    ...(legacyFontEncoding ? { legacyFontEncoding } : {}),
  };
}

export const FICTIONAL_CONTACT_BLOCK_LINES = [
  'Clara Halvorsen',
  'clara.halvorsen@example.invalid',
  '+41 22 555 0142',
  'Geneva, Switzerland',
] as const;

export const DEDICATION_TEXT =
  'For the archivist who checked every folio twice and still kept the ledger balanced.';

export const PREFACE_TITLE = 'Preface';
export const PREFACE_PARAGRAPHS = [
  'This manuscript was assembled from the Meridian dossier notebooks preserved between Geneva, Zurich, and Vienna. Every place name, archival stamp, and catalogue number is part of the fictional test corpus.',
  'Readers examining this edition should note that the chronology, correspondence, and apparatus were prepared so that each chapter stands on its own footing after this opening note.',
] as const;

export const BACK_MATTER_SECTIONS: ReadonlyArray<{
  type: BeukSectionType;
  title: string;
  paragraphs: readonly string[];
}> = [
  {
    type: 'acknowledgments',
    title: 'Acknowledgements',
    paragraphs: [
      'Thanks are due to the fictional custodians of the Meridian Dossier Archive for maintaining the specimen plates, marginalia, and railway timetables used across this test volume.',
    ],
  },
  {
    type: 'unknown',
    title: 'Afterword',
    paragraphs: [
      'The closing inventory confirms that all dispatches cited in the preceding chapters remain intact in the Geneva vault, ready for comparison against any downstream import pipeline.',
    ],
  },
  {
    type: 'unknown',
    title: 'Glossary',
    paragraphs: [
      'Meridian Ledger — Fictional master register of courier dispatches and railway seals.',
      'Dossier Folio — Numbered archival sheet carrying cross-referenced marginal notes.',
    ],
  },
];

export const ENGLISH_CHAPTER_WORDS = [
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
  'Twenty',
  'Twenty-One',
  'Twenty-Two',
  'Twenty-Three',
  'Twenty-Four',
] as const;

export function applyTitleTraps(title: string, isTarget: boolean, ctx: ResolvedProducerContext): string {
  if (isTarget && ctx.effectiveTraps.has('backslash-in-title') && !title.endsWith('\\')) {
    return `${title}\\`;
  }
  return title;
}

export function sectionDisplayTitle(
  sec: ChapterSection,
  chapterOrdinal: number,
  ctx: ResolvedProducerContext
): string {
  const isFirstChapter = sec.kind === 'chapter' && chapterOrdinal === 1;
  return applyTitleTraps(sec.title, isFirstChapter, ctx);
}

/**
 * Computes deterministic page numbers for typed TOC entries (roman numerals for
 * front matter, arabic numerals for chapters and back matter).
 */
export function buildTypedTocEntries(
  doc: ManuscriptDocument,
  ctx: ResolvedProducerContext
): Array<{ title: string; pageLabel: string; glued: string; kind: 'front' | 'body' | 'back' }> {
  const entries: Array<{
    title: string;
    pageLabel: string;
    glued: string;
    kind: 'front' | 'body' | 'back';
  }> = [];

  if (ctx.effectiveTraps.has('preface-first')) {
    entries.push({
      title: PREFACE_TITLE,
      pageLabel: 'III',
      glued: `${PREFACE_TITLE}III`,
      kind: 'front',
    });
  }

  let pageNum = 7;
  let chapterOrdinal = 0;
  for (const sec of doc.sections) {
    if (sec.kind === 'chapter') chapterOrdinal += 1;
    const title = sectionDisplayTitle(sec, chapterOrdinal, ctx);
    if (sec.kind === 'frontmatter') {
      const roman = ctx.effectiveTraps.has('preface-first') ? 'V' : 'III';
      entries.push({ title, pageLabel: roman, glued: `${title}${roman}`, kind: 'front' });
    } else if (sec.kind === 'chapter') {
      const p = String(pageNum);
      entries.push({ title, pageLabel: p, glued: `${title}${p}`, kind: 'body' });
      pageNum += 12;
    } else {
      const p = String(pageNum);
      entries.push({ title, pageLabel: p, glued: `${title}${p}`, kind: 'back' });
      pageNum += 6;
    }
  }

  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    for (const back of BACK_MATTER_SECTIONS) {
      const p = String(pageNum);
      entries.push({
        title: back.title,
        pageLabel: p,
        glued: `${back.title}${p}`,
        kind: 'back',
      });
      pageNum += 4;
    }
  }

  return entries;
}

export interface ManifestStructureTruth {
  producer: ProducerId;
  traps: TrapId[];
  expectedSections: ExpectedSection[];
  expectedChapterCount: number;
  structureSignals: StructureSignal[];
  expectedBehaviour: ExpectedBehaviour;
}

function mapDocSectionToBeukType(kind: ChapterSection['kind']): BeukSectionType {
  switch (kind) {
    case 'chapter':
      return 'chapter';
    case 'appendix':
      return 'appendix';
    case 'frontmatter':
    case 'bibliography':
    case 'index':
    default:
      // Beuk has no dedicated type for generic frontmatter, bibliography, or index;
      // emit "unknown" with the section heading as title so Beuk maps it on its side.
      return 'unknown';
  }
}

export function computeManifestStructure(
  doc: ManuscriptDocument,
  options?: ProducerEmitOptions
): ManifestStructureTruth {
  const ctx = resolveProducerContext(options);

  if (ctx.effectiveTraps.has('seeded-mole')) {
    const parsed = parseSeededMole(doc.config.size ?? doc.metadata.size ?? 'small');
    return {
      producer: ctx.producer,
      traps: ['seeded-mole'],
      expectedSections: parsed.expectedSections,
      expectedChapterCount: parsed.chapterTitles.length,
      structureSignals: ['typedToc', 'typedChapterLines'],
      expectedBehaviour: 'import-structured',
    };
  }

  const bookTitle = applyTitleTraps(doc.metadata.title.normalize('NFC'), true, ctx);

  const expectedSections: ExpectedSection[] = [
    { kind: 'front', type: 'titlepage', title: bookTitle },
  ];

  if (ctx.profile.includesDedication) {
    expectedSections.push({ kind: 'front', type: 'dedication', title: 'Dedication' });
  }

  const hasTocField =
    !ctx.effectiveTraps.has('no-structure-signals') &&
    (ctx.producer === 'word-win' ||
      ctx.producer === 'word-mac' ||
      ctx.effectiveTraps.has('toc-field-not-updated'));

  const hasTypedToc =
    !ctx.effectiveTraps.has('no-structure-signals') &&
    ctx.effectiveTraps.has('typed-toc-page-numbers');

  if (hasTocField || hasTypedToc) {
    expectedSections.push({ kind: 'front', type: 'toc', title: 'Contents' });
  }

  if (ctx.effectiveTraps.has('preface-first')) {
    expectedSections.push({ kind: 'front', type: 'preface', title: PREFACE_TITLE });
  }

  let chapterOrdinal = 0;
  for (const sec of doc.sections) {
    if (sec.kind === 'chapter') {
      chapterOrdinal += 1;
      expectedSections.push({
        kind: 'body',
        type: 'chapter',
        title: sectionDisplayTitle(sec, chapterOrdinal, ctx).normalize('NFC'),
      });
    } else if (sec.kind === 'frontmatter') {
      expectedSections.push({
        kind: 'front',
        type: mapDocSectionToBeukType(sec.kind),
        title: sec.title.normalize('NFC'),
      });
    } else {
      expectedSections.push({
        kind: 'back',
        type: mapDocSectionToBeukType(sec.kind),
        title: sec.title.normalize('NFC'),
      });
    }
  }

  if (ctx.effectiveTraps.has('afterword-and-glossary')) {
    for (const back of BACK_MATTER_SECTIONS) {
      expectedSections.push({
        kind: 'back',
        type: back.type,
        title: back.title,
      });
    }
  }

  let structureSignals: StructureSignal[];
  if (ctx.effectiveTraps.has('no-structure-signals')) {
    structureSignals = ['none'];
  } else {
    const signalSet = new Set<StructureSignal>(ctx.profile.structureSignals);
    if (hasTypedToc) signalSet.add('typedToc');
    if (hasTocField) signalSet.add('tocField');
    if (signalSet.size > 1) signalSet.delete('none');
    structureSignals =
      signalSet.size === 0 ? ['none'] : Array.from(signalSet);
  }

  const expectedBehaviour: ExpectedBehaviour =
    structureSignals.length === 1 && structureSignals[0] === 'none'
      ? 'warn'
      : 'import-structured';

  return {
    producer: ctx.producer,
    traps: ctx.explicitTraps,
    expectedSections,
    expectedChapterCount: chapterOrdinal,
    structureSignals,
    expectedBehaviour,
  };
}
