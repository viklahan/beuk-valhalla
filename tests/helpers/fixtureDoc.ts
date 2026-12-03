import { buildManuscript, DEFAULT_CONFIG } from '../../src/engine/manuscriptBuilder';
import type {
  GeometricPlate,
  ManuscriptDocument,
  ManuscriptLanguage,
} from '../../src/types/manuscript';

// Minimal valid JPEG SOI + APP0 JFIF + EOI bytes for deterministic emitter binary embedding tests
const SAMPLE_JPEG_BYTES = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
  0x00, 0x01, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
  0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12,
  0x13, 0x0f, 0xff, 0xd9,
]);

const SAMPLE_JPEG_BASE64 = Buffer.from(SAMPLE_JPEG_BYTES).toString('base64');

export function createTestPlates(): GeometricPlate[] {
  return ['plate-01', 'plate-02', 'plate-03', 'plate-04', 'plate-05'].map((id, idx) => ({
    id,
    filename: `${id}.jpg`,
    mimeType: 'image/jpeg',
    title: `Archival Plate ${idx + 1}`,
    caption: `Test archival photograph ${idx + 1} for converter binary verification.`,
    alt: `Archival photograph ${idx + 1}`,
    width: 1200,
    height: 800,
    inlineSpot: idx === 3,
    src: `/plates/${id}.jpg`,
    dataUrl: `data:image/jpeg;base64,${SAMPLE_JPEG_BASE64}`,
    base64: SAMPLE_JPEG_BASE64,
    pngBytes: SAMPLE_JPEG_BYTES,
    isLoaded: true,
  }));
}

/**
 * Builds a real ManuscriptDocument via buildManuscript() and optionally trims sections
 * to a compact representative subset (front matter + ch-01 + ch-04 + app-b) so multi-format
 * ZIP emitters execute quickly across all 19 languages while still exercising plates,
 * tables, nested tables, deep bullets, equations, footnotes, and Unicode specimens.
 */
export function createFixtureDocument(
  language: ManuscriptLanguage = 'en',
  compactSections = true
): ManuscriptDocument {
  const plates = createTestPlates();
  const fullDoc = buildManuscript(
    {
      ...DEFAULT_CONFIG,
      language,
      targetWordCount: 50000,
      footnoteMode: 'standard',
    },
    plates
  );

  if (!compactSections) {
    return fullDoc;
  }

  const keepIds = new Set(['front-matter', 'ch-01', 'ch-04', 'app-b']);
  const sections = fullDoc.sections.filter((s) => keepIds.has(s.id)).map((sec) => ({
    ...sec,
    // Keep opening blocks (dropcap, continuity, core beats, equations, report, plate, table, list, letter, unicode)
    blocks: sec.blocks.slice(0, 18),
  }));

  const sectionIds = new Set(sections.map((s) => s.id));
  const footnotes = fullDoc.footnotes.filter((fn) => sectionIds.has(fn.chapterId));
  const footnoteMap: ManuscriptDocument['footnoteMap'] = {};
  for (const fn of footnotes) {
    footnoteMap[fn.id] = fn;
  }

  return {
    ...fullDoc,
    sections,
    footnotes,
    footnoteMap,
  };
}
