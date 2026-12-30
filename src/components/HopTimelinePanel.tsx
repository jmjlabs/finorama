import { Check, ChevronLeft, ChevronRight, Pause, Play, SkipBack } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface HopTimelinePanelProps {
  actors: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onSelectHop: (index: number) => void;
}

function getProtoRing(hop: TransactionHop, schema?: MessageSchemaDef): string {
  if (hop.isException) return 'border-rose-500 bg-rose-500/20 text-rose-300 ring-2 ring-rose-500/40';
  switch (schema?.family) {
    case 'pain': return 'border-indigo-400 bg-indigo-500/20 text-indigo-300 ring-2 ring-indigo-500/40';
    case 'pacs': return 'border-emerald-400 bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-500/40';
    case 'camt': return 'border-amber-400 bg-amber-500/20 text-amber-300 ring-2 ring-amber-500/40';
    case 'iso8583':
    case 'iso20022-card': return 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-300 ring-2 ring-fuchsia-500/40';
    default: return 'border-sky-400 bg-sky-500/20 text-sky-300 ring-2 ring-sky-500/40';
  }
}

export function HopTimelinePanel({
  actors, hops, activeHopIndex, schemas, isPlaying, onTogglePlay, onStep, onSelectHop,
}: HopTimelinePanelProps) {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const activeHop = hops[activeHopIndex];
  const actorMap = new Map(actors.map((a) => [a.id, a.name.split(' ')[0]]));

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeHopIndex]);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-[var(--fin-border)] bg-[var(--fin-surface)] xl:w-80">
      {/* Pinned Transport Header */}
      <div className="shrink-0 space-y-2 border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--fin-text-muted)]">
              Payment Steps <span className="ml-1 font-mono text-[8.5px] font-normal opacity-75">[← / → or ↑ / ↓]</span>
            </div>
            <div className="text-xs font-semibold text-[var(--fin-text)]">
              Step {activeHopIndex + 1} of {hops.length}
            </div>
          </div>
          <span className="rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--fin-text)]">
            {activeHop?.elapsedTime ?? 't + 0 ms'}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1">
          <button type="button" onClick={() => onSelectHop(0)} disabled={activeHopIndex <= 0} className="flex h-8 items-center justify-center rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text)] disabled:opacity-40" title="Reset to Step 1" aria-label="Reset to step 1">
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onStep(-1)} disabled={activeHopIndex <= 0} className="flex h-8 items-center justify-center rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text)] disabled:opacity-40" title="Previous Step (↑ / ←)" aria-label="Previous step">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={onTogglePlay} className="col-span-2 flex h-8 items-center justify-center gap-1 rounded-md bg-indigo-500 text-xs font-semibold text-white transition hover:bg-indigo-400">
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => onStep(1)} disabled={activeHopIndex >= hops.length - 1} className="flex h-8 items-center justify-center rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text)] disabled:opacity-40" title="Next Step (↓ / →)" aria-label="Next step">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Vertical Connected Timeline Stack */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="relative space-y-2">
          <div className="pointer-events-none absolute bottom-3 left-[13px] top-3 w-0.5 bg-[var(--fin-border)]" />
          {hops.map((hop, idx) => {
            const isCompleted = idx < activeHopIndex;
            const isCurrent = idx === activeHopIndex;
            const schema = schemas[hop.formatId];
            const lbl = deriveHopLaymanLabel(hop, schema, actors);
            const fromShort = actorMap.get(hop.fromActorId) ?? hop.fromActorId;
            const toShort = actorMap.get(hop.toActorId) ?? hop.toActorId;

            return (
              <div key={hop.id} className="relative flex items-start gap-2.5">
                <div
                  className={`relative z-10 mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold transition ${
                    isCurrent
                      ? getProtoRing(hop, schema)
                      : isCompleted
                      ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-400'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : hop.hopNumber}
                </div>

                <button
                  ref={isCurrent ? activeRef : undefined}
                  type="button"
                  onClick={() => onSelectHop(idx)}
                  className={`min-w-0 flex-1 rounded-lg border p-2 text-left transition ${
                    isCurrent
                      ? hop.isException
                        ? 'border-rose-500/70 bg-rose-500/10 text-[var(--fin-text)]'
                        : 'border-indigo-500/70 bg-indigo-500/10 text-[var(--fin-text)]'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)]/60 text-[var(--fin-text-muted)] hover:border-indigo-500/40 hover:text-[var(--fin-text)]'
                  }`}
                >
                  <div className="text-[11.5px] font-semibold leading-snug text-[var(--fin-text)]">
                    {lbl.actionTitle}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[9.5px]">
                    <span className="text-[var(--fin-text-muted)]">{fromShort} → {toShort}</span>
                    <span className="rounded bg-[var(--fin-surface-2)] px-1 py-0.5 font-mono text-[9px] font-medium text-indigo-400">
                      {lbl.technicalBadge}
                    </span>
                    <span className="ml-auto font-mono text-[9px] text-[var(--fin-text-muted)]">
                      {hop.elapsedTime}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
