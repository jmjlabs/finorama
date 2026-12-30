import { Building2, ChevronDown, ChevronUp, Landmark, Wallet } from 'lucide-react';
import { useRef, useState } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { HopPlumbingDetails } from '../engine/settlementPlumbingResolver';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';

interface StoryStepPlumbingCardProps {
  actors?: ActorNode[];
  hop: TransactionHop;
  schema: MessageSchemaDef;
  hopIndex: number;
  hopCount: number;
  plumbing: HopPlumbingDetails;
  compact?: boolean;
  onStep?: (delta: number) => void;
  onDecodeTerm: (code: string) => void;
}

export function StoryStepPlumbingCard({
  actors, hop, schema, hopIndex, hopCount, plumbing, compact = false, onStep, onDecodeTerm,
}: StoryStepPlumbingCardProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [plumbingOpen, setPlumbingOpen] = useState(true);
  const label = deriveHopLaymanLabel(hop, schema, actors);

  return (
    <section
      className={`flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)] ${
        compact ? 'p-3' : 'h-full min-h-0 overflow-y-auto p-3.5 [scrollbar-gutter:stable]'
      }`}
      onTouchStart={(e) => {
        if (!onStep) return;
        if ((e.target as HTMLElement | null)?.closest('.overflow-x-auto')) { touchStart.current = null; return; }
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        if (!onStep || !touchStart.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStart.current.x;
        const dy = t.clientY - touchStart.current.y;
        touchStart.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dy) < 30) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
            Step {hopIndex + 1} of {hopCount} · {hop.elapsedTime}
          </span>
          <button
            type="button"
            onClick={() => onDecodeTerm(schema.formatId)}
            className="min-h-7 rounded border border-indigo-500/30 bg-[var(--fin-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-400 hover:bg-indigo-500/15"
            title="Click to decode this format"
          >
            {label.technicalBadge}
          </button>
        </div>

        <h2 className={`mt-2 font-bold tracking-tight text-[var(--fin-text)] ${compact ? 'text-sm' : 'text-[15px]'}`}>
          {label.actionTitle}
        </h2>
        <p className="mt-1 text-[12px] leading-relaxed text-[var(--fin-text)]/90">{hop.plainStory}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--fin-text-muted)]">{plumbing.operationalDetail}</p>

        <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5 text-[10.5px]">
          <button type="button" onClick={() => setPlumbingOpen((o) => !o)} className="flex w-full items-center justify-between gap-2 font-semibold text-amber-300">
            <span className="inline-flex items-center gap-1.5">
              <Landmark className="h-3.5 w-3.5 shrink-0" />
              Behind-the-Scenes Settlement Plumbing
            </span>
            {plumbingOpen ? <ChevronUp className="h-3.5 w-3.5 shrink-0" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0" />}
          </button>
          {plumbingOpen && (
            <div className="mt-1.5 space-y-1 text-[var(--fin-text-muted)]">
              <p><strong className="text-[var(--fin-text)]">Where Accounts Live:</strong> {plumbing.settlementAccountWhere}</p>
              <p><strong className="text-[var(--fin-text)]">How Banks Settle:</strong> {plumbing.howBanksActuallySettle}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1.5 border-t border-[var(--fin-border)] pt-2 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[10px]">
          <div className="flex items-center gap-1 font-semibold uppercase tracking-wide text-emerald-400">
            <Wallet className="h-3 w-3 shrink-0" /> Customer Deposits Now
          </div>
          <div className="mt-0.5 text-[var(--fin-text)]">{plumbing.customerLedgerStatus}</div>
        </div>
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[10px]">
          <div className="flex items-center gap-1 font-semibold uppercase tracking-wide text-sky-400">
            <Building2 className="h-3 w-3 shrink-0" /> Central-Bank / Interbank Now
          </div>
          <div className="mt-0.5 text-[var(--fin-text)]">{plumbing.centralBankMoneyStatus}</div>
        </div>
      </div>
      {compact && onStep && (
        <div className="text-center text-[9.5px] text-[var(--fin-text-muted)]/75">
          Swipe left / right on this card to step hops
        </div>
      )}
    </section>
  );
}
