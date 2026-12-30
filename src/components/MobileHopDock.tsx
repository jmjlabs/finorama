import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { useState } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface MobileHopDockProps {
  actors?: ActorNode[];
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onSelectHop: (index: number) => void;
}

export function MobileHopDock({
  actors, hops, activeHopIndex, schemas, isPlaying, onTogglePlay, onStep, onSelectHop,
}: MobileHopDockProps) {
  const [jumpOpen, setJumpOpen] = useState(false);
  const activeHop = hops[activeHopIndex];
  const activeLabel = activeHop ? deriveHopLaymanLabel(activeHop, schemas[activeHop.formatId], actors) : undefined;

  return (
    <>
      {jumpOpen && (
        <div className="fixed inset-0 z-40 flex items-end bg-slate-950/60 backdrop-blur-sm" onClick={() => setJumpOpen(false)}>
          <div className="max-h-[65vh] w-full overflow-y-auto rounded-t-2xl border-t border-[var(--fin-border)] bg-[var(--fin-surface)] p-3 safe-area-pb" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between border-b border-[var(--fin-border)] pb-2">
              <span className="text-xs font-semibold text-[var(--fin-text)]">Jump to Step ({hops.length} hops)</span>
              <button type="button" onClick={() => setJumpOpen(false)} className="rounded p-1 text-[var(--fin-text-muted)]" aria-label="Close hop jump list">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {hops.map((hop, idx) => {
                const lbl = deriveHopLaymanLabel(hop, schemas[hop.formatId], actors);
                const active = idx === activeHopIndex;
                return (
                  <button
                    key={hop.id}
                    type="button"
                    onClick={() => { onSelectHop(idx); setJumpOpen(false); }}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                      active ? 'border-indigo-500 bg-indigo-500/15 text-[var(--fin-text)]' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      <strong className="mr-1.5">{hop.hopNumber}.</strong>{lbl.actionTitle}
                    </span>
                    <span className="ml-2 shrink-0 rounded bg-[var(--fin-surface-2)] px-1.5 py-0.5 font-mono text-[9.5px] text-indigo-400">
                      {lbl.technicalBadge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--fin-border)] bg-[var(--fin-surface)]/95 px-2 pt-1.5 backdrop-blur safe-area-pb" aria-label="Hop Navigation">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onStep(-1)}
            disabled={activeHopIndex <= 0}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] text-[var(--fin-text)] disabled:opacity-40"
            aria-label="Previous hop"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setJumpOpen(true)}
            className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 text-center"
          >
            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-indigo-400">
              Hop {activeHopIndex + 1}/{hops.length} · {activeHop?.elapsedTime}
            </span>
            <span className="w-full truncate text-[11px] font-semibold text-[var(--fin-text)]">
              {activeLabel?.actionTitle ?? activeHop?.badgeText}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStep(1)}
            disabled={activeHopIndex >= hops.length - 1}
            className="flex min-h-11 shrink-0 items-center gap-0.5 rounded-lg bg-indigo-500 px-3 text-xs font-semibold text-white disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </nav>
    </>
  );
}
