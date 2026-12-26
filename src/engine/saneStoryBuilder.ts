import type {
  BookMetadata,
  ChapterSection,
  ContentBlock,
  DocumentStats,
  InlineRun,
  ManuscriptDocument,
  ManuscriptLanguage,
  StressTestConfig,
} from '../types/manuscript';
import { createSeededRng, FIXED_PUBLISHED_DATE } from './determinism';
import { getLanguageOption, getLanguagePack, type LanguageStrings } from './languagePacks';
import { SANE_STORIES, type SaneStoryDefinition } from './saneStories';
import { SANE_STORY_EXPANSIONS } from './saneStoryExpansions';
import { collapseManuscriptSpaces } from './spacing';

const SANE_SMALL_TARGET_WORDS = 4500;
const SANE_FULL_TARGET_WORDS = 52000;

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const DEVANAGARI_NUMERALS = ['१', '२', '३', '४', '५', '६', '७', '८', '९', '१०', '११', '१२'];
const BENGALI_NUMERALS = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '১০', '১১', '১২'];
const GUJARATI_NUMERALS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦', '૧૧', '૧૨'];
const GURMUKHI_NUMERALS = ['੧', '੨', '੩', '੪', '੫', '੬', '੭', '੮', '੯', '੧੦', '੧૧', '੧੨'];
const ODIA_NUMERALS = ['୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯', '୧୦', '୧୧', '୧୨'];
const TELUGU_NUMERALS = ['౧', '౨', '౩', '౪', '౫', '౬', '౭', '౮', '౯', '౧౦', '౧౧', '౧౨'];
const KANNADA_NUMERALS = ['೧', '೨', '೩', '೪', '೫', '೬', '೭', '೮', '೯', '೧೦', '೧೧', '೧೨'];
const MEETEI_NUMERALS = ['꯱', '꯲', '꯳', '꯴', '꯵', '꯶', '꯷', '꯸', '꯹', '꯱꯰', '꯱꯱', '꯱꯲'];
const OL_CHIKI_NUMERALS = ['᱑', '᱒', '᱓', '᱔', '᱕', '᱖', '᱗', '᱘', '᱙', '᱑᱐', '᱑᱑', '᱑᱒'];
const THAI_NUMERALS = ['๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙', '๑๐', '๑๑', '๑๒'];
const PERSIAN_NUMERALS = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱', '۱۲'];
const ARABIC_INDIC_NUMERALS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢'];
const CJK_NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

const FALLBACK_CHAPTER_CAST: ReadonlyArray<{
  stationCode: string;
  protagonist: string;
  counterpart: string;
}> = [
  { stationCode: 'VIE-04', protagonist: 'Henrik Lindholm', counterpart: 'Marta Kováč' },
  { stationCode: 'GRZ-02', protagonist: 'Henrik Lindholm', counterpart: 'Inspector Emil Varga' },
  { stationCode: 'TRS-07', protagonist: 'Marta Kováč', counterpart: 'Dr. Tomas Berek' },
  { stationCode: 'VCE-01', protagonist: 'Dr. Tomas Berek', counterpart: 'Nadine Orell' },
  { stationCode: 'GTH-09', protagonist: 'Henrik Lindholm', counterpart: 'Nadine Orell' },
  { stationCode: 'ZRH-03', protagonist: 'Nadine Orell', counterpart: 'Henrik Lindholm' },
  { stationCode: 'BRN-05', protagonist: 'Marta Kováč', counterpart: 'Dr. Tomas Berek' },
  { stationCode: 'BSL-08', protagonist: 'Dr. Tomas Berek', counterpart: 'Inspector Emil Varga' },
  { stationCode: 'GVA-06', protagonist: 'Nadine Orell', counterpart: 'Marta Kováč' },
  { stationCode: 'INN-10', protagonist: 'Henrik Lindholm', counterpart: 'Inspector Emil Varga' },
  { stationCode: 'PRG-11', protagonist: 'Marta Kováč', counterpart: 'Henrik Lindholm' },
  { stationCode: 'BER-12', protagonist: 'Henrik Lindholm', counterpart: 'Nadine Orell' },
];

function countTextWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const cjkMatches = trimmed.match(/[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;
  const thaiMatches = trimmed.match(/[\u0E00-\u0E7F]/g);
  const thaiCount = thaiMatches ? thaiMatches.length : 0;
  const nonCluster = trimmed
    .replace(
      /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3000-\u303F\uFF00-\uFFEF\u0E00-\u0E7F]+/g,
      ' '
    )
    .trim();
  const spaceWords = nonCluster ? nonCluster.split(/\s+/).filter(Boolean).length : 0;
  return spaceWords + Math.ceil(cjkCount / 2) + Math.ceil(thaiCount / 4);
}

function countRunsWords(runs: InlineRun[]): number {
  return runs.reduce((acc, r) => acc + countTextWords(r.text), 0);
}

function countBlockWords(block: ContentBlock): number {
  switch (block.type) {
    case 'dropcap-paragraph':
      return countTextWords(block.leadIn) + countRunsWords(block.runs);
    case 'paragraph':
      return countRunsWords(block.runs);
    case 'subheading':
      return countTextWords(block.text);
    case 'blockquote':
      return countRunsWords(block.runs) + (block.attribution ? countTextWords(block.attribution) : 0);
    case 'letter':
      return (
        countTextWords(block.dateline) +
        countTextWords(block.salutation) +
        countTextWords(block.signoff) +
        countTextWords(block.signature) +
        block.paragraphs.reduce((acc, p) => acc + countRunsWords(p), 0)
      );
    case 'ornament':
      return 0;
    default:
      return 0;
  }
}

function formatSaneChapterLabel(
  lang: ManuscriptLanguage,
  chapterWord: string,
  num: number
): string {
  const idx = num - 1;
  if (lang === 'zh' || lang === 'zh-tw' || lang === 'ja') {
    return `第${CJK_NUMERALS[idx] ?? String(num)}章`;
  }
  if (lang === 'ko') return `제${num}장`;
  if (
    lang === 'hi' ||
    lang === 'mr' ||
    lang === 'sa' ||
    lang === 'ne' ||
    lang === 'kok' ||
    lang === 'mai' ||
    lang === 'doi' ||
    lang === 'brx'
  ) {
    return `${chapterWord} ${DEVANAGARI_NUMERALS[idx] ?? String(num)}`;
  }
  if (lang === 'bn' || lang === 'as') {
    return `${chapterWord} ${BENGALI_NUMERALS[idx] ?? String(num)}`;
  }
  if (lang === 'gu') return `${chapterWord} ${GUJARATI_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'pa') return `${chapterWord} ${GURMUKHI_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'or') return `${chapterWord} ${ODIA_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'te') return `${chapterWord} ${TELUGU_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'kn') return `${chapterWord} ${KANNADA_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'ta' || lang === 'ml') return `${chapterWord} ${num}`;
  if (lang === 'mni') return `${chapterWord} ${MEETEI_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'sat') return `${chapterWord} ${OL_CHIKI_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'th') return `${chapterWord} ${THAI_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'ar') return `${chapterWord} ${ARABIC_INDIC_NUMERALS[idx] ?? String(num)}`;
  if (lang === 'fa' || lang === 'ur' || lang === 'ks' || lang === 'sd') {
    return `${chapterWord} ${PERSIAN_NUMERALS[idx] ?? String(num)}`;
  }
  return `${chapterWord} ${ROMAN_NUMERALS[idx] ?? String(num)}`;
}

/**
 * Splits the opening sentence of a chapter into a clean 3-word lead-in + remainder
 * when drop-caps are enabled on Latin/Cyrillic/Greek scripts.
 */
function splitLeadIn(text: string): { leadIn: string; rest: string } | null {
  const words = text.trim().split(/\s+/);
  if (words.length < 6) return null;
  const leadIn = words.slice(0, 3).join(' ');
  const rest = ' ' + words.slice(3).join(' ');
  return { leadIn, rest };
}

/**
 * Strips any benchmark / torture-test / file-format terminology from language-pack
 * subtitles and edition strings when building a clean Sane Mode literary novel.
 */
function cleanLiterarySubtitle(pack: LanguageStrings): string {
  const raw = pack.metadata.subtitle || '';
  if (/torture|stress|benchmark|typesetting|RTF|OOXML|EPUB|ODF|प्रणाली|परीक्षण|अध्ययन/i.test(raw)) {
    return pack.metadata.title;
  }
  return raw;
}

