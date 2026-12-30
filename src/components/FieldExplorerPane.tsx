import { AlertTriangle, ArrowRight, Ban, ChevronDown, ChevronUp, Landmark } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { HopPlumbingDetails } from '../engine/settlementPlumbingResolver';
import type { RailFieldPatch } from '../types/rails';
import type { ActorNode, LineageStatus, MessageSchemaDef, TransactionHop } from '../types/simulator';
import type { ReadingDepth } from './ControlDeck';

export type ExplorerTab = 'active' | 'all' | 'changed';

interface FieldExplorerPaneProps {
  isMobile?: boolean;
  actors?: ActorNode[];
  schema: MessageSchemaDef;
  hop: TransactionHop;
  hopIndex: number;
  hopCount: number;
  readingDepth: ReadingDepth;
  activeTab: ExplorerTab;
  userToggledOptionalIds: Set<string>;
  disabledOptionalIds: Set<string>;
  customFieldValues: Record<string, string>;
  highlightedFieldId?: string;
  patchesByField?: Map<string, RailFieldPatch>;
  forbiddenIds?: Set<string>;
  plumbing?: HopPlumbingDetails;
  onChangeReadingDepth: (depth: ReadingDepth) => void;
  onChangeTab: (tab: ExplorerTab) => void;
  onHighlightField: (fieldId?: string) => void;
  onToggleOptional: (fieldId: string, currentlyActive: boolean) => void;
  onChangeCustomValue: (fieldId: string, value: string) => void;
  onDecodeTerm: (code: string) => void;
  onViewInWire?: (fieldId: string) => void;
}

const LINEAGE_COLORS: Record<LineageStatus, string> = {
  BORN: 'bg-emerald-500/20 text-emerald-400',
  CARRIED: 'bg-sky-500/20 text-sky-400',
  TRANSFORMED: 'bg-amber-500/20 text-amber-400',
  STRIPPED: 'bg-rose-500/20 text-rose-400',
};

