import { COUNTRIES, COUNTRY_BY_CODE, RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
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
  'SEND_MONEY', 'BILLS_AUTOPAY', 'CARDS_ATMS', 'CROSS_BORDER_BRIDGES', 'FAILURES_EXCEPTIONS', 'TREASURY_PLUMBING',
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

export function getCountrySupportedScenarioNumbers(countryCode: CountryCode): Set<number> {
  const out = new Set<number>();
  for (const r of getRailsForEcosystem(countryCode)) {
    for (const n of getSupportedScenarioNumbers(r, countryCode)) out.add(n);
  }
  return out;
}

export function getCompatibleRailsForScenario(countryCode: CountryCode, scenarioNumber: number): RailDefinition[] {
  return getRailsForEcosystem(countryCode).filter((r) => getSupportedScenarioNumbers(r, countryCode).includes(scenarioNumber));
}

export function getCanonicalScenarioTitle(scenario: ScenarioDefinition, countryCode: CountryCode = 'GLOBAL'): string {
  if (scenario.number === 1 && countryCode !== 'GLOBAL') return 'Domestic Money Transfer (Send Money)';
  return scenario.title;
}

export function getScenarioDisplayTitle(scenario: ScenarioDefinition, _rail: RailDefinition, countryCode: CountryCode = 'GLOBAL'): string {
  return getCanonicalScenarioTitle(scenario, countryCode);
}

export function getRailMechanicsSubtitle(scenario: ScenarioDefinition, rail: RailDefinition): string | undefined {
  return rail.scenarioTitleOverrides?.[scenario.number];
}

export interface OtherDomainRailEntry {
  rail: RailDefinition;
  reason: string;
  suggestedScenarioNumber: number;
  suggestedTitle: string;
}

function describeDomainMismatch(rail: RailDefinition): { reason: string; suggestedNum: number } {
  if (rail.railId === 'IN_NPCI_UPI_AUTOPAY' || rail.railId === 'BR_BCB_PIX_AUTOMATICO' || rail.railId.includes('DD_')) {
    return { reason: 'Built for recurring mandates rather than one-off transfers', suggestedNum: 6 };
  }
  if (rail.railId === 'IN_NPCI_RUPAY_NFS' || rail.railId === 'GLOBAL_CARD_8583') {
    return { reason: 'Card & ATM bitmap switch rather than bank-to-bank push', suggestedNum: 27 };
  }
  if (rail.railId === 'GLOBAL_SWIFT_CBPR') {
    return { reason: 'Used for cross-border correspondent wires rather than domestic transfers', suggestedNum: 3 };
  }
  const fallback = rail.supportedScenarioNumbers[0] ?? 1;
  return { reason: `Designed for ${rail.shortLabel} flows (${rail.syntaxBadge})`, suggestedNum: fallback };
}

export function partitionRailsForScenario(
  countryCode: CountryCode,
  scenarioNumber: number
): { compatibleRails: RailDefinition[]; otherDomainRails: OtherDomainRailEntry[] } {
  const compatibleRails: RailDefinition[] = [];
  const otherDomainRails: OtherDomainRailEntry[] = [];
  const byNum = new Map(SCENARIO_LIST.map((s) => [s.number, s]));

  for (const rail of getRailsForEcosystem(countryCode)) {
    const supported = getSupportedScenarioNumbers(rail, countryCode);
    if (supported.includes(scenarioNumber)) compatibleRails.push(rail);
    else {
      const { reason, suggestedNum } = describeDomainMismatch(rail);
      const validNum = supported.includes(suggestedNum) ? suggestedNum : (supported[0] ?? 1);
      const title = byNum.get(validNum)?.title ?? `Scenario #${validNum}`;
      otherDomainRails.push({ rail, reason, suggestedScenarioNumber: validNum, suggestedTitle: title });
    }
  }
  return { compatibleRails, otherDomainRails };
}

export function resolveEcosystemSelection(
  newCountry: CountryCode,
  currentScenarioNumber: number
): { country: CountryCode; rail: RailDefinition; scenarioNumber: number; keptScenario: boolean } {
  const rails = getRailsForEcosystem(newCountry);
  const matching = rails.find((r) => getSupportedScenarioNumbers(r, newCountry).includes(currentScenarioNumber));
  if (matching) return { country: newCountry, rail: matching, scenarioNumber: currentScenarioNumber, keptScenario: true };
  const primary = rails[0] ?? RAIL_REGISTRY.GLOBAL_ISO20022;
  return { country: newCountry, rail: primary, scenarioNumber: getSupportedScenarioNumbers(primary, newCountry)[0] ?? 1, keptScenario: false };
}

export function resolveRailSelection(
  newRailId: string,
  currentScenarioNumber: number,
  countryCode: CountryCode
): { rail: RailDefinition; scenarioNumber: number } {
  const rails = getRailsForEcosystem(countryCode);
  const target = rails.find((r) => r.railId === newRailId) ?? RAIL_REGISTRY[newRailId] ?? rails[0];
  const supported = getSupportedScenarioNumbers(target, countryCode);
  return { rail: target, scenarioNumber: supported.includes(currentScenarioNumber) ? currentScenarioNumber : (supported[0] ?? currentScenarioNumber) };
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
  const sameCountryRails = getRailsForEcosystem(currentCountry)
    .filter((r) => r.railId !== currentRailId && getSupportedScenarioNumbers(r, currentCountry).includes(scenarioNumber))
    .map((rail) => ({ country: currentCountry, flagEmoji: currentProfile?.flagEmoji ?? '🌍', countryName: currentProfile?.name ?? currentCountry, rail }));

  const otherEcosystemRails: ComparisonRailEntry[] = [];
  for (const profile of COUNTRIES) {
    if (profile.code === currentCountry) continue;
    const rails = getRailsForEcosystem(profile.code);
    const preferred =
      rails.find((r) => r.scope !== 'GLOBAL' && getSupportedScenarioNumbers(r, profile.code).includes(scenarioNumber)) ??
      (profile.code === 'GLOBAL' ? rails.find((r) => getSupportedScenarioNumbers(r, profile.code).includes(scenarioNumber)) : undefined);
    if (preferred) otherEcosystemRails.push({ country: profile.code, flagEmoji: profile.flagEmoji, countryName: profile.name, rail: preferred });
  }
  return { sameCountryRails, otherEcosystemRails };
}

export function findBestTargetForScenario(scenarioNumber: number, preferredCountry: CountryCode): { country: CountryCode; rail: RailDefinition } {
  const localMatch = getCompatibleRailsForScenario(preferredCountry, scenarioNumber)[0];
  if (localMatch) return { country: preferredCountry, rail: localMatch };
  const globalMatch = getCompatibleRailsForScenario('GLOBAL', scenarioNumber)[0];
  return { country: 'GLOBAL', rail: globalMatch ?? RAIL_REGISTRY.GLOBAL_ISO20022 };
}
