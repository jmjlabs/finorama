import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';
import { deriveHopLaymanLabel } from './laymanDecorator';

export interface HopWaypointGeom {
  hopIndex: number;
  stepNumber: number;
  pathD: string;
  controlX: number;
  controlY: number;
  badgeX: number;
  badgeY: number;
  familyColorHex: string;
  isException: boolean;
  actionTitle: string;
  technicalBadge: string;
  elapsedTime: string;
}

export function getHopProtocolColor(hop: TransactionHop, schema?: MessageSchemaDef): string {
  if (hop.isException) return '#F43F5E';
  switch (schema?.family) {
    case 'pain': return '#6366F1';
    case 'pacs': return '#10B981';
    case 'camt': return '#F59E0B';
    case 'acmt': return '#0EA5E9';
    case 'iso8583':
    case 'iso20022-card': return '#D946EF';
    case 'api-json': return '#8B5CF6';
    default: return '#38BDF8';
  }
}

function quadPoint(p0: number, p1: number, p2: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

export function computeStageWaypoints(ctx: {
  actors: ActorNode[];
  hops: TransactionHop[];
  actorPos: Map<string, { x: number; y: number }>;
  schemas: Record<string, MessageSchemaDef>;
}): HopWaypointGeom[] {
  const { actors, hops, actorPos, schemas } = ctx;

  // Group indices by exact (from, to, track) to spread repeated hops evenly along shared arcs
  const groups = new Map<string, number[]>();
  hops.forEach((hop, idx) => {
    const key = `${hop.fromActorId}|${hop.toActorId}|${hop.track ?? 'MAIN'}`;
    const list = groups.get(key) ?? [];
    list.push(idx);
    groups.set(key, list);
  });

  return hops.map((hop, idx) => {
    const from = actorPos.get(hop.fromActorId) ?? { x: 200, y: 140 };
    const to = actorPos.get(hop.toActorId) ?? { x: 760, y: 140 };
    const schema = schemas[hop.formatId];
    const lbl = deriveHopLaymanLabel(hop, schema, actors);
    const key = `${hop.fromActorId}|${hop.toActorId}|${hop.track ?? 'MAIN'}`;
    const siblings = groups.get(key) ?? [idx];
    const posInGroup = siblings.indexOf(idx);
    const count = siblings.length;

    const t =
      count === 1
        ? 0.5
        : count === 2
        ? posInGroup === 0 ? 0.39 : 0.61
        : 0.34 + (posInGroup / (count - 1)) * 0.32;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const isSelf = hop.fromActorId === hop.toActorId;
    const isCrossTrack = Math.abs(dy) > 30;
    const isForward = dx >= 0;

    let pathD = '';
    let controlX = (from.x + to.x) / 2;
    let controlY = (from.y + to.y) / 2;
    let badgeX = controlX;
    let badgeY = controlY;

    if (isSelf) {
      const yAnchor = from.y - 22;
      controlX = from.x;
      controlY = from.y - 82;
      pathD = `M ${from.x - 18} ${yAnchor} Q ${controlX} ${controlY} ${from.x + 18} ${yAnchor}`;
      badgeX = quadPoint(from.x - 18, controlX, from.x + 18, t);
      badgeY = quadPoint(yAnchor, controlY, yAnchor, t);
    } else if (isCrossTrack) {
      const curveShift = isForward ? 42 : -42;
      controlX = (from.x + to.x) / 2 + curveShift;
      controlY = (from.y + to.y) / 2;
      pathD = `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
      badgeX = quadPoint(from.x, controlX, to.x, t);
      badgeY = quadPoint(from.y, controlY, to.y, t);
    } else {
      const dist = Math.abs(dx);
      const lift = Math.min(72, Math.max(42, dist * 0.14));
      const y1 = isForward ? from.y - 18 : from.y + 22;
      const y2 = isForward ? to.y - 18 : to.y + 22;
      controlX = (from.x + to.x) / 2;
      controlY = isForward ? Math.min(y1, y2) - lift : Math.max(y1, y2) + lift;
      pathD = `M ${from.x} ${y1} Q ${controlX} ${controlY} ${to.x} ${y2}`;
      badgeX = quadPoint(from.x, controlX, to.x, t);
      badgeY = quadPoint(y1, controlY, y2, t);
    }

    return {
      hopIndex: idx,
      stepNumber: hop.hopNumber,
      pathD,
      controlX,
      controlY,
      badgeX,
      badgeY,
      familyColorHex: getHopProtocolColor(hop, schema),
      isException: Boolean(hop.isException),
      actionTitle: lbl.actionTitle,
      technicalBadge: lbl.technicalBadge,
      elapsedTime: hop.elapsedTime,
    };
  });
}
