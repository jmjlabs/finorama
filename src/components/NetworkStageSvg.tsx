import { Landmark, Map as MapIcon, Smartphone } from 'lucide-react';
import { deriveHopLaymanLabel, translateActorRole } from '../engine/laymanDecorator';
import { resolveSwimlaneBounds } from '../engine/trustZoneResolver';
import type { ActorVaultBadge, NostroChairPerspective } from '../engine/vaultAccountResolver';
import type { RailDefinition } from '../types/rails';
import type { ActorNode, MessageSchemaDef, ScenarioDefinition, TransactionHop } from '../types/simulator';
import { SwimlaneBackdrop } from './SwimlaneBackdrop';

interface NetworkStageSvgProps {
  compact?: boolean;
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  theme: 'dark' | 'light';
  actors: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  showZones: boolean;
  showScreens: boolean;
  vaultsOpen: boolean;
  vaultBadges: Record<string, ActorVaultBadge>;
  hasCorrespondentAccount: boolean;
  chairPerspective: NostroChairPerspective;
  chairExplainer?: string;
  onToggleZones: () => void;
  onToggleScreens: () => void;
  onToggleVaults: () => void;
  onChangeChairPerspective: (next: NostroChairPerspective) => void;
  onDecodeTerm: (code: string) => void;
  onSelectHop: (index: number) => void;
}

