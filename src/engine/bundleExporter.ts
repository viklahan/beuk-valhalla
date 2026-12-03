import JSZip from 'jszip';
import {
  ExportFileSummary,
  ExportFormatId,
  ExportProgress,
  GeometricPlate,
  ManuscriptDocument,
  SeriesVolumeNumber,
  StressTestConfig,
} from '../types/manuscript';
import { emitFullDocxBlob } from './emitters/docxEmitter';
import { emitFullEpubBlob } from './emitters/epubEmitter';
import { emitFullHtml } from './emitters/htmlEmitter';
import { emitFullMarkdown } from './emitters/markdownEmitter';
import { emitFullOdtBlob } from './emitters/odtEmitter';
import { emitFullRtf } from './emitters/rtfEmitter';
import { emitFullText } from './emitters/textEmitter';
import { DEFAULT_CANON_MD } from './canonSource';
import { buildManuscript } from './manuscriptBuilder';
import { loadFullResArchivalPlates } from './plateSynthesizer';
import { emitSeriesContinuityBible, getVolumeInfo, SERIES_VOLUMES } from './seriesData';

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => setTimeout(resolve, 16));
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function ensureFullResPlates(
  config: StressTestConfig,
  plates: GeometricPlate[]
): Promise<GeometricPlate[]> {
  if (!config.includeEmbeddedPlates) return plates;
  const needsLoad = plates.some((p) => !p.isLoaded || p.pngBytes.byteLength === 0);
  if (!needsLoad) return plates;
  return loadFullResArchivalPlates();
}

async function ensureFullResDocument(doc: ManuscriptDocument): Promise<ManuscriptDocument> {
  if (!doc.config.includeEmbeddedPlates) return doc;
  const needsLoad = doc.plates.some((p) => !p.isLoaded || p.pngBytes.byteLength === 0);
  if (!needsLoad) return doc;
  const loadedPlates = await loadFullResArchivalPlates();
  return buildManuscript(doc.config, loadedPlates);
}

function formatFileSizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export async function exportSingleFormat(
  initialDoc: ManuscriptDocument,
  format: ExportFormatId,
  onProgress: (p: ExportProgress) => void
): Promise<void> {
  try {
    onProgress({
      status: 'compiling',
      stageLabel: `Loading full-res archival photographs & compiling ${format.toUpperCase()}...`,
      percent: 25,
    });
    await nextFrame();

    const doc = await ensureFullResDocument(initialDoc);
    const volInfo = getVolumeInfo(doc.config.volumeNumber || 1);
    const langSuffix = doc.metadata.languageCode.toUpperCase();
    const baseFile = `${volInfo.slug}_${langSuffix}`;

    onProgress({
      status: 'compiling',
      stageLabel: `Compiling Vol. ${volInfo.roman} ${format.toUpperCase()} (${doc.stats.totalWords.toLocaleString()} words · ${langSuffix})...`,
      percent: 55,
    });
    await nextFrame();

    let blob: Blob;
    let filename: string;

    if (format === 'rtf') {
      const str = emitFullRtf(doc);
      blob = new Blob([str], { type: 'application/rtf' });
      filename = `${baseFile}.rtf`;
    } else if (format === 'docx') {
      const bytes = await emitFullDocxBlob(doc);
      blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      filename = `${baseFile}.docx`;
    } else if (format === 'odt') {
      const bytes = await emitFullOdtBlob(doc);
      blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: 'application/vnd.oasis.opendocument.text',
      });
      filename = `${baseFile}.odt`;
    } else if (format === 'html') {
      const str = emitFullHtml(doc);
      blob = new Blob([str], { type: 'text/html;charset=utf-8' });
      filename = `${baseFile}.html`;
    } else if (format === 'md') {
      const str = emitFullMarkdown(doc);
      blob = new Blob([str], { type: 'text/markdown;charset=utf-8' });
      filename = `${baseFile}.md`;
    } else if (format === 'txt') {
      const str = emitFullText(doc);
      blob = new Blob([str], { type: 'text/plain;charset=utf-8' });
      filename = `${baseFile}.txt`;
    } else {
      const bytes = await emitFullEpubBlob(doc);
      blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/epub+zip' });
      filename = `${baseFile}_Reference.epub`;
    }

    onProgress({
      status: 'compiling',
      stageLabel: `Preparing ${filename} for download...`,
      percent: 92,
    });
    await nextFrame();

    triggerDownload(blob, filename);

    onProgress({
      status: 'complete',
      stageLabel: `Exported ${filename}`,
      percent: 100,
      archiveName: filename,
      totalBytes: blob.size,
      wordCount: doc.stats.totalWords,
      files: [{ filename, format: format.toUpperCase(), bytes: blob.size }],
    });
  } catch (err) {
    onProgress({
      status: 'error',
      stageLabel: 'Export failed',
      percent: 0,
      errorMessage: err instanceof Error ? err.message : 'Unexpected compilation error',
    });
  }
}

