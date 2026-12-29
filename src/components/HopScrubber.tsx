import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { TransactionHop } from '../types/simulator';

interface HopScrubberProps {
  hops: TransactionHop[];
  activeHopIndex: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onSelectHop: (index: number) => void;
}

export function HopScrubber({
  hops,
  activeHopIndex,
  isPlaying,
  onTogglePlay,
  onStep,
  onSelectHop,
}: HopScrubberProps) {
  const activeHop = hops[activeHopIndex];

  return (
    <div className="flex items-center justify-between gap-3 border-y border-[var(--fin-border)] bg-[var(--fin-surface)] px-4 py-2">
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
          return (
            <button
              key={hop.id}
              type="button"
              onClick={() => onSelectHop(idx)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? hop.isException
                    ? 'bg-rose-500 text-white'
                    : 'bg-indigo-500 text-white'
                  : 'bg-[var(--fin-surface-2)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
              }`}
            >
              {hop.hopNumber}. {hop.badgeText}
            </button>
          );
        })}
      </div>

      <span className="shrink-0 rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--fin-text)]">
        {activeHop?.elapsedTime ?? 't + 0 ms'}
      </span>
    </div>
  );
}
