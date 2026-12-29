import { COUNTRIES, RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { TransactionInputs } from '../types/simulator';
import {
  getRailsForEcosystem,
  getSupportedScenarioNumbers,
  resolveRailSelection,
} from './ecosystemNavigator';
import { synthesizeIso8583Payload } from './iso8583Synthesizer';
import { synthesizeJsonPayload } from './jsonSynthesizer';
import { applyCountryAndRailToFlow, autoResolveRail, getEffectiveSchema } from './railResolver';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from './textFormatSynthesizer';
import { synthesizeXmlPayload } from './xmlSynthesizer';

export function validateEcosystemNavigation(
  makeInputs: (d: Partial<TransactionInputs>) => TransactionInputs
): string[] {
  const errs: string[] = [];
  const byNum = new Map(SCENARIO_LIST.map((s) => [s.number, s]));

  // 1. Every scenario 1..60 is reachable under GLOBAL
  const globalReachable = new Set<number>();
  for (const rail of getRailsForEcosystem('GLOBAL')) {
    for (const num of getSupportedScenarioNumbers(rail, 'GLOBAL')) globalReachable.add(num);
  }
  for (let n = 1; n <= 60; n += 1) {
    if (!globalReachable.has(n)) errs.push(`Scenario #${n} is not reachable under GLOBAL ecosystem.`);
  }

  // 2. Every (country, rail, supportedScenarioNumber) synthesizes non-empty output
  const synthHop = (countryCode: string, railId: string, scenarioNum: number, opts?: Record<string, string>, alt?: string) => {
    const scenario = byNum.get(scenarioNum);
    const rail = RAIL_REGISTRY[railId];
    if (!scenario || !rail) {
      errs.push(`Invalid ecosystem ref (${countryCode}, ${railId}, #${scenarioNum}).`);
      return [];
    }
    const inputs = makeInputs(scenario.defaultInputs);
    const options = { ...Object.fromEntries(scenario.controls.map((c) => [c.id, c.defaultValue])), ...opts };
    const { hops, effectiveInputs } = applyCountryAndRailToFlow({
      countryCode, rail, scenario, inputs, options, altFormatLabel: alt,
    });
    return hops.map((hop) => {
      const base = SCHEMA_REGISTRY[hop.formatId];
      if (!base) {
        errs.push(`(${countryCode}, ${railId}, #${scenarioNum}) unknown schema "${hop.formatId}".`);
        return { formatId: hop.formatId, text: '' };
      }
      const { schema, forbiddenIds } = getEffectiveSchema(base, rail, hop.formatId);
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
      if (!out.rawText.trim()) errs.push(`Empty wire output for (${countryCode}, ${railId}, #${scenarioNum}, ${hop.formatId}).`);
      return { formatId: hop.formatId, text: out.rawText };
    });
  };

  for (const country of COUNTRIES) {
    for (const rail of getRailsForEcosystem(country.code)) {
      for (const num of getSupportedScenarioNumbers(rail, country.code)) {
        if (num < 1 || num > 60 || !byNum.has(num)) {
          errs.push(`(${country.code}, ${rail.railId}) has invalid supportedScenarioNumber #${num}.`);
          continue;
        }
        synthHop(country.code, rail.railId, num);
      }
    }
  }

  // 3. India #01 rail morph: UPI -> IMPS -> NEFT -> RTGS preserves #01
  const checks: Array<[string, string]> = [
    ['IN_NPCI_UPI', 'upi.reqpay.1.0'],
    ['IN_NPCI_IMPS', 'imps.reqpay.1.0'],
    ['IN_RBI_NEFT', 'sfms.ifn298.n06'],
    ['IN_RBI_RTGS', 'pacs.008.001.08'],
  ];
  for (const [railId, expectedFmt] of checks) {
    const resolved = resolveRailSelection(railId, 1, 'IN');
    if (resolved.scenarioNumber !== 1) errs.push(`IN rail ${railId} did not preserve #01 (got #${resolved.scenarioNumber}).`);
    const out = synthHop('IN', railId, 1);
    if (!out.some((h) => h.formatId === expectedFmt)) {
      errs.push(`IN rail ${railId} on #01 missing expected format "${expectedFmt}".`);
    }
  }

  // 4. NEFT return, IMPS legacy 8583 toggle, NACH UMRN, RuPay DE 49=356
  if (!synthHop('IN', 'IN_RBI_NEFT', 1, { faultMode: 'AC04' }).some((x) => x.formatId === 'sfms.ifn298.n07')) {
    errs.push('IN_RBI_NEFT AC04 missing sfms.ifn298.n07.');
  }
  const imps8583 = synthHop('IN', 'IN_NPCI_IMPS', 1, undefined, 'Legacy IMPS ISO 8583 (Pre-July 2023 Sunset)');
  if (!imps8583.some((x) => x.formatId === 'iso8583.0200')) errs.push('IN_NPCI_IMPS legacy 8583 toggle missing iso8583.0200.');
  if (autoResolveRail('IN', byNum.get(2)!).rail.railId !== 'IN_NPCI_NACH') errs.push('IN S02 expected IN_NPCI_NACH.');
  if (!synthHop('IN', 'IN_NPCI_NACH', 6).some((x) => x.formatId === 'pacs.003.001.08' && x.text.includes('HDFC0000123000008841'))) {
    errs.push('IN_NPCI_NACH S06 missing UMRN patch.');
  }
  if (!synthHop('IN', 'IN_NPCI_RUPAY_NFS', 27).some((x) => x.formatId === 'iso8583.0100' && x.text.includes('356'))) {
    errs.push('IN_NPCI_RUPAY_NFS S27 missing DE 49 = 356.');
  }

  return errs;
}
