import type { ProducerProfile } from './types';

export const CUSTOM_STYLES_PROFILE: ProducerProfile = {
  id: 'custom-styles',
  label: 'Custom Styles & Inherited Outline Levels [UNVERIFIED]',
  summary:
    'Spec-valid OOXML exercising writer-made template inheritance: custom style "Chapter Title" (styleId="CT") inherits outlineLvl=0 via <w:basedOn w:val="BaseChapterHeading"/>, plus a heading paragraph using direct <w:pPr><w:outlineLvl w:val="0"/></w:pPr> on Normal. Real-world author template variations are UNVERIFIED until calibration exports are added.',
  formatsAffected: ['docx'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['outlineLevels', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Custom style styleId="CT" (<w:name w:val="Chapter Title"/>) inherits <w:outlineLvl w:val="0"/> via <w:basedOn w:val="BaseChapterHeading"/> instead of declaring outlineLvl directly on CT',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:basedOn, w:outlineLvl)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; synthetic stress profile until real author template exports are calibrated.',
    },
    {
      feature: 'Final chapter heading paragraph uses direct <w:pPr><w:outlineLvl w:val="0"/></w:pPr> on styleId="Normal" (no heading style name at all)',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (paragraph-level w:outlineLvl)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; synthetic stress profile until real author template exports are calibrated.',
    },
    {
      feature: 'Body paragraphs use custom template style styleId="ManuscriptBody" (<w:name w:val="Manuscript Body"/>) based on Normal',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:basedOn)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; synthetic stress profile representing custom book templates.',
    },
  ],
  openQuestions: [
    'Gather real author DOCX templates under calibration/ to verify common style inheritance depths and outlineLvl=9 overrides.',
  ],
};
