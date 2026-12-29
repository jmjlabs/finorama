import { Check, Link2, Moon, RotateCcw, Sun } from 'lucide-react';
import { useState } from 'react';
import type { ResolutionKind } from '../engine/railResolver';
import { COUNTRIES } from '../rails';
import type { CountryCode, RailDefinition } from '../types/rails';
import type { ScenarioDefinition, TransactionInputs } from '../types/simulator';

interface ControlDeckProps {
  scenario: ScenarioDefinition;
  inputs: TransactionInputs;
  options: Record<string, string>;
  theme: 'dark' | 'light';
  countryCode: CountryCode;
  validRails: RailDefinition[];
  activeRail: RailDefinition;
  altFormatLabel?: string;
  resolutionKind: ResolutionKind;
  resolutionNote?: string;
  onChangeCountry: (code: CountryCode) => void;
  onChangeRail: (railId: string) => void;
  onChangeAltFormat: (label?: string) => void;
  onToggleTheme: () => void;
  onChangeInput: <K extends keyof TransactionInputs>(key: K, value: TransactionInputs[K]) => void;
  onChangeOption: (controlId: string, value: string) => void;
  onReset: () => void;
}

export function ControlDeck({
  scenario,
  inputs,
  options,
  theme,
  countryCode,
  validRails,
  activeRail,
  altFormatLabel,
  resolutionKind,
  resolutionNote,
  onChangeCountry,
  onChangeRail,
  onChangeAltFormat,
  onToggleTheme,
  onChangeInput,
  onChangeOption,
  onReset,
}: ControlDeckProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <header className="flex flex-col gap-2 border-b border-[var(--fin-border)] bg-[var(--fin-surface)] px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-400">
              Pillar {scenario.pillar}
            </span>
            <h1 className="truncate text-sm font-semibold text-[var(--fin-text)]">
              #{String(scenario.number).padStart(2, '0')} — {scenario.title}
            </h1>
          </div>
          <p className="truncate text-[11px] text-[var(--fin-text-muted)]">{scenario.ahaConcept}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {scenario.controls.map((control) => {
            const val = options[control.id] ?? control.defaultValue;
            if (control.type === 'toggle') {
              const active = val === 'true';
              return (
                <button
                  key={control.id}
                  type="button"
                  onClick={() => onChangeOption(control.id, active ? 'false' : 'true')}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-400'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                  }`}
                >
                  {control.label}: {active ? 'ON' : 'OFF'}
                </button>
              );
            }
            return (
              <select
                key={control.id}
                value={val}
                onChange={(e) => onChangeOption(control.id, e.target.value)}
                aria-label={control.label}
                className="rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 py-1 text-[11px] font-medium text-[var(--fin-text)] focus:border-indigo-500 focus:outline-none"
              >
                {control.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            );
          })}

          <button type="button" onClick={onReset} className="inline-flex items-center gap-1 rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 py-1 text-[11px] text-[var(--fin-text)]">
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          <button type="button" onClick={handleCopyLink} className="inline-flex items-center gap-1 rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 py-1 text-[11px] text-[var(--fin-text)]">
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Link2 className="h-3 w-3" />}
            {copied ? 'Copied' : 'Share Link'}
          </button>
          <button type="button" onClick={onToggleTheme} className="rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] p-1.5 text-[var(--fin-text)]" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={countryCode}
            onChange={(e) => onChangeCountry(e.target.value as CountryCode)}
            aria-label="Country / Region"
            className="rounded-md border border-indigo-500/40 bg-[var(--fin-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fin-text)] focus:border-indigo-500 focus:outline-none"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.flagEmoji} {c.name}</option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1">
            {validRails.map((rail) => {
              const selected = rail.railId === activeRail.railId;
              return (
                <button
                  key={rail.railId}
                  type="button"
                  onClick={() => onChangeRail(rail.railId)}
                  className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                  }`}
                >
                  {rail.shortLabel}
                </button>
              );
            })}
          </div>

          {activeRail.alternateFormats && activeRail.alternateFormats.length > 0 && (
            <select
              value={altFormatLabel ?? activeRail.alternateFormats[0].label}
              onChange={(e) => onChangeAltFormat(e.target.value)}
              aria-label="Active Format"
              className="rounded-md border border-amber-500/40 bg-[var(--fin-bg)] px-2 py-0.5 text-[10.5px] font-medium text-amber-400 focus:outline-none"
            >
              {activeRail.alternateFormats.map((fmt) => (
                <option key={fmt.label} value={fmt.label}>{fmt.label}</option>
              ))}
            </select>
          )}

          {resolutionNote && (resolutionKind === 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT' || resolutionKind === 'FALLBACK_GLOBAL_ISO') && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] ${
                resolutionKind === 'FALLBACK_GLOBAL_ISO'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                  : 'border-sky-500/40 bg-sky-500/10 text-sky-400'
              }`}
            >
              {resolutionNote}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">
            Sender
            <input type="text" value={inputs.senderName} onChange={(e) => onChangeInput('senderName', e.target.value)} className="w-24 rounded border border-[var(--fin-border)] bg-[var(--fin-bg)] px-1.5 py-0.5 text-[var(--fin-text)]" />
          </label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">
            Receiver
            <input type="text" value={inputs.receiverName} onChange={(e) => onChangeInput('receiverName', e.target.value)} className="w-24 rounded border border-[var(--fin-border)] bg-[var(--fin-bg)] px-1.5 py-0.5 text-[var(--fin-text)]" />
          </label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">
            Amt
            <input type="number" min="1" step="0.5" value={inputs.amount} onChange={(e) => onChangeInput('amount', Math.max(0.01, Number(e.target.value) || 0))} className="w-20 rounded border border-[var(--fin-border)] bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[var(--fin-text)]" />
          </label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">
            CCY
            <input type="text" maxLength={3} value={inputs.currency} onChange={(e) => onChangeInput('currency', e.target.value.toUpperCase())} className="w-11 rounded border border-[var(--fin-border)] bg-[var(--fin-bg)] px-1 py-0.5 font-mono text-[var(--fin-text)]" />
          </label>
        </div>
      </div>
    </header>
  );
}
