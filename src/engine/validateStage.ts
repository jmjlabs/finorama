import { RAIL_LIST, RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { ActorNode, TransactionInputs } from '../types/simulator';
import { partitionRailsForScenario, resolveEcosystemSelection, resolveRailSelection } from './ecosystemNavigator';
import { dispatchPayloadSynthesis } from './payloadDispatcher';
import { applyCountryAndRailToFlow, getEffectiveSchema } from './railResolver';
import { resolveScreenPeek } from './screenPeekResolver';
import { resolveHopPlumbingDetails } from './settlementPlumbingResolver';
import { computeStageWaypoints } from './stageWaypoints';
import { extractStoryEnvelopeFacts } from './storyEnvelopeExtractor';
import { resolveSwimlaneBounds } from './trustZoneResolver';
import { decodeUrlState, encodeUrlState } from './urlState';

export function validateStageOverlays(
  makeInputs: (d: Partial<TransactionInputs>) => TransactionInputs
): string[] {
  const errs: string[] = [];
  const width = 960;
  const padX = 95;

  const checkBounds = (label: string, actors: ActorNode[], scIdx = 0) => {
    const main = actors.filter((a) => a.track !== 'COVER');
    const cover = actors.filter((a) => a.track === 'COVER');
    const posX = new Map<string, number>();
    main.forEach((a, i) => posX.set(a.id, main.length <= 1 ? width / 2 : padX + (i / (main.length - 1)) * (width - padX * 2)));
    cover.forEach((a, i) => posX.set(a.id, cover.length <= 1 ? width / 2 : padX + (i / (cover.length - 1)) * (width - padX * 2)));
    const { bands, boundaries } = resolveSwimlaneBounds({
      scenario: SCENARIO_LIST[scIdx],
      rail: RAIL_REGISTRY.GLOBAL_ISO20022,
      actors,
      actorXPositions: posX,
      stageWidth: width,
      schemas: SCHEMA_REGISTRY,
    });
    if (bands.length !== 3 || boundaries.length !== 2) errs.push(`Swimlane [${label}]: expected 3 bands & 2 boundaries.`);
    for (let i = 0; i < bands.length; i += 1) {
      const b = bands[i];
      if (b.width <= 0 || b.x < 0 || b.x + b.width > width) errs.push(`Swimlane [${label}] band ${b.id} out of range (${b.x}, ${b.width}).`);
      if (i > 0 && b.x < bands[i - 1].x + bands[i - 1].width - 0.1) errs.push(`Swimlane [${label}] overlap between ${bands[i - 1].id} and ${b.id}.`);
    }
  };

  // Explicit 2-, 3-, 4-, 5-node, and dual-track (MAIN + COVER) topologies
  checkBounds('2-node', [
    { id: 'a', name: 'Sender', role: 'Debtor', identifier: 'A' },
    { id: 'b', name: 'Receiver', role: 'Creditor', identifier: 'B' },
  ]);
  checkBounds('3-node', [
    { id: 'a', name: 'POS', role: 'POS Terminal', identifier: 'A' },
    { id: 'b', name: 'Switch', role: 'Card Switch', identifier: 'B' },
    { id: 'c', name: 'Issuer', role: 'Issuer', identifier: 'C' },
  ], 26);
  checkBounds('4-node', [
    { id: 'a', name: 'Debtor', role: 'Debtor', identifier: 'A' },
    { id: 'b', name: 'DB Bank', role: 'Debtor Agent', identifier: 'B' },
    { id: 'c', name: 'CB Bank', role: 'Creditor Agent', identifier: 'C' },
    { id: 'd', name: 'Creditor', role: 'Creditor', identifier: 'D' },
  ]);
  checkBounds('5-node', [
    { id: 'a', name: 'Debtor', role: 'Debtor', identifier: 'A' },
    { id: 'b', name: 'DB Bank', role: 'Debtor Agent', identifier: 'B' },
    { id: 'c', name: 'Clearing', role: 'Clearing House', identifier: 'C' },
    { id: 'd', name: 'CB Bank', role: 'Creditor Agent', identifier: 'D' },
    { id: 'e', name: 'Creditor', role: 'Creditor', identifier: 'E' },
  ]);
  checkBounds('dual-track', [
    { id: 'a', name: 'Debtor', role: 'Debtor', identifier: 'A', track: 'MAIN' },
    { id: 'b', name: 'DB Bank', role: 'Debtor Agent', identifier: 'B', track: 'MAIN' },
    { id: 'c', name: 'CB Bank', role: 'Creditor Agent', identifier: 'C', track: 'MAIN' },
    { id: 'd', name: 'Creditor', role: 'Creditor', identifier: 'D', track: 'MAIN' },
    { id: 'cov1', name: 'NY Corr', role: 'Correspondent Bank', identifier: 'NY', track: 'COVER' },
  ], 3);

  // Every scenario & hop across default + exception mutators produces non-empty left/right screens
  for (const sc of SCENARIO_LIST) {
    const inputs = makeInputs(sc.defaultInputs);
    const defaultOpts = Object.fromEntries(sc.controls.map((c) => [c.id, c.defaultValue]));
    const combos: Array<Record<string, string>> = [defaultOpts];
    for (const ctrl of sc.controls) {
      const vals = ctrl.type === 'toggle' ? ['true', 'false'] : (ctrl.options ?? []).map((o) => o.value);
      for (const v of vals) if (v !== ctrl.defaultValue) combos.push({ ...defaultOpts, [ctrl.id]: v });
    }
    for (const opts of combos) {
      const actors = sc.buildActors(inputs, opts);
      const hops = sc.buildHops(inputs, opts);
      for (let i = 0; i < hops.length; i += 1) {
        const res = resolveScreenPeek({ scenario: sc, rail: RAIL_REGISTRY.GLOBAL_ISO20022, actors, hops, currentHopIndex: i, inputs });
        if (!res.leftScreen.screenToast.trim() || !res.rightScreen.screenToast.trim()) {
          errs.push(`ScreenPeek empty toast on #${sc.number} hop ${i} (${JSON.stringify(opts)}).`);
        }
        const env = extractStoryEnvelopeFacts({ hop: hops[i], schema: SCHEMA_REGISTRY[hops[i].formatId], actors, inputs });
        if (env.facts.length < 4 || env.facts.some((f) => !f.value.trim())) {
          errs.push(`StoryEnvelope invalid on #${sc.number} hop ${i} (${JSON.stringify(opts)}).`);
        }
      }
    }
  }

  // Verify urlState round-trips mode=story and mode=tech
  for (const mode of ['story', 'tech'] as const) {
    const encoded = encodeUrlState({ slug: '01-instant-domestic-push', hop: 2, mode, opts: {}, fields: [] });
    const decoded = decodeUrlState(encoded, '01-instant-domestic-push');
    if (decoded.mode !== mode) errs.push(`urlState round-trip failed for mode=${mode} (got ${decoded.mode}).`);
  }

  // Verify sticky #01 across compatible rails for IN, US, EU, GB
  const expectedCompat: Record<string, string[]> = {
    IN: ['IN_NPCI_UPI', 'IN_NPCI_IMPS', 'IN_RBI_NEFT', 'IN_RBI_RTGS', 'IN_NPCI_NACH'],
    US: ['US_FEDNOW', 'US_TCH_RTP', 'US_NACHA_ACH', 'US_FEDWIRE'],
    EU: ['EU_SEPA_SCT_INST', 'EU_SEPA_SCT', 'EU_TARGET_T2'],
    GB: ['GB_FASTER_PAYMENTS', 'GB_PAYUK_BACS', 'GB_BOE_CHAPS'],
  };
  const s01 = SCENARIO_LIST.find((s) => s.number === 1)!;
  for (const [cc, ids] of Object.entries(expectedCompat)) {
    const { compatibleRails } = partitionRailsForScenario(cc, 1);
    const compatIds = new Set(compatibleRails.map((r) => r.railId));
    for (const rid of ids) {
      if (!compatIds.has(rid)) errs.push(`Sticky #01 missing compatible rail "${rid}" in ${cc}.`);
      const sel = resolveRailSelection(rid, 1, cc);
      if (sel.scenarioNumber !== 1) errs.push(`Sticky #01 mutated to #${sel.scenarioNumber} on ${rid}.`);
      const { hops, effectiveInputs } = applyCountryAndRailToFlow({ countryCode: cc, rail: sel.rail, scenario: s01, inputs: makeInputs(s01.defaultInputs), options: {} });
      for (const hop of hops) {
        const { schema, forbiddenIds } = getEffectiveSchema(SCHEMA_REGISTRY[hop.formatId], sel.rail, hop.formatId);
        const out = dispatchPayloadSynthesis(schema, hop, effectiveInputs, new Set(), forbiddenIds);
        if (!out.rawText.trim()) errs.push(`Empty #01 payload on (${cc}, ${rid}, ${hop.formatId}).`);
      }
    }
  }

  // Verify IN -> US -> EU -> GB -> BR preserves #01 and #06
  for (const targetNum of [1, 6]) {
    for (const cc of ['IN', 'US', 'EU', 'GB', 'BR']) {
      const res = resolveEcosystemSelection(cc, targetNum);
      if (res.scenarioNumber !== targetNum || !res.keptScenario) {
        errs.push(`Country switch to ${cc} dropped sticky scenario #${targetNum}.`);
      }
    }
  }

  // Verify IN #01 otherDomainRails has AutoPay, RuPay/NFS, SWIFT with suggestions
  const { otherDomainRails } = partitionRailsForScenario('IN', 1);
  for (const otherId of ['IN_NPCI_UPI_AUTOPAY', 'IN_NPCI_RUPAY_NFS', 'GLOBAL_SWIFT_CBPR']) {
    const entry = otherDomainRails.find((o) => o.rail.railId === otherId);
    if (!entry || !entry.reason || !entry.suggestedScenarioNumber) {
      errs.push(`IN #01 missing well-formed otherDomainRails entry "${otherId}".`);
    }
  }

  // Verify resolveHopPlumbingDetails across all registered rails & all 60 scenarios
  for (const rail of RAIL_LIST) {
    const p = resolveHopPlumbingDetails({
      scenario: s01, rail, actors: s01.buildActors(makeInputs(s01.defaultInputs), {}),
      hops: s01.buildHops(makeInputs(s01.defaultInputs), {}), currentHopIndex: 0,
      inputs: makeInputs(s01.defaultInputs),
    });
    if (!p.operationalDetail || !p.settlementAccountWhere || !p.howBanksActuallySettle || !p.customerLedgerStatus || !p.centralBankMoneyStatus || !p.feeAndSchemeRuleLabel) {
      errs.push(`Incomplete plumbing details for rail "${rail.railId}".`);
    }
  }
  for (const sc of SCENARIO_LIST) {
    const inps = makeInputs(sc.defaultInputs);
    const opts = Object.fromEntries(sc.controls.map((c) => [c.id, c.defaultValue]));
    const actors = sc.buildActors(inps, opts);
    const hops = sc.buildHops(inps, opts);
    for (let i = 0; i < hops.length; i += 1) {
      const schema = SCHEMA_REGISTRY[hops[i].formatId];
      const p = resolveHopPlumbingDetails({ scenario: sc, rail: RAIL_REGISTRY.GLOBAL_ISO20022, actors, hops, currentHopIndex: i, inputs: inps, schema });
      if (!p.centralBankMoneyStatus.trim() || !p.customerLedgerStatus.trim()) errs.push(`Blank plumbing status on #${sc.number} hop ${i}.`);
      const env = extractStoryEnvelopeFacts({ hop: hops[i], schema, actors, inputs: inps, feeAndSchemeRuleLabel: p.feeAndSchemeRuleLabel });
      if (env.addedHere && /\bdbtrNm\b|\bdbtrAcctIban\b|\bcdtrAcctIban\b/.test(env.addedHere)) {
        errs.push(`Raw camelCase fieldId leaked into StoryEnvelopeCard on #${sc.number} hop ${i}: ${env.addedHere}`);
      }
    }

    // Verify stageWaypoints across all 60 scenarios (finite coords & no identical overlaps per hop pair)
    const main = actors.filter((a) => a.track !== 'COVER');
    const cover = actors.filter((a) => a.track === 'COVER');
    const pos = new Map<string, { x: number; y: number }>();
    main.forEach((a, i) => pos.set(a.id, { x: main.length <= 1 ? width / 2 : padX + (i / (main.length - 1)) * (width - padX * 2), y: cover.length > 0 ? 128 : 148 }));
    cover.forEach((a, i) => pos.set(a.id, { x: cover.length <= 1 ? width / 2 : padX + (i / (cover.length - 1)) * (width - padX * 2), y: 228 }));
    const wps = computeStageWaypoints({ actors, hops, actorPos: pos, schemas: SCHEMA_REGISTRY });
    if (wps.length !== hops.length) errs.push(`stageWaypoints count mismatch on #${sc.number}.`);
    const seenByPair = new Map<string, Set<string>>();
    for (let i = 0; i < wps.length; i += 1) {
      const wp = wps[i];
      if (!Number.isFinite(wp.badgeX) || !Number.isFinite(wp.badgeY)) errs.push(`Non-finite waypoint on #${sc.number} hop ${i}.`);
      const h = hops[i];
      const pairKey = `${h.fromActorId}|${h.toActorId}|${h.track ?? 'MAIN'}`;
      const coordKey = `${wp.badgeX.toFixed(1)},${wp.badgeY.toFixed(1)}`;
      const coords = seenByPair.get(pairKey) ?? new Set<string>();
      if (coords.has(coordKey)) errs.push(`Overlapping waypoint coords (${coordKey}) on #${sc.number} pair ${pairKey}.`);
      coords.add(coordKey);
      seenByPair.set(pairKey, coords);
    }
  }

  return errs;
}
