import { ArrowDown, ArrowUp, Landmark, Map as MapIcon, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { deriveHopLaymanLabel, translateActorRole } from '../engine/laymanDecorator';
import { resolveSwimlaneBounds } from '../engine/trustZoneResolver';
import type { ActorVaultBadge, NostroChairPerspective } from '../engine/vaultAccountResolver';
import type { RailDefinition } from '../types/rails';
import type { ActorNode, MessageSchemaDef, ScenarioDefinition, TransactionHop } from '../types/simulator';
import { NetworkStageSvg } from './NetworkStageSvg';

interface MobileRelayStageProps {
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

const CHAIR_OPTS: Array<{ id: NostroChairPerspective; label: string }> = [
  { id: 'ORIGIN_CHAIR', label: 'Nostro' },
  { id: 'CORRESPONDENT_CHAIR', label: 'Vostro' },
  { id: 'THIRD_PARTY_LORO', label: 'Loro' },
];

export function MobileRelayStage(props: MobileRelayStageProps) {
  const { scenario, rail, actors, hops, activeHopIndex, schemas, vaultsOpen, vaultBadges, hasCorrespondentAccount, chairPerspective, chairExplainer, onToggleVaults, onChangeChairPerspective, onDecodeTerm, onSelectHop } = props;
  const [viewMode, setViewMode] = useState<'vertical' | 'svg'>('vertical');
  const activeHopRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (viewMode === 'vertical') activeHopRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeHopIndex, viewMode]);

  const activeHop = hops[activeHopIndex];
  const balances = new Map<string, { settled: number; hold: number; holdChanged: boolean; settledChanged: boolean }>();
  for (const a of actors) {
    if (a.initialBalance !== undefined) balances.set(a.id, { settled: a.initialBalance, hold: 0, holdChanged: false, settledChanged: false });
  }
  for (let i = 0; i <= activeHopIndex; i += 1) {
    for (const d of hops[i]?.ledgerDeltas ?? []) {
      const b = balances.get(d.actorId);
      if (!b) continue;
      if (d.holdDelta) b.hold += d.holdDelta;
      if (d.settledDelta) b.settled += d.settledDelta;
      if (i === activeHopIndex) { b.holdChanged = Boolean(d.holdDelta); b.settledChanged = Boolean(d.settledDelta); }
    }
  }

  const posMap = new Map(actors.map((a, i) => [a.id, 95 + (i / Math.max(1, actors.length - 1)) * 770]));
  const { bands } = resolveSwimlaneBounds({ scenario, rail, actors, actorXPositions: posMap, stageWidth: 960, activeHop, schemas });
  const hasCoverTrack = actors.some((a) => a.track === 'COVER');
  const zoneForActor = (actor: ActorNode, idx: number) => {
    if (idx === 0) return bands[0];
    if (idx === actors.length - 1) return bands[2];
    if (/debtor|origin|payer|pos|atm|store/i.test(actor.role) && !/agent|bank|acquirer/i.test(actor.role)) return bands[0];
    if (/creditor|beneficiary|payee/i.test(actor.role) && !/agent|bank/i.test(actor.role)) return bands[2];
    return bands[1];
  };

  return (
    <div className="space-y-2 px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex rounded-full border border-[var(--fin-border)] bg-[var(--fin-surface)] p-0.5 text-[10px]">
          <button type="button" onClick={() => setViewMode('vertical')} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${viewMode === 'vertical' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>
            <Smartphone className="h-3 w-3" /> Vertical Flow
          </button>
          <button type="button" onClick={() => setViewMode('svg')} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${viewMode === 'svg' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>
            <MapIcon className="h-3 w-3" /> Full SVG Map
          </button>
        </div>

        <button type="button" onClick={onToggleVaults} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium ${vaultsOpen ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)]'}`}>
          <Landmark className="h-3 w-3" /> Vaults
        </button>
      </div>

      {hasCorrespondentAccount && vaultsOpen && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[10px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-amber-300">Flip Chair:</span>
            <div className="flex gap-0.5 rounded-full bg-[var(--fin-bg)] p-0.5">
              {CHAIR_OPTS.map((opt) => (
                <button key={opt.id} type="button" onClick={() => onChangeChairPerspective(opt.id)} className={`rounded-full px-2 py-0.5 font-semibold ${chairPerspective === opt.id ? 'bg-amber-500 text-slate-950' : 'text-[var(--fin-text-muted)]'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {chairExplainer && <p className="mt-1 text-[9.5px] text-amber-200/80">{chairExplainer}</p>}
        </div>
      )}

      {viewMode === 'svg' ? (
        <div className="overflow-x-auto rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)]">
          <div className="h-64 min-w-[760px]">
            <NetworkStageSvg hideFloatingDock {...props} />
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {actors.map((actor, idx) => {
            const zone = zoneForActor(actor, idx);
            const roleInfo = translateActorRole(actor);
            const bal = balances.get(actor.id);
            const vault = vaultsOpen ? vaultBadges[actor.id] : undefined;
            const matchingHops = hops
              .map((h, i) => ({ hop: h, index: i }))
              .filter(({ hop }) => hop.fromActorId === actor.id || (idx === actors.length - 1 && hop.toActorId === actor.id));
            const nextActor = actors[idx + 1];
            const edgeHops = nextActor
              ? hops.map((h, i) => ({ hop: h, index: i })).filter(({ hop }) =>
                  (hop.fromActorId === actor.id && hop.toActorId === nextActor.id) ||
                  (hop.fromActorId === nextActor.id && hop.toActorId === actor.id))
              : [];

            return (
              <div key={actor.id}>
                <div className="rounded-xl border p-2.5" style={{ borderColor: `${zone.colorHex}44`, backgroundColor: `${zone.colorHex}10` }}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-[9px] uppercase tracking-wider">
                    <span className="font-bold" style={{ color: zone.colorHex }}>{zone.title}</span>
                    {hasCoverTrack && (
                      <span className={`rounded px-1.5 py-0.5 font-mono font-semibold ${actor.track === 'COVER' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                        {actor.track === 'COVER' ? 'COVER LIQUIDITY TRACK' : 'MAIN INFO TRACK'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--fin-text)]">{actor.name}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-[var(--fin-text-muted)]">
                        <span>{roleInfo.friendlyRole}</span>
                        {roleInfo.isoTag && (
                          <button type="button" onClick={() => onDecodeTerm(roleInfo.isoTag!)} className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-sky-400">
                            {roleInfo.isoTag}
                          </button>
                        )}
                      </div>
                    </div>
                    {bal && (
                      <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${bal.holdChanged && !bal.settledChanged ? 'fin-pulse-hold bg-amber-500 text-slate-950' : bal.settledChanged ? 'bg-emerald-500 text-slate-950' : 'bg-[var(--fin-surface)] text-[var(--fin-text)]'}`}>
                        {actor.currency ?? ''} {(bal.settled + bal.hold).toFixed(2)}{bal.hold !== 0 ? ' (H)' : ''}
                      </span>
                    )}
                  </div>
                  {vault && (
                    <div className="mt-1.5 rounded-md border border-dashed border-amber-500/40 bg-[var(--fin-bg)]/70 px-2 py-1 text-[9.5px]">
                      <span className="font-semibold text-amber-300">🏦 {vault.label}</span>{' '}
                      <span className="text-[var(--fin-text-muted)]">· {vault.sublabel}</span>
                    </div>
                  )}
                </div>

                {nextActor && (
                  <div className="my-0.5 flex flex-col items-center gap-1 pl-4 pr-2">
                    <div className="flex w-full items-center gap-2">
                      <div className={`h-5 w-0.5 ${edgeHops.some((e) => e.index === activeHopIndex) ? 'bg-indigo-400' : 'bg-[var(--fin-border)]'}`} />
                      <div className="flex flex-1 flex-wrap gap-1">
                        {edgeHops.map(({ hop, index }) => {
                          const isCurrent = index === activeHopIndex;
                          const lbl = deriveHopLaymanLabel(hop, schemas[hop.formatId], actors);
                          const rev = hop.fromActorId === nextActor.id;
                          return (
                            <button
                              key={hop.id}
                              ref={isCurrent ? activeHopRef : undefined}
                              type="button"
                              onClick={() => onSelectHop(index)}
                              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left text-[10px] transition ${
                                isCurrent
                                  ? hop.isException
                                    ? 'border-rose-500 bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                                    : 'border-indigo-400 bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                                  : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)]'
                              }`}
                            >
                              {rev ? <ArrowUp className="h-3 w-3 shrink-0" /> : <ArrowDown className="h-3 w-3 shrink-0" />}
                              <span className="font-semibold">{hop.hopNumber}. {lbl.actionTitle}</span>
                              <span className={`rounded px-1 font-mono text-[8.5px] ${isCurrent ? 'bg-black/25 text-white' : 'bg-[var(--fin-bg)] text-indigo-400'}`}>{lbl.technicalBadge}</span>
                              <span className="font-mono text-[8.5px] opacity-80">{hop.elapsedTime}</span>
                            </button>
                          );
                        })}
                        {edgeHops.length === 0 && matchingHops.some((m) => m.index === activeHopIndex) && (
                          <span className="text-[9.5px] italic text-[var(--fin-text-muted)]">Direct relay to next tier</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
