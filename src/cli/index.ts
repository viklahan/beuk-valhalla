import fs from 'node:fs';
import path from 'node:path';

process.stdout.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EPIPE') {
    process.exit(0);
  }
  throw err;
});
import { ALL_EUROPEAN_LANGUAGES } from '../engine/europeanLanguagePacks';
import { ALL_INDIAN_SCHEDULED_LANGUAGES } from '../engine/indianLanguagePacks';
import {
  ALL_EXPORT_FORMATS,
  formatSha256Sums,
  generateCorpusBook,
} from '../engine/corpusGenerator';
import { GENERATOR_VERSION } from '../engine/determinism';
import { LANGUAGE_OPTIONS } from '../engine/languagePacks';
import { loadNodePlates } from '../engine/nodePlates';
import {
  ALL_PRODUCER_IDS,
  LEGACY_FONT_CATALOG,
  LEGACY_FONT_FAMILIES,
  LEGACY_FONT_VERSIONS,
  normalizeTraps,
  PRODUCER_PROFILE_LIST,
  resolveProducerId,
  resolveTrapId,
  TRAP_LIST,
  type LegacyFontEncodingOptions,
  type LegacyFontFamily,
  type LegacyFontVersion,
  type ProducerId,
  type TrapId,
} from '../engine/producers';
import { getScriptStressSpecimen } from '../engine/scriptSpecimens';
import {
  ALL_MANUSCRIPT_LANGUAGES,
  type CorpusMode,
  type CorpusSize,
  type ExportFormatId,
  type ManuscriptLanguage,
  type SeriesVolumeNumber,
} from '../types/manuscript';

const VALID_LANG_SET = new Set<string>(ALL_MANUSCRIPT_LANGUAGES);
const VALID_FORMAT_SET = new Set<string>(ALL_EXPORT_FORMATS);
const EUROPEAN_SET = new Set<string>(ALL_EUROPEAN_LANGUAGES);
const INDIAN_SET = new Set<string>(ALL_INDIAN_SCHEDULED_LANGUAGES);

function getLanguageRegion(code: ManuscriptLanguage): string {
  if (INDIAN_SET.has(code)) return 'Indian Scheduled';
  if (EUROPEAN_SET.has(code) || ['en', 'de', 'fr', 'es', 'pt', 'el', 'ru'].includes(code)) {
    return 'European';
  }
  return 'Asian / Middle Eastern';
}

function printHelp(): void {
  console.log(`Beuk Valhalla v${GENERATOR_VERSION} — Deterministic Test-Corpus Generator

Usage:
  valhalla list-languages [--json]
  valhalla list-producers [--json]
  valhalla list-traps [--json]
  valhalla generate --lang <codes|all> [options]

Options for generate:
  --lang <list>                Comma-separated language codes (e.g. ar,hi,ja) or "all" (required)
  --mode <mode>                Generation mode: "stress" (default) or "sane" (clean literary story, zero traps)
  --producer <list>            Comma-separated producer profiles or "all" (default: reference; alias: pages)
  --trap <list>                Comma-separated structural traps to combine with the producer profile(s)
  --legacy-font-family <id>    Legacy font family for legacy-font-encoding trap (default: shreelipi)
  --legacy-font-version <ver>  Legacy font table version: "7" (SHREE-DEV7-0714) or "4-6" (SHREE-DEV-0708)
  --legacy-font-name <name>    Override declared font face (e.g. SHREE-DEV7-0714, SHREE-DEV7-0708, SHREE-DEV-0708)
  --legacy-font-lang <code>    Target Devanagari language for legacy-font-encoding (e.g. mr, hi)
  --size <size>                Corpus size: "small" (3k-5k words, default) or "full" (~55k words)
  --seed <int>                 Deterministic PRNG seed (default: 42)
  --volume <1|2|3>             Meridian Dossier volume number (default: 1)
  --formats <list>             Comma-separated formats: docx,rtf,odt,html,md,txt,epub (default: all)
  --out <dir>                  Output directory (default: ./corpus; writes <out>/<lang>/<producer>/*)
  --no-plates                  Omit embedded image plates
  --no-footnotes               Omit footnotes
  --no-nested-tables           Omit nested tables
  --no-lists                   Omit multi-level custom lists
  --no-equations               Omit scholarly equations and apparatus
  --no-drop-caps               Omit drop caps
  --help, -h                   Show this help message

Examples:
  npx valhalla list-languages
  npx valhalla list-producers
  npx valhalla list-traps
  npx valhalla generate --lang en,mr --mode sane --size small --out ./corpus
  npx valhalla generate --lang en --size small --producer pages-observed --out ./corpus
  npx valhalla generate --lang en,mr --size small --producer reference,pages-observed --out ./corpus
  npx valhalla generate --lang en --size small --producer word-win --trap toc-field-not-updated,backslash-in-title --out ./corpus
  npx valhalla generate --lang mr --size small --trap legacy-font-encoding --legacy-font-family shreelipi --legacy-font-version 7 --legacy-font-name SHREE-DEV7-0714 --out ./corpus
`);
}

