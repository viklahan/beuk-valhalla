import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ListItem,
  ManuscriptLanguage,
} from '../types/manuscript';

export interface ReadabilityMetrics {
  readingEase: number; // 0 - 100 Flesch / adapted reading ease
  gradeLevel: number; // Flesch-Kincaid / adapted grade level
  bandLabel: string; // e.g. "College", "Fairly Difficult", "Graduate"
  scaleLabel: string; // e.g. "Flesch-Kincaid", "Devanagari (HI)", "CJK Index (ZH)"
  wordsAnalyzed: number;
  sentencesAnalyzed: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
}

function countLatinSyllables(rawWord: string): number {
  const word = rawWord
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-zœæßđ]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let normalized = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  normalized = normalized.replace(/^y/, '');
  const groups = normalized.match(/[aeiouyœæ]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

function countCyrillicSyllables(rawWord: string): number {
  const vowels = rawWord.toLowerCase().match(/[аеёиоуыэюяіїєъ]/g);
  return Math.max(1, vowels ? vowels.length : 1);
}

function countGreekSyllables(rawWord: string): number {
  const normalized = rawWord.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const vowels = normalized.match(/[αεηιουω]{1,2}/g);
  return Math.max(1, vowels ? vowels.length : 1);
}

function countArabicSyllables(rawWord: string): number {
  const clean = rawWord.replace(/[^\u0621-\u06FF]/g, '');
  if (!clean) return 1;
  return Math.max(1, Math.round(clean.length / 2.1));
}

function countHebrewSyllables(rawWord: string): number {
  const clean = rawWord.replace(/[^\u05D0-\u05EA]/g, '');
  if (!clean) return 1;
  return Math.max(1, Math.round(clean.length / 2.0));
}

function countDevanagariSyllables(rawWord: string): number {
  // Count Akshara units: independent vowels + consonant nuclei (excluding virama-joined halant clusters)
  const independentVowels = (rawWord.match(/[\u0904-\u0914]/g) || []).length;
  const consonants = (rawWord.match(/[\u0915-\u0939\u0958-\u095F]/g) || []).length;
  const viramas = (rawWord.match(/\u094D/g) || []).length;
  const aksharas = independentVowels + Math.max(0, consonants - viramas);
  return Math.max(1, aksharas);
}

function countBengaliSyllables(rawWord: string): number {
  // Count Bengali/Assamese Akshara units: independent vowels + consonant nuclei minus hasanta (\u09CD) conjuncts
  const independentVowels = (rawWord.match(/[\u0985-\u0994]/g) || []).length;
  const consonants = (rawWord.match(/[\u0995-\u09B9\u09DC-\u09DF\u09F0\u09F1]/g) || []).length;
  const hasantas = (rawWord.match(/\u09CD/g) || []).length;
  const aksharas = independentVowels + Math.max(0, consonants - hasantas);
  return Math.max(1, aksharas);
}

function countIndicBlockSyllables(rawWord: string, blockStart: number): number {
  // Generic Brahmic Akshara counter for Gurmukhi (0x0A00), Gujarati (0x0A80), Odia (0x0B00),
  // Tamil (0x0B80), Telugu (0x0C00), Kannada (0x0C80), and Malayalam (0x0D00)
  let vowels = 0;
  let consonants = 0;
  let viramas = 0;
  for (let i = 0; i < rawWord.length; i++) {
    const offset = rawWord.charCodeAt(i) - blockStart;
    if (offset >= 0x05 && offset <= 0x14) vowels++;
    else if (offset >= 0x15 && offset <= 0x39) consonants++;
    else if (offset === 0x4d) viramas++;
  }
  return Math.max(1, vowels + Math.max(0, consonants - viramas));
}

function countMeeteiSyllables(rawWord: string): number {
  const letters = (rawWord.match(/[\uABC0-\uABE2]/g) || []).length;
  return Math.max(1, Math.round(letters / 1.4));
}

function countOlChikiSyllables(rawWord: string): number {
  const vowels = (rawWord.match(/[\u1C5A\u1C5F\u1C64\u1C69\u1C6E\u1C73]/g) || []).length;
  return Math.max(1, vowels);
}

function countKoreanSyllables(rawWord: string): number {
  const blocks = (rawWord.match(/[\uAC00-\uD7A3]/g) || []).length;
  return Math.max(1, blocks);
}

function runsToText(runs: InlineRun[]): string {
  return runs.map((r) => r.text).join('');
}

function collectListText(items: ListItem[], out: string[]): void {
  for (const item of items) {
    const t = runsToText(item.runs).trim();
    if (t) out.push(t);
    if (item.children) collectListText(item.children, out);
  }
}

function extractProseSnippets(blocks: ContentBlock[], out: string[]): void {
  for (const block of blocks) {
    switch (block.type) {
      case 'dropcap-paragraph':
        out.push(`${block.leadIn}${runsToText(block.runs)}`);
        break;
      case 'paragraph':
      case 'blockquote':
        out.push(runsToText(block.runs));
        break;
      case 'letter':
        for (const p of block.paragraphs) {
          out.push(runsToText(p));
        }
        break;
      case 'list':
        collectListText(block.items, out);
        break;
      default:
        break;
    }
  }
}

function classifyReadingEase(ease: number): string {
  if (ease >= 80) return 'Easy';
  if (ease >= 70) return 'Fairly Easy';
  if (ease >= 60) return 'Standard';
  if (ease >= 50) return 'Fairly Difficult';
  if (ease >= 30) return 'College';
  return 'Graduate';
}

export function computeFleschKincaid(
  sections: ChapterSection[],
  language: ManuscriptLanguage = 'en'
): ReadabilityMetrics {
  const snippets: string[] = [];
  for (const sec of sections) {
    extractProseSnippets(sec.blocks, snippets);
  }

  // Thai: no inter-word spaces; phrase boundaries use spaces/punctuation; estimate word equivalents from Thai character count
  if (language === 'th') {
    let totalSentences = 0;
    let totalThaiChars = 0;

    for (const snippet of snippets) {
      const clauses = snippet
        .split(/(?:\s{2,}|[.!?]+|\n)/)
        .map((s) => s.trim())
        .filter((s) => /[\u0E00-\u0E7F]/.test(s));
      totalSentences += Math.max(clauses.length, /[\u0E00-\u0E7F]/.test(snippet) ? 1 : 0);
      const thaiChars = snippet.match(/[\u0E00-\u0E7F]/g);
      if (thaiChars) totalThaiChars += thaiChars.length;
    }

    const totalWordEq = Math.round(totalThaiChars / 4);
    const scaleLabel = 'Thai Index (TH)';
    if (totalWordEq === 0 || totalSentences === 0) {
      return {
        readingEase: 0,
        gradeLevel: 0,
        bandLabel: 'N/A',
        scaleLabel,
        wordsAnalyzed: 0,
        sentencesAnalyzed: 0,
        avgWordsPerSentence: 0,
        avgSyllablesPerWord: 0,
      };
    }

    const avgWordsPerSentence = totalWordEq / totalSentences;
    const readingEase = Math.max(18, Math.min(92, 96 - avgWordsPerSentence * 1.4));
    const gradeLevel = Math.max(6, Math.min(16, 15.5 - readingEase / 9));

    return {
      readingEase,
      gradeLevel,
      bandLabel: classifyReadingEase(readingEase),
      scaleLabel,
      wordsAnalyzed: totalWordEq,
      sentencesAnalyzed: totalSentences,
      avgWordsPerSentence,
      avgSyllablesPerWord: 1.85,
    };
  }

  // CJK (Japanese, Simplified & Traditional Chinese): sentences delimited by 。！？, complexity driven by length & ideograph density
  if (language === 'ja' || language === 'zh' || language === 'zh-tw') {
    let totalSentences = 0;
    let totalChars = 0;
    let totalHanzi = 0;

    for (const snippet of snippets) {
      const parts = snippet
        .split(/[。！？!?]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      totalSentences += Math.max(parts.length, snippet.trim().length > 0 ? 1 : 0);

      const nonSpace = snippet.replace(/\s+/g, '');
      totalChars += nonSpace.length;
      const hanMatches = nonSpace.match(/[\u4E00-\u9FFF]/g);
      if (hanMatches) totalHanzi += hanMatches.length;
    }

    const totalWordEq = Math.round(totalChars / 2);
    const scaleLabel =
      language === 'zh'
        ? 'CJK Index (ZH-CN)'
        : language === 'zh-tw'
        ? 'CJK Index (ZH-TW)'
        : 'CJK Index (JA)';
    if (totalWordEq === 0 || totalSentences === 0) {
      return {
        readingEase: 0,
        gradeLevel: 0,
        bandLabel: 'N/A',
        scaleLabel,
        wordsAnalyzed: 0,
        sentencesAnalyzed: 0,
        avgWordsPerSentence: 0,
        avgSyllablesPerWord: 0,
      };
    }

    const avgWordsPerSentence = totalWordEq / totalSentences;
    const hanRatio = totalChars > 0 ? totalHanzi / totalChars : 0.45;
    const rawEase =
      language === 'zh' || language === 'zh-tw'
        ? 100 - avgWordsPerSentence * 1.1 - hanRatio * 48
        : 100 - avgWordsPerSentence * 1.15 - hanRatio * 68;
    const readingEase = Math.max(14, Math.min(95, rawEase));
    const gradeLevel = Math.max(6, Math.min(18, 16.5 - readingEase / 8.5));

    return {
      readingEase,
      gradeLevel,
      bandLabel: classifyReadingEase(readingEase),
      scaleLabel,
      wordsAnalyzed: totalWordEq,
      sentencesAnalyzed: totalSentences,
      avgWordsPerSentence,
      avgSyllablesPerWord: 1.4 + hanRatio * 1.8,
    };
  }

  let totalWords = 0;
  let totalSyllables = 0;
  let totalSentences = 0;

  for (const snippet of snippets) {
    const cleaned = snippet
      .replace(/\b(Dr|Mr|Mrs|Ms|St|No|Fig|Vol|Ch|vs|M|Mme|Hr)\./gi, '$1')
      .replace(/(\d)\.(\d)/g, '$1$2');

    // Include Devanagari/Indic danda (। ॥), Arabic/Urdu/Persian (۔ ؟), Meetei cheikhei (꯫), Ol Chiki mucaad (᱾), and Greek question mark (; or ;)
    const splitRegex =
      language === 'el'
        ? /[.!?;;]+(?:\s|$|[”"'»)\]—])/
        : /[.!?؟۔।॥꯫᱾]+(?:\s|$|[”"'»)\]—])/;
    const sentenceParts = cleaned
      .split(splitRegex)
      .map((s) => s.trim())
      .filter((s) => /[\p{L}\u0900-\u0D7F\u1C50-\u1C7F\uABC0-\uABFF]/u.test(s));

    totalSentences += Math.max(
      sentenceParts.length,
      /[\p{L}\u0900-\u0D7F\u1C50-\u1C7F\uABC0-\uABFF]/u.test(cleaned) ? 1 : 0
    );

    if (
      language === 'hi' ||
      language === 'mr' ||
      language === 'sa' ||
      language === 'ne' ||
      language === 'kok' ||
      language === 'mai' ||
      language === 'doi' ||
      language === 'brx'
    ) {
      const words = cleaned.match(/[\u0900-\u097F]+(?:-[\u0900-\u097F]+)*|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0900-\u097F]/.test(w)
            ? countDevanagariSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'bn' || language === 'as') {
      const words = cleaned.match(/[\u0980-\u09FF]+(?:-[\u0980-\u09FF]+)*|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0980-\u09FF]/.test(w)
            ? countBengaliSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (
      language === 'pa' ||
      language === 'gu' ||
      language === 'or' ||
      language === 'ta' ||
      language === 'te' ||
      language === 'kn' ||
      language === 'ml'
    ) {
      const blockStartMap: Record<'pa' | 'gu' | 'or' | 'ta' | 'te' | 'kn' | 'ml', number> = {
        pa: 0x0a00,
        gu: 0x0a80,
        or: 0x0b00,
        ta: 0x0b80,
        te: 0x0c00,
        kn: 0x0c80,
        ml: 0x0d00,
      };
      const blockStart = blockStartMap[language];
      const words = cleaned.match(/[\u0A00-\u0D7F]+(?:-[\u0A00-\u0D7F]+)*|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0A00-\u0D7F]/.test(w)
            ? countIndicBlockSyllables(w, blockStart)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'mni') {
      const words = cleaned.match(/[\uABC0-\uABFF]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\uABC0-\uABFF]/.test(w)
            ? countMeeteiSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'sat') {
      const words = cleaned.match(/[\u1C50-\u1C7F]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u1C50-\u1C7F]/.test(w)
            ? countOlChikiSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'ko') {
      const words = cleaned.match(/[\uAC00-\uD7A3]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\uAC00-\uD7A3]/.test(w)
            ? countKoreanSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'ru' || language === 'uk' || language === 'bg') {
      const words = cleaned.match(/[\u0400-\u04FFA-Za-z]+(?:-[\u0400-\u04FFA-Za-z]+)*/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0400-\u04FF]/.test(w)
            ? countCyrillicSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'el') {
      const words = cleaned.match(/[\u0370-\u03FF\u1F00-\u1FFF]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0370-\u03FF\u1F00-\u1FFF]/.test(w)
            ? countGreekSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (
      language === 'ar' ||
      language === 'fa' ||
      language === 'ur' ||
      language === 'ks' ||
      language === 'sd'
    ) {
      const words = cleaned.match(/[\u0621-\u06FF\u0750-\u077F]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0621-\u06FF\u0750-\u077F]/.test(w)
            ? countArabicSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else if (language === 'he') {
      const words = cleaned.match(/[\u0590-\u05FF]+|[A-Za-z]+/g);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += /[\u0590-\u05FF]/.test(w)
            ? countHebrewSyllables(w)
            : countLatinSyllables(w);
        }
      }
    } else {
      const words = cleaned.match(/[\p{L}]+(?:['’-][\p{L}]+)*/gu);
      if (words) {
        for (const w of words) {
          totalWords++;
          totalSyllables += countLatinSyllables(w);
        }
      }
    }
  }

  if (totalWords === 0 || totalSentences === 0) {
    return {
      readingEase: 0,
      gradeLevel: 0,
      bandLabel: 'N/A',
      scaleLabel: 'Flesch-Kincaid',
      wordsAnalyzed: 0,
      sentencesAnalyzed: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
    };
  }

  const avgWordsPerSentence = totalWords / totalSentences;
  const avgSyllablesPerWord = totalSyllables / totalWords;

  let rawEase: number;
  let rawGrade: number;
  let scaleLabel = 'Flesch-Kincaid';

  if (
    language === 'hi' ||
    language === 'mr' ||
    language === 'sa' ||
    language === 'ne' ||
    language === 'kok' ||
    language === 'mai' ||
    language === 'doi' ||
    language === 'brx'
  ) {
    // Devanagari Akshara-calibrated readability index
    rawEase = 198 - 1.12 * avgWordsPerSentence - 46.5 * avgSyllablesPerWord;
    rawGrade = 0.41 * avgWordsPerSentence + 5.8 * avgSyllablesPerWord - 11.2;
    scaleLabel = `Devanagari (${language.toUpperCase()})`;
  } else if (language === 'bn' || language === 'as') {
    rawEase = 198 - 1.12 * avgWordsPerSentence - 46.5 * avgSyllablesPerWord;
    rawGrade = 0.41 * avgWordsPerSentence + 5.8 * avgSyllablesPerWord - 11.2;
    scaleLabel = language === 'as' ? 'Assamese Akshara (AS)' : 'Bengali Akshara (BN)';
  } else if (
    language === 'ta' ||
    language === 'te' ||
    language === 'kn' ||
    language === 'ml' ||
    language === 'gu' ||
    language === 'pa' ||
    language === 'or' ||
    language === 'mni' ||
    language === 'sat'
  ) {
    rawEase = 198 - 1.12 * avgWordsPerSentence - 46.5 * avgSyllablesPerWord;
    rawGrade = 0.41 * avgWordsPerSentence + 5.8 * avgSyllablesPerWord - 11.2;
    scaleLabel = `Indic Index (${language.toUpperCase()})`;
  } else if (language === 'ko') {
    rawEase = 196 - 1.15 * avgWordsPerSentence - 44 * avgSyllablesPerWord;
    rawGrade = 0.42 * avgWordsPerSentence + 5.5 * avgSyllablesPerWord - 10.5;
    scaleLabel = 'Hangul Index (KO)';
  } else if (language === 'ru' || language === 'uk' || language === 'bg') {
    rawEase = 206.835 - 1.3 * avgWordsPerSentence - 60.1 * avgSyllablesPerWord;
    rawGrade = 0.5 * avgWordsPerSentence + 8.4 * avgSyllablesPerWord - 15.59;
    scaleLabel = `Flesch (${language.toUpperCase()})`;
  } else if (language === 'el') {
    rawEase = 206.835 - 1.015 * avgWordsPerSentence - 59 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 9.2 * avgSyllablesPerWord - 13.8;
    scaleLabel = 'Greek Index (EL)';
  } else if (language === 'de') {
    rawEase = 180 - avgWordsPerSentence - 58.5 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 9.2 * avgSyllablesPerWord - 12.8;
    scaleLabel = 'Amstad (DE)';
  } else if (language === 'fr') {
    rawEase = 207 - 1.015 * avgWordsPerSentence - 73.6 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 10.6 * avgSyllablesPerWord - 14.2;
    scaleLabel = 'Kandel-Moles (FR)';
  } else if (language === 'es') {
    rawEase = 206.84 - 1.02 * avgWordsPerSentence - 60 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 9.8 * avgSyllablesPerWord - 13.5;
    scaleLabel = 'Huerta (ES)';
  } else if (language === 'pt') {
    rawEase = 248.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 11.2 * avgSyllablesPerWord - 15.2;
    scaleLabel = 'Martins (PT-BR)';
  } else if (language === 'it') {
    rawEase = 217 - 1.3 * avgWordsPerSentence - 60 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 9.4 * avgSyllablesPerWord - 13.4;
    scaleLabel = 'Gulpease (IT)';
  } else if (language === 'nl') {
    rawEase = 206.84 - 0.93 * avgWordsPerSentence - 77 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 10.2 * avgSyllablesPerWord - 14.0;
    scaleLabel = 'Douma (NL)';
  } else if (language === 'pl') {
    rawEase = 206.835 - 1.18 * avgWordsPerSentence - 62 * avgSyllablesPerWord;
    rawGrade = 0.42 * avgWordsPerSentence + 8.6 * avgSyllablesPerWord - 13.2;
    scaleLabel = 'Pisarek (PL)';
  } else if (language === 'sv' || language === 'da' || language === 'no') {
    rawEase = 195 - 1.05 * avgWordsPerSentence - 64 * avgSyllablesPerWord;
    rawGrade = 0.4 * avgWordsPerSentence + 9.1 * avgSyllablesPerWord - 13.0;
    scaleLabel = `LIX (${language.toUpperCase()})`;
  } else if (language === 'fi' || language === 'et') {
    rawEase = 192 - 1.08 * avgWordsPerSentence - 52 * avgSyllablesPerWord;
    rawGrade = 0.41 * avgWordsPerSentence + 7.6 * avgSyllablesPerWord - 12.2;
    scaleLabel = language === 'fi' ? 'Wiio (FI)' : 'Estonian Index (ET)';
  } else if (
    language === 'cs' ||
    language === 'sk' ||
    language === 'sl' ||
    language === 'hr' ||
    language === 'hu' ||
    language === 'ro' ||
    language === 'lt' ||
    language === 'lv' ||
    language === 'ca' ||
    language === 'ga'
  ) {
    rawEase = 204 - 1.08 * avgWordsPerSentence - 60 * avgSyllablesPerWord;
    rawGrade = 0.4 * avgWordsPerSentence + 8.8 * avgSyllablesPerWord - 13.1;
    scaleLabel = `European Index (${language.toUpperCase()})`;
  } else if (language === 'vi') {
    rawEase = 206 - 1.1 * avgWordsPerSentence - 72 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 9.5 * avgSyllablesPerWord - 12.5;
    scaleLabel = 'Vietnamese Index (VI)';
  } else if (
    language === 'ar' ||
    language === 'fa' ||
    language === 'ur' ||
    language === 'ks' ||
    language === 'sd'
  ) {
    rawEase = 195 - 1.05 * avgWordsPerSentence - 54 * avgSyllablesPerWord;
    rawGrade = 0.42 * avgWordsPerSentence + 7.8 * avgSyllablesPerWord - 11.5;
    scaleLabel =
      language === 'fa'
        ? 'Persian Index (FA)'
        : language === 'ur'
        ? 'Urdu Index (UR)'
        : language === 'ks'
        ? 'Kashmiri Index (KS)'
        : language === 'sd'
        ? 'Sindhi Index (SD)'
        : 'Arabic Index';
  } else if (language === 'he') {
    rawEase = 196 - 1.08 * avgWordsPerSentence - 52 * avgSyllablesPerWord;
    rawGrade = 0.41 * avgWordsPerSentence + 7.4 * avgSyllablesPerWord - 11.0;
    scaleLabel = 'Hebrew Index (HE)';
  } else {
    rawEase = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
    rawGrade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  }

  const readingEase = Math.max(0, Math.min(100, rawEase));
  const gradeLevel = Math.max(0, rawGrade);

  return {
    readingEase,
    gradeLevel,
    bandLabel: classifyReadingEase(readingEase),
    scaleLabel,
    wordsAnalyzed: totalWords,
    sentencesAnalyzed: totalSentences,
    avgWordsPerSentence,
    avgSyllablesPerWord,
  };
}
