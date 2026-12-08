import type { ProducerProfile } from './types';

export const HAND_FORMATTED_PROFILE: ProducerProfile = {
  id: 'hand-formatted',
  label: 'Hand-Formatted Draft (No Heading Styles) [UNVERIFIED]',
  summary:
    'Spec-valid DOCX/ODT/RTF/TXT with zero heading styles and zero outline levels: chapters are marked only by manual page breaks and centred bold enlarged "CHAPTER 1" paragraphs with * * * scene breaks. Exact author formatting habits are UNVERIFIED synthetic approximations.',
  formatsAffected: ['docx', 'odt', 'rtf', 'txt'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['pageBreaks', 'typedChapterLines'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Zero heading styles and zero outlineLvl attributes across DOCX, ODT, and RTF',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML, OASIS ODF 1.3, Microsoft RTF 1.9.1',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — syntax is spec-valid; synthetic model of hand-formatted author manuscripts.',
    },
    {
      feature: 'Centred, bold, enlarged (sz=36 / \\fs36) "CHAPTER 1" direct-formatted runs in Normal',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:jc, w:b, w:sz) & RTF 1.9.1 (\\qc, \\b, \\fs)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — synthetic approximation of typical author formatting habits.',
    },
    {
      feature: 'Explicit page breaks (<w:br w:type="page"/> / \\page) between chapters and * * * scene breaks',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:br w:type="page") & RTF 1.9.1 (\\page)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — syntax is spec-valid; real author spacing habits vary widely.',
    },
  ],
  openQuestions: [
    'Collect anonymised real-world hand-formatted samples to check typical font-size jumps and blank-line counts.',
  ],
};
