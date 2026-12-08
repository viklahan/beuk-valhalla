import type { ProducerProfile } from './types';

export const TYPED_ONLY_PROFILE: ProducerProfile = {
  id: 'typed-only',
  label: 'Typed-Only Plain Text & Markdown [UNVERIFIED]',
  summary:
    'Plain text, Markdown, and unstyled DOCX carrying only typed chapter cues (ALL-CAPS lines, numbered "1. TITLE", setext === underlines, and standalone bold lines) with no styles or page breaks. Author conventions are UNVERIFIED synthetic approximations.',
  formatsAffected: ['txt', 'md', 'docx'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['typedChapterLines'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Plain text (.txt): ALL-CAPS chapter headings and numbered "1. TITLE" lines',
      specBasis: 'UTF-8 plain text',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — synthetic representation of common plain-text manuscript conventions.',
    },
    {
      feature: 'Markdown (.md): setext === headings, standalone bold-line headings (**Title**), and numbered "1. Title" lines',
      specBasis: 'CommonMark 0.31.2 (setext headings, strong emphasis)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — setext heading syntax is CommonMark-valid; mixing bold/numbered chapter lines is a synthetic author-habit model.',
    },
    {
      feature: 'DOCX: plain Normal paragraphs with ALL-CAPS / numbered "1." chapter lines and no heading styles or page breaks',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:p with w:pStyle="Normal")',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; models plain text pasted into Word without applying styles.',
    },
  ],
  openQuestions: [
    'Verify whether additional plain-text chapter idioms (standalone Roman numerals, --- underlines) should be covered in a future release.',
  ],
};
