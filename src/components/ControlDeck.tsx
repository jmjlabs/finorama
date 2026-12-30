import { Check, ChevronDown, ChevronUp, Link2, Menu, Moon, RotateCcw, SlidersHorizontal, Sun, Zap } from 'lucide-react';
import { useState } from 'react';
import { COUNTRIES } from '../rails';
import type { CountryCode, RailDefinition } from '../types/rails';
import type { ScenarioDefinition, TransactionInputs } from '../types/simulator';
import { MobileControlBar } from './MobileControlBar';

export type ReadingDepth = 'simple' | 'technical';

const SHORT_COUNTRY_LABEL: Record<string, string> = {
  GLOBAL: 'Global',
  IN: 'India',
  US: 'US',
  EU: 'Eurozone',
  GB: 'UK',
  BR: 'Brazil',
};

const ECOSYSTEM_ORDER = ['GLOBAL', 'IN', 'US', 'EU', 'GB', 'BR'];

interface ControlDeckProps {
  isMobile?: boolean;
  scenario: ScenarioDefinition;
  displayTitle: string;
  inputs: TransactionInputs;
  options: Record<string, string>;
  inputsEdited: boolean;
  theme: 'dark' | 'light';
  readingDepth: ReadingDepth;
  countryCode: CountryCode;
  ecosystemRails: RailDefinition[];
  activeRail: RailDefinition;
  altFormatLabel?: string;
  onToggleDrawer: () => void;
  onChangeReadingDepth: (depth: ReadingDepth) => void;
  onChangeCountry: (code: CountryCode) => void;
  onChangeRail: (railId: string) => void;
  onChangeAltFormat: (label?: string) => void;
  onToggleTheme: () => void;
  onChangeInput: <K extends keyof TransactionInputs>(key: K, value: TransactionInputs[K]) => void;
  onChangeOption: (controlId: string, value: string) => void;
  onReset: () => void;
}

