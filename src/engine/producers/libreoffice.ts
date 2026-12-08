import type { ProducerProfile } from './types';

export const LIBREOFFICE_PROFILE: ProducerProfile = {
  id: 'libreoffice',
  label: 'LibreOffice Writer (.docx & .odt) [UNVERIFIED]',
  summary:
    'Spec-valid OOXML and ODF 1.3 patterns approximating LibreOffice Writer: Heading inheritance carrying w:outlineLvl=0 in DOCX, and native <text:h text:outline-level="1"> + style:parent-style-name="Heading" in ODT. How LibreOffice Writer actually writes these is UNVERIFIED until calibration/libreoffice/.',
  formatsAffected: ['docx', 'odt'],
  intrinsicTraps: [],
  includesDedication: false,
  structureSignals: ['styleNames', 'outlineLevels', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'unverified',
  features: [
    {
      feature: 'DOCX: base "Heading" style plus "Heading1" ("Heading 1") and custom "ChapterHeadingLO" based on "Heading" carrying <w:outlineLvl w:val="0"/>',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:basedOn, w:outlineLvl)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid OOXML; exact styleId escaping and inheritance emitted by LibreOffice Writer DOCX export await calibration/libreoffice/.',
    },
    {
      feature: 'ODT: native <text:h text:outline-level="1"> with style:parent-style-name="Heading" and style:default-outline-level="1" in styles.xml',
      specBasis: 'OASIS OpenDocument Format (ODF) 1.3 (text:h, text:outline-level, style:parent-style-name, style:default-outline-level)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — XML is spec-valid ODF 1.3; exact style naming emitted by LibreOffice Writer ODT export awaits calibration/libreoffice/.',
    },
    {
      feature: 'DOCX docProps/app.xml <Application>LibreOffice/24.8</Application> and ODT <meta:generator>LibreOffice/24.8</meta:generator>',
      specBasis: 'ISO/IEC 29500-1 Extended Properties (Application) & OASIS ODF 1.3 (meta:generator)',
      appVerification: 'unverified',
      verificationNote: 'UNVERIFIED — exact version/platform generator strings require a real export in calibration/libreoffice/.',
    },
  ],
  openQuestions: [
    'Verify exact LibreOffice Writer 24.x/25.x styleId naming when custom paragraph styles inherit outline levels on DOCX export via calibration/libreoffice/.',
    'Verify exact <meta:generator> in ODT meta.xml and <Application> in DOCX docProps/app.xml from a real LibreOffice export.',
  ],
};
