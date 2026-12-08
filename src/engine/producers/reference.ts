import type { ProducerProfile } from './types';

export const REFERENCE_PROFILE: ProducerProfile = {
  id: 'reference',
  label: 'Valhalla Reference (v1.1.0 Baseline)',
  summary:
    'Valhalla baseline output across all 7 formats, kept 100% byte-identical to v1.1.0 (commit db42335) hashes.',
  formatsAffected: ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['styleNames', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'reference',
  features: [
    {
      feature: 'OOXML styles Normal, Heading1 ("heading 1"), Heading2 ("heading 2") without w:outlineLvl',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:name)',
      appVerification: 'reference',
      verificationNote: 'Valhalla v1.1.0 frozen reference emitter (commit db42335).',
    },
    {
      feature: 'Explicit empty <w:p><w:r><w:br w:type="page"/></w:r></w:p> breaks between sections',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:br w:type="page")',
      appVerification: 'reference',
      verificationNote: 'Valhalla v1.1.0 frozen reference emitter (commit db42335).',
    },
    {
      feature: 'No docProps/app.xml part',
      specBasis: 'OPC package with core properties only',
      appVerification: 'reference',
      verificationNote: 'Valhalla v1.1.0 frozen reference emitter (commit db42335).',
    },
  ],
  openQuestions: [
    'Kept frozen as byte-identical regression anchor for existing Beuk 1.1.0 corpora.',
  ],
};