export function FieldExplorerPane({
  isMobile = false,
  actors,
  schema,
  hop,
  hopIndex,
  hopCount,
  readingDepth,
  activeTab,
  userToggledOptionalIds,
  disabledOptionalIds,
  customFieldValues,
  highlightedFieldId,
  patchesByField,
  forbiddenIds,
  plumbing,
  onChangeReadingDepth,
  onChangeTab,
  onHighlightField,
  onToggleOptional,
  onChangeCustomValue,
  onDecodeTerm,
  onViewInWire,
}: FieldExplorerPaneProps) {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [plumbingOpen, setPlumbingOpen] = useState(false);
  const isSimple = readingDepth === 'simple';
  const laymanLabel = deriveHopLaymanLabel(hop, schema, actors);

  useEffect(() => {
    if (!highlightedFieldId) return;
    itemRefs.current[highlightedFieldId]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [highlightedFieldId]);

  const isFieldActive = (fieldId: string, defaultActive: boolean, mandatory: boolean) => {
    if (forbiddenIds?.has(fieldId)) return false;
    if (!mandatory && disabledOptionalIds.has(fieldId)) return false;
    const ov = overrideMap.get(fieldId);
    return defaultActive || ov?.forceActive === true || userToggledOptionalIds.has(fieldId);
  };

  const fields = (() => {
    if (isSimple) {
      const activeList = schema.fields.filter((f) => {
        const mandatory = f.cardinality === '1..1' || f.cardinality === '1..n';
        return isFieldActive(f.id, f.defaultActive, mandatory);
      });
      const prioritized = [
        ...activeList.filter((f) => overrideMap.has(f.id)),
        ...activeList.filter((f) => !overrideMap.has(f.id)),
      ];
      return prioritized.slice(0, 7);
    }
    return schema.fields.filter((f) => {
      const mandatory = f.cardinality === '1..1' || f.cardinality === '1..n';
      const active = isFieldActive(f.id, f.defaultActive, mandatory);
      if (activeTab === 'active') return active;
      if (activeTab === 'changed') return overrideMap.has(f.id) || patchesByField?.has(f.id);
      return true;
    });
  })();

  const hiddenCount = Math.max(0, schema.fields.length - fields.length);

  return (
    <section className="flex min-h-0 flex-1 flex-col border-r border-[var(--fin-border)] bg-[var(--fin-surface)]">
      {/* Guided Story Card */}
      <div className="border-b border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-indigo-400">Step {hopIndex + 1} of {hopCount}</span>
            <h2 className="truncate text-xs font-semibold text-[var(--fin-text)]">{laymanLabel.actionTitle}</h2>
            <button type="button" onClick={() => onDecodeTerm(schema.formatId)} className="shrink-0 rounded border border-indigo-500/30 bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-indigo-400 hover:bg-indigo-500/15" title="Click to decode this format">{laymanLabel.technicalBadge}</button>
          </div>
          {!isSimple && <span className="shrink-0 rounded bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fin-text-muted)]">{schema.shortCode}</span>}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--fin-text-muted)]">{hop.plainStory}</p>

        {plumbing && (
          <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-2 py-1 text-[10px]">
            <button type="button" onClick={() => setPlumbingOpen((o) => !o)} className="flex w-full items-center justify-between gap-2 font-semibold text-amber-300">
              <span className="inline-flex items-center gap-1"><Landmark className="h-3 w-3" /> Central-Bank &amp; Settlement Plumbing</span>
              {plumbingOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            {plumbingOpen && (
              <div className="mt-1.5 space-y-1 border-t border-amber-500/20 pt-1 text-[var(--fin-text-muted)]">
                <p><strong className="text-[var(--fin-text)]">Accounts:</strong> {plumbing.settlementAccountWhere}</p>
                <p><strong className="text-[var(--fin-text)]">Settlement:</strong> {plumbing.howBanksActuallySettle}</p>
                <p><strong className="text-emerald-400">Customer:</strong> {plumbing.customerLedgerStatus}</p>
                <p><strong className="text-sky-400">Central Bank:</strong> {plumbing.centralBankMoneyStatus}</p>
              </div>
            )}
          </div>
        )}

        {!isSimple && hop.strippedFromPrevious && hop.strippedFromPrevious.length > 0 && (
          <div className="mt-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2 text-[10.5px] text-amber-300">
            <div className="flex items-center gap-1 font-semibold"><AlertTriangle className="h-3 w-3" /> Stripped at Trust Boundary</div>
            {hop.strippedFromPrevious.map((s) => (
              <div key={s.fieldLabel} className="mt-0.5 text-[var(--fin-text-muted)]">
                <span className="font-mono text-amber-300">{s.fieldLabel}</span> — {s.reason}
              </div>
            ))}
          </div>
        )}
      </div>

      {!isSimple ? (
        <div className="flex items-center gap-1 border-b border-[var(--fin-border)] px-3 py-1.5">
          {([['active', 'Active in Payload'], ['all', 'All Available Schema Fields'], ['changed', 'Changed at This Hop']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => onChangeTab(id)} className={`rounded px-2 py-1 text-[11px] font-medium transition ${activeTab === id ? 'bg-indigo-500/20 text-indigo-400' : 'text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-[var(--fin-border)] px-3 py-1.5 text-[10.5px]">
          <span className="font-semibold text-[var(--fin-text-muted)]">Key Details in This Step ({fields.length})</span>
          <button type="button" onClick={() => onChangeReadingDepth('technical')} className="font-medium text-indigo-400 hover:underline">
            Show all {schema.fields.length} technical fields
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1.5">
          {fields.map((field) => {
            const forbidden = Boolean(forbiddenIds?.has(field.id));
            const patch = patchesByField?.get(field.id);
            const mandatory = field.cardinality === '1..1' || field.cardinality === '1..n';
            const active = isFieldActive(field.id, field.defaultActive, mandatory);
            const ov = overrideMap.get(field.id);
            const isHighlighted = field.id === highlightedFieldId;
            const currentVal = customFieldValues[field.id] ?? patch?.fixedValue ?? ov?.value ?? field.sampleValue;

            return (
              <li
                key={field.id}
                ref={(el) => { itemRefs.current[field.id] = el; }}
                onMouseEnter={() => onHighlightField(field.id)}
                onMouseLeave={() => onHighlightField(undefined)}
                onClick={() => onHighlightField(field.id)}
                className={`rounded-md border p-2 text-xs transition ${
                  forbidden ? 'border-rose-500/30 bg-rose-500/5 opacity-60'
                    : isHighlighted ? 'border-indigo-500/70 bg-indigo-500/15'
                    : 'border-[var(--fin-border)] bg-[var(--fin-bg)]/60 hover:border-indigo-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`font-semibold ${forbidden ? 'line-through text-[var(--fin-text-muted)]' : 'text-[var(--fin-text)]'}`}>{field.label}</span>
                      {!isSimple && (
                        <>
                          <span className="rounded bg-[var(--fin-surface-2)] px-1 py-0.5 font-mono text-[9px] text-[var(--fin-text-muted)]">
                            {forbidden ? 'FORBIDDEN_BY_RAIL' : field.cardinality}
                          </span>
                          {patch?.schemeCodeLabel && <span className="rounded bg-indigo-500/20 px-1 py-0.5 font-mono text-[9px] font-semibold text-indigo-400">{patch.schemeCodeLabel}</span>}
                          {ov?.lineage && <span className={`rounded px-1 py-0.5 font-mono text-[9px] font-semibold ${LINEAGE_COLORS[ov.lineage]}`}>{ov.lineage}</span>}
                        </>
                      )}
                    </div>
                    {isSimple ? (
                      <div className="mt-0.5 truncate font-mono text-[10.5px] font-medium text-indigo-400">{currentVal}</div>
                    ) : (
                      <div className="mt-0.5 truncate font-mono text-[10px] text-[var(--fin-text-muted)]">{field.path}</div>
                    )}
                  </div>
                  {!isSimple && (forbidden ? <Ban className="h-3.5 w-3.5 shrink-0 text-rose-400" /> : !mandatory ? (
                    <button type="button" onClick={(e) => { e.stopPropagation(); onToggleOptional(field.id, active); }} className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[var(--fin-surface-2)] text-[var(--fin-text-muted)]'}`}>
                      {active ? 'ON' : 'OFF'}
                    </button>
                  ) : null)}
                </div>

                <p className="mt-1 text-[10.5px] text-[var(--fin-text-muted)]">{isSimple ? field.laymanAnalogy : field.plainMeaning}</p>
                {!isSimple && patch?.railNote && <p className="mt-0.5 text-[10px] font-medium text-indigo-400">⛨ {patch.railNote}</p>}
                {!isSimple && ov?.fromLabel && <p className="mt-0.5 text-[10px] text-sky-400">← From: {ov.fromLabel}</p>}
                {!isSimple && ov?.transformationNote && <p className="mt-0.5 text-[10px] text-amber-400">↳ {ov.transformationNote}</p>}
                {isMobile && isHighlighted && onViewInWire && !forbidden && (
                  <button type="button" onClick={(e) => { e.stopPropagation(); onViewInWire(field.id); }} className="mt-1.5 inline-flex items-center gap-1 rounded bg-indigo-500 px-2.5 py-1 text-[10.5px] font-semibold text-white">
                    View in Wire Code <ArrowRight className="h-3 w-3" />
                  </button>
                )}
                {!isSimple && !mandatory && !forbidden && active && (
                  <input type="text" value={currentVal} onClick={(e) => e.stopPropagation()} onChange={(e) => onChangeCustomValue(field.id, e.target.value)} className="mt-1.5 w-full rounded border border-[var(--fin-border)] bg-[var(--fin-surface)] px-2 py-1 font-mono text-[10.5px] text-[var(--fin-text)] focus:border-indigo-500 focus:outline-none" />
                )}
              </li>
            );
          })}
        </ul>
        {isSimple && hiddenCount > 0 && (
          <button type="button" onClick={() => onChangeReadingDepth('technical')} className="mt-2 w-full rounded-md border border-dashed border-[var(--fin-border)] py-1.5 text-[11px] font-medium text-indigo-400 hover:bg-indigo-500/5">
            + Show all {schema.fields.length} technical fields &amp; optional toggles
          </button>
        )}
      </div>
    </section>
  );
}
