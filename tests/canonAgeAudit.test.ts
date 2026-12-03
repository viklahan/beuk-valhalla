import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  computeExactAgeAtDate,
  computeSignedAgeAtDate,
  parseCanonMarkdown,
  parseStrictIsoDate,
  verifyCanonAgeMath,
  verifyCanonMarkdownAgeMath,
} from '../src/engine/canonParser';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { createFixtureDocument, createTestPlates } from './helpers/fixtureDoc';

const DEFAULT_CANON_MD = fs.readFileSync(path.resolve(process.cwd(), 'CANON.md'), 'utf8');

describe('CANON.md character age math & manuscript audit verifier', () => {
  it('verifies default CANON.md and all three trilogy volumes with zero inconsistencies', () => {
    const vol1 = createFixtureDocument('en', false);
    const report = verifyCanonMarkdownAgeMath(DEFAULT_CANON_MD, vol1);

    expect(report.isConsistent).toBe(true);
    expect(report.hasErrors).toBe(false);
    expect(report.errorCount).toBe(0);
    expect(report.warningCount).toBe(0);
    expect(report.checkedCharacters).toBe(5);
    expect(report.checkedAgePairs).toBeGreaterThan(20);
    // Verifies "seventeen-year-old apprentice Henrik Lindholm" on 1938-05-10
    expect(report.verifiedProseAges).toBeGreaterThanOrEqual(1);
    expect(report.auditedManuscriptChapters).toBe(12);
    expect(report.issues).toEqual([]);

    // Confirm Volumes II and III also reconcile cleanly against CANON.md
    const plates = createTestPlates();
    for (const volumeNumber of [2, 3] as const) {
      const volDoc = buildManuscript(
        { ...DEFAULT_CONFIG, language: 'en', volumeNumber, targetWordCount: 50000 },
        plates
      );
      const volReport = verifyCanonMarkdownAgeMath(DEFAULT_CANON_MD, volDoc);
      expect(volReport.isConsistent).toBe(true);
      expect(volReport.auditedManuscriptChapters).toBe(12);
      expect(volReport.issues).toEqual([]);
    }
  });

  it('validates strict Gregorian calendar dates including leap-year boundaries', () => {
    expect(parseStrictIsoDate('1921-04-14')).not.toBeNull();
    expect(parseStrictIsoDate('1924-02-29')).not.toBeNull();
    expect(parseStrictIsoDate('1921-02-29')).toBeNull();
    expect(parseStrictIsoDate('1962-04-31')).toBeNull();
    expect(parseStrictIsoDate('1962-13-01')).toBeNull();
    expect(computeSignedAgeAtDate('1921-04-14', '1938-05-10')).toBe(17);
    expect(computeSignedAgeAtDate('1921-04-14', '1938-04-13')).toBe(16);
    expect(computeSignedAgeAtDate('1921-04-14', '1920-04-14')).toBe(-1);
    expect(computeExactAgeAtDate('1921-04-14', '1920-04-14')).toBeNull();
  });

  it('detects birth-date mismatch between ## Characters and birth event, plus prose age mismatch', () => {
    // Shift Henrik Lindholm birth date from 1921-04-14 to 1921-06-14 in ## Characters only
    const mutated = DEFAULT_CANON_MD.replace(
      '| char-lindholm | Henrik Lindholm | 1921-04-14 |',
      '| char-lindholm | Henrik Lindholm | 1921-06-14 |'
    );
    const report = verifyCanonMarkdownAgeMath(mutated);

    expect(report.isConsistent).toBe(false);
    expect(report.hasErrors).toBe(true);
    expect(report.issues.some((i) => i.code === 'birth-date-mismatch' && i.characterId === 'char-lindholm')).toBe(true);
    expect(report.issues.some((i) => i.code === 'stated-age-mismatch' && i.eventId === 'ev-life-1938-plate')).toBe(true);
    expect(report.issuesByCharacterId['char-lindholm']?.length).toBeGreaterThanOrEqual(2);
    expect(report.issuesByEventId['ev-life-1938-plate']?.length).toBe(1);
  });

  it('detects pre-birth events (negative age) and invalid calendar dates', () => {
    const mutated = DEFAULT_CANON_MD.replace(
      '| ev-life-1938-plate | 1938-05-10 |',
      '| ev-life-1938-plate | 1919-05-10 |'
    ).replace('| char-orell | Agent Nadine Orell | 1929-02-18 |', '| char-orell | Agent Nadine Orell | 1929-02-30 |');

    const report = verifyCanonMarkdownAgeMath(mutated);

    expect(report.hasErrors).toBe(true);
    expect(
      report.issues.some(
        (i) => i.code === 'event-before-birth' && i.characterId === 'char-lindholm' && i.eventId === 'ev-life-1938-plate'
      )
    ).toBe(true);
    expect(
      report.issues.some((i) => i.code === 'invalid-birth-date' && i.characterId === 'char-orell')
    ).toBe(true);
  });

  it('detects manuscript dateline and prose age discrepancies when auditing an active ManuscriptDocument', () => {
    const doc = createFixtureDocument('en');
    // Alter CANON.md Vol. I Ch. I date so it diverges from the manuscript chapter dateline (14 Oct 1962)
    const mutatedCanon = DEFAULT_CANON_MD.replace(
      '| ev-v1-ch01 | 1962-10-14 |',
      '| ev-v1-ch01 | 1962-10-16 |'
    );
    const canon = parseCanonMarkdown(mutatedCanon);

    // Inject a contradictory stated age into Ch. I manuscript prose (Henrik is 41 on 14 Oct 1962, not 55)
    const ch1 = doc.sections.find((s) => s.id === 'ch-01')!;
    const mutatedDoc = {
      ...doc,
      sections: doc.sections.map((s) =>
        s.id === 'ch-01'
          ? {
              ...s,
              blocks: [
                {
                  id: 'audit-test-p',
                  type: 'paragraph' as const,
                  runs: [{ text: 'At age 55, Henrik Lindholm unlocked Stack IV.' }],
                },
                ...s.blocks,
              ],
            }
          : s
      ),
    };

    const report = verifyCanonAgeMath(canon, mutatedDoc);
    expect(report.issues.some((i) => i.code === 'manuscript-dateline-mismatch' && i.chapterId === ch1.id)).toBe(true);
    expect(
      report.issues.some(
        (i) =>
          i.code === 'manuscript-age-mismatch' &&
          i.characterId === 'char-lindholm' &&
          i.chapterId === ch1.id &&
          i.statedAge === 55 &&
          i.expectedAge === 41
      )
    ).toBe(true);
  });
});