function parseArgs(argv: string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const command = argv[0] || 'help';
  const flags: Record<string, string | boolean> = {};

  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      flags.help = true;
      continue;
    }
    if (arg.startsWith('--')) {
      const eqIdx = arg.indexOf('=');
      if (eqIdx !== -1) {
        flags[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    }
  }

  return { command, flags };
}

function handleListLanguages(asJson: boolean): void {
  const rows = LANGUAGE_OPTIONS.map((opt) => ({
    code: opt.code,
    bcp47: opt.bcp47,
    direction: opt.direction,
    englishLabel: opt.englishLabel,
    nativeLabel: opt.nativeLabel,
    script: getScriptStressSpecimen(opt.code).scriptFamily,
    region: getLanguageRegion(opt.code),
  }));

  if (asJson) {
    console.log(JSON.stringify({ count: rows.length, languages: rows }, null, 2));
    return;
  }

  console.log(`Available languages (${rows.length}):\n`);
  console.log(
    `${'CODE'.padEnd(8)}${'BCP-47'.padEnd(10)}${'DIR'.padEnd(6)}${'REGION'.padEnd(24)}${'SCRIPT'.padEnd(24)}NAME`
  );
  console.log('-'.repeat(92));
  for (const r of rows) {
    console.log(
      `${r.code.padEnd(8)}${r.bcp47.padEnd(10)}${r.direction.padEnd(6)}${r.region.padEnd(24)}${r.script.padEnd(24)}${r.englishLabel} (${r.nativeLabel})`
    );
  }
}

function handleListProducers(asJson: boolean): void {
  if (asJson) {
    console.log(
      JSON.stringify({ count: PRODUCER_PROFILE_LIST.length, producers: PRODUCER_PROFILE_LIST }, null, 2)
    );
    return;
  }

  console.log(`Available producer profiles (${PRODUCER_PROFILE_LIST.length}):\n`);
  console.log(
    `${'ID'.padEnd(20)}${'STATUS'.padEnd(20)}${'FORMATS'.padEnd(24)}SIGNALS`
  );
  console.log('-'.repeat(96));
  for (const p of PRODUCER_PROFILE_LIST) {
    const aliasText = p.aliases?.length ? ` (${p.aliases.join(',')})` : '';
    console.log(
      `${(p.id + aliasText).padEnd(20)}${p.verifiedStatus.padEnd(20)}${p.formatsAffected.join(',').padEnd(24)}${p.structureSignals.join(', ')}`
    );
  }
}

function handleListTraps(asJson: boolean): void {
  if (asJson) {
    console.log(
      JSON.stringify(
        { count: TRAP_LIST.length, traps: TRAP_LIST, legacyFontCatalog: LEGACY_FONT_CATALOG },
        null,
        2
      )
    );
    return;
  }

  console.log(`Available structural traps (${TRAP_LIST.length}):\n`);
  console.log(`${'ID'.padEnd(30)}${'FORMATS'.padEnd(28)}LABEL`);
  console.log('-'.repeat(98));
  for (const t of TRAP_LIST) {
    const tags: string[] = [];
    if (t.exclusive) tags.push('exclusive');
    if (t.verificationStatus === 'unverified') tags.push('UNVERIFIED');
    const suffix = tags.length > 0 ? ` [${tags.join(', ')}]` : '';
    console.log(
      `${t.id.padEnd(30)}${t.formatsAffected.join(',').padEnd(28)}${t.label}${suffix}`
    );
  }
}

function assertSafeChildPath(rootDir: string, relativePath: string): string {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, relativePath);
  if (
    resolvedTarget !== resolvedRoot &&
    !resolvedTarget.startsWith(resolvedRoot + path.sep)
  ) {
    throw new Error(`Refusing to write outside output directory: ${relativePath}`);
  }
  return resolvedTarget;
}