function buildHandcraftedSaneDoc(
  story: SaneStoryDefinition,
  config: StressTestConfig
): ManuscriptDocument {
  const langOpt = getLanguageOption(story.language);
  const useDropCap = Boolean(config.includeDropCaps) && !langOpt.disableDropCapFloat;
  const size = config.size ?? 'small';
  const seed = Number.isFinite(config.seed) ? Math.trunc(config.seed!) : 42;

  const metadata: BookMetadata = {
    title: story.title,
    subtitle: story.subtitle,
    series: '',
    volumeNumber: 1,
    volumeRoman: 'I',
    author: story.author,
    imprint: story.imprint,
    isbn: '978-0-00000-001-7',
    isFictionalIsbn: true,
    edition: story.edition,
    language: story.bcp47,
    languageCode: story.language,
    direction: story.direction,
    publishedDate: FIXED_PUBLISHED_DATE,
    seed,
    size,
    mode: 'sane',
  };

  const expPack = SANE_STORY_EXPANSIONS[story.language];
  const part2 =
    story.fullExtensionChapters && story.fullExtensionChapters.length > 0
      ? story.fullExtensionChapters
      : expPack?.part2Chapters ?? [];

  const activeChapters =
    size === 'full' && part2.length > 0 ? [...story.chapters, ...part2] : story.chapters;

  const targetTotalWords = size === 'full' ? SANE_FULL_TARGET_WORDS : SANE_SMALL_TARGET_WORDS;
  const targetPerChapter = Math.ceil(targetTotalWords / activeChapters.length);
  const rng = createSeededRng(seed);
  const seededSubOffset = Math.floor(rng() * 1000);
  const seededParaOffset = Math.floor(rng() * 1000);

  const sections: ChapterSection[] = activeChapters.map((ch, idx) => {
    const num = idx + 1;
    const chId = `ch-${String(num).padStart(2, '0')}`;
    const chLabel = formatSaneChapterLabel(story.language, story.chapterWord, num);
    const blocks: ContentBlock[] = [];

    ch.scenes.forEach((sceneParas, sceneIdx) => {
      if (sceneIdx > 0) {
        blocks.push({
          type: 'ornament',
          id: `${chId}-scene-break-${sceneIdx}`,
          glyph: '* * *',
        });
      }

      sceneParas.forEach((paraText, pIdx) => {
        const isOpening = sceneIdx === 0 && pIdx === 0;
        if (isOpening && useDropCap) {
          const split = splitLeadIn(paraText);
          if (split) {
            blocks.push({
              type: 'dropcap-paragraph',
              id: `${chId}-s${sceneIdx}-p${pIdx}`,
              leadIn: split.leadIn,
              runs: [{ text: split.rest }],
            });
            return;
          }
        }

        blocks.push({
          type: 'paragraph',
          id: `${chId}-s${sceneIdx}-p${pIdx}`,
          indent: pIdx > 0,
          runs: [{ text: paraText }],
        });
      });

      if (sceneIdx === 0 && ch.letter) {
        blocks.push({
          type: 'letter',
          id: `${chId}-letter`,
          dateline: ch.letter.dateline,
          salutation: ch.letter.salutation,
          paragraphs: ch.letter.paragraphs.map((p) => [{ text: p, italic: true }]),
          signoff: ch.letter.signoff,
          signature: ch.letter.signature,
        });
      }
    });

    let currentWords = blocks.reduce((acc, b) => acc + countBlockWords(b), 0);

    // Deterministically expand with native, character-coherent scenes from the story's own cast & world
    if (expPack && expPack.paragraphs.length > 0 && currentWords < targetPerChapter) {
      let sceneIdx = 0;
      const maxScenes = size === 'full' ? 260 : 48;

      while (currentWords < targetPerChapter && sceneIdx < maxScenes) {
        if (sceneIdx % 2 === 0 && expPack.sceneSubheadings.length > 0) {
          const subBlock: ContentBlock = {
            type: 'subheading',
            id: `${chId}-exp-${sceneIdx}-h`,
            level: 2,
            text: expPack.sceneSubheadings[
              (idx + sceneIdx + seededSubOffset) % expPack.sceneSubheadings.length
            ],
          };
          blocks.push(subBlock);
          currentWords += countBlockWords(subBlock);
        } else {
          blocks.push({
            type: 'ornament',
            id: `${chId}-exp-${sceneIdx}-orn`,
            glyph: '* * *',
          });
        }

        for (let p = 0; p < 4 && currentWords < targetPerChapter; p++) {
          const ctx = {
            chapterTitle: ch.title,
            location: ch.location,
            dateline: ch.dateline,
            timePhase:
              expPack.timePhases[(idx * 5 + sceneIdx * 3 + p + seededParaOffset) % expPack.timePhases.length],
            weatherPhase:
              expPack.weatherPhases[(idx * 7 + sceneIdx * 5 + p * 2 + seededParaOffset) % expPack.weatherPhases.length],
            motif: expPack.motifs[(idx * 3 + sceneIdx * 7 + p + seededSubOffset) % expPack.motifs.length],
            sceneNum: sceneIdx + 1,
          };

          const joiner = story.language === 'ja' || story.language === 'zh' ? '' : ' ';
          let text: string;
          if (p === 3 && expPack.paragraphs.length > 0) {
            const gen =
              expPack.paragraphs[
                (idx * 3 + sceneIdx + seededParaOffset) % expPack.paragraphs.length
              ];
            text = gen(ctx);
          } else {
            const oIdx = (idx * 5 + sceneIdx * 7 + p * 3 + seededParaOffset) % expPack.openings.length;
            const mIdx = (idx * 7 + sceneIdx * 11 + p * 5 + seededSubOffset) % expPack.middles.length;
            const cIdx = (idx * 11 + sceneIdx * 13 + p * 7 + seededParaOffset) % expPack.closings.length;
            text = [
              expPack.openings[oIdx](ctx),
              expPack.middles[mIdx](ctx),
              expPack.closings[cIdx](ctx),
            ].join(joiner);
          }

          const pBlock: ContentBlock = {
            type: 'paragraph',
            id: `${chId}-exp-${sceneIdx}-p-${p}`,
            indent: p > 0,
            runs: [{ text }],
          };
          blocks.push(pBlock);
          currentWords += countBlockWords(pBlock);
        }

        sceneIdx++;
      }
    }

    const wordCount = blocks.reduce((acc, b) => acc + countBlockWords(b), 0);

    return {
      id: chId,
      kind: 'chapter',
      numberLabel: chLabel,
      title: ch.title,
      runningHeader: `${chLabel}: ${ch.title}`,
      dateline: ch.dateline,
      location: ch.location,
      wordCount,
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: 0,
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks,
    };
  });

  return finalizeSaneDocument(metadata, config, sections);
}

