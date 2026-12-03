import { describe, expect, it } from 'vitest';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { sha256Hex } from '../src/engine/determinism';
import { loadNodePlates } from '../src/engine/nodePlates';
import { ALL_MANUSCRIPT_LANGUAGES } from '../src/types/manuscript';

const FORTY_MEGABYTES = 40 * 1024 * 1024;

describe('Determinism & small-corpus size/feature invariants across all 58 languages', () => {
  const smallPlates = loadNodePlates('small');

  it(
    'produces byte-identical SHA-256 hashes across two independent runs for every one of the 58 languages at small size, stays under 40 MB total, and covers every required feature',
    async () => {
      expect(ALL_MANUSCRIPT_LANGUAGES).toHaveLength(58);
      let combinedBytesAcrossAll58 = 0;

      for (const lang of ALL_MANUSCRIPT_LANGUAGES) {
        const run1 = await generateCorpusBook({
          language: lang,
          size: 'small',
          seed: 42,
          volumeNumber: 1,
          plates: smallPlates,
        });
        const run2 = await generateCorpusBook({
          language: lang,
          size: 'small',
          seed: 42,
          volumeNumber: 1,
          plates: smallPlates,
        });

        // Identical manifest JSON byte-for-byte
        expect(sha256Hex(run1.manifestJson)).toBe(sha256Hex(run2.manifestJson));

        // Identical artifact list and SHA-256 for every single emitted file
        expect(run1.artifacts.map((a) => a.filename)).toEqual(
          run2.artifacts.map((a) => a.filename)
        );
        for (let i = 0; i < run1.artifacts.length; i++) {
          expect(run1.artifacts[i].sha256).toBe(run2.artifacts[i].sha256);
          expect(run1.artifacts[i].bytes.byteLength).toBe(run2.artifacts[i].bytes.byteLength);
        }

        // Accumulate total corpus size across all 58 languages
        combinedBytesAcrossAll58 += run1.totalBytes;

        // Size & feature coverage invariants for small
        const { manifest } = run1;
        expect(manifest.isFictionalIsbn).toBe(true);
        expect(manifest.contentOrigin).toBe('machine-generated-test-corpus');
        expect(manifest.seed).toBe(42);
        expect(manifest.size).toBe('small');

        // Every feature appears at least once in small
        expect(manifest.totals.sections).toBeGreaterThanOrEqual(4);
        expect(manifest.totals.words).toBeGreaterThanOrEqual(2000);
        expect(manifest.totals.words).toBeLessThanOrEqual(6500);
        expect(manifest.totals.footnotes).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.tables).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.nestedTables).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.lists).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.listItems).toBeGreaterThanOrEqual(4);
        expect(manifest.totals.images).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.sceneBreaks).toBeGreaterThanOrEqual(1);
        expect(manifest.totals.equations).toBeGreaterThanOrEqual(1);
        expect(manifest.normalizationSpecimens.length).toBeGreaterThanOrEqual(1);

        // Required inline emphasis styles appear at least once
        const presentStyles = new Set(manifest.emphasisRuns.flatMap((r) => r.styles));
        for (const requiredStyle of [
          'bold',
          'italic',
          'smallCaps',
          'superscript',
          'subscript',
          'rtl',
        ] as const) {
          expect(
            presentStyles.has(requiredStyle),
            `Expected "${requiredStyle}" style run in "${lang}" small book`
          ).toBe(true);
        }
      }

      // All 58 languages at small must total under 40 MB
      expect(combinedBytesAcrossAll58).toBeLessThan(FORTY_MEGABYTES);
    },
    180_000
  );

  it('produces distinct deterministic output when seed changes', async () => {
    const seed42A = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      formats: ['html', 'txt', 'md'],
      plates: smallPlates,
    });
    const seed42B = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      formats: ['html', 'txt', 'md'],
      plates: smallPlates,
    });
    const seed99 = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 99,
      formats: ['html', 'txt', 'md'],
      plates: smallPlates,
    });

    expect(sha256Hex(seed42A.manifestJson)).toBe(sha256Hex(seed42B.manifestJson));
    expect(seed42A.manifest.seed).toBe(42);
    expect(seed99.manifest.seed).toBe(99);
    expect(sha256Hex(seed42A.manifestJson)).not.toBe(sha256Hex(seed99.manifestJson));
  });
});