function getProtocolColor(hop: TransactionHop, schema?: MessageSchemaDef): string {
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

const VAULT_TONE: Record<ActorVaultBadge['statusTone'], { bg: string; stroke: string; text: string }> = {
  indigo: { bg: '#1e1b4b', stroke: '#6366f1', text: '#c7d2fe' },
  emerald: { bg: '#064e3b', stroke: '#10b981', text: '#a7f3d0' },
  amber: { bg: '#451a03', stroke: '#f59e0b', text: '#fde68a' },
  sky: { bg: '#082f49', stroke: '#0ea5e9', text: '#bae6fd' },
  rose: { bg: '#4c0519', stroke: '#f43f5e', text: '#fecdd3' },
};

const CHAIR_OPTIONS: Array<{ id: NostroChairPerspective; label: string }> = [
  { id: 'ORIGIN_CHAIR', label: 'Nostro' }, { id: 'CORRESPONDENT_CHAIR', label: 'Vostro' }, { id: 'THIRD_PARTY_LORO', label: 'Loro' },
];

export function NetworkStageSvg({
  compact = false, scenario, rail, theme, actors, hops, activeHopIndex, schemas, showZones, showScreens, vaultsOpen,
  vaultBadges, hasCorrespondentAccount, chairPerspective, chairExplainer,
  onToggleZones, onToggleScreens, onToggleVaults, onChangeChairPerspective, onDecodeTerm, onSelectHop,
}: NetworkStageSvgProps) {
  const width = 960;
  const padX = 95;
  const mainActors = actors.filter((a) => a.track !== 'COVER');
  const coverActors = actors.filter((a) => a.track === 'COVER');
  const height = compact
    ? (coverActors.length > 0 ? (vaultsOpen ? 276 : 244) : (vaultsOpen ? 256 : 216))
    : (coverActors.length > 0 ? (vaultsOpen ? 306 : 272) : (vaultsOpen ? 284 : 244));

  const actorPos = new Map<string, { x: number; y: number }>();
  const actorXPositions = new Map<string, number>();
  mainActors.forEach((actor, idx) => {
    const x = mainActors.length <= 1 ? width / 2 : padX + (idx / (mainActors.length - 1)) * (width - padX * 2);
    actorPos.set(actor.id, { x, y: compact ? (coverActors.length > 0 ? 110 : 128) : (coverActors.length > 0 ? 124 : 144) });
    actorXPositions.set(actor.id, x);
  });
  coverActors.forEach((actor, idx) => {
    const x = coverActors.length <= 1 ? width / 2 : padX + (idx / (coverActors.length - 1)) * (width - padX * 2);
    actorPos.set(actor.id, { x, y: compact ? 202 : 222 });
    actorXPositions.set(actor.id, x);
  });

  const balances = new Map<string, { settled: number; hold: number; holdChanged: boolean; settledChanged: boolean }>();
  for (const actor of actors) {
    if (actor.initialBalance !== undefined) balances.set(actor.id, { settled: actor.initialBalance, hold: 0, holdChanged: false, settledChanged: false });
  }
  for (let i = 0; i <= activeHopIndex; i += 1) {
    const h = hops[i];
    if (!h?.ledgerDeltas) continue;
    for (const d of h.ledgerDeltas) {
      const b = balances.get(d.actorId);
      if (!b) continue;
      if (d.holdDelta) b.hold += d.holdDelta;
      if (d.settledDelta) b.settled += d.settledDelta;
      if (i === activeHopIndex) { b.holdChanged = Boolean(d.holdDelta); b.settledChanged = Boolean(d.settledDelta); }
    }
  }

  const activeHop = hops[activeHopIndex];
  const activeFrom = activeHop ? actorPos.get(activeHop.fromActorId) : undefined;
  const activeTo = activeHop ? actorPos.get(activeHop.toActorId) : undefined;
  const activeColor = activeHop ? getProtocolColor(activeHop, schemas[activeHop.formatId]) : '#6366F1';
  const activeLabel = activeHop ? deriveHopLaymanLabel(activeHop, schemas[activeHop.formatId], actors) : undefined;
  const swimlanes = resolveSwimlaneBounds({
    scenario, rail, actors, actorXPositions, stageWidth: width, activeHop, schemas,
  });

  return (
    <div className="relative flex h-full w-full flex-col bg-[var(--fin-bg)] px-3 py-1">
      {/* Stage Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-0.5 text-[10px]">
        <div className="min-w-0 truncate text-[var(--fin-text-muted)]">
          {vaultsOpen && chairExplainer && <span className="text-amber-300">🪑 {chairExplainer}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {hasCorrespondentAccount && (
            <div className="flex items-center gap-0.5 rounded-full border border-amber-500/40 bg-[var(--fin-surface)] p-0.5">
              <span className="px-1.5 font-medium text-amber-400">Chair:</span>
              {CHAIR_OPTIONS.map((opt) => (
                <button key={opt.id} type="button" onClick={() => onChangeChairPerspective(opt.id)} className={`rounded-full px-2 py-0.5 font-semibold transition ${chairPerspective === opt.id ? 'bg-amber-500 text-slate-950' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>{opt.label}</button>
              ))}
            </div>
          )}
          <button type="button" onClick={onToggleZones} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${showZones ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            <MapIcon className="h-3 w-3" /> Zones
          </button>
          <button type="button" onClick={onToggleScreens} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${showScreens ? 'border-sky-500/60 bg-sky-500/15 text-sky-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            <Smartphone className="h-3 w-3" /> User Screens
          </button>
          <button type="button" onClick={onToggleVaults} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${vaultsOpen ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            <Landmark className="h-3 w-3" /> Vaults &amp; Nostro
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="min-h-0 flex-1 w-full">
        <defs>
          <filter id="fin-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {showZones && (
          <SwimlaneBackdrop bands={swimlanes.bands} boundaries={swimlanes.boundaries} height={height} theme={theme} />
        )}

        {hops.map((hop, idx) => {
          const from = actorPos.get(hop.fromActorId);
          const to = actorPos.get(hop.toActorId);
          if (!from || !to) return null;
          const isCurrent = idx === activeHopIndex;
          const color = getProtocolColor(hop, schemas[hop.formatId]);
          const yOffset = hop.track === 'COVER' ? 12 : idx % 2 === 0 ? -4 : 4;
          const midY = isCurrent && hop.track !== 'COVER'
            ? Math.min(from.y + yOffset, to.y + yOffset) - 104
            : Math.min(from.y + yOffset, to.y + yOffset) - (isCurrent ? 38 : 18);
          return (
            <g key={hop.id} onClick={() => onSelectHop(idx)} className="cursor-pointer">
              <path
                d={`M ${from.x} ${from.y + yOffset} Q ${(from.x + to.x) / 2} ${midY} ${to.x} ${to.y + yOffset}`}
                fill="none" stroke={isCurrent ? color : '#334155'} strokeWidth={isCurrent ? 2.8 : 1.2}
                strokeDasharray={isCurrent ? '7 7' : undefined} opacity={isCurrent ? 1 : 0.45}
                className={isCurrent ? 'fin-dash-flow' : undefined}
              />
            </g>
          );
        })}

        {actors.map((actor) => {
          const pos = actorPos.get(actor.id);
          if (!pos) return null;
          const bal = balances.get(actor.id);
          const available = bal ? bal.settled + bal.hold : 0;
          const roleInfo = translateActorRole(actor);
          const vault = vaultBadges[actor.id];
          const tone = vault ? VAULT_TONE[vault.statusTone] : undefined;

          return (
            <g key={actor.id} transform={`translate(${pos.x}, ${pos.y})`}>
              {bal && (
                <g transform="translate(0, -44)">
                  <rect x={-56} y={-12} width={112} height={20} rx={10} fill={bal.holdChanged && !bal.settledChanged ? '#f59e0b' : bal.settledChanged ? '#10b981' : '#1f2937'} stroke="#374151" strokeWidth={1} />
                  <text x={0} y={1.5} textAnchor="middle" className={`font-mono text-[9.5px] font-semibold ${bal.holdChanged || bal.settledChanged ? 'fill-slate-950' : 'fill-slate-200'}`}>
                    {actor.currency ?? ''} {available.toFixed(2)}{bal.hold !== 0 ? ' (H)' : ''}
                  </text>
                </g>
              )}

              <rect x={-66} y={-22} width={132} height={48} rx={10} fill="var(--fin-surface)" stroke="var(--fin-border)" strokeWidth={1.5} />
              <text x={0} y={-6} textAnchor="middle" className="fill-[var(--fin-text)] text-[11px] font-semibold">
                {actor.name.slice(0, 20)}
              </text>
              <g onClick={() => roleInfo.isoTag && onDecodeTerm(roleInfo.isoTag)} className={roleInfo.isoTag ? 'cursor-pointer' : undefined}>
                <title>{roleInfo.whoCanActNote}</title>
                <text x={0} y={8} textAnchor="middle" className="fill-[var(--fin-text-muted)] text-[9px]">
                  {roleInfo.friendlyRole}
                </text>
                {roleInfo.isoTag && (
                  <text x={0} y={20} textAnchor="middle" className="fill-sky-400 font-mono text-[8.5px] font-semibold">
                    [{roleInfo.isoTag}]
                  </text>
                )}
              </g>

              {vaultsOpen && vault && tone && (
                <g transform="translate(0, 32)" onClick={() => vault.isSharedCorrespondent && onDecodeTerm('nostro')} className={vault.isSharedCorrespondent ? 'cursor-pointer' : undefined}>
                  <title>{`${vault.label} — ${vault.sublabel}`}</title>
                  <rect x={-72} y={0} width={144} height={28} rx={6} fill={tone.bg} stroke={tone.stroke} strokeWidth={1} strokeDasharray={vault.isSharedCorrespondent ? '4 2' : undefined} />
                  <text x={0} y={11} textAnchor="middle" fill={tone.text} className="text-[8px] font-bold">
                    {vault.label.slice(0, 26)}
                  </text>
                  <text x={0} y={22} textAnchor="middle" fill={tone.text} className="text-[7.5px] opacity-80">
                    {vault.sublabel.slice(0, 29)}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {activeHop && activeFrom && activeTo && activeLabel && (() => {
          const capW = Math.min(240, Math.max(156, activeLabel.actionTitle.length * 6.4 + 28));
          const cx = Math.max(capW / 2 + 8, Math.min(width - capW / 2 - 8, (activeFrom.x + activeTo.x) / 2));
          const cy = activeHop.track === 'COVER'
            ? Math.max(activeFrom.y, activeTo.y) + 34
            : Math.max(40, Math.min(activeFrom.y, activeTo.y) - 96);
          return (
            <g filter="url(#fin-glow)" onClick={() => onDecodeTerm(activeHop.formatId)} className="cursor-pointer">
              <rect x={cx - capW / 2} y={cy} width={capW} height={32} rx={12} fill={activeColor} />
              <text x={cx} y={cy + 13.5} textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                {activeLabel.actionTitle}
              </text>
              <text x={cx} y={cy + 25.5} textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">
                {activeLabel.technicalBadge}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
