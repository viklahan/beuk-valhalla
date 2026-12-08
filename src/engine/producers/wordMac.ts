import type { ProducerProfile } from './types';

export const WORD_MAC_PROFILE: ProducerProfile = {
  id: 'word-mac',
  label: 'Microsoft Word (macOS) [UNVERIFIED]',
  summary:
    'Spec-valid OOXML built-in heading 1/2/3 styles with outlineLvl, real TOC \\o "1-3" field, pageBreakBefore, section breaks (w:sectPr), and macOS docProps/app.xml. How current Word for macOS actually emits these is UNVERIFIED until calibration/word-mac/.',
  formatsAffected: ['docx'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['styleNames', 'outlineLevels', 'tocField', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Built-in Heading1..3 with outlineLvl, real TOC \\o "1-3" field, <w:pageBreakBefore/>, and paragraph-level <w:sectPr>',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:outlineLvl, w:fldChar, w:pageBreakBefore, w:sectPr)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact export behaviour of Word for macOS awaits calibration/word-mac/.',
    },
    {
      feature: 'docProps/app.xml with <Application>Microsoft Macintosh Word</Application>',
      specBasis: 'ISO/IEC 29500-1 Extended Properties (Application, AppVersion)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — exact macOS Word docProps/app.xml strings and any style/TOC differences vs Word for Windows await calibration/word-mac/.',
    },
  ],
  openQuestions: [
    'Verify exact differences (if any) between Word for macOS and Word for Windows in styles.xml, TOC field switches, and docProps/app.xml via calibration/word-mac/.',
  ],
};
