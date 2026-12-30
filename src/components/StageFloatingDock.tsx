import { ChevronLeft, ChevronRight, ChevronUp, List, Pause, Play, SkipBack } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import { getHopProtocolColor } from '../engine/stageWaypoints';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface StageFloatingDockProps {
  actors: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onSelectHop: (index: number) => void;
}

export function StageFloatingDock({
  actors, hops, activeHopIndex, schemas, isPlaying, onTogglePlay, onStep, onSelectHop,
}: StageFloatingDockProps) {
  const [listOpen, setListOpen] = useState(false);
  const [hoveredDot, setHoveredDot] = useState<number | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const activeHop = hops[activeHopIndex];
  const actorMap = new Map(actors.map((a) => [a.id, a.name.split(' ')[0]]));

  useEffect(() => {
    if (!listOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) setListOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setListOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [listOpen]);

  return (
    <div className="pointer-events-none hidden md:block">
      {/* Subtle Carousel Edge Paddles */}
      <button
        type="button"
        onClick={() => onStep(-1)}
        disabled={activeHopIndex <= 0}
        aria-label="Previous step"
        className="pointer-events-auto absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--fin-border)] bg-[var(--fin-surface)]/80 text-[var(--fin-text)] shadow-md backdrop-blur-md transition hover:border-indigo-500/60 hover:bg-[var(--fin-surface)] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => onStep(1)}
        disabled={activeHopIndex >= hops.length - 1}
        aria-label="Next step"
        className="pointer-events-auto absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--fin-border)] bg-[var(--fin-surface)]/80 text-[var(--fin-text)] shadow-md backdrop-blur-md transition hover:border-indigo-500/60 hover:bg-[var(--fin-surface)] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Centered Bottom Floating Glass Dock */}
      <div
        ref={dockRef}
        className="pointer-events-auto absolute bottom-2.5 left-1/2 z-20 flex max-w-[94%] -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--fin-border)] bg-[var(--fin-surface)]/85 px-3 py-1.5 shadow-lg backdrop-blur-md"
      >
        {/* Transport buttons */}
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => onSelectHop(0)} disabled={activeHopIndex <= 0} title="Reset to Step 1 (Home)" aria-label="Reset to Step 1" className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)]/80 text-[var(--fin-text)] transition hover:border-indigo-500/50 disabled:opacity-35">
            <SkipBack className="h-3 w-3" />
          </button>
          <button type="button" onClick={() => onStep(-1)} disabled={activeHopIndex <= 0} title="Previous (← / ↑)" aria-label="Previous step" className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)]/80 text-[var(--fin-text)] transition hover:border-indigo-500/50 disabled:opacity-35">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={onTogglePlay} title="Play / Pause (Space)" className="inline-flex h-7 items-center gap-1 rounded-full bg-indigo-500 px-2.5 text-[11px] font-semibold text-white transition hover:bg-indigo-400">
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => onStep(1)} disabled={activeHopIndex >= hops.length - 1} title="Next (→ / ↓)" aria-label="Next step" className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)]/80 text-[var(--fin-text)] transition hover:border-indigo-500/50 disabled:opacity-35">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="h-4 w-px shrink-0 bg-[var(--fin-border)]" />

        {/* Numbered step dots */}
        <div className="no-scrollbar relative flex items-center gap-1 overflow-x-auto px-0.5">
          {hops.map((hop, idx) => {
            const schema = schemas[hop.formatId];
            const color = getHopProtocolColor(hop, schema);
            const isActive = idx === activeHopIndex;
            const isDone = idx < activeHopIndex;
            const lbl = deriveHopLaymanLabel(hop, schema, actors);
            return (
              <button
                key={hop.id}
                type="button"
                onClick={() => onSelectHop(idx)}
                onMouseEnter={() => setHoveredDot(idx)}
                onMouseLeave={() => setHoveredDot(null)}
                title={`Step ${hop.hopNumber}: ${lbl.actionTitle} · ${lbl.technicalBadge}`}
                style={
                  isActive
                    ? { backgroundColor: color, borderColor: color }
                    : isDone
                    ? { borderColor: color, color }
                    : undefined
                }
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10.5px] font-semibold tabular-nums transition ${
                  isActive
                    ? 'scale-110 text-white shadow-sm'
                    : isDone
                    ? 'bg-[var(--fin-bg)]/80'
                    : 'border-[var(--fin-border)] bg-[var(--fin-bg)]/60 text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                }`}
              >
                {hop.hopNumber}
              </button>
            );
          })}
        </div>

        {hoveredDot !== null && hops[hoveredDot] && (() => {
          const h = hops[hoveredDot];
          const lbl = deriveHopLaymanLabel(h, schemas[h.formatId], actors);
          return (
            <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface)]/95 px-2.5 py-1 text-[10.5px] text-[var(--fin-text)] shadow-xl backdrop-blur-md">
              <strong>Step {h.hopNumber}:</strong> {lbl.actionTitle}{' '}
              <span className="font-mono text-indigo-400">· {lbl.technicalBadge}</span>
            </div>
          );
        })()}

        <span className="h-4 w-px shrink-0 bg-[var(--fin-border)]" />

        {/* Progress & timing pill */}
        <span className="min-w-[116px] shrink-0 text-center font-mono text-[10.5px] font-medium tabular-nums text-[var(--fin-text)]">
          Step {activeHopIndex + 1}/{hops.length} · {activeHop?.elapsedTime ?? 't + 0'}
        </span>

        {/* Upward Step-List Popover */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setListOpen((o) => !o)}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)]/80 px-2.5 text-[10.5px] font-semibold text-[var(--fin-text)] transition hover:border-indigo-500/50"
          >
            <List className="h-3 w-3 text-indigo-400" />
            Steps
            <ChevronUp className={`h-3 w-3 transition-transform ${listOpen ? 'rotate-180' : ''}`} />
          </button>

          {listOpen && (
            <div className="absolute bottom-full right-0 mb-2.5 max-h-64 w-80 overflow-y-auto rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)]/95 p-2 shadow-2xl backdrop-blur-xl">
              <div className="mb-1.5 flex items-center justify-between px-1 text-[9.5px] font-bold uppercase tracking-wider text-[var(--fin-text-muted)]">
                <span>All Payment Steps</span>
                <span>{hops.length} hops</span>
              </div>
              <div className="space-y-1">
                {hops.map((hop, idx) => {
                  const lbl = deriveHopLaymanLabel(hop, schemas[hop.formatId], actors);
                  const active = idx === activeHopIndex;
                  const fromShort = actorMap.get(hop.fromActorId) ?? hop.fromActorId;
                  const toShort = actorMap.get(hop.toActorId) ?? hop.toActorId;
                  return (
                    <button
                      key={hop.id}
                      type="button"
                      onClick={() => { onSelectHop(idx); setListOpen(false); }}
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition ${
                        active
                          ? 'border-indigo-500/60 bg-indigo-500/15 text-[var(--fin-text)]'
                          : 'border-transparent text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 text-[11px] font-semibold text-[var(--fin-text)]">
                        <span className="leading-snug">{hop.hopNumber}. {lbl.actionTitle}</span>
                        <span className="shrink-0 font-mono text-[9px] font-normal text-[var(--fin-text-muted)]">{hop.elapsedTime}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[9.5px]">
                        <span>{fromShort} → {toShort}</span>
                        <span className="rounded bg-[var(--fin-bg)] px-1 font-mono text-[9px] text-indigo-400">{lbl.technicalBadge}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
