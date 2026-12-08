import type { ProducerProfile } from './types';

export const GOOGLE_DOCS_PROFILE: ProducerProfile = {
  id: 'google-docs',
  label: 'Google Docs (.docx export) [UNVERIFIED]',
  summary:
    'Spec-valid OOXML approximating Google Docs .docx export: Title/Subtitle styles on title page, Heading1 with outlineLvl=0, direct Arial run formatting on body text, empty Normal spacer paragraphs, w:numPr lists, and no docProps/app.xml. How Google Docs actually writes these is UNVERIFIED until calibration/google-docs/.',
  formatsAffected: ['docx'],
  intrinsicTraps: ['empty-paragraph-spacing'],
  includesDedication: false,
  structureSignals: ['styleNames', 'outlineLevels', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Title / Subtitle styles on title page and Heading1 ("heading 1", outlineLvl=0) on chapters',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:name, w:outlineLvl)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact style IDs and outlineLvl flags exported by Google Docs await calibration/google-docs/.',
    },
    {
      feature: 'Direct run formatting (Arial font, sz=22, color=000000) repeated on body runs',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:rPr, w:rFonts, w:sz, w:color)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact direct run attributes exported by Google Docs await calibration/google-docs/.',
    },
    {
      feature: 'Empty Normal spacer paragraphs between body paragraphs',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:p with w:pStyle="Normal")',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — exact spacing output of Google Docs awaits calibration/google-docs/.',
    },
    {
      feature: 'Lists encoded with <w:numPr><w:ilvl .../><w:numId .../></w:numPr>',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:numPr, w:ilvl, w:numId)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact numbering.xml and numId values exported by Google Docs await calibration/google-docs/.',
    },
    {
      feature: 'docProps/app.xml omitted',
      specBasis: 'OPC package with core properties only',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — confirm presence/absence of docProps/app.xml in calibration/google-docs/.',
    },
  ],
  openQuestions: [
    'Confirm via calibration/google-docs/ whether Google Docs exports Title with outlineLvl=0 or omits outlineLvl.',
    'Confirm exact word/numbering.xml, styleId casing, and page-break XML exported by Google Docs.',
  ],
};
