import { ArrowRight, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import type { StoryEnvelopeSummary } from '../engine/storyEnvelopeExtractor';

interface StoryEnvelopeCardProps {
  summary: StoryEnvelopeSummary;
  technicalBadge: string;
  compact?: boolean;
  onInspectWire: () => void;
}

export function StoryEnvelopeCard({ summary, technicalBadge, compact = false, onInspectWire }: StoryEnvelopeCardProps) {
  return (
    <section className={`flex flex-col justify-between rounded-xl border border-[var(--fin-border)] bg-[var(--fin-surface)] ${compact ? 'p-3' : 'h-full min-h-0 overflow-y-auto p-3.5 [scrollbar-gutter:stable]'}`}>
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--fin-border)] pb-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--fin-text)]">
            <Mail className="h-4 w-4 text-emerald-400" />
            What’s Inside This Digital Envelope
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-medium text-emerald-400">
            Plain English
          </span>
        </div>

        <dl className="space-y-1.5 text-[11.5px]">
          {summary.facts.map((fact) => (
            <div key={fact.key} className="flex items-baseline justify-between gap-3 rounded-md bg-[var(--fin-bg)]/60 px-2.5 py-1.5">
              <dt className="shrink-0 text-[10.5px] font-medium text-[var(--fin-text-muted)]">{fact.label}</dt>
              <dd className={`min-w-0 truncate text-right font-medium ${fact.highlight ? 'text-amber-300' : 'text-[var(--fin-text)]'}`}>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        {(summary.addedHere || summary.keptPrivate) && (
          <div className="mt-2.5 space-y-1.5">
            {summary.addedHere && (
              <div className="flex items-start gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[10.5px] text-sky-300">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span><strong>Added / Stamped Here:</strong> {summary.addedHere}</span>
              </div>
            )}
            {summary.keptPrivate && (
              <div className="flex items-start gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[10.5px] text-amber-300">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span><strong>Kept Private at Border:</strong> {summary.keptPrivate}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex justify-end border-t border-[var(--fin-border)] pt-2">
        <button
          type="button"
          onClick={onInspectWire}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
        >
          Inspect Real Bank Message ({technicalBadge})
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
