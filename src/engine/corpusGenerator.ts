import type {
  BundleFormatSelection,
  CorpusMode,
  CorpusSize,
  ExportFormatId,
  GeometricPlate,
  ManuscriptDocument,
  ManuscriptLanguage,
  SeriesVolumeNumber,
  StressTestConfig,
} from '../types/manuscript';
import {
  DeterministicZipEntry,
  generateDeterministicZip,
  sha256Hex,
} from './determinism';
import { emitFullDocxBlob } from './emitters/docxEmitter';
import { emitFullEpubBlob } from './emitters/epubEmitter';
import { emitFullHtml } from './emitters/htmlEmitter';
import { emitFullMarkdown } from './emitters/markdownEmitter';
import { emitFullOdtBlob } from './emitters/odtEmitter';
import { emitFullRtf } from './emitters/rtfEmitter';
import { emitFullText } from './emitters/textEmitter';
import {
  BookManifest,
  generateBookManifest,
  ManifestEmittedFile,
} from './manifestGenerator';
import { buildManuscript, DEFAULT_CONFIG } from './manuscriptBuilder';
import { buildSaneManuscript } from './saneStoryBuilder';
import {
  resolveProducerContext,
  type LegacyFontEncodingOptions,
  type ProducerEmitOptions,
  type ProducerId,
  type TrapId,
} from './producers';

export const ALL_EXPORT_FORMATS: readonly ExportFormatId[] = [
  'docx',
  'rtf',
  'odt',
  'html',
  'md',
  'txt',
  'epub',
] as const;

export interface CorpusGenerateOptions {
  language: ManuscriptLanguage;
  mode?: CorpusMode;
  size?: CorpusSize;
  seed?: number;
  volumeNumber?: SeriesVolumeNumber;
  producer?: ProducerId;
  traps?: TrapId[];
  legacyFont?: LegacyFontEncodingOptions;
  formats?: ExportFormatId[];
  features?: Partial<{
    includeNestedTables: boolean;
    includeDeepBullets: boolean;
    includeUnicodeEdgeCases: boolean;
    includeFootnotes: boolean;
    includeScholarlyApparatus: boolean;
    includeEmbeddedPlates: boolean;
    includeRunningHeaders: boolean;
    includeDropCaps: boolean;
  }>;
  plates?: GeometricPlate[];
}

export interface EmittedArtifact {
  filename: string;
  format: ExportFormatId | 'image' | 'manifest';
  bytes: Uint8Array;
  sha256: string;
}

export interface GeneratedCorpusBook {
  slug: string;
  manifestId: string;
  document: ManuscriptDocument;
  manifest: BookManifest;
  manifestJson: string;
  artifacts: EmittedArtifact[];
  totalBytes: number;
}

const ENCODER = new TextEncoder();

export function buildFormatSelection(formats?: ExportFormatId[]): BundleFormatSelection {
  if (!formats || formats.length === 0) {
    return { rtf: true, docx: true, odt: true, html: true, md: true, txt: true, epub: true };
  }
  const set = new Set(formats);
  return {
    rtf: set.has('rtf'),
    docx: set.has('docx'),
    odt: set.has('odt'),
    html: set.has('html'),
    md: set.has('md'),
    txt: set.has('txt'),
    epub: set.has('epub'),
  };
}

/**
 * Deterministically compiles a single test-corpus book into all requested formats
 * plus its ground-truth `manifest.json`.
 */
