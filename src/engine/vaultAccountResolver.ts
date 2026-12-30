import type { RailDefinition } from '../types/rails';
import type { ActorNode, ScenarioDefinition, TransactionHop } from '../types/simulator';

export type NostroChairPerspective = 'ORIGIN_CHAIR' | 'CORRESPONDENT_CHAIR' | 'THIRD_PARTY_LORO';

export interface ActorVaultBadge {
  actorId: string;
  label: string;
  sublabel: string;
  statusTone: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose';
  isSharedCorrespondent?: boolean;
  settlementMethod?: string;
}

const CORRESPONDENT_SCENARIOS = new Set([3, 4, 9, 10, 17, 18, 21, 22, 23, 46]);
const INSTANT_RAILS = new Set([
  'IN_NPCI_UPI', 'IN_NPCI_UPI_AUTOPAY', 'IN_NPCI_IMPS', 'US_FEDNOW', 'US_TCH_RTP',
  'EU_SEPA_SCT_INST', 'GB_FASTER_PAYMENTS', 'BR_BCB_PIX', 'BR_BCB_PIX_AUTOMATICO',
]);
const DNS_BATCH_RAILS = new Set([
  'IN_RBI_NEFT', 'IN_NPCI_NACH', 'EU_SEPA_SCT', 'EU_SEPA_DD_CORE', 'EU_SEPA_DD_B2B',
  'US_NACHA_ACH', 'GB_PAYUK_BACS',
]);
const RTGS_RAILS = new Set(['IN_RBI_RTGS', 'US_FEDWIRE', 'EU_TARGET_T2', 'GB_BOE_CHAPS']);

function isInstitutionalActor(actor: ActorNode): boolean {
  const r = actor.role.toLowerCase();
  return (
    r.includes('agent') || r.includes('bank') || r.includes('psp') ||
    r.includes('clearing') || r.includes('csm') || r.includes('rtgs') ||
    r.includes('correspondent') || r.includes('intermediary') ||
    r.includes('switch') || r.includes('acquirer') || r.includes('issuer') ||
    r.includes('reserve') || r.includes('hub')
  );
}

export function isCorrespondentScenario(
  scenario: ScenarioDefinition,
  actors: ActorNode[],
  hops: TransactionHop[]
): boolean {
  if (CORRESPONDENT_SCENARIOS.has(scenario.number)) return true;
  if (actors.some((a) => /correspondent|intermediary/i.test(a.role) || a.track === 'COVER')) return true;
  return hops.some((h) => h.fieldOverrides.some((ov) => ['INDA', 'INGA', 'COVE'].includes(ov.value)));
}

export function shouldDefaultVaultsOpen(
  scenario: ScenarioDefinition,
  rail: RailDefinition,
  actors: ActorNode[],
  hops: TransactionHop[]
): boolean {
  return isCorrespondentScenario(scenario, actors, hops) || RTGS_RAILS.has(rail.railId);
}

