import { Building2, Landmark, Wallet } from 'lucide-react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { HopPlumbingDetails } from '../engine/settlementPlumbingResolver';
import type { StoryEnvelopeSummary } from '../engine/storyEnvelopeExtractor';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';
import { StoryEnvelopeCard } from './StoryEnvelopeCard';

interface StoryDockPanelProps {
  actors?: ActorNode[];
  hop: TransactionHop;
  schema: MessageSchemaDef;
  hopIndex: number;
  hopCount: number;
  plumbing: HopPlumbingDetails;
  envelopeSummary: StoryEnvelopeSummary;
  onDecodeTerm: (code: string) => void;
  onInspectWire: () => void;
}

export function StoryDockPanel({
  actors, hop, schema, hopIndex, hopCount, plumbing, envelopeSummary, onDecodeTerm, onInspectWire,
}: StoryDockPanelProps) {
  const label = deriveHopLaymanLabel(hop, schema, actors);

  return (
    <div className="grid h-[256px] shrink-0 grid-cols-1 gap-3 border-t border-[var(--fin-border)] bg-[var(--fin-bg)] p-3 md:grid-cols-2 xl:h-[272px]">
      <section className="flex h-full min-h-0 flex-col justify-between gap-2.5 overflow-y-auto rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)] p-3.5 [scrollbar-gutter:stable]">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
              Step {hopIndex + 1} of {hopCount} · {hop.elapsedTime}
            </span>
            <button
              type="button"
              onClick={() => onDecodeTerm(schema.formatId)}
              className="rounded border border-indigo-500/30 bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-400 hover:bg-indigo-500/15"
              title="Click to decode this format"
            >
              {label.technicalBadge}
            </button>
          </div>

          <h2 className="mt-2 text-[15px] font-bold tracking-tight text-[var(--fin-text)]">
            {label.actionTitle}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--fin-text)]/90">
            {hop.plainStory}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--fin-text-muted)]">
            {plumbing.operationalDetail}
          </p>

          <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5 text-[10.5px]">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
              <Landmark className="h-3.5 w-3.5" />
              Behind-the-Scenes Settlement Plumbing
            </div>
            <div className="space-y-1 text-[var(--fin-text-muted)]">
              <p><strong className="text-[var(--fin-text)]">Where Accounts Live:</strong> {plumbing.settlementAccountWhere}</p>
              <p><strong className="text-[var(--fin-text)]">How Banks Settle:</strong> {plumbing.howBanksActuallySettle}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-1.5 border-t border-[var(--fin-border)] pt-2 sm:grid-cols-2">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[10px]">
            <div className="flex items-center gap-1 font-semibold uppercase tracking-wide text-emerald-400">
              <Wallet className="h-3 w-3" /> Customer Deposits Now
            </div>
            <div className="mt-0.5 text-[var(--fin-text)]">{plumbing.customerLedgerStatus}</div>
          </div>
          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[10px]">
            <div className="flex items-center gap-1 font-semibold uppercase tracking-wide text-sky-400">
              <Building2 className="h-3 w-3" /> Central-Bank / Interbank Now
            </div>
            <div className="mt-0.5 text-[var(--fin-text)]">{plumbing.centralBankMoneyStatus}</div>
          </div>
        </div>
      </section>

      <StoryEnvelopeCard
        summary={envelopeSummary}
        technicalBadge={label.technicalBadge}
        onInspectWire={onInspectWire}
      />
    </div>
  );
}
