import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface NetworkStageSvgProps {
  actors: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  onSelectHop: (index: number) => void;
}

function getProtocolColor(hop: TransactionHop, schema?: MessageSchemaDef): string {
  if (hop.isException) return '#F43F5E';
  switch (schema?.family) {
    case 'pain':
      return '#6366F1';
    case 'pacs':
      return '#10B981';
    case 'camt':
      return '#F59E0B';
    case 'acmt':
      return '#0EA5E9';
    case 'iso8583':
    case 'iso20022-card':
      return '#D946EF';
    case 'api-json':
      return '#8B5CF6';
    default:
      return '#38BDF8';
  }
}

export function NetworkStageSvg({
  actors,
  hops,
  activeHopIndex,
  schemas,
  onSelectHop,
}: NetworkStageSvgProps) {
  const width = 960;
  const height = 216;
  const padX = 95;
  const mainActors = actors.filter((a) => a.track !== 'COVER');
  const coverActors = actors.filter((a) => a.track === 'COVER');

  const actorPos = new Map<string, { x: number; y: number }>();
  mainActors.forEach((actor, idx) => {
    const x =
      mainActors.length <= 1
        ? width / 2
        : padX + (idx / (mainActors.length - 1)) * (width - padX * 2);
    actorPos.set(actor.id, { x, y: coverActors.length > 0 ? 96 : 122 });
  });
  coverActors.forEach((actor, idx) => {
    const x =
      coverActors.length <= 1
        ? width / 2
        : padX + (idx / (coverActors.length - 1)) * (width - padX * 2);
    actorPos.set(actor.id, { x, y: 174 });
  });

  const balances = new Map<string, { settled: number; hold: number; note?: string; holdChanged: boolean; settledChanged: boolean }>();
  for (const actor of actors) {
    if (actor.initialBalance !== undefined) {
      balances.set(actor.id, {
        settled: actor.initialBalance,
        hold: 0,
        holdChanged: false,
        settledChanged: false,
      });
    }
  }
  for (let i = 0; i <= activeHopIndex; i += 1) {
    const h = hops[i];
    if (!h?.ledgerDeltas) continue;
    for (const d of h.ledgerDeltas) {
      const b = balances.get(d.actorId);
      if (!b) continue;
      if (d.holdDelta) b.hold += d.holdDelta;
      if (d.settledDelta) b.settled += d.settledDelta;
      if (i === activeHopIndex) {
        b.note = d.badgeNote;
        b.holdChanged = Boolean(d.holdDelta);
        b.settledChanged = Boolean(d.settledDelta);
      }
    }
  }

  const activeHop = hops[activeHopIndex];
  const activeFrom = activeHop ? actorPos.get(activeHop.fromActorId) : undefined;
  const activeTo = activeHop ? actorPos.get(activeHop.toActorId) : undefined;
  const activeColor = activeHop ? getProtocolColor(activeHop, schemas[activeHop.formatId]) : '#6366F1';

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[var(--fin-bg)] px-3 py-1">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full max-h-56 w-full">
        <defs>
          <filter id="fin-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {hops.map((hop, idx) => {
          const from = actorPos.get(hop.fromActorId);
          const to = actorPos.get(hop.toActorId);
          if (!from || !to) return null;
          const isCurrent = idx === activeHopIndex;
          const color = getProtocolColor(hop, schemas[hop.formatId]);
          const yOffset = hop.track === 'COVER' ? 12 : idx % 2 === 0 ? -4 : 4;
          const x1 = from.x;
          const y1 = from.y + yOffset;
          const x2 = to.x;
          const y2 = to.y + yOffset;
          const midY = Math.min(y1, y2) - (isCurrent ? 34 : 18);

          return (
            <g key={hop.id} onClick={() => onSelectHop(idx)} className="cursor-pointer">
              <path
                d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${midY} ${x2} ${y2}`}
                fill="none"
                stroke={isCurrent ? color : '#334155'}
                strokeWidth={isCurrent ? 2.8 : 1.2}
                strokeDasharray={isCurrent ? '7 7' : undefined}
                opacity={isCurrent ? 1 : 0.45}
                className={isCurrent ? 'fin-dash-flow' : undefined}
              />
            </g>
          );
        })}

        {activeHop && activeFrom && activeTo && (
          <g filter="url(#fin-glow)">
            <rect
              x={(activeFrom.x + activeTo.x) / 2 - 48}
              y={Math.min(activeFrom.y, activeTo.y) - 52}
              width={96}
              height={22}
              rx={11}
              fill={activeColor}
            />
            <text
              x={(activeFrom.x + activeTo.x) / 2}
              y={Math.min(activeFrom.y, activeTo.y) - 37}
              textAnchor="middle"
              className="fill-white font-mono text-[10px] font-bold"
            >
              {activeHop.badgeText}
            </text>
          </g>
        )}

        {actors.map((actor) => {
          const pos = actorPos.get(actor.id);
          if (!pos) return null;
          const bal = balances.get(actor.id);
          const available = bal ? bal.settled + bal.hold : 0;

          return (
            <g key={actor.id} transform={`translate(${pos.x}, ${pos.y})`}>
              {bal && (
                <g transform="translate(0, -44)">
                  <rect
                    x={-54}
                    y={-12}
                    width={108}
                    height={20}
                    rx={10}
                    fill={
                      bal.holdChanged && !bal.settledChanged
                        ? '#f59e0b'
                        : bal.settledChanged
                        ? '#10b981'
                        : '#1f2937'
                    }
                    stroke="#374151"
                    strokeWidth={1}
                  />
                  <text
                    x={0}
                    y={1.5}
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] font-semibold ${
                      bal.holdChanged || bal.settledChanged ? 'fill-slate-950' : 'fill-slate-200'
                    }`}
                  >
                    {actor.currency ?? ''} {available.toFixed(2)}
                    {bal.hold !== 0 ? ' (H)' : ''}
                  </text>
                </g>
              )}

              <rect
                x={-62}
                y={-22}
                width={124}
                height={46}
                rx={10}
                fill="var(--fin-surface)"
                stroke="var(--fin-border)"
                strokeWidth={1.5}
              />
              <text
                x={0}
                y={-3}
                textAnchor="middle"
                className="fill-[var(--fin-text)] text-[11px] font-semibold"
              >
                {actor.name}
              </text>
              <text
                x={0}
                y={12}
                textAnchor="middle"
                className="fill-[var(--fin-text-muted)] text-[9.5px]"
              >
                {actor.role}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
