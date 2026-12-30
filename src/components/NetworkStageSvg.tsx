import { Landmark, Map as MapIcon, Maximize2, ScanSearch, Smartphone } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { deriveHopLaymanLabel, translateActorRole } from '../engine/laymanDecorator';
import { computeStageWaypoints } from '../engine/stageWaypoints';
import { resolveSwimlaneBounds } from '../engine/trustZoneResolver';
import type { ActorVaultBadge, NostroChairPerspective } from '../engine/vaultAccountResolver';
import type { RailDefinition } from '../types/rails';
import type { ActorNode, MessageSchemaDef, ScenarioDefinition, TransactionHop } from '../types/simulator';
import { StageFloatingDock } from './StageFloatingDock';
import { SwimlaneBackdrop } from './SwimlaneBackdrop';

interface NetworkStageSvgProps {
  compact?: boolean;
  isMobile?: boolean;
  hideFloatingDock?: boolean;
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  theme: 'dark' | 'light';
  actors: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  isPlaying?: boolean;
  showZones: boolean;
  showScreens: boolean;
  vaultsOpen: boolean;
  vaultBadges: Record<string, ActorVaultBadge>;
  hasCorrespondentAccount: boolean;
  chairPerspective: NostroChairPerspective;
  chairExplainer?: string;
  onTogglePlay?: () => void;
  onStep?: (delta: number) => void;
  onToggleZones: () => void;
  onToggleScreens: () => void;
  onToggleVaults: () => void;
  onChangeChairPerspective: (next: NostroChairPerspective) => void;
  onDecodeTerm: (code: string) => void;
  onSelectHop: (index: number) => void;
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
  compact = false, isMobile = false, hideFloatingDock = false, scenario, rail, theme, actors, hops, activeHopIndex, schemas,
  isPlaying = false, showZones, showScreens, vaultsOpen, vaultBadges, hasCorrespondentAccount,
  chairPerspective, chairExplainer, onTogglePlay, onStep, onToggleZones, onToggleScreens,
  onToggleVaults, onChangeChairPerspective, onDecodeTerm, onSelectHop,
}: NetworkStageSvgProps) {
  const width = 960;
  const padX = 95;
  const bottomSafe = hideFloatingDock ? 18 : compact ? 48 : 56;
  const topologyKey = actors.map((a) => `${a.id}:${a.track ?? 'MAIN'}`).join('|');
  const [mobileZoom, setMobileZoom] = useState<'follow' | 'fit'>('follow');
  const mobileSvgScrollRef = useRef<HTMLDivElement | null>(null);

  const { height, actorPos, actorXPositions } = useMemo(() => {
    const mainActors = actors.filter((a) => a.track !== 'COVER');
    const coverActors = actors.filter((a) => a.track === 'COVER');
    const baseH = compact
      ? (coverActors.length > 0 ? (vaultsOpen ? 286 : 254) : (vaultsOpen ? 268 : 230))
      : (coverActors.length > 0 ? (vaultsOpen ? 314 : 282) : (vaultsOpen ? 292 : 256));
    const pos = new Map<string, { x: number; y: number }>();
    const posX = new Map<string, number>();
    mainActors.forEach((actor, idx) => {
      const x = mainActors.length <= 1 ? width / 2 : padX + (idx / (mainActors.length - 1)) * (width - padX * 2);
      pos.set(actor.id, { x, y: compact ? (coverActors.length > 0 ? 114 : 136) : (coverActors.length > 0 ? 128 : 148) });
      posX.set(actor.id, x);
    });
    coverActors.forEach((actor, idx) => {
      const x = coverActors.length <= 1 ? width / 2 : padX + (idx / (coverActors.length - 1)) * (width - padX * 2);
      pos.set(actor.id, { x, y: compact ? 206 : 228 });
      posX.set(actor.id, x);
    });
    return { height: baseH + bottomSafe, actorPos: pos, actorXPositions: posX };
  }, [topologyKey, vaultsOpen, compact, bottomSafe]);

  const activeHop = hops[activeHopIndex];
  const activeFrom = activeHop ? actorPos.get(activeHop.fromActorId) : undefined;
  const activeTo = activeHop ? actorPos.get(activeHop.toActorId) : undefined;

  useEffect(() => {
    if (!isMobile || mobileZoom !== 'follow' || !mobileSvgScrollRef.current || !activeFrom || !activeTo) return;
    const scroller = mobileSvgScrollRef.current;
    const midX = (activeFrom.x + activeTo.x) / 2;
    const scaledX = (midX / width) * scroller.scrollWidth;
    const targetLeft = Math.max(0, scaledX - scroller.clientWidth / 2);
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [isMobile, mobileZoom, activeHopIndex, scenario.number, rail.railId, activeFrom?.x, activeTo?.x]);

  const balances = new Map<string, { settled: number; hold: number; holdChanged: boolean; settledChanged: boolean }>();
  for (const actor of actors) if (actor.initialBalance !== undefined) balances.set(actor.id, { settled: actor.initialBalance, hold: 0, holdChanged: false, settledChanged: false });
  for (let i = 0; i <= activeHopIndex; i += 1) {
    for (const d of hops[i]?.ledgerDeltas ?? []) {
      const b = balances.get(d.actorId);
      if (!b) continue;
      if (d.holdDelta) b.hold += d.holdDelta;
      if (d.settledDelta) b.settled += d.settledDelta;
      if (i === activeHopIndex) { b.holdChanged = Boolean(d.holdDelta); b.settledChanged = Boolean(d.settledDelta); }
    }
  }

  const waypoints = useMemo(() => computeStageWaypoints({ actors, hops, actorPos, schemas }), [actors, hops, actorPos, schemas]);
  const activeWp = waypoints[activeHopIndex];
  const activeLabel = activeHop ? deriveHopLaymanLabel(activeHop, schemas[activeHop.formatId], actors) : undefined;
  const swimlanes = resolveSwimlaneBounds({ scenario, rail, actors, actorXPositions, stageWidth: width, activeHop, schemas });

  const svgNode = (
    <svg viewBox={`0 0 ${width} ${height}`} className={isMobile ? (mobileZoom === 'follow' ? 'h-[250px] min-w-[700px] sm:h-full sm:w-full sm:min-w-0' : 'w-full min-w-0') : 'min-h-0 flex-1 w-full'}>
      <defs>
        <filter id="fin-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {showZones && <SwimlaneBackdrop bands={swimlanes.bands} boundaries={swimlanes.boundaries} height={height - bottomSafe} theme={theme} />}
      {waypoints.map((wp) => {
        const isCurrent = wp.hopIndex === activeHopIndex;
        const isCompleted = wp.hopIndex < activeHopIndex;
        return <path key={`arc-${wp.hopIndex}`} d={wp.pathD} fill="none" stroke={isCurrent || isCompleted ? wp.familyColorHex : '#64748b'} strokeWidth={isCurrent ? 2.8 : 1.4} strokeOpacity={isCurrent ? 0.95 : isCompleted ? 0.38 : 0.18} strokeDasharray={isCurrent ? '7 6' : undefined} className={isCurrent ? 'fin-dash-flow cursor-pointer' : 'cursor-pointer'} onClick={() => onSelectHop(wp.hopIndex)} />;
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
                <text x={0} y={1.5} textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }} className={`font-mono text-[9.5px] font-semibold ${bal.holdChanged || bal.settledChanged ? 'fill-slate-950' : 'fill-slate-200'}`}>{actor.currency ?? ''} {available.toFixed(2)}{bal.hold !== 0 ? ' (H)' : ''}</text>
              </g>
            )}
            <rect x={-66} y={-22} width={132} height={48} rx={10} fill="var(--fin-surface)" stroke="var(--fin-border)" strokeWidth={1.5} />
            <text x={0} y={-6} textAnchor="middle" className="fill-[var(--fin-text)] text-[11px] font-semibold">{actor.name.slice(0, 20)}</text>
            <g onClick={() => roleInfo.isoTag && onDecodeTerm(roleInfo.isoTag)} className={roleInfo.isoTag ? 'cursor-pointer' : undefined}>
              <title>{roleInfo.whoCanActNote}</title>
              <text x={0} y={8} textAnchor="middle" className="fill-[var(--fin-text-muted)] text-[9px]">{roleInfo.friendlyRole}</text>
              {roleInfo.isoTag && <text x={0} y={20} textAnchor="middle" className="fill-sky-400 font-mono text-[8.5px] font-semibold">[{roleInfo.isoTag}]</text>}
            </g>
            {vaultsOpen && vault && tone && (
              <g transform="translate(0, 32)" onClick={() => vault.isSharedCorrespondent && onDecodeTerm('nostro')} className={vault.isSharedCorrespondent ? 'cursor-pointer' : undefined}>
                <title>{`${vault.label} — ${vault.sublabel}`}</title>
                <rect x={-72} y={0} width={144} height={28} rx={6} fill={tone.bg} stroke={tone.stroke} strokeWidth={1} strokeDasharray={vault.isSharedCorrespondent ? '4 2' : undefined} />
                <text x={0} y={11} textAnchor="middle" fill={tone.text} className="text-[8px] font-bold">{vault.label.slice(0, 26)}</text>
                <text x={0} y={22} textAnchor="middle" fill={tone.text} className="text-[7.5px] opacity-80">{vault.sublabel.slice(0, 29)}</text>
              </g>
            )}
          </g>
        );
      })}
      {waypoints.map((wp) => {
        const isCurrent = wp.hopIndex === activeHopIndex;
        const isDone = wp.hopIndex < activeHopIndex;
        return (
          <g key={`wp-${wp.hopIndex}`} role="button" tabIndex={0} transform={`translate(${wp.badgeX}, ${wp.badgeY})`} className="cursor-pointer outline-none" onClick={() => onSelectHop(wp.hopIndex)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectHop(wp.hopIndex); } }}>
            <title>{`Step ${wp.stepNumber}: ${wp.actionTitle} (${wp.technicalBadge}) · ${wp.elapsedTime}`}</title>
            <circle r={18} fill="transparent" />
            {isCurrent && <circle r={15} fill={wp.familyColorHex} fillOpacity={0.22} />}
            <circle r={11} fill={isCurrent ? wp.familyColorHex : isDone ? 'var(--fin-surface)' : 'var(--fin-bg)'} stroke={isCurrent || isDone ? wp.familyColorHex : '#475569'} strokeWidth={isCurrent ? 2 : 1.5} />
            <text x={0} y={3.5} textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }} className={`font-mono text-[9.5px] font-bold ${isCurrent ? 'fill-white' : isDone ? 'fill-[var(--fin-text)]' : 'fill-slate-400'}`}>{wp.stepNumber}</text>
          </g>
        );
      })}
      {activeHop && activeFrom && activeTo && activeLabel && activeWp && (() => {
        const capW = Math.min(220, Math.max(168, activeLabel.actionTitle.length * 6.2 + 24));
        const cx = Math.max(capW / 2 + 8, Math.min(width - capW / 2 - 8, (activeFrom.x + activeTo.x) / 2));
        const rawCy = activeHop.track === 'COVER' ? Math.max(activeFrom.y, activeTo.y) + 34 : Math.min(activeFrom.y, activeTo.y) - 102;
        const cy = Math.max(38, Math.min(height - bottomSafe - 36, rawCy));
        return (
          <g filter="url(#fin-glow)" transform={`translate(${cx}, ${cy})`} onClick={() => onDecodeTerm(activeHop.formatId)} className="cursor-pointer">
            <rect x={-capW / 2} y={0} width={capW} height={32} rx={12} fill={activeWp.familyColorHex} />
            <text x={0} y={13.5} textAnchor="middle" className="fill-white text-[9.5px] font-bold">{activeLabel.actionTitle}</text>
            <text x={0} y={25.5} textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">{activeLabel.technicalBadge}</text>
          </g>
        );
      })()}
    </svg>
  );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[var(--fin-bg)] px-3 py-1">
      <div className={`flex h-9 shrink-0 flex-nowrap items-center justify-between gap-2 text-[10px] ${isMobile ? 'no-scrollbar overflow-x-auto' : 'overflow-hidden'}`}>
        <div className="min-w-0 truncate text-[var(--fin-text-muted)]">{!isMobile && vaultsOpen && chairExplainer && <span title={chairExplainer} className="text-amber-300">🪑 {chairExplainer}</span>}</div>
        <div className="flex shrink-0 items-center gap-1.5">
          {isMobile && (
            <div className="flex items-center gap-0.5 rounded-full border border-[var(--fin-border)] bg-[var(--fin-surface)] p-0.5">
              <button type="button" onClick={() => setMobileZoom('follow')} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${mobileZoom === 'follow' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}><ScanSearch className="h-3 w-3" /> Follow</button>
              <button type="button" onClick={() => setMobileZoom('fit')} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${mobileZoom === 'fit' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}><Maximize2 className="h-3 w-3" /> Fit</button>
            </div>
          )}
          {hasCorrespondentAccount && (
            <div className="flex items-center gap-0.5 rounded-full border border-amber-500/40 bg-[var(--fin-surface)] p-0.5">
              <span className="px-1.5 font-medium text-amber-400">Chair:</span>
              {CHAIR_OPTIONS.map((opt) => <button key={opt.id} type="button" onClick={() => onChangeChairPerspective(opt.id)} className={`rounded-full px-2 py-0.5 font-semibold transition ${chairPerspective === opt.id ? 'bg-amber-500 text-slate-950' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>{opt.label}</button>)}
            </div>
          )}
          <button type="button" onClick={onToggleZones} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${showZones ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}><MapIcon className="h-3 w-3" /> Zones</button>
          <button type="button" onClick={onToggleScreens} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${showScreens ? 'border-sky-500/60 bg-sky-500/15 text-sky-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}><Smartphone className="h-3 w-3" /> {isMobile ? 'Screens' : 'User Screens'}</button>
          <button type="button" onClick={onToggleVaults} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition ${vaultsOpen ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-surface)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}><Landmark className="h-3 w-3" /> {isMobile ? 'Vaults' : 'Vaults & Nostro'}</button>
        </div>
      </div>

      {isMobile ? (
        <div ref={mobileSvgScrollRef} className="no-scrollbar flex min-h-0 flex-1 overflow-x-auto">{svgNode}</div>
      ) : svgNode}

      {!hideFloatingDock && onTogglePlay && onStep && (
        <StageFloatingDock actors={actors} hops={hops} activeHopIndex={activeHopIndex} schemas={schemas} isPlaying={isPlaying} onTogglePlay={onTogglePlay} onStep={onStep} onSelectHop={onSelectHop} />
      )}
    </div>
  );
}
