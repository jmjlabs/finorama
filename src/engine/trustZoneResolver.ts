import type { RailDefinition } from '../types/rails';
import type { ActorNode, MessageSchemaDef, ScenarioDefinition, TransactionHop } from '../types/simulator';

export interface SwimlaneBand {
  id: 'LEFT' | 'CENTER' | 'RIGHT';
  title: string;
  subLabel: string;
  colorHex: string;
  x: number;
  width: number;
  isActiveOnCurrentHop: boolean;
}

export interface TrustBoundaryLine {
  x: number;
  tooltip: string;
}

const INSTITUTIONAL_SCENARIOS = new Set([17, 18, 19, 20, 37, 38, 39, 40, 52, 53, 54, 55, 56, 57, 58, 59, 60]);

export function resolveSwimlaneBounds(ctx: {
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  actors: ActorNode[];
  actorXPositions: Map<string, number>;
  stageWidth: number;
  activeHop?: TransactionHop;
  schemas: Record<string, MessageSchemaDef>;
}): { bands: SwimlaneBand[]; boundaries: TrustBoundaryLine[] } {
  const { scenario, actors, actorXPositions, stageWidth, activeHop, schemas } = ctx;
  const activeSchema = activeHop ? schemas[activeHop.formatId] : undefined;

  const isCardOrAtm =
    scenario.pillar === 'II' ||
    activeSchema?.family === 'iso8583' ||
    activeSchema?.family === 'iso20022-card';

  const hasRetailCustomer = actors.some((a) =>
    /\b(debtor|creditor|payer|payee|customer|shopper|employee|driver|bakery|merchant|consumer|cardholder)\b/i.test(a.role) &&
    !/agent|bank|psp|acquirer|issuer/i.test(a.role)
  );
  const isInstitutional = !isCardOrAtm && (INSTITUTIONAL_SCENARIOS.has(scenario.number) || !hasRetailCustomer);

  const meta = isCardOrAtm
    ? [
        { id: 'LEFT' as const, title: 'Checkout / ATM Edge', subLabel: 'Tap, PIN Pad & Hardware', colorHex: '#6366F1' },
        { id: 'CENTER' as const, title: 'Card Switch Highway', subLabel: 'Acquirer & Scheme Network', colorHex: '#D946EF' },
        { id: 'RIGHT' as const, title: 'Issuer Ledger', subLabel: 'Cardholder Hold & Statement', colorHex: '#F59E0B' },
      ]
    : isInstitutional
    ? [
        { id: 'LEFT' as const, title: 'Originating Institution', subLabel: 'Treasury / Ops Desk', colorHex: '#6366F1' },
        { id: 'CENTER' as const, title: 'Central Clearing Highway', subLabel: 'RTGS / Switch Infrastructure', colorHex: '#10B981' },
        { id: 'RIGHT' as const, title: 'Counterparty Ledger', subLabel: 'Final Reserve & Reporting', colorHex: '#F59E0B' },
      ]
    : [
        { id: 'LEFT' as const, title: 'Customer Edge', subLabel: 'App / ERP Instructions', colorHex: '#6366F1' },
        { id: 'CENTER' as const, title: 'Interbank Highway', subLabel: 'Banks-Only Clearing & Settlement', colorHex: '#10B981' },
        { id: 'RIGHT' as const, title: 'Recipient Ledger', subLabel: 'Statements & Credit Alerts', colorHex: '#F59E0B' },
      ];

  const mainActors = actors.filter((a) => a.track !== 'COVER');
  const uniqueXs = [...new Set(mainActors.map((a) => actorXPositions.get(a.id)).filter((x): x is number => x !== undefined))].sort(
    (a, b) => a - b
  );

  const margin = 12;
  let b1 = margin + (stageWidth - margin * 2) * 0.3;
  let b2 = margin + (stageWidth - margin * 2) * 0.7;

  if (uniqueXs.length >= 4) {
    const leftGate = mainActors.find((a) =>
      /debtor agent|originat|ispb payer|remitter|acquirer/i.test(a.role)
    );
    const rightGate = [...mainActors].reverse().find((a) =>
      /creditor agent|beneficiary bank|ispb biller|receiving bank|issuer/i.test(a.role)
    );
    const leftX = leftGate ? actorXPositions.get(leftGate.id) : undefined;
    const rightX = rightGate ? actorXPositions.get(rightGate.id) : undefined;

    b1 = leftX !== undefined && leftX > margin + 60 && leftX < stageWidth * 0.55 ? leftX : uniqueXs[1];
    b2 = rightX !== undefined && rightX > b1 + 60 && rightX < stageWidth - margin - 60 ? rightX : uniqueXs[uniqueXs.length - 2];

    if (b2 <= b1 + 40) {
      b1 = margin + (stageWidth - margin * 2) * 0.3;
      b2 = margin + (stageWidth - margin * 2) * 0.7;
    }
  }

  const clampB1 = Math.max(margin + 20, Math.min(stageWidth * 0.48, b1));
  const clampB2 = Math.max(clampB1 + 40, Math.min(stageWidth - margin - 20, b2));
  const gap = 4;

  const fromX = activeHop ? actorXPositions.get(activeHop.fromActorId) : undefined;
  const toX = activeHop ? actorXPositions.get(activeHop.toActorId) : undefined;
  const hopMidX = fromX !== undefined && toX !== undefined ? (fromX + toX) / 2 : stageWidth / 2;

  const rawRanges: Array<[number, number]> = [
    [margin, Math.max(10, clampB1 - margin - gap / 2)],
    [clampB1 + gap / 2, Math.max(10, clampB2 - clampB1 - gap)],
    [clampB2 + gap / 2, Math.max(10, stageWidth - margin - clampB2 - gap / 2)],
  ];

  const bands: SwimlaneBand[] = meta.map((m, i) => {
    const [x, width] = rawRanges[i];
    const isActive = hopMidX >= x - 2 && hopMidX <= x + width + 2;
    return { ...m, x, width, isActiveOnCurrentHop: isActive };
  });

  const boundaries: TrustBoundaryLine[] = [
    {
      x: clampB1,
      tooltip: isCardOrAtm
        ? 'Trust Boundary: Terminal/POS request enters the card switch highway'
        : 'Trust Boundary: Customer instructions repackage into interbank settlement',
    },
    {
      x: clampB2,
      tooltip: isCardOrAtm
        ? 'Trust Boundary: Card network routes hold/capture to the issuer ledger'
        : 'Trust Boundary: Interbank settlement posts onto recipient ledger & alerts',
    },
  ];

  return { bands, boundaries };
}
