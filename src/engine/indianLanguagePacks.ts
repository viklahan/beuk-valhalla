import type { CompactLocaleInput, LanguageStrings } from './languagePacks';
import {
  ALL_INDIAN_SCHEDULED_LANGUAGES,
  buildIndianPack,
  NEW_INDIAN_LANGUAGE_CODES,
  type NewIndianLanguage,
} from './indianPackFactory';
import { SOUTH_WEST_INDIAN_BLUEPRINTS } from './indianBlueprintsSouthWest';
import { NORTH_EAST_INDIAN_BLUEPRINTS } from './indianBlueprintsNorthEast';
import { REGIONAL_INDIAN_BLUEPRINTS } from './indianBlueprintsRegional';

export { ALL_INDIAN_SCHEDULED_LANGUAGES, NEW_INDIAN_LANGUAGE_CODES, type NewIndianLanguage };

export function getIndianLanguagePacks(
  buildCompactPack: (inp: CompactLocaleInput) => LanguageStrings
): Record<NewIndianLanguage, LanguageStrings> {
  const allBlueprints = [
    ...SOUTH_WEST_INDIAN_BLUEPRINTS,
    ...NORTH_EAST_INDIAN_BLUEPRINTS,
    ...REGIONAL_INDIAN_BLUEPRINTS,
  ];

  const result = {} as Record<NewIndianLanguage, LanguageStrings>;
  for (const bp of allBlueprints) {
    result[bp.code] = buildIndianPack(buildCompactPack, bp);
  }
  return result;
}