export function ControlDeck({
  isMobile = false,
  scenario,
  displayTitle,
  inputs,
  options,
  inputsEdited,
  theme,
  readingDepth,
  countryCode,
  ecosystemRails,
  activeRail,
  altFormatLabel,
  onToggleDrawer,
  onChangeReadingDepth,
  onChangeCountry,
  onChangeRail,
  onChangeAltFormat,
  onToggleTheme,
  onChangeInput,
  onChangeOption,
  onReset,
}: ControlDeckProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [tuneOpen, setTuneOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const orderedCountries = ECOSYSTEM_ORDER
    .map((code) => COUNTRIES.find((c) => c.code === code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const activeCountry = orderedCountries.find((c) => c.code === countryCode) ?? orderedCountries[0];

  const nonDefaultOpts = scenario.controls.filter(
    (c) => (options[c.id] ?? c.defaultValue) !== c.defaultValue
  ).length;
  const activeWhatIfCount = nonDefaultOpts + (inputsEdited ? 1 : 0);

  const handleCopyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  if (isMobile) {
    return (
      <MobileControlBar
        scenario={scenario} displayTitle={displayTitle} countryCode={countryCode} orderedCountries={orderedCountries}
        activeCountry={activeCountry} ecosystemRails={ecosystemRails} activeRail={activeRail} altFormatLabel={altFormatLabel}
        inputs={inputs} options={options} theme={theme} readingDepth={readingDepth} copied={copied}
        activeWhatIfCount={activeWhatIfCount} tuneOpen={tuneOpen} onSetTuneOpen={setTuneOpen}
        onToggleDrawer={onToggleDrawer} onChangeCountry={onChangeCountry} onChangeRail={onChangeRail}
        onChangeReadingDepth={onChangeReadingDepth} onChangeAltFormat={onChangeAltFormat}
        onChangeInput={onChangeInput} onChangeOption={onChangeOption} onCopyLink={handleCopyLink}
        onToggleTheme={onToggleTheme} onReset={onReset}
      />
    );
  }

  return (
    <header className="border-b border-[var(--fin-border)] bg-[var(--fin-surface)] px-3 py-2">
      {/* Row 1 — Primary Bar: Active Path · Level 1 Ecosystems · Mode · Theme/Share */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDrawer}
            className="inline-flex max-w-[300px] items-center gap-1.5 rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--fin-text)] hover:border-indigo-500/60"
            title="Open Ecosystem / Rail / Scenario navigator"
          >
            <Menu className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
            <span className="truncate">
              {activeCountry?.flagEmoji} {activeRail.shortLabel} · #{String(scenario.number).padStart(2, '0')} {displayTitle}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Payment Ecosystems">
            {orderedCountries.map((c) => {
              const selected = c.code === countryCode;
              return (
                <button
                  key={c.code}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeCountry(c.code)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                  }`}
                >
                  {c.flagEmoji} {SHORT_COUNTRY_LABEL[c.code] ?? c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex rounded-full border border-indigo-500/40 bg-[var(--fin-bg)] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => onChangeReadingDepth('simple')}
              className={`rounded-full px-3 py-1 transition ${readingDepth === 'simple' ? 'bg-indigo-500 text-white shadow-sm' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}
            >
              📖 Story View
            </button>
            <button
              type="button"
              onClick={() => onChangeReadingDepth('technical')}
              className={`rounded-full px-3 py-1 transition ${readingDepth === 'technical' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}
            >
              {'</>'} Technical Wire
            </button>
          </div>
          <button type="button" onClick={handleCopyLink} className="inline-flex items-center gap-1 rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 py-1 text-[10.5px] text-[var(--fin-text)]">
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Link2 className="h-3 w-3" />}{copied ? 'Copied' : 'Share'}
          </button>
          <button type="button" onClick={onToggleTheme} className="rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] p-1.5 text-[var(--fin-text)]" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 2 — Level 2 Rail Pills + Alternate Format + Collapsible Customize Trigger */}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Payment Rails">
          {ecosystemRails.map((rail) => {
            const selected = rail.railId === activeRail.railId;
            return (
              <button
                key={rail.railId}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChangeRail(rail.railId)}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                  selected
                    ? 'border-emerald-500/80 bg-emerald-500/20 text-emerald-300'
                    : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'
                }`}
              >
                {rail.shortLabel} <span className="opacity-70">· {rail.speedBadge}</span>
              </button>
            );
          })}

          {activeRail.alternateFormats && activeRail.alternateFormats.length > 0 && (
            <select
              value={altFormatLabel ?? activeRail.alternateFormats[0].label}
              onChange={(e) => onChangeAltFormat(e.target.value)}
              aria-label="Active Format"
              className="ml-1 rounded-full border border-amber-500/40 bg-[var(--fin-bg)] px-2.5 py-0.5 text-[10px] font-medium text-amber-400 focus:outline-none"
            >
              {activeRail.alternateFormats.map((fmt) => (
                <option key={fmt.label} value={fmt.label}>{fmt.label}</option>
              ))}
            </select>
          )}
        </div>

        <button type="button" onClick={() => setCustomizeOpen((o) => !o)} className="inline-flex items-center gap-1 rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2.5 py-0.5 text-[10.5px] font-medium text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]">
          <SlidersHorizontal className="h-3 w-3" /> Customize Parties, Amount &amp; Faults <Zap className="h-3 w-3 text-amber-400" />
          {activeWhatIfCount > 0 && <span className="rounded-full bg-amber-500/20 px-1.5 text-[9.5px] font-semibold text-amber-400">{activeWhatIfCount}</span>}
          {customizeOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {customizeOpen && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] p-2 text-[11px]">
          {scenario.controls.map((control) => {
            const val = options[control.id] ?? control.defaultValue;
            return control.type === 'toggle' ? (
              <button
                key={control.id}
                type="button"
                onClick={() => onChangeOption(control.id, val === 'true' ? 'false' : 'true')}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${val === 'true' ? 'border-amber-500/60 bg-amber-500/15 text-amber-400' : 'border-[var(--fin-border)] text-[var(--fin-text-muted)]'}`}
              >
                {control.label}: {val === 'true' ? 'ON' : 'OFF'}
              </button>
            ) : (
              <select key={control.id} value={val} onChange={(e) => onChangeOption(control.id, e.target.value)} aria-label={control.label} className="rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-2 py-0.5 text-[10.5px] text-[var(--fin-text)]">
                {control.options?.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            );
          })}
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">Sender <input type="text" value={inputs.senderName} onChange={(e) => onChangeInput('senderName', e.target.value)} className="w-24 rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-1.5 py-0.5 text-[var(--fin-text)]" /></label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">Receiver <input type="text" value={inputs.receiverName} onChange={(e) => onChangeInput('receiverName', e.target.value)} className="w-24 rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-1.5 py-0.5 text-[var(--fin-text)]" /></label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">Amt <input type="number" min="1" step="0.5" value={inputs.amount} onChange={(e) => onChangeInput('amount', Math.max(0.01, Number(e.target.value) || 0))} className="w-20 rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-1.5 py-0.5 font-mono text-[var(--fin-text)]" /></label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">CCY <input type="text" maxLength={3} value={inputs.currency} onChange={(e) => onChangeInput('currency', e.target.value.toUpperCase())} className="w-11 rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-1 py-0.5 font-mono text-[var(--fin-text)]" /></label>
          <label className="flex items-center gap-1 text-[var(--fin-text-muted)]">Note <input type="text" value={inputs.remittanceNote} onChange={(e) => onChangeInput('remittanceNote', e.target.value)} className="w-32 rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-1.5 py-0.5 text-[var(--fin-text)]" /></label>
          <button type="button" onClick={onReset} className="ml-auto inline-flex items-center gap-1 rounded border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 py-0.5 text-[10.5px] text-[var(--fin-text)]">
            <RotateCcw className="h-3 w-3" /> Reset Default
          </button>
        </div>
      )}
    </header>
  );
}
