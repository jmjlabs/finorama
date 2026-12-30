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
import { deriveHopLaymanLabel } from './laymanDecorator';
import { applyCountryAndRailToFlow, autoResolveRail, getEffectiveSchema } from './railResolver';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from './textFormatSynthesizer';
import { resolveActorVaultBadges, type NostroChairPerspective } from './vaultAccountResolver';
import { formatWireSubtitles } from './wireSubtitleFormatter';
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
      const lbl = deriveHopLaymanLabel(hop, schema);
      if (!lbl.actionTitle.trim() || !lbl.technicalBadge.trim()) {
        errs.push(`Empty layman label for (${countryCode}, ${railId}, #${scenarioNum}, ${hop.formatId}).`);
      }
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

  // 5. Scenario #06 resolves natively (no generic fallback) across all 6 ecosystems
  for (const cc of ['GLOBAL', 'EU', 'US', 'IN', 'GB', 'BR']) {
    const res = autoResolveRail(cc, byNum.get(6)!);
    if (cc !== 'GLOBAL' && res.resolutionKind === 'FALLBACK_GLOBAL_ISO') {
      errs.push(`Scenario #06 fell back to generic ISO under ${cc}.`);
    }
  }

  // 6. GB_PAYUK_BACS: 100-char & 106-char STD18 on S02 (99) and S06 (01/17)
  const bacsS02 = synthHop('GB', 'GB_PAYUK_BACS', 2);
  if (!bacsS02.some((x) => x.formatId === 'bacs.std18.file' && x.text.includes('Pos 016-017') && x.text.includes('99'))) {
    errs.push('GB_PAYUK_BACS S02 missing STD18 Code 99 record.');
  }
  const bacsS06 = synthHop('GB', 'GB_PAYUK_BACS', 6);
  if (!bacsS06.some((x) => x.formatId === 'bacs.auddis.ddi') || !bacsS06.some((x) => x.formatId === 'bacs.std18.file' && x.text.includes('01'))) {
    errs.push('GB_PAYUK_BACS S06 missing AUDDIS 0N or STD18 Code 01.');
  }
  const std18Schema = SCHEMA_REGISTRY['bacs.std18.file'];
  const s02 = byNum.get(2)!;
  const bacs106 = synthesizeFixedTextPayload(
    std18Schema,
    applyCountryAndRailToFlow({ countryCode: 'GB', rail: RAIL_REGISTRY.GB_PAYUK_BACS, scenario: s02, inputs: makeInputs(s02.defaultInputs), options: {} }).hops[0],
    new Set(['d_pdate'])
  );
  const data106 = bacs106.lines.find((l) => l.text.startsWith('DATA : '));
  if (!data106 || data106.text.length - 7 !== 106) {
    errs.push(`GB_PAYUK_BACS 106-char optional toggle produced length ${data106 ? data106.text.length - 7 : 0}.`);
  }

  // 7. BR_BCB_PIX_AUTOMATICO: pain.009 -> pain.012 -> pain.013 -> pain.014 -> pacs.008 with shared E2EID
  const pixS06 = synthHop('BR', 'BR_BCB_PIX_AUTOMATICO', 6);
  const pixFmts = pixS06.map((x) => x.formatId);
  for (const req of ['pix.auto.pain009', 'pix.auto.pain012', 'pix.auto.pain013', 'pacs.008.001.08']) {
    if (!pixFmts.includes(req)) errs.push(`BR_BCB_PIX_AUTOMATICO S06 missing "${req}".`);
  }
  const e2e = 'E60701190202612291000A1B2C3D4E5F';
  if (!pixS06.filter((x) => x.formatId === 'pix.auto.pain013' || x.formatId === 'pacs.008.001.08').every((x) => x.text.includes(e2e))) {
    errs.push('BR_BCB_PIX_AUTOMATICO S06 failed to carry E2EID from pain.013 to pacs.008.');
  }

  // 8. IN_NPCI_UPI_AUTOPAY: ReqMandate -> RespMandate -> PDN -> ReqPay + RBI ₹15k/₹1L no-PIN cap
  const synthUpiAmount = (amount: number, note = 'Streaming Monthly') => {
    const sc = byNum.get(6)!;
    const rail = RAIL_REGISTRY.IN_NPCI_UPI_AUTOPAY;
    const { hops, effectiveInputs } = applyCountryAndRailToFlow({
      countryCode: 'IN', rail, scenario: sc,
      inputs: makeInputs({ ...sc.defaultInputs, amount, remittanceNote: note }),
      options: {},
    });
    return hops.map((h) => ({ id: h.formatId, text: synthesizeXmlPayload(SCHEMA_REGISTRY[h.formatId], h, effectiveInputs).rawText }));
  };
  const upiLow = synthUpiAmount(999);
  for (const req of ['upi.reqmandate.1.0', 'upi.respmandate.1.0', 'upi.autopay.pdn.1.0', 'upi.reqpay.autopay.1.0']) {
    if (!upiLow.some((x) => x.id === req)) errs.push(`IN_NPCI_UPI_AUTOPAY S06 missing "${req}".`);
  }
  if (upiLow.find((x) => x.id === 'upi.reqpay.autopay.1.0')?.text.includes('ENC_MPIN_AFA_ABOVE_CAP')) {
    errs.push('IN_NPCI_UPI_AUTOPAY unexpectedly injected AFA PIN for INR 999 (<= 15,000).');
  }
  const upiHigh = synthUpiAmount(20000);
  if (!upiHigh.find((x) => x.id === 'upi.reqpay.autopay.1.0')?.text.includes('ENC_MPIN_AFA_ABOVE_CAP')) {
    errs.push('IN_NPCI_UPI_AUTOPAY failed to inject AFA PIN for INR 20,000 (> 15,000 general cap).');
  }
  const upiMf = synthUpiAmount(50000, 'Mutual Fund SIP');
  if (upiMf.find((x) => x.id === 'upi.reqpay.autopay.1.0')?.text.includes('ENC_MPIN_AFA_ABOVE_CAP')) {
    errs.push('IN_NPCI_UPI_AUTOPAY unexpectedly injected AFA PIN for INR 50,000 MF SIP (<= 1,00,000 cap).');
  }

  // 9. Layman labels across all 60 scenarios + Vault/Nostro perspectives + Wire subtitles
  for (const sc of SCENARIO_LIST) {
    const inputs = makeInputs(sc.defaultInputs);
    const opts = Object.fromEntries(sc.controls.map((c) => [c.id, c.defaultValue]));
    for (const hop of sc.buildHops(inputs, opts)) {
      const lbl = deriveHopLaymanLabel(hop, SCHEMA_REGISTRY[hop.formatId]);
      if (!lbl.actionTitle.trim() || !lbl.technicalBadge.trim()) errs.push(`Blank layman label on #${sc.number} ${hop.id}.`);
    }
  }
  const chairs: NostroChairPerspective[] = ['ORIGIN_CHAIR', 'CORRESPONDENT_CHAIR', 'THIRD_PARTY_LORO'];
  const vaultCases: Array<[string, string, number]> = [
    ['IN', 'IN_NPCI_UPI', 1], ['IN', 'IN_RBI_NEFT', 1], ['GB', 'GB_PAYUK_BACS', 2],
    ['US', 'US_NACHA_ACH', 2], ['US', 'US_FEDWIRE', 12], ['GLOBAL', 'GLOBAL_SWIFT_CBPR', 3], ['GLOBAL', 'GLOBAL_SWIFT_CBPR', 4],
  ];
  for (const [cc, rId, n] of vaultCases) {
    const sc = byNum.get(n)!;
    const rail = RAIL_REGISTRY[rId];
    const { actors, hops } = applyCountryAndRailToFlow({ countryCode: cc, rail, scenario: sc, inputs: makeInputs(sc.defaultInputs), options: {} });
    for (const chair of chairs) {
      const v = resolveActorVaultBadges({ scenario: sc, rail, actors, hops, currentHopIndex: 0, chairPerspective: chair });
      if (Object.keys(v.badges).length === 0) errs.push(`No vault badges resolved for (${cc}, ${rId}, #${n}, ${chair}).`);
      if ((n === 3 || n === 4) && !v.hasCorrespondentAccount) errs.push(`Correspondent flag missing for #${n} (${chair}).`);
    }
  }
  const syntaxSamples = ['pacs.008.001.08', 'iso8583.0100', 'nacha.ach.file', 'swift.mt103', 'openbanking.pisp.order'];
  for (const fid of syntaxSamples) {
    const schema = SCHEMA_REGISTRY[fid];
    if (!schema) continue;
    const hop = { hopNumber: 1, id: `sub-${fid}`, fromActorId: 'a', toActorId: 'b', elapsedTime: 't+0', formatId: fid, badgeText: fid, headline: 'Test', plainStory: 'Test', fieldOverrides: [] };
    const inps = makeInputs({});
    const out = schema.syntax === 'ISO8583' ? synthesizeIso8583Payload(schema, hop)
      : schema.syntax === 'JSON' ? synthesizeJsonPayload(schema, hop)
      : schema.syntax === 'FIXED_TEXT' ? synthesizeFixedTextPayload(schema, hop)
      : schema.syntax === 'SWIFT_MT' ? synthesizeSwiftMtPayload(schema, hop, inps)
      : synthesizeXmlPayload(schema, hop, inps);
    const before = out.rawText;
    const subs = formatWireSubtitles(out, schema, hop.fieldOverrides);
    if (Object.keys(subs).length === 0) errs.push(`wireSubtitleFormatter returned empty map for ${fid}.`);
    if (out.rawText !== before || before.includes(' // ')) errs.push(`wireSubtitleFormatter mutated rawText for ${fid}.`);
  }

  return errs;
}
