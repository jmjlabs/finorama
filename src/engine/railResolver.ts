import { COUNTRY_BY_CODE, RAIL_LIST, RAIL_REGISTRY } from '../rails';
import type { CountryCode, FlowArchetype, RailDefinition, RailFieldPatch } from '../types/rails';
import type {
  ActorNode,
  MessageSchemaDef,
  ScenarioDefinition,
  TransactionHop,
  TransactionInputs,
} from '../types/simulator';

export type ResolutionKind =
  | 'GLOBAL_BASELINE'
  | 'MANUAL_OVERRIDE'
  | 'COUNTRY_PRIMARY'
  | 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT'
  | 'FALLBACK_GLOBAL_ISO';

export interface ManualRailSelection {
  country: CountryCode;
  archetype: FlowArchetype;
  railId: string;
}

export interface RailResolutionResult {
  rail: RailDefinition;
  archetype: FlowArchetype;
  resolutionKind: ResolutionKind;
  contextNote?: string;
  fallbackNotice?: string;
}

const ARCHETYPE_LABELS: Record<FlowArchetype, string> = {
  INSTANT_PUSH: 'Instant Push',
  BATCH_ACH: 'Batch / ACH',
  HIGH_VALUE_RTGS: 'High-Value RTGS',
  CROSS_BORDER_WIRE: 'Cross-Border Wire',
  REQUEST_TO_PAY: 'Request-to-Pay',
  DIRECT_DEBIT: 'Direct Debit',
  POST_PAYMENT_EXCEPTION: 'Payment Exception',
  CARD_POS_ATM: 'Card / ATM',
  CROSS_RAIL_BRIDGE: 'Cross-Rail Bridge',
  TREASURY_EBAM_REG: 'Treasury / eBAM / Regulatory',
};

export function inferScenarioArchetype(scenario: ScenarioDefinition): FlowArchetype {
  const n = scenario.number;
  if (n === 1 || n === 11) return 'INSTANT_PUSH';
  if (n === 2 || n === 13) return 'BATCH_ACH';
  if (n === 3 || n === 4 || n === 9 || n === 10 || (n >= 21 && n <= 23)) return 'CROSS_BORDER_WIRE';
  if (n === 5 || n === 16) return 'REQUEST_TO_PAY';
  if (n === 6 || n === 14 || n === 15) return 'DIRECT_DEBIT';
  if (n === 7 || n === 8) return 'POST_PAYMENT_EXCEPTION';
  if (n === 12 || (n >= 17 && n <= 20) || (n >= 52 && n <= 56)) return 'HIGH_VALUE_RTGS';
  if (n >= 27 && n <= 40) return 'CARD_POS_ATM';
  if (n >= 41 && n <= 48) return 'CROSS_RAIL_BRIDGE';
  return 'TREASURY_EBAM_REG';
}

export function getValidRailsForScenario(
  countryCode: CountryCode,
  scenario: ScenarioDefinition
): RailDefinition[] {
  const archetype = inferScenarioArchetype(scenario);
  const matching = RAIL_LIST.filter(
    (r) =>
      (r.countries.includes(countryCode) || r.countries.includes('GLOBAL')) &&
      r.supportedArchetypes.includes(archetype)
  );
  return matching.length > 0 ? matching : [RAIL_REGISTRY.GLOBAL_ISO20022];
}

export function isCompatibleManualArchetype(from: FlowArchetype, to: FlowArchetype): boolean {
  if (from === to) return true;
  const instantPair = new Set<FlowArchetype>(['INSTANT_PUSH', 'REQUEST_TO_PAY']);
  return instantPair.has(from) && instantPair.has(to);
}

