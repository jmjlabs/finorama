import { Menu, Zap } from 'lucide-react';
import type { CountryCode, CountryProfile, RailDefinition } from '../types/rails';
import type { ScenarioDefinition, TransactionInputs } from '../types/simulator';
import type { ReadingDepth } from './ControlDeck';
import { MobileTuneSheet } from './MobileTuneSheet';

interface MobileControlBarProps {
  scenario: ScenarioDefinition;
  displayTitle: string;
  countryCode: CountryCode;
  orderedCountries: CountryProfile[];
  activeCountry: CountryProfile;
  compatibleRails: RailDefinition[];
  otherDomainRails: RailDefinition[];
  activeRail: RailDefinition;
  altFormatLabel?: string;
  inputs: TransactionInputs;
  options: Record<string, string>;
  theme: 'dark' | 'light';
  readingDepth: ReadingDepth;
  copied: boolean;
  activeWhatIfCount: number;
  tuneOpen: boolean;
  onSetTuneOpen: (open: boolean) => void;
  onToggleDrawer: () => void;
  onChangeCountry: (code: CountryCode) => void;
  onChangeRail: (railId: string) => void;
  onChangeReadingDepth: (depth: ReadingDepth) => void;
  onChangeAltFormat: (label?: string) => void;
  onChangeInput: <K extends keyof TransactionInputs>(key: K, value: TransactionInputs[K]) => void;
  onChangeOption: (controlId: string, value: string) => void;
  onCopyLink: () => void;
  onToggleTheme: () => void;
  onReset: () => void;
}

export function MobileControlBar(props: MobileControlBarProps) {
  const {
    scenario, displayTitle, countryCode, orderedCountries, activeCountry, compatibleRails, otherDomainRails,
    activeRail, readingDepth, activeWhatIfCount, tuneOpen, onSetTuneOpen, onToggleDrawer, onChangeCountry, onChangeRail, onChangeReadingDepth,
  } = props;

  return (
    <header className="border-b border-[var(--fin-border)] bg-[var(--fin-surface)] px-2 py-1.5">
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={onToggleDrawer} className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 text-[11px] font-semibold text-[var(--fin-text)]" aria-label="Open flows">
          <Menu className="h-4 w-4 text-indigo-400" />
        </button>
        <button type="button" onClick={onToggleDrawer} className="min-h-10 min-w-0 flex-1 truncate rounded-lg border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 text-left text-[10.5px] font-semibold text-[var(--fin-text)]">
          {activeCountry?.flagEmoji} {activeRail.shortLabel} · #{String(scenario.number).padStart(2, '0')} {displayTitle}
        </button>
        <div className="flex shrink-0 rounded-full border border-indigo-500/40 bg-[var(--fin-bg)] p-0.5 text-[10px] font-semibold">
          <button type="button" onClick={() => onChangeReadingDepth('simple')} className={`min-h-8 rounded-full px-2 ${readingDepth === 'simple' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>📖</button>
          <button type="button" onClick={() => onChangeReadingDepth('technical')} className={`min-h-8 rounded-full px-2 ${readingDepth === 'technical' ? 'bg-emerald-500 text-slate-950' : 'text-[var(--fin-text-muted)]'}`}>{'</>'}</button>
        </div>
        <button type="button" onClick={() => onSetTuneOpen(true)} className="relative inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 text-[10.5px] font-semibold text-amber-300">
          <Zap className="h-3.5 w-3.5" /> Tune
          {activeWhatIfCount > 0 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[var(--fin-surface)]" />}
        </button>
      </div>
      <div className="no-scrollbar mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {orderedCountries.map((c) => (
          <button key={c.code} type="button" onClick={() => onChangeCountry(c.code)} className={`min-h-9 shrink-0 rounded-full border px-2.5 text-xs font-medium ${c.code === countryCode ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>
            {c.flagEmoji}
          </button>
        ))}
        <span className="h-5 w-px shrink-0 bg-[var(--fin-border)]" />
        {compatibleRails.map((rail) => (
          <button key={rail.railId} type="button" onClick={() => onChangeRail(rail.railId)} className={`min-h-9 shrink-0 rounded-full border px-2.5 text-[11px] font-semibold ${rail.railId === activeRail.railId ? 'border-emerald-500/80 bg-emerald-500/20 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>
            {rail.shortLabel}
          </button>
        ))}
        {otherDomainRails.map((rail) => (
          <button key={rail.railId} type="button" onClick={() => onChangeRail(rail.railId)} className="min-h-9 shrink-0 rounded-full border border-dashed border-[var(--fin-border)] bg-[var(--fin-bg)]/60 px-2.5 text-[10.5px] font-medium text-[var(--fin-text-muted)]">
            {rail.shortLabel} ↗
          </button>
        ))}
      </div>
      {tuneOpen && (
        <MobileTuneSheet
          scenario={scenario} activeRail={activeRail} altFormatLabel={props.altFormatLabel}
          inputs={props.inputs} options={props.options} theme={props.theme} readingDepth={readingDepth} copied={props.copied}
          onClose={() => onSetTuneOpen(false)} onChangeReadingDepth={onChangeReadingDepth}
          onChangeAltFormat={props.onChangeAltFormat} onChangeInput={props.onChangeInput} onChangeOption={props.onChangeOption}
          onCopyLink={props.onCopyLink} onToggleTheme={props.onToggleTheme} onReset={props.onReset}
        />
      )}
    </header>
  );
}
