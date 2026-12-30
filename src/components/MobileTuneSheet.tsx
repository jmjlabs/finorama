import { Check, Link2, Moon, RotateCcw, Sun, X } from 'lucide-react';
import type { RailDefinition } from '../types/rails';
import type { ScenarioDefinition, TransactionInputs } from '../types/simulator';
import type { ReadingDepth } from './ControlDeck';

interface MobileTuneSheetProps {
  scenario: ScenarioDefinition;
  activeRail: RailDefinition;
  altFormatLabel?: string;
  inputs: TransactionInputs;
  options: Record<string, string>;
  theme: 'dark' | 'light';
  readingDepth: ReadingDepth;
  copied: boolean;
  onClose: () => void;
  onChangeReadingDepth: (depth: ReadingDepth) => void;
  onChangeAltFormat: (label?: string) => void;
  onChangeInput: <K extends keyof TransactionInputs>(key: K, value: TransactionInputs[K]) => void;
  onChangeOption: (controlId: string, value: string) => void;
  onCopyLink: () => void;
  onToggleTheme: () => void;
  onReset: () => void;
}

export function MobileTuneSheet({
  scenario, activeRail, altFormatLabel, inputs, options, theme, readingDepth, copied,
  onClose, onChangeReadingDepth, onChangeAltFormat, onChangeInput, onChangeOption, onCopyLink, onToggleTheme, onReset,
}: MobileTuneSheetProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-slate-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl border-t border-[var(--fin-border)] bg-[var(--fin-surface)] p-4 safe-area-pb" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between border-b border-[var(--fin-border)] pb-2">
          <span className="text-sm font-semibold text-[var(--fin-text)]">Tune Scenario &amp; Display</span>
          <button type="button" onClick={onClose} className="rounded p-1.5 text-[var(--fin-text-muted)]" aria-label="Close tune sheet">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">Reading Mode</div>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--fin-bg)] p-1">
              <button type="button" onClick={() => onChangeReadingDepth('simple')} className={`min-h-10 rounded-md font-medium ${readingDepth === 'simple' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>📖 Story View</button>
              <button type="button" onClick={() => onChangeReadingDepth('technical')} className={`min-h-10 rounded-md font-medium ${readingDepth === 'technical' ? 'bg-emerald-500 text-slate-950' : 'text-[var(--fin-text-muted)]'}`}>{'</>'} Technical Wire</button>
            </div>
          </div>

          {activeRail.alternateFormats && activeRail.alternateFormats.length > 0 && (
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">Format / Era</span>
              <select value={altFormatLabel ?? activeRail.alternateFormats[0].label} onChange={(e) => onChangeAltFormat(e.target.value)} className="min-h-10 w-full rounded-lg border border-amber-500/40 bg-[var(--fin-bg)] px-2.5 text-amber-400">
                {activeRail.alternateFormats.map((f) => <option key={f.label} value={f.label}>{f.label}</option>)}
              </select>
            </label>
          )}

          {scenario.controls.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">What-If Faults &amp; Options</div>
              {scenario.controls.map((c) => {
                const val = options[c.id] ?? c.defaultValue;
                return c.type === 'toggle' ? (
                  <button key={c.id} type="button" onClick={() => onChangeOption(c.id, val === 'true' ? 'false' : 'true')} className={`flex min-h-10 w-full items-center justify-between rounded-lg border px-3 font-medium ${val === 'true' ? 'border-amber-500/60 bg-amber-500/15 text-amber-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>
                    <span>{c.label}</span><span>{val === 'true' ? 'ON' : 'OFF'}</span>
                  </button>
                ) : (
                  <label key={c.id} className="block">
                    <span className="mb-1 block text-[11px] text-[var(--fin-text-muted)]">{c.label}</span>
                    <select value={val} onChange={(e) => onChangeOption(c.id, e.target.value)} className="min-h-10 w-full rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2.5 text-[var(--fin-text)]">
                      {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </label>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <label className="block"><span className="text-[10px] text-[var(--fin-text-muted)]">Sender</span><input type="text" value={inputs.senderName} onChange={(e) => onChangeInput('senderName', e.target.value)} className="mt-0.5 min-h-10 w-full rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 text-[var(--fin-text)]" /></label>
            <label className="block"><span className="text-[10px] text-[var(--fin-text-muted)]">Receiver</span><input type="text" value={inputs.receiverName} onChange={(e) => onChangeInput('receiverName', e.target.value)} className="mt-0.5 min-h-10 w-full rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 text-[var(--fin-text)]" /></label>
            <label className="block"><span className="text-[10px] text-[var(--fin-text-muted)]">Amount</span><input type="number" min="1" step="0.5" value={inputs.amount} onChange={(e) => onChangeInput('amount', Math.max(0.01, Number(e.target.value) || 0))} className="mt-0.5 min-h-10 w-full rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 font-mono text-[var(--fin-text)]" /></label>
            <label className="block"><span className="text-[10px] text-[var(--fin-text-muted)]">Currency</span><input type="text" maxLength={3} value={inputs.currency} onChange={(e) => onChangeInput('currency', e.target.value.toUpperCase())} className="mt-0.5 min-h-10 w-full rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 font-mono text-[var(--fin-text)]" /></label>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <button type="button" onClick={onCopyLink} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] font-medium">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Link2 className="h-3.5 w-3.5" />}{copied ? 'Copied' : 'Share'}
            </button>
            <button type="button" onClick={onToggleTheme} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] font-medium">
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}{theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button type="button" onClick={() => { onReset(); onClose(); }} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] font-medium">
              <RotateCcw className="h-3.5 w-3.5" />Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