export function autoResolveRail(
  countryCode: CountryCode,
  scenario: ScenarioDefinition,
  manualSelection?: ManualRailSelection | null,
  explicitUrlRailId?: string
): RailResolutionResult {
  const archetype = inferScenarioArchetype(scenario);
  const valid = getValidRailsForScenario(countryCode, scenario);
  const profile = COUNTRY_BY_CODE[countryCode];

  // Step 1 — Explicit URL hash rail OR same-country/compatible-archetype manual pill selection
  const step1RailId =
    explicitUrlRailId ||
    (manualSelection &&
    manualSelection.country === countryCode &&
    isCompatibleManualArchetype(manualSelection.archetype, archetype)
      ? manualSelection.railId
      : undefined);

  if (step1RailId) {
    const match = valid.find((r) => r.railId === step1RailId && r.supportedArchetypes.includes(archetype));
    if (match) {
      return { rail: match, archetype, resolutionKind: 'MANUAL_OVERRIDE' };
    }
  }

  // Cold-start GLOBAL baseline
  if (countryCode === 'GLOBAL') {
    const globalId =
      archetype === 'CROSS_BORDER_WIRE'
        ? 'GLOBAL_SWIFT_CBPR'
        : archetype === 'CARD_POS_ATM'
        ? 'GLOBAL_CARD_8583'
        : 'GLOBAL_ISO20022';
    return {
      rail: RAIL_REGISTRY[globalId] ?? valid[0],
      archetype,
      resolutionKind: 'GLOBAL_BASELINE',
    };
  }

  // Special QR cross-rail bindings for India UPI (44, 45) & Brazil Pix (45)
  if (countryCode === 'IN' && (scenario.number === 44 || scenario.number === 45) && RAIL_REGISTRY.IN_NPCI_UPI) {
    return { rail: RAIL_REGISTRY.IN_NPCI_UPI, archetype, resolutionKind: 'COUNTRY_PRIMARY' };
  }
  if (countryCode === 'BR' && scenario.number === 45 && RAIL_REGISTRY.BR_BCB_PIX) {
    return { rail: RAIL_REGISTRY.BR_BCB_PIX, archetype, resolutionKind: 'COUNTRY_PRIMARY' };
  }

  // Step 2 — Active country's primary domestic/regional rail
  const preferredOrder = profile?.defaultRailByArchetype[archetype] ?? [];
  for (const id of preferredOrder) {
    const found = valid.find((r) => r.railId === id && r.scope !== 'GLOBAL');
    if (found) return { rail: found, archetype, resolutionKind: 'COUNTRY_PRIMARY' };
  }

  // Step 3 — Global domain rail (SWIFT CBPR+ / Card 8583) with sticky country origin context
  if (archetype === 'CROSS_BORDER_WIRE' && RAIL_REGISTRY.GLOBAL_SWIFT_CBPR) {
    const rail = RAIL_REGISTRY.GLOBAL_SWIFT_CBPR;
    return {
      rail,
      archetype,
      resolutionKind: 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT',
      contextNote: `Global ${rail.shortLabel} rail active with ${profile?.name ?? countryCode} (${profile?.defaultCurrency ?? 'USD'}) origin context`,
    };
  }
  if (archetype === 'CARD_POS_ATM' && RAIL_REGISTRY.GLOBAL_CARD_8583) {
    const rail = RAIL_REGISTRY.GLOBAL_CARD_8583;
    return {
      rail,
      archetype,
      resolutionKind: 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT',
      contextNote: `Global ${rail.shortLabel} rail active with ${profile?.name ?? countryCode} (${profile?.defaultCurrency ?? 'USD'}) origin context`,
    };
  }

  // Step 4 — Fallback to Generic ISO 20022 baseline with clear notice
  const fallback = RAIL_REGISTRY.GLOBAL_ISO20022;
  return {
    rail: fallback,
    archetype,
    resolutionKind: 'FALLBACK_GLOBAL_ISO',
    fallbackNotice: `Showing Generic ISO 20022 baseline — no domestic ${ARCHETYPE_LABELS[archetype]} rail registered for ${profile?.name ?? countryCode}`,
  };
}

export function getEffectiveSchema(
  baseSchema: MessageSchemaDef,
  rail: RailDefinition,
  rawFormatId: string
): { schema: MessageSchemaDef; patchesByField: Map<string, RailFieldPatch>; forbiddenIds: Set<string> } {
  const patchList = rail.schemaPatches?.[rawFormatId] ?? rail.schemaPatches?.[baseSchema.formatId] ?? [];
  const patchesByField = new Map(patchList.map((p) => [p.fieldId, p]));
  const forbiddenIds = new Set<string>();

  const fields = baseSchema.fields.map((f) => {
    const patch = patchesByField.get(f.id);
    if (!patch) return f;
    if (patch.cardinalityOverride === 'FORBIDDEN_BY_RAIL') {
      forbiddenIds.add(f.id);
      return { ...f, defaultActive: false };
    }
    return {
      ...f,
      cardinality: patch.cardinalityOverride ?? f.cardinality,
      defaultActive: patch.cardinalityOverride === '1..1' ? true : f.defaultActive,
      sampleValue: patch.fixedValue ?? f.sampleValue,
    };
  });

  const includeBah = rail.includeBahOverride !== undefined ? rail.includeBahOverride : baseSchema.includeBah;
  return { schema: { ...baseSchema, includeBah, fields }, patchesByField, forbiddenIds };
}

export function applyCountryAndRailToFlow(params: {
  countryCode: CountryCode;
  rail: RailDefinition;
  scenario: ScenarioDefinition;
  inputs: TransactionInputs;
  options: Record<string, string>;
  altFormatLabel?: string;
}): { actors: ActorNode[]; hops: TransactionHop[]; effectiveInputs: TransactionInputs } {
  const { countryCode, rail, scenario, inputs, options, altFormatLabel } = params;
  const profile = COUNTRY_BY_CODE[countryCode];
  const effectiveInputs: TransactionInputs = {
    ...inputs,
    currency: rail.defaultCurrency ?? (countryCode !== 'GLOBAL' ? profile?.defaultCurrency ?? inputs.currency : inputs.currency),
  };

  let actors = scenario.buildActors(effectiveInputs, options);
  let hops = scenario.buildHops(effectiveInputs, options);

  if (rail.csmActorOverride) {
    actors = actors.map((a) =>
      a.id === 'clearing' || a.role.toLowerCase().includes('clearing')
        ? { ...a, ...rail.csmActorOverride }
        : a
    );
  }

  const altEntry = altFormatLabel
    ? rail.alternateFormats?.find((a) => a.label === altFormatLabel)
    : undefined;
  const activeRemap = altEntry ? altEntry.remap : rail.formatRemap;

  if (activeRemap) {
    hops = hops.map((h) => {
      const target = activeRemap[h.formatId];
      if (!target || target === h.formatId) return h;
      const badge = target === 'nacha.ach.file' ? 'NACHA 94-ch' : target === 'swift.mt103' ? 'MT103 FIN' : h.badgeText;
      return { ...h, formatId: target, badgeText: badge };
    });
  }

  if (rail.transformFlow) {
    const out = rail.transformFlow({ scenario, inputs: effectiveInputs, options, actors, hops });
    actors = out.actors;
    hops = out.hops;
  }

  return { actors, hops, effectiveInputs };
}
