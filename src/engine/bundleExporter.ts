import type {
  ExportFormatId,
  GeometricPlate,
  ManuscriptLanguage,
  SeriesVolumeNumber,
} from '../types/manuscript';
import {
  CorpusGenerateOptions,
  generateCorpusBook,
  GeneratedCorpusBook,
  packageCorpusZip,
} from './corpusGenerator';

export interface BundleCompilationResult {
  books: GeneratedCorpusBook[];
  zipBytes: Uint8Array;
  archiveName: string;
}

/**
 * Deterministically compiles one or more corpus books and packages them into a
 * byte-identical ZIP archive containing all emitted formats, `manifest.json`, and `SHA256SUMS`.
 */
export async function compileCorpusBundle(params: {
  languages: ManuscriptLanguage[];
  size: 'small' | 'full';
  seed: number;
  volumeNumber: SeriesVolumeNumber;
  formats: ExportFormatId[];
  features?: CorpusGenerateOptions['features'];
  plates?: GeometricPlate[];
}): Promise<BundleCompilationResult> {
  const uniqueLangs = Array.from(new Set(params.languages));
  if (uniqueLangs.length === 0) {
    throw new Error('Select at least one language.');
  }

  const books: GeneratedCorpusBook[] = [];
  for (const lang of uniqueLangs) {
    const book = await generateCorpusBook({
      language: lang,
      size: params.size,
      seed: params.seed,
      volumeNumber: params.volumeNumber,
      formats: params.formats,
      features: params.features,
      plates: params.plates,
    });
    books.push(book);
  }

  const zipBytes = await packageCorpusZip(books);
  const label = uniqueLangs.length === 1 ? uniqueLangs[0] : `${uniqueLangs.length}langs`;
  const archiveName = `valhalla-vol${params.volumeNumber}-${label}-${params.size}-seed${params.seed}.zip`;

  return { books, zipBytes, archiveName };
}
