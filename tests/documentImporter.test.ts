import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CANON_MD } from '../src/engine/canonSource';
import { runContinuityAuditAgent } from '../src/engine/continuityAuditAgent';
import {
  buildImportedManuscriptDocument,
  detectImportFormat,
  parseDocxBlocks,
  parseHtmlBlocks,
  parseMarkdownBlocks,
  parsePlainTextBlocks,
  parseRtfBlocks,
} from '../src/engine/documentImporter';
import { DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';

describe('Offline Local Document Importer for Audit Agent', () => {
  it('detects supported extensions and rejects unsupported files', () => {
    expect(detectImportFormat('novel.md')).toBe('md');
    expect(detectImportFormat('draft.MARKDOWN')).toBe('md');
    expect(detectImportFormat('chapter1.txt')).toBe('txt');
    expect(detectImportFormat('book.docx')).toBe('docx');
    expect(detectImportFormat('manuscript.html')).toBe('html');
    expect(detectImportFormat('notes.rtf')).toBe('rtf');
    expect(detectImportFormat('archive.exe')).toBeNull();
  });

  it('parses Markdown chapters, scenes, and blockquotes and runs full Audit Agent diagnostics', () => {
    const sampleMd = [
      '# The Amber Telegraph',
      '',
      '## Chapter I: The Midnight Station',
      '1961-10-14 — Vienna',
      '',
      '### Arrival at Platform Four',
      'Rain lashed the iron canopy while Inspector Lukas watched the cold tea settle beside his notebook. The forged manifest carried a suspicious seal from Graz.',
      '',
      '> "Every timetable is a confession," whispered Clara.',
      '',
      '### The Intercepted Ledger',
      'Armed guards swept the baggage car under threat of arrest, forcing an urgent escape across the yard.',
      '',
      '## Chapter II: Border Checkpoint',
      '1961-10-16 — Trieste',
      '',
      'The customs officer inspected the passport under a flickering lamp. A sudden betrayal exposed the courier route and triggered an ambush near the harbor.',
      '',
      '## Chapter III: Tribunal Reckoning',
      '1961-10-19 — Zurich',
      '',
      'Before the tribunal, Lukas produced the original copper ledger, shattering the conspiracy and sealing the final verdict.',
    ].join('\n');

    const parsed = parseMarkdownBlocks(sampleMd);
    const result = buildImportedManuscriptDocument({
      fileName: 'the-amber-telegraph.md',
      format: 'md',
      fileSizeBytes: sampleMd.length,
      title: parsed.title,
      rawBlocks: parsed.blocks,
      baseConfig: DEFAULT_CONFIG,
    });

    expect(result.document.metadata.isImported).toBe(true);
    expect(result.document.metadata.title).toBe('The Amber Telegraph');
    expect(result.meta.detectedChapters).toBe(3);
    expect(result.meta.wordCount).toBeGreaterThan(70);

    // Audit Agent evaluates all 3 imported chapters cleanly (not hardcoded 12)
    const report = runContinuityAuditAgent(DEFAULT_CANON_MD, result.document, result.document.sections[0]);
    expect(report.conflictEscalation.chapters).toHaveLength(3);
    expect(report.conflictEscalation.scenePoints.length).toBeGreaterThanOrEqual(3);
    expect(report.fullReadability.wordsAnalyzed).toBeGreaterThan(70);
    // Cliché scan should flag "cold tea" from the imported prose
    expect(report.proseRhythm.totalClicheCount).toBeGreaterThanOrEqual(1);
  });

  it('safely strips scripts and styles when parsing HTML manuscripts', () => {
    const html = `
      <html>
        <head><title>Safe Novel</title><style>body { color: red; }</style></head>
        <body>
          <script>alert('xss')</script>
          <h2>Chapter 1: Harbor Fog</h2>
          <p>The ferry departed through thick fog at dawn.</p>
          <h3>The Pier Signal</h3>
          <p>Two lantern flashes confirmed the courier arrived safely.</p>
        </body>
      </html>
    `;

    const parsed = parseHtmlBlocks(html);
    expect(parsed.title).toBe('Safe Novel');
    const joined = parsed.blocks.map((b) => b.text).join(' ');
    expect(joined).not.toContain('alert(');
    expect(joined).not.toContain('color: red');
    expect(parsed.blocks.some((b) => b.kind === 'chapter' && b.text.includes('Harbor Fog'))).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === 'subheading' && b.text.includes('Pier Signal'))).toBe(true);
  });

  it('parses real DOCX OOXML archives via JSZip without external servers', async () => {
    const zip = new JSZip();
    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          <w:p>
            <w:pPr><w:pStyle w:val="Title"/></w:pPr>
            <w:r><w:t>Winter Dispatch</w:t></w:r>
          </w:p>
          <w:p>
            <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
            <w:r><w:t>Chapter I: Snowbound Rail</w:t></w:r>
          </w:p>
          <w:p>
            <w:r><w:t>The express halted outside Semmering Pass with steam venting into the dark.</w:t></w:r>
          </w:p>
          <w:p>
            <w:pPr><w:pStyle w:val="Heading2"/></w:pPr>
            <w:r><w:t>Chapter II: The Vault Key</w:t></w:r>
          </w:p>
          <w:p>
            <w:r><w:t>Inside the cipher room, the brass key unlocked drawer fourteen.</w:t></w:r>
          </w:p>
        </w:body>
      </w:document>`;
    zip.file('word/document.xml', documentXml);
    const bytes = await zip.generateAsync({ type: 'uint8array' });

    const parsed = await parseDocxBlocks(bytes);
    expect(parsed.title).toBe('Winter Dispatch');
    const result = buildImportedManuscriptDocument({
      fileName: 'winter-dispatch.docx',
      format: 'docx',
      fileSizeBytes: bytes.byteLength,
      title: parsed.title,
      rawBlocks: parsed.blocks,
      baseConfig: DEFAULT_CONFIG,
    });
    expect(result.meta.detectedChapters).toBe(2);
    expect(result.document.sections[0].title).toBe('Snowbound Rail');
    expect(result.document.sections[1].title).toBe('The Vault Key');
  });

  it('decodes RTF control groups and plain-text chapter headings accurately', () => {
    const rtf =
      '{\\rtf1\\ansi{\\fonttbl\\f0 Georgia;}Chapter 1: Opening Move\\par The courier crossed the bridge before curfew.\\par Chapter 2: Countermove\\par A sealed dispatch waited inside the safe.}';
    const rtfParsed = parseRtfBlocks(rtf);
    const rtfResult = buildImportedManuscriptDocument({
      fileName: 'sample.rtf',
      format: 'rtf',
      fileSizeBytes: rtf.length,
      title: rtfParsed.title,
      rawBlocks: rtfParsed.blocks,
      baseConfig: DEFAULT_CONFIG,
    });
    expect(rtfResult.meta.detectedChapters).toBe(2);
    expect(rtfResult.document.sections[0].blocks.length).toBeGreaterThan(0);

    const txtParsed = parsePlainTextBlocks(
      'My Draft Novel\n\nChapter 1: Dust\n\nThe archive door creaked open.\n\nChapter 2: Ash\n\nEvery ledger had been moved overnight.'
    );
    expect(txtParsed.title).toBe('My Draft Novel');
    expect(txtParsed.blocks.filter((b) => b.kind === 'chapter')).toHaveLength(2);
  });
});