/**
 * Clean literary story builder backed by any of Valhalla's 58 language packs.
 * Preserves the language pack's native characters, locations, plot chapters, letters,
 * and dialogue while stripping all stress-test tables, equations, teletype redactions,
 * Unicode torture specimens, footnotes, and appendices.
 */
function buildLanguagePackSaneDoc(config: StressTestConfig): ManuscriptDocument {
  const lang = config.language;
  const pack = getLanguagePack(lang);
  const langOpt = getLanguageOption(lang);
  const useDropCap = Boolean(config.includeDropCaps) && !langOpt.disableDropCapFloat;
  const size = config.size ?? 'small';
  const seed = Number.isFinite(config.seed) ? Math.trunc(config.seed!) : 42;
  const joinSpace =
    lang === 'ja' || lang === 'zh' || lang === 'zh-tw' || lang === 'th' ? '' : ' ';

  const metadata: BookMetadata = {
    ...pack.metadata,
    subtitle: cleanLiterarySubtitle(pack),
    series: '',
    volumeNumber: 1,
    volumeRoman: 'I',
    isbn: '978-0-00000-001-7',
    isFictionalIsbn: true,
    edition: 'First Edition',
    language: langOpt.bcp47,
    languageCode: lang,
    direction: langOpt.direction,
    publishedDate: FIXED_PUBLISHED_DATE,
    seed,
    size,
    mode: 'sane',
  };

  const chapterCount = size === 'full' ? Math.min(12, pack.chapters.length) : Math.min(6, pack.chapters.length);
  const targetTotalWords = size === 'full' ? SANE_FULL_TARGET_WORDS : SANE_SMALL_TARGET_WORDS;
  const targetPerChapter = Math.ceil(targetTotalWords / chapterCount);
  const rng = createSeededRng(seed);
  const seededSubOffset = Math.floor(rng() * 1000);
  const seededParaOffset = Math.floor(rng() * 1000);
  const sections: ChapterSection[] = [];

  for (let i = 0; i < chapterCount; i++) {
    const ch = pack.chapters[i];
    const cast = FALLBACK_CHAPTER_CAST[i % FALLBACK_CHAPTER_CAST.length];
    const num = i + 1;
    const roman = ROMAN_NUMERALS[i] ?? String(num);
    const chId = `ch-${String(num).padStart(2, '0')}`;
    const chLabel = formatSaneChapterLabel(lang, pack.chapterWord, num);
    const blocks: ContentBlock[] = [];

    // 1. Clean opening paragraph
    if (useDropCap && ch.leadIn.trim().length > 0) {
      blocks.push({
        type: 'dropcap-paragraph',
        id: `${chId}-open`,
        leadIn: ch.leadIn,
        runs: [{ text: `${joinSpace}${ch.openingRest}` }],
      });
    } else {
      blocks.push({
        type: 'paragraph',
        id: `${chId}-open`,
        runs: [{ text: `${ch.leadIn}${joinSpace}${ch.openingRest}` }],
      });
    }

    // 2. Native narrative beats (clean runs, zero stress footnotes)
    pack.coreBeats.forEach((beatGen, beatIdx) => {
      if (beatIdx === 2) {
        blocks.push({
          type: 'ornament',
          id: `${chId}-scene-break-${beatIdx}`,
          glyph: '* * *',
        });
      }

      const paraRunsList = beatGen({
        roman,
        num,
        stationCode: cast.stationCode,
        location: ch.location,
        protagonist: cast.protagonist,
        counterpart: cast.counterpart,
        artifact: ch.artifact,
        transitDetail: ch.transitDetail,
        beat: beatIdx,
        fnId: undefined,
      });

      paraRunsList.forEach((runs, pIdx) => {
        // Strip any stress-only color/strike/mono noise while keeping italic/bold emphasis natural
        const cleanRuns: InlineRun[] = runs
          .filter((r) => r.text.length > 0)
          .map((r) => ({
            text: r.text,
            ...(r.italic ? { italic: true } : {}),
            ...(r.bold ? { bold: true } : {}),
          }));
        if (cleanRuns.length > 0) {
          blocks.push({
            type: 'paragraph',
            id: `${chId}-b${beatIdx}-p${pIdx}`,
            indent: true,
            runs: cleanRuns,
          });
        }
      });
    });

    // 3. Weave in the epistolary letter on even chapters for variety and character voice
    if (num % 2 === 0) {
      const firstName = cast.counterpart.split(' ')[0];
      blocks.push({
        type: 'letter',
        id: `${chId}-letter`,
        dateline: `${ch.location}, ${ch.dateline}`,
        salutation: pack.letterSalutation(firstName),
        paragraphs: [
          pack.letterPara1(ch.artifact).map((r) => ({ text: r.text, italic: true })),
          pack.letterPara2().map((r) => ({ text: r.text, italic: true })),
        ],
        signoff: pack.letterSignoff,
        signature: cast.protagonist,
      });
    } else if (pack.quoteText) {
      blocks.push({
        type: 'blockquote',
        id: `${chId}-quote`,
        runs: [{ text: pack.quoteText }],
        attribution: pack.quoteAttribution(roman, num),
      });
    }

    // 4. Deterministically expand narrative scenes until chapter meets book-length word target
    let currentWords = blocks.reduce((acc, b) => acc + countBlockWords(b), 0);
    if (pack.expansionParagraphs.length > 0 && currentWords < targetPerChapter) {
      let sceneIdx = 0;
      const maxScenes = size === 'full' ? 280 : 48;

      while (currentWords < targetPerChapter && sceneIdx < maxScenes) {
        if (sceneIdx % 2 === 0 && pack.sceneSubheadings.length > 0) {
          const subBlock: ContentBlock = {
            type: 'subheading',
            id: `${chId}-sc-${sceneIdx}-h`,
            level: 2,
            text: pack.sceneSubheadings[
              (num + sceneIdx + seededSubOffset) % pack.sceneSubheadings.length
            ],
          };
          blocks.push(subBlock);
          currentWords += countBlockWords(subBlock);
        } else {
          blocks.push({
            type: 'ornament',
            id: `${chId}-sc-${sceneIdx}-orn`,
            glyph: '* * *',
          });
        }

        for (let p = 0; p < 4 && currentWords < targetPerChapter; p++) {
          const gen =
            pack.expansionParagraphs[
              (num + sceneIdx + p + seededParaOffset) % pack.expansionParagraphs.length
            ];
          const rawRuns = gen({
            roman,
            num,
            stationCode: cast.stationCode,
            location: ch.location,
            protagonist: cast.protagonist,
            counterpart: cast.counterpart,
            artifact: ch.artifact,
            transitDetail: ch.transitDetail,
            sceneIdx,
            paraIdx: p,
          });
          const cleanRuns: InlineRun[] = rawRuns
            .filter((r) => r.text.length > 0)
            .map((r) => ({
              text: r.text,
              ...(r.italic ? { italic: true } : {}),
              ...(r.bold ? { bold: true } : {}),
            }));
          if (cleanRuns.length > 0) {
            const pBlock: ContentBlock = {
              type: 'paragraph',
              id: `${chId}-sc-${sceneIdx}-p-${p}`,
              indent: p > 0,
              runs: cleanRuns,
            };
            blocks.push(pBlock);
            currentWords += countBlockWords(pBlock);
          }
        }

        sceneIdx++;
      }
    }

    const wordCount = blocks.reduce((acc, b) => acc + countBlockWords(b), 0);

    sections.push({
      id: chId,
      kind: 'chapter',
      numberLabel: chLabel,
      title: ch.title,
      runningHeader: `${chLabel}: ${ch.title}`,
      dateline: ch.dateline,
      location: ch.location,
      wordCount,
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: 0,
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks,
    });
  }

  return finalizeSaneDocument(metadata, config, sections);
}

