import { COUNTRIES, RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { TransactionInputs } from '../types/simulator';
import { synthesizeIso8583Payload } from './iso8583Synthesizer';
import { synthesizeJsonPayload } from './jsonSynthesizer';
import {
  applyCountryAndRailToFlow,
  autoResolveRail,
  getEffectiveSchema,
  getValidRailsForScenario,
} from './railResolver';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from './textFormatSynthesizer';
import { synthesizeXmlPayload } from './xmlSynthesizer';

export interface CatalogValidationReport {
  totalScenarios: number;
  totalSchemas: number;
  branchesChecked: number;
  hopsChecked: number;
  railPairsChecked: number;
  errors: string[];
}

export function validateCatalog(expectedCount = 60): CatalogValidationReport {
  const errors: string[] = [];
  const seenNumbers = new Set<number>();
  const seenSlugs = new Set<string>();
  let branchesChecked = 0;
  let hopsChecked = 0;
  let railPairsChecked = 0;

  if (SCENARIO_LIST.length !== expectedCount) {
    errors.push(`Expected ${expectedCount} scenarios, found ${SCENARIO_LIST.length}.`);
  }

  for (let i = 1; i <= expectedCount; i += 1) {
    if (!SCENARIO_LIST.some((s) => s.number === i)) errors.push(`Missing scenario number ${i}.`);
  }

  const makeInputs = (defaults: Partial<TransactionInputs>): TransactionInputs => ({
    senderName: 'Maya Patel',
    senderAccount: 'GB29NWBK60161331926819',
    senderBic: 'NWBKGB2LXXX',
    receiverName: 'Alex Chen',
    receiverAccount: 'GB82WEST12345698765432',
    receiverBic: 'BARCGB22XXX',
    amount: 250,
    currency: 'GBP',
    targetCurrency: 'USD',
    fxRate: 1.08,
    remittanceNote: 'Catalog Validation',
    executionDate: '2026-12-29',
    uetr: '00000000-0000-4000-8000-000000000000',
    endToEndId: 'VAL-E2E-01',
    ...defaults,
  });

  for (const scenario of SCENARIO_LIST) {
    if (seenNumbers.has(scenario.number)) errors.push(`Duplicate scenario number ${scenario.number}.`);
    seenNumbers.add(scenario.number);
    if (seenSlugs.has(scenario.slug)) errors.push(`Duplicate scenario slug ${scenario.slug}.`);
    seenSlugs.add(scenario.slug);

    const baseInputs = makeInputs(scenario.defaultInputs);
    const defaultOpts = Object.fromEntries(scenario.controls.map((c) => [c.id, c.defaultValue]));
    const combos: Array<Record<string, string>> = [defaultOpts];

    for (const control of scenario.controls) {
      const vals = control.type === 'toggle' ? ['true', 'false'] : (control.options ?? []).map((o) => o.value);
      for (const value of vals) {
        if (value !== control.defaultValue) combos.push({ ...defaultOpts, [control.id]: value });
      }
    }

    for (const opts of combos) {
      branchesChecked += 1;
      const actorIds = new Set(scenario.buildActors(baseInputs, opts).map((a) => a.id));
      const hops = scenario.buildHops(baseInputs, opts);
      if (hops.length === 0) errors.push(`Scenario ${scenario.slug} returned 0 hops for ${JSON.stringify(opts)}.`);

      for (const hop of hops) {
        hopsChecked += 1;
        if (!actorIds.has(hop.fromActorId)) errors.push(`Scenario ${scenario.slug} hop ${hop.id}: missing fromActorId "${hop.fromActorId}".`);
        if (!actorIds.has(hop.toActorId)) errors.push(`Scenario ${scenario.slug} hop ${hop.id}: missing toActorId "${hop.toActorId}".`);
        const schema = SCHEMA_REGISTRY[hop.formatId];
        if (!schema) {
          errors.push(`Scenario ${scenario.slug} hop ${hop.id}: unknown formatId "${hop.formatId}".`);
          continue;
        }
        const fieldIds = new Set(schema.fields.map((f) => f.id));
        for (const ov of hop.fieldOverrides) {
          if (!fieldIds.has(ov.fieldId)) errors.push(`Scenario ${scenario.slug} hop ${hop.id} (${hop.formatId}): unknown fieldId "${ov.fieldId}".`);
        }
      }
    }

    for (const country of COUNTRIES) {
      railPairsChecked += 1;
      const { rail } = autoResolveRail(country.code, scenario);
      if (!rail) {
        errors.push(`No rail resolved for (${country.code}, ${scenario.slug}).`);
        continue;
      }
      const { hops, effectiveInputs } = applyCountryAndRailToFlow({
        countryCode: country.code,
        rail,
        scenario,
        inputs: baseInputs,
        options: defaultOpts,
      });
      for (const hop of hops) {
        const baseSchema = SCHEMA_REGISTRY[hop.formatId];
        if (!baseSchema) {
          errors.push(`(${country.code}, ${scenario.slug}, ${rail.railId}) missing remapped schema "${hop.formatId}".`);
          continue;
        }
        const { schema, forbiddenIds } = getEffectiveSchema(baseSchema, rail, hop.formatId);
        const out =
          schema.syntax === 'ISO8583'
            ? synthesizeIso8583Payload(schema, hop, new Set(), forbiddenIds)
            : schema.syntax === 'JSON'
            ? synthesizeJsonPayload(schema, hop, new Set(), forbiddenIds)
            : schema.syntax === 'FIXED_TEXT'
            ? synthesizeFixedTextPayload(schema, hop, new Set(), forbiddenIds)
            : schema.syntax === 'SWIFT_MT'
            ? synthesizeSwiftMtPayload(schema, hop, effectiveInputs, new Set(), forbiddenIds)
            : synthesizeXmlPayload(schema, hop, effectiveInputs, new Set(), forbiddenIds);
        if (!out.rawText || out.rawText.trim().length === 0) {
          errors.push(`Empty wire output for (${country.code}, ${scenario.slug}, ${rail.railId}, ${hop.formatId}).`);
        }
      }
    }
  }

  return {
    totalScenarios: SCENARIO_LIST.length,
    totalSchemas: Object.keys(SCHEMA_REGISTRY).length,
    branchesChecked,
    hopsChecked,
    railPairsChecked,
    errors: [...errors, ...validateRailPrecedence(), ...validateIndiaRails(makeInputs)],
  };
}

function validateIndiaRails(makeInputs: (d: Partial<TransactionInputs>) => TransactionInputs): string[] {
  const errs: string[] = [];
  const byNum = (n: number) => SCENARIO_LIST.find((s) => s.number === n)!;
  const s01 = byNum(1);
  const s01Ids = new Set(getValidRailsForScenario('IN', s01).map((r) => r.railId));
  for (const reqId of ['IN_NPCI_UPI', 'IN_NPCI_IMPS', 'IN_RBI_NEFT', 'IN_RBI_RTGS']) {
    if (!s01Ids.has(reqId)) errs.push(`India S01 missing selectable rail "${reqId}".`);
  }

  const synth = (railId: string, scenario: ReturnType<typeof byNum>, opts?: Record<string, string>, alt?: string) => {
    const rail = RAIL_REGISTRY[railId];
    const inputs = makeInputs(scenario.defaultInputs);
    const options = { ...Object.fromEntries(scenario.controls.map((c) => [c.id, c.defaultValue])), ...opts };
    const { hops, effectiveInputs } = applyCountryAndRailToFlow({ countryCode: 'IN', rail, scenario, inputs, options, altFormatLabel: alt });
    return hops.map((hop) => {
      const base = SCHEMA_REGISTRY[hop.formatId];
      if (!base) { errs.push(`India rail ${railId}: missing schema "${hop.formatId}".`); return { formatId: hop.formatId, text: '' }; }
      const { schema, forbiddenIds } = getEffectiveSchema(base, rail, hop.formatId);
      const out = schema.syntax === 'ISO8583'
        ? synthesizeIso8583Payload(schema, hop, new Set(), forbiddenIds)
        : schema.syntax === 'SWIFT_MT'
        ? synthesizeSwiftMtPayload(schema, hop, effectiveInputs, new Set(), forbiddenIds)
        : synthesizeXmlPayload(schema, hop, effectiveInputs, new Set(), forbiddenIds);
      if (!out.rawText.trim()) errs.push(`India rail ${railId}: empty output for "${hop.formatId}".`);
      return { formatId: hop.formatId, text: out.rawText };
    });
  };

  // NEFT: happy path n06 -> n02 -> n04 -> n10, return AC04 -> n07
  const neftOk = synth('IN_RBI_NEFT', s01);
  if (neftOk.map((x) => x.formatId).join(',') !== 'sfms.ifn298.n06,sfms.ifn298.n02,sfms.ifn298.n04,sfms.ifn298.n10') {
    errs.push(`IN_RBI_NEFT happy hops mismatch: ${neftOk.map((x) => x.formatId).join(',')}`);
  }
  if (!neftOk.every((x) => x.text.includes('{A:'))) errs.push('IN_RBI_NEFT missing SFMS {A: block header.');
  const neftRet = synth('IN_RBI_NEFT', s01, { faultMode: 'AC04' });
  if (!neftRet.some((x) => x.formatId === 'sfms.ifn298.n07')) errs.push('IN_RBI_NEFT AC04 missing sfms.ifn298.n07 return hop.');

  // IMPS: current XML + legacy ISO 8583 alternate format
  const impsXml = synth('IN_NPCI_IMPS', s01);
  if (!impsXml.some((x) => x.formatId === 'imps.reqpay.1.0') || !impsXml.some((x) => x.formatId === 'imps.resppay.1.0')) {
    errs.push('IN_NPCI_IMPS missing imps.reqpay/resppay XML hops.');
  }
  const imps8583 = synth('IN_NPCI_IMPS', s01, undefined, 'Legacy IMPS ISO 8583 (Pre-July 2023 Sunset)');
  if (!imps8583.some((x) => x.formatId === 'iso8583.0200') || !imps8583.some((x) => x.formatId === 'iso8583.0210')) {
    errs.push('IN_NPCI_IMPS legacy toggle missing iso8583.0200/0210 hops.');
  }

  // NACH & RuPay/NFS
  if (autoResolveRail('IN', byNum(2)).rail.railId !== 'IN_NPCI_NACH') errs.push('IN S02 expected IN_NPCI_NACH.');
  const nachS06 = synth('IN_NPCI_NACH', byNum(6));
  if (!nachS06.some((x) => x.formatId === 'pacs.003.001.08' && x.text.includes('HDFC0000123000008841'))) {
    errs.push('IN_NPCI_NACH S06 missing UMRN patch on pacs.003.');
  }
  if (autoResolveRail('IN', byNum(27)).rail.railId !== 'IN_NPCI_RUPAY_NFS') errs.push('IN S27 expected IN_NPCI_RUPAY_NFS.');
  const rupay = synth('IN_NPCI_RUPAY_NFS', byNum(27));
  if (!rupay.some((x) => x.formatId === 'iso8583.0100' && x.text.includes('356'))) {
    errs.push('IN_NPCI_RUPAY_NFS S27 missing DE 49 = 356 INR lock.');
  }
  return errs;
}

function validateRailPrecedence(): string[] {
  const errs: string[] = [];
  const byNum = (n: number) => SCENARIO_LIST.find((s) => s.number === n)!;
  const assertEq = (label: string, actual: string | undefined, expected: string) => {
    if (actual !== expected) errs.push(`Precedence [${label}]: expected "${expected}", got "${actual}".`);
  };

  // Cold-start GLOBAL baselines
  assertEq('GLOBAL S01', autoResolveRail('GLOBAL', byNum(1)).rail.railId, 'GLOBAL_ISO20022');
  assertEq('GLOBAL S03', autoResolveRail('GLOBAL', byNum(3)).rail.railId, 'GLOBAL_SWIFT_CBPR');
  assertEq('GLOBAL S27', autoResolveRail('GLOBAL', byNum(27)).rail.railId, 'GLOBAL_CARD_8583');
  assertEq('GLOBAL S41 native', autoResolveRail('GLOBAL', byNum(41)).rail.railId, 'GLOBAL_ISO20022');

  // Step 1: EU manual override EU_SEPA_DD_B2B persists across S06 -> S14 -> S15, clears on S01
  const euManual = { country: 'EU', archetype: 'DIRECT_DEBIT' as const, railId: 'EU_SEPA_DD_B2B' };
  assertEq('EU manual S06', autoResolveRail('EU', byNum(6), euManual).rail.railId, 'EU_SEPA_DD_B2B');
  assertEq('EU manual S14', autoResolveRail('EU', byNum(14), euManual).rail.railId, 'EU_SEPA_DD_B2B');
  assertEq('EU manual S15', autoResolveRail('EU', byNum(15), euManual).rail.railId, 'EU_SEPA_DD_B2B');
  assertEq('EU clear on S01', autoResolveRail('EU', byNum(1), euManual).rail.railId, 'EU_SEPA_SCT_INST');

  // Step 1: US manual override US_TCH_RTP persists across S01 -> S05, clears on S02
  const usManual = { country: 'US', archetype: 'INSTANT_PUSH' as const, railId: 'US_TCH_RTP' };
  assertEq('US manual S01', autoResolveRail('US', byNum(1), usManual).rail.railId, 'US_TCH_RTP');
  assertEq('US manual S05', autoResolveRail('US', byNum(5), usManual).rail.railId, 'US_TCH_RTP');
  assertEq('US clear on S02', autoResolveRail('US', byNum(2), usManual).rail.railId, 'US_NACHA_ACH');

  // Step 2: QR cross-rail bindings
  assertEq('IN S44 UPI', autoResolveRail('IN', byNum(44)).rail.railId, 'IN_NPCI_UPI');
  assertEq('BR S45 Pix', autoResolveRail('BR', byNum(45)).rail.railId, 'BR_BCB_PIX');

  // Step 3: Domestic country + CROSS_BORDER_WIRE -> GLOBAL_SWIFT_CBPR with origin context
  const inS03 = autoResolveRail('IN', byNum(3));
  assertEq('IN S03 rail', inS03.rail.railId, 'GLOBAL_SWIFT_CBPR');
  assertEq('IN S03 kind', inS03.resolutionKind, 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT');
  if (!inS03.contextNote?.includes('India')) errs.push('Precedence [IN S03]: missing India origin contextNote.');

  // Step 4: Domestic country with no rail for archetype -> GLOBAL_ISO20022 + fallbackNotice
  const brS49 = autoResolveRail('BR', byNum(49));
  assertEq('BR S49 rail', brS49.rail.railId, 'GLOBAL_ISO20022');
  assertEq('BR S49 kind', brS49.resolutionKind, 'FALLBACK_GLOBAL_ISO');
  if (!brS49.fallbackNotice) errs.push('Precedence [BR S49]: missing fallbackNotice.');

  return errs;
}
