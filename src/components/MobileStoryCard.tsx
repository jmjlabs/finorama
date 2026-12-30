import { useRef } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface MobileStoryCardProps {
  actors?: ActorNode[];
  hop: TransactionHop;
  schema: MessageSchemaDef;
  hopIndex: number;
  hopCount: number;
  onStep: (delta: number) => void;
  onDecodeTerm: (code: string) => void;
}

export function MobileStoryCard({ actors, hop, schema, hopIndex, hopCount, onStep, onDecodeTerm }: MobileStoryCardProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const label = deriveHopLaymanLabel(hop, schema, actors);

  return (
    <div
      className="mx-3 mt-2 rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)] p-3"
      onTouchStart={(e) => {
        const el = e.target as HTMLElement | null;
        if (el?.closest('.overflow-x-auto')) { touchStart.current = null; return; }
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        if (!touchStart.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStart.current.x;
        const dy = t.clientY - touchStart.current.y;
        touchStart.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dy) < 30) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-indigo-400">
          Step {hopIndex + 1}/{hopCount}
        </span>
        <span className="text-xs font-semibold text-[var(--fin-text)]">{label.actionTitle}</span>
        <button type="button" onClick={() => onDecodeTerm(schema.formatId)} className="rounded border border-indigo-500/30 bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[9.5px] text-indigo-400">
          {label.technicalBadge}
        </button>
      </div>
      <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--fin-text-muted)]">{hop.plainStory}</p>
      <div className="mt-1 text-[9.5px] text-[var(--fin-text-muted)]/70">Swipe left / right for next or previous step</div>
    </div>
  );
}