async function compileDocumentIntoFolder(
  doc: ManuscriptDocument,
  folder: JSZip,
  baseFile: string,
  pathPrefix: string,
  encoder: TextEncoder,
  onStep?: (label: string, stepIdx: number, totalSteps: number) => Promise<void>
): Promise<ExportFileSummary[]> {
  const files: ExportFileSummary[] = [];
  const selected = doc.config.formats;

  const steps: { id: ExportFormatId; label: string }[] = [];
  if (selected.rtf) steps.push({ id: 'rtf', label: 'RTF 1.9 (with \\jpegblip, nested tables & \\u escapes)' });
  if (selected.docx) steps.push({ id: 'docx', label: 'OOXML .docx (WordprocessingML + OMML + footnotes)' });
  if (selected.odt) steps.push({ id: 'odt', label: 'ODF 1.3 .odt (OpenDocument Text + Pictures)' });
  if (selected.html) steps.push({ id: 'html', label: 'Standalone HTML5 (MathML 3.0 + full-res plates)' });
  if (selected.md) steps.push({ id: 'md', label: 'Pandoc/GFM Markdown (LaTeX + footnotes)' });
  if (selected.txt) steps.push({ id: 'txt', label: 'UTF-8 Plain Text (box-drawn tables & footnotes)' });
  if (selected.epub) steps.push({ id: 'epub', label: 'Reference EPUB 3.0 (MathML + cross-format benchmark)' });

  if (steps.length === 0) {
    throw new Error('Select at least one output format in the configuration rail.');
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (onStep) await onStep(step.label, i, steps.length);

    if (step.id === 'rtf') {
      const str = emitFullRtf(doc);
      const bytes = encoder.encode(str);
      folder.file(`${baseFile}.rtf`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.rtf`, format: 'RTF', bytes: bytes.byteLength });
    } else if (step.id === 'docx') {
      const bytes = await emitFullDocxBlob(doc);
      folder.file(`${baseFile}.docx`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.docx`, format: 'DOCX', bytes: bytes.byteLength });
    } else if (step.id === 'odt') {
      const bytes = await emitFullOdtBlob(doc);
      folder.file(`${baseFile}.odt`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.odt`, format: 'ODT', bytes: bytes.byteLength });
    } else if (step.id === 'html') {
      const str = emitFullHtml(doc);
      const bytes = encoder.encode(str);
      folder.file(`${baseFile}.html`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.html`, format: 'HTML', bytes: bytes.byteLength });
    } else if (step.id === 'md') {
      const str = emitFullMarkdown(doc);
      const bytes = encoder.encode(str);
      folder.file(`${baseFile}.md`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.md`, format: 'MD', bytes: bytes.byteLength });
    } else if (step.id === 'txt') {
      const str = emitFullText(doc);
      const bytes = encoder.encode(str);
      folder.file(`${baseFile}.txt`, bytes);
      files.push({ filename: `${pathPrefix}${baseFile}.txt`, format: 'TXT', bytes: bytes.byteLength });
    } else if (step.id === 'epub') {
      const bytes = await emitFullEpubBlob(doc);
      folder.file(`${baseFile}_Reference.epub`, bytes);
      files.push({
        filename: `${pathPrefix}${baseFile}_Reference.epub`,
        format: 'EPUB',
        bytes: bytes.byteLength,
      });
    }
  }

  // Add images/ subfolder so Markdown relative links (images/plate-*.jpg) resolve cleanly on disk
  const includeExternalImages = doc.config.includeEmbeddedPlates && selected.md;
  if (includeExternalImages) {
    const imgFolder = folder.folder('images');
    if (imgFolder) {
      for (const plate of doc.plates) {
        imgFolder.file(plate.filename, plate.pngBytes);
      }
    }
  }

  return files;
}

export async function exportMultiFormatZipSuite(
  initialDoc: ManuscriptDocument,
  onProgress: (p: ExportProgress) => void
): Promise<void> {
  try {
    onProgress({
      status: 'compiling',
      stageLabel: 'Ensuring full-resolution archival photographs are loaded...',
      percent: 8,
    });
    await nextFrame();

    const doc = await ensureFullResDocument(initialDoc);
    const volInfo = getVolumeInfo(doc.config.volumeNumber || 1);
    const langSuffix = doc.metadata.languageCode.toUpperCase();
    const folderName = `${volInfo.slug}_${langSuffix}_TestSuite`;
    const baseFile = `${volInfo.slug}_${langSuffix}`;

    const zip = new JSZip();
    const folder = zip.folder(folderName);
    if (!folder) throw new Error('Unable to initialize ZIP root folder');

    const encoder = new TextEncoder();
    const files = await compileDocumentIntoFolder(
      doc,
      folder,
      baseFile,
      '',
      encoder,
      async (label, i, total) => {
        onProgress({
          status: 'compiling',
          stageLabel: `Vol. ${volInfo.roman}: Compiling ${label}...`,
          percent: Math.round(((i + 0.8) / (total + 2)) * 100),
        });
        await nextFrame();
      }
    );

    const includeExternalImages = doc.config.includeEmbeddedPlates && doc.config.formats.md;

    const manifestLines = [
      'BEUK STRESS TESTER — MULTI-FORMAT CONVERSION TORTURE-TEST ARCHIVE',
      '=================================================================',
      `Series:             ${doc.metadata.series}`,
      `Volume:             Volume ${volInfo.roman} — ${doc.metadata.title} (${volInfo.timelineSpan})`,
      `ISBN:               ${doc.metadata.isbn}`,
      `Author:             ${doc.metadata.author}`,
      `Language:           ${doc.metadata.language} (${doc.metadata.direction.toUpperCase()})`,
      `Total Word Count:   ${doc.stats.totalWords.toLocaleString()} words`,
      `Sections:           ${doc.stats.totalSections} (Front Matter + ${doc.stats.totalChapters} Chapters + Appendices + Bibliography + Index)`,
      `Footnotes:          ${doc.stats.totalFootnotes.toLocaleString()} (${doc.config.footnoteMode === 'stress1000' ? '1,000+ Stress Mode' : 'Standard Mode'})`,
      `Equations:          ${doc.stats.totalEquations} numbered display equations (MathML 3.0 / OMML / LaTeX / Unicode)`,
      `Numbered Figures:   ${doc.stats.totalFigures} captioned figures + List of Figures`,
      `Cross-References:   ${doc.stats.totalCrossRefs} internal anchor jump-links (chapters, figures, equations, citations, index)`,
      `Bibliography:       ${doc.stats.totalBibliographyEntries} archival reference entries`,
      `Back-of-Book Index: ${doc.stats.totalIndexEntries} alphabetical index entries with linked locators`,
      `Tables:             ${doc.stats.totalTables} (including ${doc.stats.nestedTableCount} nested sub-tables)`,
      `Custom Bullet Depth:${doc.stats.maxBulletDepth} levels (◆, ◇, ❧, ▸)`,
      `Archival Plates:    ${doc.stats.totalPlates} full-resolution JPEG photographs (${formatFileSizeLabel(doc.stats.totalPlateBytes)})`,
      '',
      'INCLUDED FILES IN THIS FOLDER:',
      ...files.map(
        (f) => `  - ${f.filename.padEnd(44, ' ')} ${f.format.padEnd(6, ' ')} ${formatFileSizeLabel(f.bytes)}`
      ),
      ...(includeExternalImages
        ? [`  - images/*.jpg (${doc.plates.length} full-resolution JPEG archival plates for Markdown links)`]
        : []),
    ];
    const manifestBytes = encoder.encode(manifestLines.join('\n'));
    folder.file('MANIFEST.txt', manifestBytes);
    files.push({ filename: 'MANIFEST.txt', format: 'INFO', bytes: manifestBytes.byteLength });

    onProgress({
      status: 'compiling',
      stageLabel: 'Compressing multi-format suite into ZIP folder...',
      percent: 94,
    });
    await nextFrame();

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const archiveName = `${folderName}.zip`;
    triggerDownload(zipBlob, archiveName);

    onProgress({
      status: 'complete',
      stageLabel: `Downloaded ${archiveName}`,
      percent: 100,
      archiveName,
      totalBytes: zipBlob.size,
      wordCount: doc.stats.totalWords,
      files,
    });
  } catch (err) {
    onProgress({
      status: 'error',
      stageLabel: 'ZIP bundle export failed',
      percent: 0,
      errorMessage: err instanceof Error ? err.message : 'Unexpected ZIP packaging error',
    });
  }
}

export async function exportSeriesBoxSetZip(
  baseConfig: StressTestConfig,
  volumes: SeriesVolumeNumber[],
  rawPlates: GeometricPlate[],
  onProgress: (p: ExportProgress) => void,
  canonMarkdown: string = DEFAULT_CANON_MD
): Promise<void> {
  try {
    const sortedVols = Array.from(new Set(volumes)).sort((a, b) => a - b) as SeriesVolumeNumber[];
    if (sortedVols.length === 0) {
      throw new Error('Select at least one volume for the Series Box Set.');
    }

    onProgress({
      status: 'compiling',
      stageLabel: `Loading archival photographs for ${sortedVols.length}-Volume Series Box Set...`,
      percent: 4,
    });
    await nextFrame();

    const loadedPlates = await ensureFullResPlates(baseConfig, rawPlates);
    const langSuffix = baseConfig.language.toUpperCase();
    const rootFolderName = `The_Meridian_Dossier_${langSuffix}_BoxSet_${sortedVols.length}Vols`;

    const zip = new JSZip();
    const rootFolder = zip.folder(rootFolderName);
    if (!rootFolder) throw new Error('Unable to initialize Box Set ZIP root folder');

    const encoder = new TextEncoder();
    const allFiles: ExportFileSummary[] = [];
    const volSummaries: string[] = [];
    let grandTotalWords = 0;
    let grandTotalFootnotes = 0;
    let grandTotalEquations = 0;
    let grandTotalFigures = 0;

    for (let vIdx = 0; vIdx < sortedVols.length; vIdx++) {
      const volNum = sortedVols[vIdx];
      const volInfo = SERIES_VOLUMES[volNum];

      onProgress({
        status: 'compiling',
        stageLabel: `Building Volume ${volInfo.roman}: ${volInfo.titleEn} (${vIdx + 1}/${sortedVols.length})...`,
        percent: Math.round(((vIdx + 0.1) / (sortedVols.length + 0.4)) * 90) + 5,
      });
      await nextFrame();

      const volDoc = buildManuscript({ ...baseConfig, volumeNumber: volNum }, loadedPlates);
      grandTotalWords += volDoc.stats.totalWords;
      grandTotalFootnotes += volDoc.stats.totalFootnotes;
      grandTotalEquations += volDoc.stats.totalEquations;
      grandTotalFigures += volDoc.stats.totalFigures;

      const subFolder = rootFolder.folder(volInfo.slug);
      if (!subFolder) throw new Error(`Unable to create subfolder ${volInfo.slug}`);

      const baseFile = `${volInfo.slug}_${langSuffix}`;
      const volFiles = await compileDocumentIntoFolder(
        volDoc,
        subFolder,
        baseFile,
        `${volInfo.slug}/`,
        encoder,
        async (label, stepIdx, stepTotal) => {
          const volFrac = (vIdx + (stepIdx + 0.6) / stepTotal) / sortedVols.length;
          onProgress({
            status: 'compiling',
            stageLabel: `Vol. ${volInfo.roman} (${vIdx + 1}/${sortedVols.length}): Compiling ${label}...`,
            percent: Math.min(92, Math.round(6 + volFrac * 84)),
          });
          await nextFrame();
        }
      );

      allFiles.push(...volFiles);
      volSummaries.push(
        `  - Volume ${volInfo.roman}: ${volDoc.metadata.title} | ISBN ${volDoc.metadata.isbn} | ${volInfo.timelineSpan} | ${volDoc.stats.totalWords.toLocaleString()} words · ${volDoc.stats.totalFootnotes.toLocaleString()} footnotes`
      );
    }

    // Include root Series Continuity Bible & CANON.md metadata
    const bibleText = emitSeriesContinuityBible(baseConfig.language, sortedVols);
    const bibleBytes = encoder.encode(bibleText);
    rootFolder.file('SERIES_CONTINUITY_BIBLE.txt', bibleBytes);
    allFiles.push({
      filename: 'SERIES_CONTINUITY_BIBLE.txt',
      format: 'BIBLE',
      bytes: bibleBytes.byteLength,
    });

    const canonBytes = encoder.encode(canonMarkdown);
    rootFolder.file('CANON.md', canonBytes);
    allFiles.push({
      filename: 'CANON.md',
      format: 'CANON',
      bytes: canonBytes.byteLength,
    });

    // Include root Box Set Manifest
    const manifestLines = [
      'BEUK STRESS TESTER — MULTI-VOLUME INTERCONNECTED SERIES BOX SET',
      '===============================================================',
      `Series:               The Meridian Dossier Trilogy (${sortedVols.length} Volumes Included)`,
      `Language:             ${langSuffix}`,
      `Combined Word Count:  ${grandTotalWords.toLocaleString()} words`,
      `Combined Footnotes:   ${grandTotalFootnotes.toLocaleString()} footnotes`,
      `Combined Equations:   ${grandTotalEquations} display equations`,
      `Combined Figures:     ${grandTotalFigures} numbered figures`,
      '',
      'VOLUMES IN THIS BOX SET:',
      ...volSummaries,
      '',
      'PACKAGED ARCHIVE CONTENTS:',
      ...allFiles.map(
        (f) => `  - ${f.filename.padEnd(64, ' ')} ${f.format.padEnd(6, ' ')} ${formatFileSizeLabel(f.bytes)}`
      ),
    ];
    const manifestBytes = encoder.encode(manifestLines.join('\n'));
    rootFolder.file('BOX_SET_MANIFEST.txt', manifestBytes);
    allFiles.push({
      filename: 'BOX_SET_MANIFEST.txt',
      format: 'INFO',
      bytes: manifestBytes.byteLength,
    });

    onProgress({
      status: 'compiling',
      stageLabel: `Compressing ${sortedVols.length}-Volume Series Box Set ZIP...`,
      percent: 95,
    });
    await nextFrame();

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const archiveName = `${rootFolderName}.zip`;
    triggerDownload(zipBlob, archiveName);

    onProgress({
      status: 'complete',
      stageLabel: `Downloaded ${archiveName} (${sortedVols.length} Vols)`,
      percent: 100,
      archiveName,
      totalBytes: zipBlob.size,
      wordCount: grandTotalWords,
      files: allFiles,
    });
  } catch (err) {
    onProgress({
      status: 'error',
      stageLabel: 'Box Set export failed',
      percent: 0,
      errorMessage: err instanceof Error ? err.message : 'Unexpected Box Set compilation error',
    });
  }
}
