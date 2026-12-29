import { COUNTRIES, COUNTRY_BY_CODE, RAIL_REGISTRY } from '../rails';
import type { CountryCode, RailDefinition } from '../types/rails';
import type { ScenarioDefinition } from '../types/simulator';

export type ScenarioGoalGroupId =
  | 'SEND_MONEY'
  | 'BILLS_AUTOPAY'
  | 'CARDS_ATMS'
  | 'CROSS_BORDER_BRIDGES'
  | 'FAILURES_EXCEPTIONS'
  | 'TREASURY_PLUMBING';

export const GOAL_GROUP_ORDER: ScenarioGoalGroupId[] = [
  'SEND_MONEY',
  'BILLS_AUTOPAY',
  'CARDS_ATMS',
  'CROSS_BORDER_BRIDGES',
  'FAILURES_EXCEPTIONS',
  'TREASURY_PLUMBING',
];

export const GOAL_GROUP_LABELS: Record<ScenarioGoalGroupId, string> = {
  SEND_MONEY: 'Send Money & Transfers',
  BILLS_AUTOPAY: 'Bills, Requests & Auto-Pay',
  CARDS_ATMS: 'Cards, POS & ATMs',
  CROSS_BORDER_BRIDGES: 'Cross-Border & Multi-Rail Bridges',
  FAILURES_EXCEPTIONS: 'Rejects, Bounces, Traces & Recalls',
  TREASURY_PLUMBING: 'Bank Treasury, RTGS Queues & eBAM',
};

export const ECOSYSTEM_RAIL_ORDER: Record<string, string[]> = {
  GLOBAL: ['GLOBAL_ISO20022', 'GLOBAL_SWIFT_CBPR', 'GLOBAL_CARD_8583'],
  IN: ['IN_NPCI_UPI', 'IN_NPCI_UPI_AUTOPAY', 'IN_NPCI_IMPS', 'IN_RBI_NEFT', 'IN_RBI_RTGS', 'IN_NPCI_NACH', 'IN_NPCI_RUPAY_NFS', 'GLOBAL_SWIFT_CBPR'],
  US: ['US_FEDNOW', 'US_TCH_RTP', 'US_NACHA_ACH', 'US_FEDWIRE', 'GLOBAL_CARD_8583', 'GLOBAL_SWIFT_CBPR'],
  EU: ['EU_SEPA_SCT_INST', 'EU_SEPA_SCT', 'EU_SEPA_DD_CORE', 'EU_SEPA_DD_B2B', 'EU_TARGET_T2', 'GLOBAL_CARD_8583', 'GLOBAL_SWIFT_CBPR'],
  GB: ['GB_FASTER_PAYMENTS', 'GB_PAYUK_BACS', 'GB_BOE_CHAPS', 'GLOBAL_CARD_8583', 'GLOBAL_SWIFT_CBPR'],
  BR: ['BR_BCB_PIX', 'BR_BCB_PIX_AUTOMATICO', 'GLOBAL_CARD_8583', 'GLOBAL_SWIFT_CBPR'],
};

const LOCALIZED_SCENARIO_OVERRIDES: Record<string, number[]> = {
  'IN:GLOBAL_SWIFT_CBPR': [3, 4, 9, 10, 21, 22, 23, 46, 60],
  'US:GLOBAL_SWIFT_CBPR': [3, 4, 9, 10, 21, 22, 23],
  'US:GLOBAL_CARD_8583': [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43],
};

export function getScenarioGoalGroup(scenarioNumber: number): ScenarioGoalGroupId {
  if ([1, 2, 11, 13, 25].includes(scenarioNumber)) return 'SEND_MONEY';
  if ([5, 6, 14, 15, 16].includes(scenarioNumber)) return 'BILLS_AUTOPAY';
  if (scenarioNumber >= 27 && scenarioNumber <= 40) return 'CARDS_ATMS';
  if ([3, 4, 23].includes(scenarioNumber) || (scenarioNumber >= 41 && scenarioNumber <= 48)) return 'CROSS_BORDER_BRIDGES';
  if ([7, 8, 9, 10, 21, 22, 24, 26].includes(scenarioNumber)) return 'FAILURES_EXCEPTIONS';
  return 'TREASURY_PLUMBING';
}

export function getRailsForEcosystem(countryCode: CountryCode): RailDefinition[] {
  const ids = ECOSYSTEM_RAIL_ORDER[countryCode] ?? ECOSYSTEM_RAIL_ORDER.GLOBAL;
  return ids.map((id) => RAIL_REGISTRY[id]).filter((r): r is RailDefinition => Boolean(r));
}

