import { describe, expect, it } from 'vitest';
import { buildImportedManuscriptDocument, parseMarkdownBlocks } from '../src/engine/documentImporter';
import {
  EREADER_PROFILES,
  getEReaderProfile,
  runEReaderPreflight,
} from '../src/engine/ereaderProfiles';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { getInitialArchivalPlates } from '../src/engine/plateSynthesizer';

describe('eReader Hardware Profiles & Platform Pre-Flight Checks', () => {
  const plates = getInitialArchivalPlates();
  const builtInDoc = buildManuscript({ ...DEFAULT_CONFIG, targetWordCount: 50000 }, plates);

  it('registers all 9 major eReader platforms including Amazon Kindle Previewer 4.0.5', () => {
    expect(EREADER_PROFILES).toHaveLength(9);
    const kindle = getEReaderProfile('kindle');
    expect(kindle.previewerTool).toBe('Kindle Previewer');
    expect(kindle.previewerVersion).toBe('4.0.5');
    expect(kindle.variants.length).toBeGreaterThanOrEqual(4);
    expect(EREADER_PROFILES.map((p) => p.id)).toEqual([
      'kindle',
      'apple-books',
      'kobo',
      'nook',
      'google-play',
      'remarkable',
      'pocketbook',
      'tolino',
      'thorium',
    ]);
  });

  it('executes deterministic preflight reports across every eReader platform offline', () => {
    for (const profile of EREADER_PROFILES) {
      const report = runEReaderPreflight(profile.id, builtInDoc);
      expect(report.readerId).toBe(profile.id);
      expect(report.checks.length).toBeGreaterThanOrEqual(4);
      expect(report.passedCount + report.warningCount + report.failedCount).toBe(
        report.checks.length
      );
      expect(report.estimatedPackageMb).toBeGreaterThan(0);
      expect(report.largestChapterKb).toBeGreaterThan(0);
    }
  });

  it('flags KFX nested table / MathML warnings in Kindle Previewer 4.0.5 and clears them on clean narrative drafts', () => {
    // Built-in stress manuscript includes nested tables & equations -> KFX check warns
    const builtInKindle = runEReaderPreflight('kindle', builtInDoc);
    const kfxCheck = builtInKindle.checks.find((c) => c.id === 'kdp-kfx-et');
    expect(kfxCheck).toBeDefined();
    expect(kfxCheck?.status).toBe('warn');

    // Clean imported narrative Markdown -> KFX Enhanced Typesetting passes cleanly
    const md = '# Clean Novel\n\n## Chapter 1: Dawn\n\nThe train arrived at sunrise across the snowy pass.';
    const parsed = parseMarkdownBlocks(md);
    const imported = buildImportedManuscriptDocument({
      fileName: 'clean-novel.md',
      format: 'md',
      fileSizeBytes: md.length,
      title: parsed.title,
      rawBlocks: parsed.blocks,
      baseConfig: DEFAULT_CONFIG,
    }).document;

    const cleanKindle = runEReaderPreflight('kindle', imported);
    expect(cleanKindle.checks.find((c) => c.id === 'kdp-kfx-et')?.status).toBe('pass');
    // Imported draft placeholder ISBN triggers KDP metadata warning
    expect(cleanKindle.checks.find((c) => c.id === 'kdp-toc-meta')?.status).toBe('warn');
  });

  it('verifies Apple Books native MathML & Tolino EU EAA 2025 accessibility checks', () => {
    const apple = runEReaderPreflight('apple-books', builtInDoc);
    expect(apple.checks.find((c) => c.id === 'apple-mathml')?.status).toBe('pass');

    const tolino = runEReaderPreflight('tolino', builtInDoc);
    expect(tolino.checks.find((c) => c.id === 'tolino-eaa')?.status).toBe('pass');
  });
});