export async function generateCorpusBook(
  options: CorpusGenerateOptions
): Promise<GeneratedCorpusBook> {
  const size: CorpusSize = options.size ?? 'small';
  const seed = Number.isFinite(options.seed) ? Math.trunc(options.seed!) : 42;
  const volumeNumber: SeriesVolumeNumber = options.volumeNumber ?? 1;
  const formatsSelection = buildFormatSelection(options.formats);
  const selectedFormats = ALL_EXPORT_FORMATS.filter((f) => formatsSelection[f]);

  if (selectedFormats.length === 0) {
    throw new Error('At least one output format must be selected.');
  }

  const mode: CorpusMode = options.mode ?? 'stress';
  const isSane = mode === 'sane';

  const config: StressTestConfig = {
    ...DEFAULT_CONFIG,
    language: options.language,
    ...(isSane ? { mode: 'sane' as const } : {}),
    size,
    seed,
    volumeNumber,
    boxSetVolumes: [volumeNumber],
    targetWordCount: size === 'small' ? 3600 : 55000,
    footnoteMode: 'standard',
    includeNestedTables: isSane ? false : (options.features?.includeNestedTables ?? true),
    includeDeepBullets: isSane ? false : (options.features?.includeDeepBullets ?? true),
    includeUnicodeEdgeCases: isSane ? false : (options.features?.includeUnicodeEdgeCases ?? true),
    includeFootnotes: isSane ? false : (options.features?.includeFootnotes ?? true),
    includeScholarlyApparatus: isSane ? false : (options.features?.includeScholarlyApparatus ?? true),
    includeEmbeddedPlates: isSane ? false : (options.features?.includeEmbeddedPlates ?? true),
    includeRunningHeaders: options.features?.includeRunningHeaders ?? true,
    includeDropCaps: options.features?.includeDropCaps ?? true,
    formats: formatsSelection,
  };

  const doc = isSane
    ? buildSaneManuscript(config)
    : buildManuscript(config, options.plates ?? []);
  const producerOptions: ProducerEmitOptions = isSane
    ? { producer: 'reference', traps: [] }
    : {
        producer: options.producer ?? 'reference',
        traps: options.traps ?? [],
        ...(options.legacyFont ? { legacyFont: options.legacyFont } : {}),
      };
  const producerCtx = resolveProducerContext(producerOptions, doc.metadata.languageCode);
  const producerSuffix =
    producerCtx.producer === 'reference' && producerCtx.explicitTraps.length === 0
      ? ''
      : `-${producerCtx.producer}`;
  const slug = isSane
    ? `vol${volumeNumber}-${options.language}-sane-${size}-seed${seed}`
    : `vol${volumeNumber}-${options.language}${producerSuffix}-${size}-seed${seed}`;
  const baseName = `book-${options.language}`;

  const artifacts: EmittedArtifact[] = [];
  const manifestFiles: ManifestEmittedFile[] = [];

  for (const fmt of selectedFormats) {
    let bytes: Uint8Array;
    let filename: string;

    if (fmt === 'docx') {
      bytes = await emitFullDocxBlob(doc, producerOptions);
      filename = `${baseName}.docx`;
    } else if (fmt === 'rtf') {
      bytes = ENCODER.encode(emitFullRtf(doc, producerOptions));
      filename = `${baseName}.rtf`;
    } else if (fmt === 'odt') {
      bytes = await emitFullOdtBlob(doc, producerOptions);
      filename = `${baseName}.odt`;
    } else if (fmt === 'html') {
      bytes = ENCODER.encode(emitFullHtml(doc, producerOptions));
      filename = `${baseName}.html`;
    } else if (fmt === 'md') {
      bytes = ENCODER.encode(emitFullMarkdown(doc, producerOptions));
      filename = `${baseName}.md`;
    } else if (fmt === 'txt') {
      bytes = ENCODER.encode(emitFullText(doc, producerOptions));
      filename = `${baseName}.txt`;
    } else {
      bytes = await emitFullEpubBlob(doc, producerOptions);
      filename = `${baseName}.epub`;
    }

    const digest = sha256Hex(bytes);
    artifacts.push({ filename, format: fmt, bytes, sha256: digest });
    manifestFiles.push({
      filename,
      format: fmt,
      byteLength: bytes.byteLength,
      sha256: digest,
    });
  }

  // Include external images/ files when Markdown + plates are enabled so relative links resolve
  if (formatsSelection.md && config.includeEmbeddedPlates && !producerCtx.effectiveTraps.has('seeded-mole')) {
    const usedPlateIds = new Set<string>();
    for (const sec of doc.sections) {
      for (const pid of sec.plateIds) usedPlateIds.add(pid);
    }
    const activePlates = doc.plates
      .filter((p) => p.pngBytes.byteLength > 0 && (usedPlateIds.size === 0 || usedPlateIds.has(p.id)))
      .slice()
      .sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));

    for (const plate of activePlates) {
      const filename = `images/${plate.filename}`;
      const digest = sha256Hex(plate.pngBytes);
      artifacts.push({ filename, format: 'image', bytes: plate.pngBytes, sha256: digest });
      manifestFiles.push({
        filename,
        format: 'image',
        byteLength: plate.pngBytes.byteLength,
        sha256: digest,
      });
    }
  }

  manifestFiles.sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));

  const manifest = generateBookManifest(doc, manifestFiles, producerOptions);
  const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
  const manifestBytes = ENCODER.encode(manifestJson);
  const manifestSha = sha256Hex(manifestBytes);

  artifacts.push({
    filename: 'manifest.json',
    format: 'manifest',
    bytes: manifestBytes,
    sha256: manifestSha,
  });

  const totalBytes = artifacts.reduce((acc, a) => acc + a.bytes.byteLength, 0);
  const manifestId = `${slug}-${manifestSha.slice(0, 12)}`;

  return {
    slug,
    manifestId,
    document: doc,
    manifest,
    manifestJson,
    artifacts,
    totalBytes,
  };
}

/**
 * Formats a standard GNU sha256sum file for a set of emitted entries.
 */
export function formatSha256Sums(entries: { path: string; sha256: string }[]): string {
  return (
    entries
      .slice()
      .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
      .map((e) => `${e.sha256}  ${e.path}`)
      .join('\n') + '\n'
  );
}

/**
 * Packages one or more generated corpus books into a single byte-deterministic ZIP archive
 * containing each book's files, its `manifest.json`, and a root `SHA256SUMS` file.
 */
export async function packageCorpusZip(
  books: ReadonlyArray<Pick<GeneratedCorpusBook, 'slug' | 'artifacts'>>
): Promise<Uint8Array> {
  const entries: DeterministicZipEntry[] = [];
  const sumRows: { path: string; sha256: string }[] = [];

  for (const book of books) {
    const prefix = books.length === 1 ? '' : `${book.slug}/`;
    for (const art of book.artifacts) {
      const zipPath = `${prefix}${art.filename}`;
      entries.push({ name: zipPath, data: art.bytes });
      sumRows.push({ path: zipPath, sha256: art.sha256 });
    }
  }

  const shaSumsText = formatSha256Sums(sumRows);
  entries.push({ name: 'SHA256SUMS', data: shaSumsText });

  return generateDeterministicZip(entries);
}