async function handleGenerate(flags: Record<string, string | boolean>): Promise<void> {
  const rawLang = typeof flags.lang === 'string' ? flags.lang.trim() : '';
  if (!rawLang) {
    throw new Error('Missing required --lang flag (e.g. --lang en,ar,hi,ja or --lang all).');
  }

  const languages: ManuscriptLanguage[] =
    rawLang.toLowerCase() === 'all'
      ? [...ALL_MANUSCRIPT_LANGUAGES]
      : Array.from(
          new Set(
            rawLang
              .split(',')
              .map((s) => s.trim().toLowerCase())
              .filter(Boolean)
          )
        ).map((code) => {
          if (!VALID_LANG_SET.has(code)) {
            throw new Error(
              `Unknown language code "${code}". Run "valhalla list-languages" for valid codes.`
            );
          }
          return code as ManuscriptLanguage;
        });

  const rawMode =
    typeof flags.mode === 'string' && flags.mode.trim().length > 0
      ? flags.mode.trim().toLowerCase()
      : 'stress';
  if (rawMode !== 'stress' && rawMode !== 'sane') {
    throw new Error(`Invalid --mode "${rawMode}". Expected "stress" or "sane".`);
  }
  const mode: CorpusMode = rawMode;
  const isSane = mode === 'sane';

  const rawProducer =
    typeof flags.producer === 'string' && flags.producer.trim().length > 0
      ? flags.producer.trim()
      : 'reference';

  const producers: ProducerId[] = isSane
    ? ['reference']
    : rawProducer.toLowerCase() === 'all'
      ? [...ALL_PRODUCER_IDS]
      : Array.from(
          new Set(
            rawProducer
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s) => resolveProducerId(s))
          )
        );

  const rawTraps = typeof flags.trap === 'string' ? flags.trap.trim() : '';
  const traps: TrapId[] = isSane
    ? []
    : rawTraps
      ? normalizeTraps(
          rawTraps
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s) => resolveTrapId(s))
        )
      : [];

  let legacyFont: LegacyFontEncodingOptions | undefined;
  const rawLfFamily =
    typeof flags['legacy-font-family'] === 'string' ? flags['legacy-font-family'].trim().toLowerCase() : '';
  const rawLfVersion =
    typeof flags['legacy-font-version'] === 'string' ? flags['legacy-font-version'].trim() : '';
  const rawLfName =
    typeof flags['legacy-font-name'] === 'string' ? flags['legacy-font-name'].trim() : '';
  const rawLfLang =
    typeof flags['legacy-font-lang'] === 'string' ? flags['legacy-font-lang'].trim().toLowerCase() : '';

  if (rawLfFamily || rawLfVersion || rawLfName || rawLfLang) {
    legacyFont = {};
    if (rawLfFamily) {
      if (!(LEGACY_FONT_FAMILIES as readonly string[]).includes(rawLfFamily)) {
        throw new Error(
          `Unknown --legacy-font-family "${rawLfFamily}". Allowed: ${LEGACY_FONT_FAMILIES.join(', ')}.`
        );
      }
      legacyFont.fontFamily = rawLfFamily as LegacyFontFamily;
    }
    if (rawLfVersion) {
      if (!(LEGACY_FONT_VERSIONS as readonly string[]).includes(rawLfVersion)) {
        throw new Error(
          `Unknown --legacy-font-version "${rawLfVersion}". Allowed: ${LEGACY_FONT_VERSIONS.join(', ')}.`
        );
      }
      legacyFont.version = rawLfVersion as LegacyFontVersion;
    }
    if (rawLfName) {
      legacyFont.fontName = rawLfName;
    }
    if (rawLfLang) {
      if (!VALID_LANG_SET.has(rawLfLang)) {
        throw new Error(
          `Unknown --legacy-font-lang "${rawLfLang}". Run "valhalla list-languages" for valid codes.`
        );
      }
      legacyFont.language = rawLfLang as ManuscriptLanguage;
    }
  }

  const rawSize = typeof flags.size === 'string' ? flags.size.trim().toLowerCase() : 'small';
  if (rawSize !== 'small' && rawSize !== 'full') {
    throw new Error(`Invalid --size "${rawSize}". Expected "small" or "full".`);
  }
  const size: CorpusSize = rawSize;

  const rawSeed = typeof flags.seed === 'string' ? Number(flags.seed) : 42;
  if (!Number.isFinite(rawSeed)) {
    throw new Error(`Invalid --seed "${String(flags.seed)}". Expected an integer.`);
  }
  const seed = Math.trunc(rawSeed);

  const rawVol = typeof flags.volume === 'string' ? Number(flags.volume) : 1;
  if (rawVol !== 1 && rawVol !== 2 && rawVol !== 3) {
    throw new Error(`Invalid --volume "${String(flags.volume)}". Expected 1, 2, or 3.`);
  }
  const volumeNumber = rawVol as SeriesVolumeNumber;

  let formats: ExportFormatId[] = [...ALL_EXPORT_FORMATS];
  if (typeof flags.formats === 'string' && flags.formats.trim().length > 0) {
    formats = Array.from(
      new Set(
        flags.formats
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      )
    ).map((fmt) => {
      if (!VALID_FORMAT_SET.has(fmt)) {
        throw new Error(
          `Unknown format "${fmt}". Allowed: ${ALL_EXPORT_FORMATS.join(', ')}.`
        );
      }
      return fmt as ExportFormatId;
    });
  }

  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : './corpus');
  fs.mkdirSync(outDir, { recursive: true });

  const includePlates = !isSane && flags['no-plates'] !== true;
  const plates = includePlates ? loadNodePlates(size) : [];

  const features = {
    includeEmbeddedPlates: includePlates,
    includeFootnotes: !isSane && flags['no-footnotes'] !== true,
    includeNestedTables: !isSane && flags['no-nested-tables'] !== true,
    includeDeepBullets: !isSane && flags['no-lists'] !== true,
    includeScholarlyApparatus: !isSane && flags['no-equations'] !== true,
    includeDropCaps: flags['no-drop-caps'] !== true,
    includeUnicodeEdgeCases: !isSane,
    includeRunningHeaders: true,
  };

  const sumRows: { path: string; sha256: string }[] = [];
  let grandTotalBytes = 0;
  let bookCount = 0;

  for (const lang of languages) {
    for (const producer of producers) {
      const book = await generateCorpusBook({
        language: lang,
        mode,
        size,
        seed,
        volumeNumber,
        producer,
        traps,
        legacyFont: isSane ? undefined : legacyFont,
        formats,
        features,
        plates,
      });

      const bookDirRel = isSane ? `${lang}/sane` : `${lang}/${producer}`;
      for (const art of book.artifacts) {
        const relPosix = `${bookDirRel}/${art.filename}`;
        const targetPath = assertSafeChildPath(outDir, relPosix);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, art.bytes);
        sumRows.push({ path: relPosix, sha256: art.sha256 });
      }

      grandTotalBytes += book.totalBytes;
      bookCount += 1;
      const modeTag = isSane ? 'mode=sane   ' : `producer=${producer.padEnd(18)}`;
      console.log(
        `[valhalla] ${lang.padEnd(6)} ${modeTag} size=${size.padEnd(5)} seed=${seed} words=${String(book.manifest.totals.words).padEnd(6)} chapters=${String(book.manifest.expectedChapterCount).padEnd(3)} bytes=${book.totalBytes}`
      );
    }
  }

  const shaSumsPath = assertSafeChildPath(outDir, 'SHA256SUMS');
  fs.writeFileSync(shaSumsPath, formatSha256Sums(sumRows), 'utf8');

  console.log(
    `\nGenerated ${bookCount} book(s) (${(grandTotalBytes / (1024 * 1024)).toFixed(2)} MB) in ${outDir}`
  );
  console.log(`Wrote checksums to ${shaSumsPath}`);
}

export async function runCli(argv: string[]): Promise<void> {
  const { command, flags } = parseArgs(argv);

  if (flags.help || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    return;
  }

  if (command === 'list-languages') {
    handleListLanguages(flags.json === true);
    return;
  }

  if (command === 'list-producers') {
    handleListProducers(flags.json === true);
    return;
  }

  if (command === 'list-traps') {
    handleListTraps(flags.json === true);
    return;
  }

  if (command === 'generate') {
    await handleGenerate(flags);
    return;
  }

  throw new Error(`Unknown command "${command}". Run "valhalla --help" for usage.`);
}

const isDirectEntry =
  process.argv[1] &&
  (process.argv[1].endsWith(path.join('src', 'cli', 'index.ts')) ||
    process.argv[1].endsWith('valhalla.mjs'));

if (isDirectEntry) {
  runCli(process.argv.slice(2)).catch((err) => {
    console.error(`[valhalla] Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
