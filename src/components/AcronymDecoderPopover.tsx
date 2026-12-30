import { BookOpen, X } from 'lucide-react';
import { AGENT_VS_APP_CHEATSHEET, decodeTerm } from '../engine/laymanDecorator';

const QUICK_TERMS = ['pain', 'pacs', 'camt', 'acmt', 'iso8583', 'sfms', 'upi', 'bacs', 'DbtrAgt', 'InstgAgt', 'UETR', 'Nostro'];

interface AcronymDecoderPopoverProps {
  term: string;
  onClose: () => void;
  onSelectTerm: (term: string) => void;
}

export function AcronymDecoderPopover({ term, onClose, onSelectTerm }: AcronymDecoderPopoverProps) {
  const entry = decodeTerm(term);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Payment Jargon & Acronym Decoder"
    >
      <div
        className="fixed inset-x-3 bottom-20 z-50 max-h-[68dvh] overflow-y-auto rounded-2xl border border-[var(--fin-border)] bg-[var(--fin-surface)] p-4 text-[var(--fin-text)] shadow-2xl sm:static sm:inset-auto sm:max-h-[85dvh] sm:w-full sm:max-w-lg sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--fin-border)] pb-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-semibold">Payment Jargon &amp; Acronym Decoder</h3>
            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] text-indigo-400">
              {entry.category}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-9 min-w-9 items-center justify-center rounded-lg p-1 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)]"
            aria-label="Close decoder"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 rounded-lg border border-indigo-500/30 bg-indigo-500/5 p-3">
          <div className="font-mono text-lg tracking-tight">
            {entry.syllables.map((s, idx) => (
              <span
                key={idx}
                className={
                  s.highlight
                    ? 'rounded bg-indigo-500/25 px-0.5 font-bold text-indigo-300'
                    : 'text-[var(--fin-text-muted)]'
                }
              >
                {s.text}
              </span>
            ))}
          </div>
          <div className="mt-1 text-xs font-semibold text-[var(--fin-text)]">{entry.plainTitle}</div>
          <p className="mt-1 text-xs text-[var(--fin-text-muted)]">“{entry.oneLineHook}”</p>
          <div className="mt-2 inline-flex items-center gap-1 rounded bg-[var(--fin-bg)] px-2 py-0.5 font-mono text-[10px] text-emerald-400">
            Direction: {entry.whoTalksToWhom}
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">
            Jump to Common Codes
          </div>
          <div className="flex flex-wrap gap-1">
            {QUICK_TERMS.map((t) => {
              const active = decodeTerm(t).key === entry.key;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectTerm(t)}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 border-t border-[var(--fin-border)] pt-3">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">
            Agent vs. App Cheat-Sheet (Who Actually Moves Money?)
          </div>
          <div className="space-y-1.5">
            {AGENT_VS_APP_CHEATSHEET.map((item) => (
              <div key={item.tag} className="rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2.5 py-1.5 text-[11px]">
                <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-400">
                  {item.tag}
                </span>{' '}
                <strong className="text-[var(--fin-text)]">{item.title}</strong>
                <p className="mt-0.5 text-[10.5px] text-[var(--fin-text-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
