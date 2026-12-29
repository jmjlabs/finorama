import { ChevronDown, ChevronUp, Info, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ResolutionKind } from '../engine/railResolver';
import { getRailMeta } from '../rails/railMeta';
import type { FlowArchetype, RailDefinition } from '../types/rails';

interface RailIntelligenceBarProps {
  rail: RailDefinition;
  archetype: FlowArchetype;
  resolutionKind: ResolutionKind;
  contextNote?: string;
  fallbackNotice?: string;
}

const DELTA_STYLE: Record<string, string> = {
  FORMAT_SWAP: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30',
  FIELD_PROMOTED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  FIELD_LOCKED: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  FIELD_FORBIDDEN: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  ENVELOPE_CHANGE: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
};

export function RailIntelligenceBar({
  rail,
  archetype,
  resolutionKind,
  contextNote,
  fallbackNotice,
}: RailIntelligenceBarProps) {
  const [expanded, setExpanded] = useState(false);
  const meta = getRailMeta(rail.railId, rail.shortLabel);
  const pillText =
    resolutionKind === 'FALLBACK_GLOBAL_ISO'
      ? fallbackNotice
      : resolutionKind === 'GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT'
      ? contextNote
      : undefined;

  return (
    <div className="border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-4 py-1.5 text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-1.5 py-0.5 font-semibold text-indigo-400">
            <Sparkles className="h-3 w-3" /> {rail.shortLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-[var(--fin-bg)] px-2 py-0.5 text-[10px]">
            <span className="text-[var(--fin-text-muted)]">Speed:</span>
            <strong className="text-[var(--fin-text)]">{meta.speed}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-[var(--fin-bg)] px-2 py-0.5 text-[10px]">
            <span className="text-[var(--fin-text-muted)]">Settlement:</span>
            <strong className="text-[var(--fin-text)]">{meta.settlement}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-[var(--fin-bg)] px-2 py-0.5 text-[10px]">
            <span className="text-[var(--fin-text-muted)]">Wire:</span>
            <strong className="font-mono text-indigo-400">{meta.wireFormat}</strong>
          </span>
          {pillText && (
            <span
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${
                resolutionKind === 'FALLBACK_GLOBAL_ISO'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                  : 'border-sky-500/40 bg-sky-500/10 text-sky-400'
              }`}
            >
              <Info className="h-3 w-3" /> {pillText}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium text-indigo-400 hover:bg-indigo-500/10"
        >
          {expanded ? 'Hide details' : 'Why this rail is different'}
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-1.5 space-y-1.5 border-t border-[var(--fin-border)]/70 pt-1.5 pb-0.5">
          <div className="text-[10.5px] text-[var(--fin-text-muted)]">
            <strong className="text-[var(--fin-text)]">{rail.operator}</strong> · {rail.settlementModel} ·{' '}
            <span className="font-mono text-[9.5px]">{archetype}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {rail.featuresBrought.map((feat) => (
              <span key={feat.badge} title={`${feat.title}: ${feat.explanation}`} className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                ✓ {feat.badge}
              </span>
            ))}
            {rail.messageChanges.map((delta) => (
              <span key={delta.target} title={delta.detail} className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] ${DELTA_STYLE[delta.changeType] ?? ''}`}>
                {delta.target}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