export function getSupportedScenarioNumbers(rail: RailDefinition, countryCode: CountryCode): number[] {
  return LOCALIZED_SCENARIO_OVERRIDES[`${countryCode}:${rail.railId}`] ?? rail.supportedScenarioNumbers;
}

export function getScenarioDisplayTitle(scenario: ScenarioDefinition, rail: RailDefinition): string {
  return rail.scenarioTitleOverrides?.[scenario.number] ?? scenario.title;
}

export function resolveEcosystemSelection(
  newCountry: CountryCode,
  currentScenarioNumber: number
): { country: CountryCode; rail: RailDefinition; scenarioNumber: number } {
  const rails = getRailsForEcosystem(newCountry);
  const matching = rails.find((r) => getSupportedScenarioNumbers(r, newCountry).includes(currentScenarioNumber));
  if (matching) {
    return { country: newCountry, rail: matching, scenarioNumber: currentScenarioNumber };
  }
  const primary = rails[0] ?? RAIL_REGISTRY.GLOBAL_ISO20022;
  const fallbackNum = getSupportedScenarioNumbers(primary, newCountry)[0] ?? 1;
  return { country: newCountry, rail: primary, scenarioNumber: fallbackNum };
}

export function resolveRailSelection(
  newRailId: string,
  currentScenarioNumber: number,
  countryCode: CountryCode
): { rail: RailDefinition; scenarioNumber: number } {
  const rails = getRailsForEcosystem(countryCode);
  const target = rails.find((r) => r.railId === newRailId) ?? RAIL_REGISTRY[newRailId] ?? rails[0];
  const supported = getSupportedScenarioNumbers(target, countryCode);
  const scenarioNumber = supported.includes(currentScenarioNumber)
    ? currentScenarioNumber
    : (supported[0] ?? currentScenarioNumber);
  return { rail: target, scenarioNumber };
}

export interface ComparisonRailEntry {
  country: CountryCode;
  flagEmoji: string;
  countryName: string;
  rail: RailDefinition;
}

export function getSameGoalComparisons(
  scenarioNumber: number,
  currentCountry: CountryCode,
  currentRailId: string
): { sameCountryRails: ComparisonRailEntry[]; otherEcosystemRails: ComparisonRailEntry[] } {
  const currentProfile = COUNTRY_BY_CODE[currentCountry];
  const sameCountryRails: ComparisonRailEntry[] = getRailsForEcosystem(currentCountry)
    .filter((r) => r.railId !== currentRailId && getSupportedScenarioNumbers(r, currentCountry).includes(scenarioNumber))
    .map((rail) => ({
      country: currentCountry,
      flagEmoji: currentProfile?.flagEmoji ?? '🌍',
      countryName: currentProfile?.name ?? currentCountry,
      rail,
    }));

  const otherEcosystemRails: ComparisonRailEntry[] = [];
  for (const profile of COUNTRIES) {
    if (profile.code === currentCountry) continue;
    const rails = getRailsForEcosystem(profile.code);
    const preferred =
      rails.find((r) => r.scope !== 'GLOBAL' && getSupportedScenarioNumbers(r, profile.code).includes(scenarioNumber)) ??
      (profile.code === 'GLOBAL'
        ? rails.find((r) => getSupportedScenarioNumbers(r, profile.code).includes(scenarioNumber))
        : undefined);
    if (preferred) {
      otherEcosystemRails.push({
        country: profile.code,
        flagEmoji: profile.flagEmoji,
        countryName: profile.name,
        rail: preferred,
      });
    }
  }

  return { sameCountryRails, otherEcosystemRails };
}

export function findBestTargetForScenario(
  scenarioNumber: number,
  preferredCountry: CountryCode
): { country: CountryCode; rail: RailDefinition } {
  const localMatch = getRailsForEcosystem(preferredCountry).find((r) =>
    getSupportedScenarioNumbers(r, preferredCountry).includes(scenarioNumber)
  );
  if (localMatch) return { country: preferredCountry, rail: localMatch };

  const globalMatch = getRailsForEcosystem('GLOBAL').find((r) =>
    getSupportedScenarioNumbers(r, 'GLOBAL').includes(scenarioNumber)
  );
  return { country: 'GLOBAL', rail: globalMatch ?? RAIL_REGISTRY.GLOBAL_ISO20022 };
}
