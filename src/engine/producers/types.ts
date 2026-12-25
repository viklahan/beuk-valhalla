import type { ExportFormatId } from '../../types/manuscript';
import type {
  LegacyFontEncodingOptions,
  ResolvedLegacyFontEncoding,
} from './legacyFontEncoding';

export const ALL_PRODUCER_IDS = [
  'reference',
  'pages-observed',
  'word-win',
  'word-mac',
  'google-docs',
  'libreoffice',
  'custom-styles',
  'scrivener-compile',
  'hand-formatted',
  'typed-only',
] as const;

export type ProducerId = (typeof ALL_PRODUCER_IDS)[number];

export const ALL_TRAP_IDS = [
  'typed-toc-page-numbers',
  'preface-first',
  'contact-block-on-title-page',
  'backslash-in-title',
  'afterword-and-glossary',
  'empty-paragraph-spacing',
  'heading-without-text',
  'toc-field-not-updated',
  'no-structure-signals',
  'legacy-font-encoding',
  'seeded-mole',
] as const;

export type TrapId = (typeof ALL_TRAP_IDS)[number];

export type StructureSignal =
  | 'styleNames'
  | 'outlineLevels'
  | 'tocField'
  | 'typedToc'
  | 'pageBreaks'
  | 'typedChapterLines'
  | 'none';

export type ExpectedSectionKind = 'front' | 'body' | 'back';

/**
 * Beuk's exact section vocabulary. Any section Beuk has no built-in name for
 * (e.g. generic front matter, Afterword, Glossary, Bibliography, Index) MUST
 * use `'unknown'` with its heading string in `title`.
 */
export const BEUK_SECTION_TYPES = [
  'titlepage',
  'dedication',
  'toc',
  'preface',
  'foreword',
  'prologue',
  'chapter',
  'epilogue',
  'acknowledgments',
  'appendix',
  'unknown',
] as const;

export type BeukSectionType = (typeof BEUK_SECTION_TYPES)[number];

export interface ExpectedSection {
  kind: ExpectedSectionKind;
  type: BeukSectionType;
  title: string;
}

export type ExpectedBehaviour = 'import-structured' | 'warn';

/**
 * Provenance of how the real application writes a feature.
 * Spec-legal XML alone is NEVER "verified": app behaviour remains 'unverified'
 * until a real export under calibration/<app>/ matches via `npm run calibrate`.
 */
export type AppVerificationStatus = 'reference' | 'observed' | 'unverified';

export interface ProducerFeatureSpec {
  feature: string;
  /** Published standard + element/attribute proving the emitted syntax is legal (if applicable). */
  specBasis: string;
  /** Whether a real application export has been observed writing this exact representation. */
  appVerification: AppVerificationStatus;
  /** Provenance note explaining what is observed vs what awaits calibration/<app>/. */
  verificationNote: string;
}

export interface ProducerProfile {
  id: ProducerId;
  aliases?: string[];
  label: string;
  summary: string;
  formatsAffected: ExportFormatId[];
  intrinsicTraps: TrapId[];
  includesDedication: boolean;
  structureSignals: StructureSignal[];
  expectedBehaviour: ExpectedBehaviour;
  verifiedStatus: 'reference' | 'observed-2026-12-08' | 'unverified';
  features: ProducerFeatureSpec[];
  openQuestions: string[];
}

export interface TrapDefinition {
  id: TrapId;
  label: string;
  summary: string;
  whyItExists: string;
  formatsAffected: ExportFormatId[];
  /** When true, selecting this trap deselects and disables all other structural traps. */
  exclusive?: boolean;
  /** Verification provenance for encoding/table-backed traps. */
  verificationStatus?: AppVerificationStatus;
}

export interface ProducerEmitOptions {
  producer?: ProducerId;
  traps?: TrapId[];
  legacyFont?: LegacyFontEncodingOptions;
}

export interface ResolvedProducerContext {
  producer: ProducerId;
  profile: ProducerProfile;
  explicitTraps: TrapId[];
  effectiveTraps: Set<TrapId>;
  isReferenceClean: boolean;
  legacyFontEncoding?: ResolvedLegacyFontEncoding;
}
