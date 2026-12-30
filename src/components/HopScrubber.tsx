import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { MessageSchemaDef, TransactionHop } from '../types/simulator';

interface HopScrubberProps {
  hops: TransactionHop[];
  activeHopIndex: number;
  schemas: Record<string, MessageSchemaDef>;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onSelectHop: (index: number) => void;
}

export function HopScrubber({
  hops,
  activeHopIndex,
  schemas,
  isPlaying,
  onTogglePlay,
  onStep,
  onSelectHop,
}: HopScrubberProps) {
  const activeHop = hops[activeHopIndex];

  return (
    <div className="flex items-center justify-between gap-3 border-y border-[var(--fin-border)] bg-[var(--fin-surface)] px-4 py-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onStep(-1)}
          disabled={activeHopIndex <= 0}
          className="rounded border border-[var(--fin-border)] bg-[var(--fin-surface-2)] p-1 text-[var(--fin-text)] disabled:opacity-40"
          aria-label="Previous hop"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1 rounded border border-indigo-500/50 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-400"
        >
          {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          disabled={activeHopIndex >= hops.length - 1}
          className="rounded border border-[var(--fin-border)] bg-[var(--fin-surface-2)] p-1 text-[var(--fin-text)] disabled:opacity-40"
          aria-label="Next hop"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-1 items-center gap-1.5 overflow-x-auto px-1">
        {hops.map((hop, idx) => {
          const active = idx === activeHopIndex;
          const label = deriveHopLaymanLabel(hop, schemas[hop.formatId]);
          return (
            <button
              key={hop.id}
              type="button"
              onClick={() => onSelectHop(idx)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition ${
                active
                  ? hop.isException
                    ? 'bg-rose-500 text-white'
                    : 'bg-indigo-500 text-white'
                  : 'bg-[var(--fin-surface-2)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
              }`}
            >
              <span>{hop.hopNumber}. {label.actionTitle}</span>
              <span className={`rounded px-1 font-mono text-[9px] ${active ? 'bg-black/25 text-white' : 'bg-[var(--fin-bg)] text-indigo-400'}`}>
                {label.technicalBadge}
              </span>
            </button>
          );
        })}
      </div>

      <span className="shrink-0 rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--fin-text)]">
        {activeHop?.elapsedTime ?? 't + 0 ms'}
      </span>
    </div>
  );
}
