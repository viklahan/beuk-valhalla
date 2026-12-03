import type { CompactLocaleInput, LanguageStrings } from './languagePacks';
import {
  ALL_EUROPEAN_LANGUAGES,
  EUROPEAN_LANGUAGE_OPTIONS,
  EUROPEAN_RTF_LCID_MAP,
  NEW_EUROPEAN_LANGUAGE_CODES,
  buildEuropeanPack,
  type EuropeanPackBlueprint,
  type EuropeanScholarlyLabels,
  type NewEuropeanLanguage,
} from './europeanPackFactory';
import { WEST_EUROPEAN_BLUEPRINTS } from './europeanBlueprintsWest';
import { NORDIC_CELTIC_EUROPEAN_BLUEPRINTS } from './europeanBlueprintsNordicCeltic';
import { CENTRAL_BALKAN_EUROPEAN_BLUEPRINTS } from './europeanBlueprintsCentralBalkan';
import { BALTIC_SLAVIC_EUROPEAN_BLUEPRINTS } from './europeanBlueprintsBalticSlavic';

export {
  ALL_EUROPEAN_LANGUAGES,
  EUROPEAN_LANGUAGE_OPTIONS,
  EUROPEAN_RTF_LCID_MAP,
  NEW_EUROPEAN_LANGUAGE_CODES,
  type EuropeanPackBlueprint,
  type EuropeanScholarlyLabels,
  type NewEuropeanLanguage,
};

export const ALL_EUROPEAN_BLUEPRINTS: readonly EuropeanPackBlueprint[] = [
  ...WEST_EUROPEAN_BLUEPRINTS,
  ...NORDIC_CELTIC_EUROPEAN_BLUEPRINTS,
  ...CENTRAL_BALKAN_EUROPEAN_BLUEPRINTS,
  ...BALTIC_SLAVIC_EUROPEAN_BLUEPRINTS,
];

let cachedEuropeanPacks: Record<NewEuropeanLanguage, LanguageStrings> | null = null;

export function getEuropeanLanguagePacks(
  buildCompactPack: (inp: CompactLocaleInput) => LanguageStrings
): Record<NewEuropeanLanguage, LanguageStrings> {
  if (cachedEuropeanPacks) return cachedEuropeanPacks;
  const map = {} as Record<NewEuropeanLanguage, LanguageStrings>;
  for (const bp of ALL_EUROPEAN_BLUEPRINTS) {
    map[bp.code] = buildEuropeanPack(buildCompactPack, bp);
  }
  cachedEuropeanPacks = map;
  return map;
}

function buildRecord<T>(picker: (bp: EuropeanPackBlueprint) => T): Record<NewEuropeanLanguage, T> {
  const rec = {} as Record<NewEuropeanLanguage, T>;
  for (const bp of ALL_EUROPEAN_BLUEPRINTS) {
    rec[bp.code] = picker(bp);
  }
  return rec;
}

export const EUROPEAN_SCHOLARLY_LABELS: Record<NewEuropeanLanguage, EuropeanScholarlyLabels> =
  buildRecord((bp) => ({
    equationWord: bp.scholarly.equationWord,
    equationAbbr: bp.scholarly.equationAbbr,
    listOfFiguresHeading: bp.scholarly.listOfFiguresHeading,
    listOfFiguresIntro: bp.scholarly.listOfFiguresIntro,
    listOfFiguresHeaders: bp.scholarly.listOfFiguresHeaders,
    bibliographyLabel: bp.scholarly.bibliographyLabel,
    bibliographyTitle: bp.scholarly.bibliographyTitle,
    bibliographySubheading: bp.scholarly.bibliographySubheading,
    bibliographyIntro: bp.scholarly.bibliographyIntro,
    indexLabel: bp.scholarly.indexLabel,
    indexTitle: bp.scholarly.indexTitle,
    indexSubheading: bp.scholarly.indexSubheading,
    indexIntro: bp.scholarly.indexIntro,
    seeWord: bp.scholarly.seeWord,
    seeAlsoWord: bp.scholarly.seeAlsoWord,
    crossRefLead: () => bp.scholarly.crossRefLeadText,
  }));

export const EUROPEAN_SERIES_TITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.seriesTitle
);
export const EUROPEAN_VOL1_TITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol1Title
);
export const EUROPEAN_VOL1_SUBTITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol1Subtitle
);
export const EUROPEAN_VOL1_TAGS: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol1Tag
);
export const EUROPEAN_VOL2_TITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol2Title
);
export const EUROPEAN_VOL2_SUBTITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol2Subtitle
);
export const EUROPEAN_VOL2_TAGS: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol2Tag
);
export const EUROPEAN_VOL3_TITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol3Title
);
export const EUROPEAN_VOL3_SUBTITLES: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol3Subtitle
);
export const EUROPEAN_VOL3_TAGS: Record<NewEuropeanLanguage, string> = buildRecord(
  (bp) => bp.seriesInfo.vol3Tag
);