export function resolveActorVaultBadges(ctx: {
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  actors: ActorNode[];
  hops: TransactionHop[];
  currentHopIndex: number;
  chairPerspective: NostroChairPerspective;
}): { badges: Record<string, ActorVaultBadge>; hasCorrespondentAccount: boolean; chairExplainer?: string } {
  const { scenario, rail, actors, hops, currentHopIndex, chairPerspective } = ctx;
  const badges: Record<string, ActorVaultBadge> = {};
  const activeHop = hops[Math.min(currentHopIndex, Math.max(0, hops.length - 1))];
  const seenHops = hops.slice(0, Math.max(0, currentHopIndex + 1));

  const correspondentMode = isCorrespondentScenario(scenario, actors, hops);
  const ccy = activeHop?.fieldOverrides.find((o) => o.attrValue)?.attrValue ?? actors[0]?.currency ?? rail.defaultCurrency ?? 'USD';
  const sttlmMtd =
    seenHops.flatMap((h) => h.fieldOverrides).reverse().find((o) => ['CLRG', 'INDA', 'INGA', 'COVE'].includes(o.value))?.value ??
    (correspondentMode ? (scenario.number === 4 ? 'COVE' : 'INDA') : 'CLRG');

  const isComplianceHold =
    (scenario.number === 10 || scenario.number === 22) &&
    currentHopIndex < hops.length - 1 &&
    seenHops.some((h) => /hold|sanction|compliance|suspense|unapplied/i.test(h.headline + h.plainStory));

  const batchSettled = seenHops.some((h) =>
    ['sfms.ifn298.n04', 'sfms.ifn298.n10', 'camt.053.001.08', 'camt.054.001.08', 'pacs.002.001.10'].includes(h.formatId) ||
    /day 3|09:30|settled|final/i.test(h.elapsedTime + h.headline)
  );

  const originBank = actors.find((a) => /debtor agent|origin|ispb payer|remitter/i.test(a.role));
  const correspBank = actors.find((a) => /correspondent|intermediary/i.test(a.role));

  let hasCorrespondentAccount = false;

  for (const actor of actors) {
    if (!isInstitutionalActor(actor)) continue;

    if (isComplianceHold && /intermediary|correspondent|agent/i.test(actor.role) && activeHop && (activeHop.fromActorId === actor.id || activeHop.toActorId === actor.id)) {
      badges[actor.id] = {
        actorId: actor.id,
        label: 'Internal Wash / Suspense GL',
        sublabel: 'Paused pending compliance clearance',
        statusTone: 'rose',
      };
      continue;
    }

    if (correspondentMode && (actor.id === originBank?.id || actor.id === correspBank?.id || /correspondent|intermediary/i.test(actor.role))) {
      hasCorrespondentAccount = true;
      const oName = originBank?.name.split(' ')[0] ?? 'Origin';
      const cName = correspBank?.name.split(' ')[0] ?? 'Correspondent';
      const label =
        chairPerspective === 'ORIGIN_CHAIR'
          ? `Our ${ccy} Nostro @ ${cName}`
          : chairPerspective === 'CORRESPONDENT_CHAIR'
          ? `${oName}'s ${ccy} Vostro (Our Books)`
          : `Loro (${oName} @ ${cName})`;
      const sublabel =
        chairPerspective === 'ORIGIN_CHAIR'
          ? `Mirror ledger · ${sttlmMtd}`
          : chairPerspective === 'CORRESPONDENT_CHAIR'
          ? sttlmMtd === 'COVE' ? 'Separate pacs.009 COV leg' : sttlmMtd === 'INGA' ? 'Sender credits Vostro' : 'Correspondent debits Vostro'
          : `3rd-bank view · ${sttlmMtd}`;
      badges[actor.id] = {
        actorId: actor.id,
        label,
        sublabel,
        statusTone: 'amber',
        isSharedCorrespondent: true,
        settlementMethod: sttlmMtd,
      };
      continue;
    }

    if (RTGS_RAILS.has(rail.railId)) {
      badges[actor.id] = {
        actorId: actor.id,
        label: 'Central Bank RTGS Reserve',
        sublabel: 'SttlmMtd: CLRG · Gross final',
        statusTone: 'emerald',
      };
    } else if (INSTANT_RAILS.has(rail.railId)) {
      const poolName =
        rail.railId === 'EU_SEPA_SCT_INST' ? 'ECB TIPS Pool'
        : rail.railId === 'US_FEDNOW' ? 'Fed Master Account'
        : rail.railId.startsWith('BR_') ? 'BACEN Conta PI'
        : rail.railId.startsWith('IN_') ? 'RBI / NPCI Settlement Pool'
        : '24/7 Prefunded Instant Pool';
      badges[actor.id] = {
        actorId: actor.id,
        label: poolName,
        sublabel: 'Prefunded 24/7 instant liquidity',
        statusTone: 'sky',
      };
    } else if (DNS_BATCH_RAILS.has(rail.railId)) {
      badges[actor.id] = {
        actorId: actor.id,
        label: 'DNS Net Clearing Position',
        sublabel: batchSettled ? 'Settled at Central Bank' : 'Pending Batch Cutoff',
        statusTone: batchSettled ? 'emerald' : 'indigo',
      };
    }
  }

  const chairExplainer = hasCorrespondentAccount
    ? `Same physical ${ccy} account at ${correspBank?.name ?? 'the Correspondent Bank'} — only the chair you sit in changes Nostro / Vostro / Loro.`
    : undefined;

  return { badges, hasCorrespondentAccount, chairExplainer };
}
