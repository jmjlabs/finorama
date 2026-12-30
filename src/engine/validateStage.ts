import { RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { ActorNode, TransactionInputs } from '../types/simulator';
import { resolveScreenPeek } from './screenPeekResolver';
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

  return errs;
}
