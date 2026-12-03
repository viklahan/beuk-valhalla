import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { runContinuityAuditAgent } from '../src/engine/continuityAuditAgent';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { createTestPlates } from './helpers/fixtureDoc';

const CANON_MD = fs.readFileSync(path.resolve(__dirname, '../CANON.md'), 'utf8');

describe('Editorial Continuity, Conflict Escalation & Readability Audit Agent', () => {
  const plates = createTestPlates();
  const vol1Doc = buildManuscript(
    {
      ...DEFAULT_CONFIG,
      language: 'en',
      volumeNumber: 1,
      targetWordCount: 50000,
    },
    plates
  );

  it('computes Flesch-Kincaid full-volume, active-section, and per-chapter readability under the agent', () => {
    const ch1 = vol1Doc.sections.find((s) => s.id === 'ch-01')!;
    const report = runContinuityAuditAgent(CANON_MD, vol1Doc, ch1);

    expect(report.fullReadability.wordsAnalyzed).toBeGreaterThan(10000);
    expect(report.fullReadability.readingEase).toBeGreaterThan(0);
    expect(report.fullReadability.gradeLevel).toBeGreaterThan(0);
    expect(report.activeSectionReadability.wordsAnalyzed).toBeGreaterThan(500);
    expect(report.chapterReadability).toHaveLength(12);
    expect(report.proseRhythm.targetEaseRange).toEqual([45, 75]);
  });

  it('verifies clean canonical lore, character arcs, setting geography, and 8 gold standards on default CANON.md', () => {
    const report = runContinuityAuditAgent(CANON_MD, vol1Doc);

    expect(report.errorCount).toBe(0);
    expect(report.overallHealthScore).toBeGreaterThanOrEqual(80);
    expect(report.characterAudits).toHaveLength(5);
    for (const ch of report.characterAudits) {
      expect(ch.volumesPresent).toEqual([1, 2, 3]);
      expect(ch.tellConsistent).toBe(true);
      expect(ch.woundCarryoverVerified).toBe(true);
      expect(ch.moralArcAntiReset).toBe(true);
      expect(ch.continuityScore).toBeGreaterThanOrEqual(90);
    }
    expect(report.settingRows.length).toBeGreaterThanOrEqual(10);
    expect(report.settingRows.every((r) => r.status === 'consistent')).toBe(true);
    expect(report.goldStandards).toHaveLength(8);
    expect(report.suggestions.length).toBeGreaterThan(0);
  });

  it('calculates positive conflict escalation rates across 12 chapters and across Volumes I-III', () => {
    const report = runContinuityAuditAgent(CANON_MD, vol1Doc);
    const esc = report.conflictEscalation;

    expect(esc.chapters).toHaveLength(12);
    expect(esc.escalationSlope).toBeGreaterThan(0);
    expect(esc.actAverages.act3).toBeGreaterThan(esc.actAverages.act1);
    expect(esc.trilogyCurve).toHaveLength(3);
    expect(esc.trilogyEscalationDelta).toBeGreaterThan(0);
    expect(esc.peakChapter.chapterNum).toBeGreaterThanOrEqual(8);
  });

  it('detects historical anachronisms and internal lore alloy contradictions in real time', () => {
    const mutated = CANON_MD.replace(
      'Henrik Lindholm discovers Plate 14-B',
      'Henrik Lindholm checks his smartphone and discovers Plate 14-B'
    ).replace(
      'authentic 6.1% antimony copperplate matrix',
      'authentic 4.2% antimony copperplate matrix'
    );

    const report = runContinuityAuditAgent(mutated, vol1Doc);

    const loreErrors = report.findings.filter(
      (f) => f.domain === 'lore' && f.severity === 'error'
    );
    expect(loreErrors.some((f) => f.message.toLowerCase().includes('smartphone'))).toBe(true);
    expect(loreErrors.some((f) => f.title.includes('Alloy Rule'))).toBe(true);
    expect(report.suggestions.some((s) => s.priority === 'high' && s.category === 'lore')).toBe(
      true
    );
    expect(
      report.goldStandards.find((s) => s.id === 'std-historical-lore')?.status
    ).toBe('fail');
  });

  it('detects setting/station mismatches, unrealistic same-day transit, and sequel timeline overlaps', () => {
    // 1. Station code VIE-04 placed in Geneva (setting mismatch)
    // 2. Duplicate same-day hop for char-lindholm from Vienna to Geneva on 1962-10-14 (>790 km)
    // 3. Vol II opening moved before Vol I closes
    const mutated =
      CANON_MD.replace(
        '| ev-v1-ch01 | 1962-10-14 | Volume I | appearance | 1 | ch-01 | Vienna Ringstraße Stack IV | VIE-04 |',
        '| ev-v1-ch01 | 1962-10-14 | Volume I | appearance | 1 | ch-01 | Geneva Old Harbor | VIE-04 |'
      ).replace(
        '| ev-v2-ch01 | 1962-11-19 | Volume II |',
        '| ev-v2-ch01 | 1962-11-10 | Volume II |'
      ) +
      '\n| ev-v1-hop | 1962-10-14 | Volume I | appearance | 1 | ch-01 | Geneva Cornavin | GVA-15 | char-lindholm | Impossible Same-Day Geneva Appearance | Appears in Geneva the same day as Vienna. |\n';

    const report = runContinuityAuditAgent(mutated, vol1Doc);

    expect(
      report.findings.some((f) => f.domain === 'setting' && f.severity === 'error')
    ).toBe(true);
    expect(
      report.findings.some((f) => f.domain === 'timeline' && f.title.includes('Sequel timeline overlap'))
    ).toBe(true);
    expect(
      report.findings.some((f) => f.domain === 'timeline' && f.title.includes('Unrealistic same-day transit'))
    ).toBe(true);
  });

  it('segments chapters into scene-level escalation points anchored to real manuscript blockIds and computes plateau spans', () => {
    const report = runContinuityAuditAgent(CANON_MD, vol1Doc);
    const esc = report.conflictEscalation;

    expect(esc.scenePoints.length).toBeGreaterThanOrEqual(24);
    expect(esc.scenePoints.length).toBeLessThanOrEqual(48);
    expect(esc.peakScene).not.toBeNull();
    expect(esc.scenePoints.every((sp) => sp.tensionScore >= 18 && sp.tensionScore <= 98)).toBe(true);
    expect(esc.scenePoints.every((sp) => Boolean(sp.blockId))).toBe(true);
    expect(Array.isArray(esc.scenePlateaus)).toBe(true);
    expect(Array.isArray(esc.chapterPlateaus)).toBe(true);
    for (const span of esc.scenePlateaus) {
      expect(span.beatCount).toBeGreaterThanOrEqual(3);
      expect(span.firstChapterId).toMatch(/^ch-\d{2}$/);
    }
  });

  it('produces 5 categorized Canon Validation buckets and catches broken CANON.md schema and live edits', () => {
    const clean = runContinuityAuditAgent(CANON_MD, vol1Doc);
    expect(clean.canonValidation.isValid).toBe(true);
    expect(clean.canonValidation.totalErrors).toBe(0);
    expect(clean.canonValidation.buckets).toHaveLength(5);
    expect(clean.canonValidation.buckets.every((b) => b.status !== 'fail')).toBe(true);
    expect(
      clean.canonValidation.buckets
        .filter((b) => b.id !== 'setting')
        .every((b) => b.status === 'pass')
    ).toBe(true);

    const broken = runContinuityAuditAgent('# Empty Canon File\nNo tables here.', vol1Doc);
    expect(broken.canonValidation.isValid).toBe(false);
    expect(broken.canonValidation.totalErrors).toBeGreaterThan(0);
    const schemaBucket = broken.canonValidation.buckets.find((b) => b.id === 'schema');
    expect(schemaBucket?.status).toBe('fail');
    expect(schemaBucket?.errorCount).toBeGreaterThanOrEqual(1);
  });
});
