import { ChevronDown, ChevronUp, Globe, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ComparisonRailEntry } from '../engine/ecosystemNavigator';
import type { CountryCode, RailDefinition } from '../types/rails';

interface RailIntelligenceBarProps {
  isMobile?: boolean;
  drawerOpen?: boolean;
  countryCode: CountryCode;
  countryName: string;
  rail: RailDefinition;
  sameCountryComparisons: ComparisonRailEntry[];
  otherEcosystemComparisons: ComparisonRailEntry[];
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
  isMobile = false, drawerOpen = true, countryCode, countryName, rail,
  sameCountryComparisons, otherEcosystemComparisons, onJumpToComparison,
}: RailIntelligenceBarProps) {
  const [panel, setPanel] = useState<'none' | 'compare' | 'details'>('none');
  const toggle = (target: 'compare' | 'details') => setPanel((p) => (p === target ? 'none' : target));

  const visibleSameCountry = !isMobile && drawerOpen ? [] : sameCountryComparisons;
  const hasCompare = visibleSameCountry.length > 0 || otherEcosystemComparisons.length > 0;

  if (isMobile && panel === 'none') {
    return (
      <button type="button" onClick={() => setPanel('compare')} className="flex w-full items-center justify-between border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3 py-1.5 text-left text-[10.5px] text-[var(--fin-text-muted)]">
        <span className="truncate"><strong className="text-indigo-400">⚡ {rail.speedBadge}</strong> · {rail.syntaxBadge} · Tap to compare rails</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
      </button>
    );
  }

  return (
    <div className="shrink-0 border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3 py-1 text-[10.5px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-1.5 py-0.5 font-semibold text-indigo-400">
            <Sparkles className="h-3 w-3" /> {rail.shortLabel}
          </span>
          <span className="truncate text-[var(--fin-text-muted)]"><strong className="text-[var(--fin-text)]">{rail.operator}</strong></span>
          <span className="text-[var(--fin-text-muted)]">·</span>
          <span className="text-[var(--fin-text)]">{rail.speedBadge}</span>
          <span className="text-[var(--fin-text-muted)]">·</span>
          <span className="font-mono text-indigo-400">{rail.syntaxBadge}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {hasCompare && (
            <button type="button" onClick={() => toggle('compare')} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition ${panel === 'compare' ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
              <Globe className="h-3 w-3" /> Compare Other Countries
              {panel === 'compare' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
          <button type="button" onClick={() => toggle('details')} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition ${panel === 'details' ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
            Why this rail is different
            {panel === 'details' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {panel === 'compare' && hasCompare && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--fin-border)]/70 pt-1.5 text-[10px]">
          {visibleSameCountry.length > 0 && (
            <>
              <span className="text-[var(--fin-text-muted)]">Also in {countryCode === 'GLOBAL' ? 'Global' : countryName.split(' ')[0]}:</span>
              {visibleSameCountry.map((entry) => (
                <button key={`${entry.country}:${entry.rail.railId}`} type="button" onClick={() => { onJumpToComparison(entry.country, entry.rail.railId); setPanel('none'); }} className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-400 hover:bg-emerald-500/20">
                  {entry.rail.shortLabel}
                </button>
              ))}
            </>
          )}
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
            <strong className="text-[var(--fin-text)]">{rail.name}</strong> · {rail.settlementModel} · {rail.rulebookVersion}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {rail.featuresBrought.map((feat) => (
              <span key={feat.badge} title={`${feat.title}: ${feat.explanation}`} className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">✓ {feat.badge}</span>
            ))}
            {rail.messageChanges.map((delta) => (
              <span key={delta.target} title={delta.detail} className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] ${DELTA_STYLE[delta.changeType] ?? ''}`}>{delta.target}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
