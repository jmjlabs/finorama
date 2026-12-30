import { Check, ChevronDown, ChevronUp, Link2, Menu, Moon, RotateCcw, Sun, Zap } from 'lucide-react';
import { useState } from 'react';
import { COUNTRIES } from '../rails';
import type { CountryCode, RailDefinition } from '../types/rails';
import type { ScenarioDefinition, TransactionInputs } from '../types/simulator';
import { MobileControlBar } from './MobileControlBar';

export type ReadingDepth = 'simple' | 'technical';

const ECOSYSTEM_ORDER = ['GLOBAL', 'IN', 'US', 'EU', 'GB', 'BR'];
const SHORT_COUNTRY: Record<string, string> = { GLOBAL: 'Global', IN: 'India', US: 'US', EU: 'Eurozone', GB: 'UK', BR: 'Brazil' };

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
  compatibleRails?: RailDefinition[];
  otherDomainRails?: RailDefinition[];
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
  isMobile = false, scenario, displayTitle, inputs, options, inputsEdited, theme, readingDepth,
  countryCode, ecosystemRails, compatibleRails, otherDomainRails, activeRail, altFormatLabel, onToggleDrawer, onChangeReadingDepth,
  onChangeCountry, onChangeRail, onChangeAltFormat, onToggleTheme, onChangeInput, onChangeOption, onReset,
}: ControlDeckProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [tuneOpen, setTuneOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const orderedCountries = ECOSYSTEM_ORDER.map((code) => COUNTRIES.find((c) => c.code === code)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const activeCountry = orderedCountries.find((c) => c.code === countryCode) ?? orderedCountries[0];
  const activeWhatIfCount = scenario.controls.filter((c) => (options[c.id] ?? c.defaultValue) !== c.defaultValue).length + (inputsEdited ? 1 : 0);

  const handleCopyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  if (isMobile) {
    return (
      <MobileControlBar
        scenario={scenario} displayTitle={displayTitle} countryCode={countryCode} orderedCountries={orderedCountries}
        activeCountry={activeCountry}
        compatibleRails={compatibleRails ?? ecosystemRails}
        otherDomainRails={otherDomainRails ?? []}
        activeRail={activeRail} altFormatLabel={altFormatLabel}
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
    <header className="shrink-0 border-b border-[var(--fin-border)] bg-[var(--fin-surface)] px-3 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" onClick={onToggleDrawer} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] text-[var(--fin-text)] hover:border-indigo-500/60" title="Toggle Explorer Sidebar" aria-label="Toggle Explorer Sidebar">
            <Menu className="h-4 w-4 text-indigo-400" />
          </button>
          <button type="button" onClick={onToggleDrawer} className="min-w-0 truncate rounded-md px-1.5 py-1 text-left text-xs font-semibold text-[var(--fin-text)] hover:bg-[var(--fin-surface-2)]" title="Click to open Ecosystem / Rail / Scenario explorer">
            <span className="text-[var(--fin-text-muted)]">{activeCountry?.flagEmoji} {SHORT_COUNTRY[countryCode] ?? activeCountry?.name}</span>
            <span className="mx-1.5 text-[var(--fin-text-muted)]/60">/</span>
            <span className="text-emerald-400">{activeRail.shortLabel}</span>
            <span className="mx-1.5 text-[var(--fin-text-muted)]/60">/</span>
            <span>#{String(scenario.number).padStart(2, '0')} {displayTitle}</span>
          </button>
          {activeRail.alternateFormats && activeRail.alternateFormats.length > 1 && (
            <select value={altFormatLabel ?? activeRail.alternateFormats[0].label} onChange={(e) => onChangeAltFormat(e.target.value)} aria-label="Format Era" className="shrink-0 rounded-full border border-amber-500/40 bg-[var(--fin-bg)] px-2.5 py-0.5 text-[10px] font-medium text-amber-400 focus:outline-none">
              {activeRail.alternateFormats.map((fmt) => <option key={fmt.label} value={fmt.label}>{fmt.label}</option>)}
            </select>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={() => setCustomizeOpen((o) => !o)} className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-medium transition ${customizeOpen || activeWhatIfCount > 0 ? 'border-amber-500/50 bg-amber-500/10 text-amber-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            <Zap className="h-3 w-3 text-amber-400" />
            Customize &amp; Faults
            {activeWhatIfCount > 0 && <span className="rounded-full bg-amber-500/25 px-1.5 text-[9.5px] font-semibold text-amber-300">{activeWhatIfCount}</span>}
            {customizeOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          <div className="flex rounded-full border border-indigo-500/40 bg-[var(--fin-bg)] p-0.5 text-[10.5px] font-semibold">
            <button type="button" onClick={() => onChangeReadingDepth('simple')} className={`rounded-full px-2.5 py-0.5 transition ${readingDepth === 'simple' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>📖 Story View</button>
            <button type="button" onClick={() => onChangeReadingDepth('technical')} className={`rounded-full px-2.5 py-0.5 transition ${readingDepth === 'technical' ? 'bg-emerald-500 text-slate-950' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>{'</>'} Technical Wire</button>
          </div>

          <button type="button" onClick={handleCopyLink} className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 text-[10.5px] text-[var(--fin-text)]">
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Link2 className="h-3 w-3" />}{copied ? 'Copied' : 'Share'}
          </button>
          <button type="button" onClick={onToggleTheme} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--fin-border)] bg-[var(--fin-surface-2)] text-[var(--fin-text)]" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {customizeOpen && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] p-2 text-[11px]">
          {scenario.controls.map((control) => {
            const val = options[control.id] ?? control.defaultValue;
            return control.type === 'toggle' ? (
              <button key={control.id} type="button" onClick={() => onChangeOption(control.id, val === 'true' ? 'false' : 'true')} className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${val === 'true' ? 'border-amber-500/60 bg-amber-500/15 text-amber-400' : 'border-[var(--fin-border)] text-[var(--fin-text-muted)]'}`}>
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