function finalizeSaneDocument(
  metadata: BookMetadata,
  config: StressTestConfig,
  sections: ChapterSection[]
): ManuscriptDocument {
  collapseManuscriptSpaces(sections, []);

  const anchorSectionMap: Record<string, string> = {};
  let totalWords = 0;
  let totalParagraphs = 0;
  let letterCount = 0;

  for (const sec of sections) {
    anchorSectionMap[sec.id] = sec.id;
    sec.wordCount = sec.blocks.reduce((acc, b) => acc + countBlockWords(b), 0);
    totalWords += sec.wordCount;
    for (const b of sec.blocks) {
      anchorSectionMap[b.id] = sec.id;
      if (b.type === 'paragraph' || b.type === 'dropcap-paragraph' || b.type === 'blockquote') {
        totalParagraphs++;
      } else if (b.type === 'letter') {
        letterCount++;
      }
    }
  }

  const stats: DocumentStats = {
    totalWords,
    totalChapters: sections.length,
    totalSections: sections.length,
    totalParagraphs,
    totalFootnotes: 0,
    totalTables: 0,
    nestedTableCount: 0,
    totalListItems: 0,
    maxBulletDepth: 0,
    totalPlates: 0,
    totalFigures: 0,
    totalPlateBytes: 0,
    totalEquations: 0,
    totalCrossRefs: 0,
    totalBibliographyEntries: 0,
    totalIndexEntries: 0,
    unicodeSpecimenCount: 0,
    fieldReportCount: 0,
    letterCount,
  };

  return {
    metadata,
    config: {
      ...config,
      mode: 'sane',
      includeNestedTables: false,
      includeDeepBullets: false,
      includeUnicodeEdgeCases: false,
      includeFootnotes: false,
      includeScholarlyApparatus: false,
      includeEmbeddedPlates: false,
      includeRunningHeaders: config.includeRunningHeaders ?? true,
      includeDropCaps: config.includeDropCaps ?? true,
    },
    sections,
    footnotes: [],
    footnoteMap: {},
    plates: [],
    plateMap: {},
    anchorSectionMap,
    normalizationSpecimens: [],
    stats,
  };
}

export function isHandcraftedSaneLanguage(lang: ManuscriptLanguage): boolean {
  return Boolean(SANE_STORIES[lang]);
}

export function buildSaneManuscript(config: StressTestConfig): ManuscriptDocument {
  const story = SANE_STORIES[config.language];
  if (story) {
    return buildHandcraftedSaneDoc(story, config);
  }
  return buildLanguagePackSaneDoc(config);
}
