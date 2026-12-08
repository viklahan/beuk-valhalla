import fs from 'node:fs';
import path from 'node:path';
import {
  compareFingerprints,
  extractDocxFingerprint,
  extractOdtFingerprint,
  extractRtfFingerprint,
} from '../src/engine/calibrationFingerprint';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { resolveProducerId, type ProducerId } from '../src/engine/producers';

const FOLDER_TO_PRODUCER: Record<string, ProducerId> = {
  pages: 'pages-observed',
  'pages-observed': 'pages-observed',
  'word-win': 'word-win',
  'word-mac': 'word-mac',
  'google-docs': 'google-docs',
  libreoffice: 'libreoffice',
  'custom-styles': 'custom-styles',
  scrivener: 'scrivener-compile',
  'scrivener-compile': 'scrivener-compile',
  'hand-formatted': 'hand-formatted',
  'typed-only': 'typed-only',
  reference: 'reference',
};

async function main(): Promise<void> {
  const calRoot = path.resolve(process.cwd(), 'calibration');
  if (!fs.existsSync(calRoot)) {
    console.log('[calibrate] No calibration/ directory found. See calibration/README.md.');
    return;
  }

  const subdirs = fs
    .readdirSync(calRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  let checkedCount = 0;
  let diffTotal = 0;

  for (const dirName of subdirs) {
    const appDir = path.join(calRoot, dirName);
    const files = fs
      .readdirSync(appDir)
      .filter((f) => /\.(docx|odt|rtf)$/i.test(f))
      .sort();

    if (files.length === 0) continue;

    let producer: ProducerId;
    try {
      producer = FOLDER_TO_PRODUCER[dirName] ?? resolveProducerId(dirName);
    } catch {
      console.log(`[calibrate] Skipping unknown folder calibration/${dirName}/ (no matching producer profile).`);
      continue;
    }

    for (const filename of files) {
      checkedCount += 1;
      const ext = path.extname(filename).toLowerCase().slice(1) as 'docx' | 'odt' | 'rtf';
      const filePath = path.join(appDir, filename);
      const rawBytes = new Uint8Array(fs.readFileSync(filePath));

      const book = await generateCorpusBook({
        language: 'en',
        size: 'small',
        seed: 42,
        producer,
        formats: [ext],
        features: { includeEmbeddedPlates: false },
        plates: [],
      });

      const valhallaArt = book.artifacts.find((a) => a.format === ext);
      if (!valhallaArt) continue;

      let diffs: string[] = [];
      if (ext === 'docx') {
        const obsFp = await extractDocxFingerprint(rawBytes);
        const valFp = await extractDocxFingerprint(valhallaArt.bytes);
        diffs = compareFingerprints(obsFp, valFp);
      } else if (ext === 'odt') {
        const obsFp = await extractOdtFingerprint(rawBytes);
        const valFp = await extractOdtFingerprint(valhallaArt.bytes);
        diffs = compareFingerprints(obsFp, valFp);
      } else {
        const obsFp = extractRtfFingerprint(new TextDecoder().decode(rawBytes));
        const valFp = extractRtfFingerprint(new TextDecoder().decode(valhallaArt.bytes));
        diffs = compareFingerprints(obsFp, valFp);
      }

      console.log(`\n=== calibration/${dirName}/${filename} vs Valhalla "${producer}" (${ext}) ===`);
      if (diffs.length === 0) {
        console.log('  MATCH: structural fingerprint matches Valhalla profile.');
      } else {
        diffTotal += diffs.length;
        for (const d of diffs) {
          console.log(`  DIFF: ${d}`);
        }
      }
    }
  }

  if (checkedCount === 0) {
    console.log(
      '[calibrate] No real-app calibration files found under calibration/<app>/ yet.\n' +
        'Drop public-domain exports (.docx, .odt, .rtf) into calibration/<app>/ (see calibration/README.md) and re-run `npm run calibrate`.'
    );
    return;
  }

  console.log(`\n[calibrate] Checked ${checkedCount} file(s); found ${diffTotal} structural difference(s).`);
}

main().catch((err) => {
  console.error(`[calibrate] Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
