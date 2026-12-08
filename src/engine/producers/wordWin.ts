import type { ProducerProfile } from './types';

export const WORD_WIN_PROFILE: ProducerProfile = {
  id: 'word-win',
  label: 'Microsoft Word (Windows) [UNVERIFIED]',
  summary:
    'Spec-valid OOXML built-in heading 1/2/3 styles with outlineLvl, real TOC \\o "1-3" field with begin/instrText/separate/end, pageBreakBefore in Heading1, section breaks (w:sectPr), and Windows docProps/app.xml. How current Word for Windows actually emits these is UNVERIFIED until calibration/word-win/.',
  formatsAffected: ['docx'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['styleNames', 'outlineLevels', 'tocField', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'Built-in Heading1 ("heading 1", outlineLvl=0), Heading2 ("heading 2", outlineLvl=1), Heading3 ("heading 3", outlineLvl=2)',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:name, w:outlineLvl)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact styles emitted by current Word for Windows await calibration/word-win/.',
    },
    {
      feature: 'Real OOXML TOC field: w:fldChar begin -> w:instrText TOC \\o "1-3" \\h \\z \\u -> w:fldChar separate -> cached TOC1 entries -> w:fldChar end',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:fldChar, w:instrText TOC field)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact switches and SDT wrapper used by Word for Windows await calibration/word-win/.',
    },
    {
      feature: '<w:pageBreakBefore/> set inside Heading1 paragraph properties (style-level break rather than empty break paragraph)',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pageBreakBefore)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; whether an author or template uses pageBreakBefore vs manual breaks awaits calibration/word-win/.',
    },
    {
      feature: 'Section breaks via paragraph-level <w:pPr><w:sectPr><w:type w:val="nextPage"/>…</w:sectPr></w:pPr> between major parts (front matter -> body -> back matter)',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:sectPr, w:type)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact section-break output of Word for Windows awaits calibration/word-win/.',
    },
    {
      feature: 'docProps/app.xml with <Application>Microsoft Office Word</Application> and <AppVersion>16.0000</AppVersion>',
      specBasis: 'ISO/IEC 29500-1 Extended Properties (Application, AppVersion)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — exact Application / AppVersion strings for current Microsoft 365 Word on Windows await calibration/word-win/.',
    },
  ],
  openQuestions: [
    'Verify exact docProps/app.xml <Application> and <AppVersion> tags from current Microsoft 365 Word on Windows via calibration/word-win/.',
    'Verify whether Word wraps auto-generated TOCs in <w:sdt> with docPartGallery="Table of Contents" by default.',
    'Verify exact w:rsidR / w:qFormat / w:uiPriority attributes on Heading1..3.',
  ],
};
