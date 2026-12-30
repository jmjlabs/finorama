import { ArrowLeft, ArrowRight } from 'lucide-react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { StoryEnvelopeSummary } from '../engine/storyEnvelopeExtractor';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';
import { StoryEnvelopeCard } from './StoryEnvelopeCard';

interface StoryDockPanelProps {
  actors?: ActorNode[];
  hop: TransactionHop;
  schema: MessageSchemaDef;
  hopIndex: number;
  hopCount: number;
  envelopeSummary: StoryEnvelopeSummary;
  onStep: (delta: number) => void;
  onDecodeTerm: (code: string) => void;
  onInspectWire: () => void;
}

export function StoryDockPanel({
  actors, hop, schema, hopIndex, hopCount, envelopeSummary, onStep, onDecodeTerm, onInspectWire,
}: StoryDockPanelProps) {
  const label = deriveHopLaymanLabel(hop, schema, actors);

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3 border-t border-[var(--fin-border)] bg-[var(--fin-bg)] p-3 md:grid-cols-2">
      <section className="flex flex-col justify-between rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)] p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
              Step {hopIndex + 1} of {hopCount} · {hop.elapsedTime}
            </span>
            <button
              type="button"
              onClick={() => onDecodeTerm(schema.formatId)}
              className="rounded border border-indigo-500/30 bg-[var(--fin-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-400 hover:bg-indigo-500/15"
              title="Click to decode this format"
            >
              {label.technicalBadge}
            </button>
          </div>

          <h2 className="mt-2.5 text-base font-bold tracking-tight text-[var(--fin-text)]">
            {label.actionTitle}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--fin-text-muted)]">
            {hop.plainStory}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--fin-border)] pt-3">
          <button
            type="button"
            onClick={() => onStep(-1)}
            disabled={hopIndex <= 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--fin-text)] transition hover:border-indigo-500/50 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Previous
          </button>
          <span className="font-mono text-[10.5px] text-[var(--fin-text-muted)]">
            Press <kbd className="rounded border border-[var(--fin-border)] bg-[var(--fin-bg)] px-1">T</kbd> for Wire Code
          </span>
          <button
            type="button"
            onClick={() => onStep(1)}
            disabled={hopIndex >= hopCount - 1}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-40"
          >
            {hopIndex >= hopCount - 1 ? 'Completed' : 'Next Step'}
            {hopIndex < hopCount - 1 && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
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
