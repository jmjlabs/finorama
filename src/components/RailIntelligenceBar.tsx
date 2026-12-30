import { ArrowRight, ChevronDown, ChevronUp, Globe, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ComparisonRailEntry, OtherDomainRailEntry } from '../engine/ecosystemNavigator';
import type { CountryCode, RailDefinition } from '../types/rails';

interface RailIntelligenceBarProps {
  isMobile?: boolean;
  countryCode: CountryCode;
  countryName: string;
  scenarioNumber: number;
  rail: RailDefinition;
  railMechanicsSubtitle?: string;
  compatibleRails: RailDefinition[];
  otherDomainRails: OtherDomainRailEntry[];
  otherEcosystemComparisons: ComparisonRailEntry[];
  pendingSwitch: OtherDomainRailEntry | null;
  onSelectCompatibleRail: (railId: string) => void;
  onRequestOtherDomainRail: (entry: OtherDomainRailEntry) => void;
  onConfirmOtherDomainSwitch: (entry: OtherDomainRailEntry) => void;
  onDismissPendingSwitch: () => void;
  onJumpToComparison: (country: CountryCode, railId: string) => void;
}

const DELTA_STYLE: Record<string, string> = {
  FORMAT_SWAP: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30',
  FIELD_PROMOTED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  FIELD_LOCKED: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  FIELD_FORBIDDEN: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  ENVELOPE_CHANGE: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
};

export function RailIntelligenceBar({
  isMobile = false, countryName, scenarioNumber, rail, railMechanicsSubtitle,
  compatibleRails, otherDomainRails, otherEcosystemComparisons, pendingSwitch,
  onSelectCompatibleRail, onRequestOtherDomainRail, onConfirmOtherDomainSwitch, onDismissPendingSwitch, onJumpToComparison,
}: RailIntelligenceBarProps) {
  const [panel, setPanel] = useState<'none' | 'other' | 'compare' | 'details'>('none');
  const toggle = (target: 'other' | 'compare' | 'details') => setPanel((p) => (p === target ? 'none' : target));

  return (
    <div className="shrink-0 border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3 py-1.5 text-[10.5px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-semibold text-[var(--fin-text-muted)]">Run #{String(scenarioNumber).padStart(2, '0')} on:</span>
          {compatibleRails.map((r) => {
            const active = r.railId === rail.railId;
            return (
              <button key={r.railId} type="button" onClick={() => onSelectCompatibleRail(r.railId)} className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${active ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
                {active ? '● ' : ''}{r.shortLabel} <span className="opacity-70">· {r.speedBadge}</span>
              </button>
            );
          })}

          {railMechanicsSubtitle && (
            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-indigo-300">
              {railMechanicsSubtitle}
            </span>
          )}

          {otherDomainRails.length > 0 && (
            <button type="button" onClick={() => toggle('other')} className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--fin-border)] px-2 py-0.5 text-[9.5px] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]">
              Other {countryName.split(' ')[0]} Rails ({otherDomainRails.length})
              {panel === 'other' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {otherEcosystemComparisons.length > 0 && (
            <button type="button" onClick={() => toggle('compare')} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${panel === 'compare' ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
              <Globe className="h-3 w-3" /> {!isMobile && 'Compare Other Countries'}
              {panel === 'compare' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
          <button type="button" onClick={() => toggle('details')} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${panel === 'details' ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            <Sparkles className="h-3 w-3" /> {!isMobile && 'Why different'}
            {panel === 'details' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {panel === 'other' && otherDomainRails.length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--fin-border)]/70 pt-1.5 text-[10px]">
          <span className="text-[var(--fin-text-muted)]">Different mechanism (prompts before switching):</span>
          {otherDomainRails.map((entry) => (
            <button key={entry.rail.railId} type="button" onClick={() => { onRequestOtherDomainRail(entry); setPanel('none'); }} className="rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 py-0.5 text-[var(--fin-text-muted)] hover:border-amber-500/50 hover:text-amber-300">
              {entry.rail.shortLabel} <span className="opacity-65">→ #{String(entry.suggestedScenarioNumber).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      )}

      {pendingSwitch && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[10.5px]">
          <span className="text-amber-200">
            <strong>{pendingSwitch.rail.shortLabel}:</strong> {pendingSwitch.reason}.
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" onClick={() => onConfirmOtherDomainSwitch(pendingSwitch)} className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 text-[10px] font-semibold text-slate-950 hover:bg-amber-400">
              Switch to #{String(pendingSwitch.suggestedScenarioNumber).padStart(2, '0')} ({pendingSwitch.suggestedTitle.slice(0, 26)}) on {pendingSwitch.rail.shortLabel} <ArrowRight className="h-3 w-3" />
            </button>
            <button type="button" onClick={onDismissPendingSwitch} className="rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 py-1 text-[10px] text-[var(--fin-text)]">
              Stay on #{String(scenarioNumber).padStart(2, '0')}
            </button>
          </div>
        </div>
      )}

      {panel === 'compare' && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--fin-border)]/70 pt-1.5 text-[10px]">
          <span className="text-[var(--fin-text-muted)]">Compare #{String(scenarioNumber).padStart(2, '0')} across countries:</span>
          {otherEcosystemComparisons.map((entry) => (
            <button key={`${entry.country}:${entry.rail.railId}`} type="button" onClick={() => { onJumpToComparison(entry.country, entry.rail.railId); setPanel('none'); }} className="rounded-full border border-[var(--fin-border)] bg-[var(--fin-bg)] px-2 py-0.5 font-medium text-[var(--fin-text)] hover:border-indigo-500/60">
              {entry.flagEmoji} {entry.rail.shortLabel}
            </button>
          ))}
        </div>
      )}

      {panel === 'details' && (
        <div className="mt-1.5 space-y-1.5 border-t border-[var(--fin-border)]/70 pt-1.5 pb-0.5">
          <div className="text-[10.5px] text-[var(--fin-text-muted)]">
            <strong className="text-[var(--fin-text)]">{rail.operator}</strong> · {rail.settlementModel} · {rail.rulebookVersion}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {rail.featuresBrought.map((feat) => <span key={feat.badge} title={`${feat.title}: ${feat.explanation}`} className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">✓ {feat.badge}</span>)}
            {rail.messageChanges.map((delta) => <span key={delta.target} title={delta.detail} className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] ${DELTA_STYLE[delta.changeType] ?? ''}`}>{delta.target}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
