import type { ProducerProfile } from './types';

export const SCRIVENER_COMPILE_PROFILE: ProducerProfile = {
  id: 'scrivener-compile',
  label: 'Scrivener Compile (.docx & .rtf) [UNVERIFIED]',
  summary:
    'Spec-valid DOCX and RTF approximating Scrivener Manuscript compile: DOCX uses direct centred bold "Chapter One" headings in Normal with no heading styles; RTF uses \\outlinelevel0 with centred bold headings and * * * scene breaks. How Scrivener actually writes these is UNVERIFIED until calibration/scrivener/.',
  formatsAffected: ['docx', 'rtf'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['outlineLevels', 'pageBreaks', 'typedChapterLines'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'DOCX: centred bold direct-formatted "Chapter One" / "Chapter Two" headings in Normal with zero Word heading styles',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle="Normal", w:jc="center", w:b)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact DOCX output of Scrivener 3 Manuscript compile awaits calibration/scrivener/.',
    },
    {
      feature: 'RTF: \\outlinelevel0 on chapter headings alongside centred bold "Chapter One" formatting',
      specBasis: 'Microsoft Rich Text Format (RTF) 1.9.1 Specification (\\outlinelevelN control word)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — RTF control word is spec-valid; whether Scrivener compile emits \\outlinelevel0 by default awaits calibration/scrivener/.',
    },
    {
      feature: 'Scene breaks emitted as centred * * *',
      specBasis: 'Plain paragraph text in OOXML and RTF',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — verify exact separator paragraphs in calibration/scrivener/.',
    },
  ],
  openQuestions: [
    'Verify via calibration/scrivener/ whether Scrivener 3 on macOS and Windows emits w:outlineLvl in DOCX compile or only \\outlinelevel0 in RTF.',
  ],
};
