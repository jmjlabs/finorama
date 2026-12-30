import { ChevronDown, ChevronRight, Globe, PanelLeftClose, PanelLeftOpen, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getCanonicalScenarioTitle, getCompatibleRailsForScenario, getCountrySupportedScenarioNumbers,
  getScenarioGoalGroup, getSupportedScenarioNumbers, GOAL_GROUP_LABELS, GOAL_GROUP_ORDER,
} from '../engine/ecosystemNavigator';
import { COUNTRIES } from '../rails';
import { START_HERE_ITEMS } from '../scenarios/goalGroups';
import type { CountryCode, RailDefinition } from '../types/rails';
import type { PillarId, ScenarioDefinition } from '../types/simulator';

const ECOSYSTEM_ORDER = ['GLOBAL', 'IN', 'US', 'EU', 'GB', 'BR'];
const SHORT_ECO: Record<string, string> = { GLOBAL: 'Global', IN: 'India', US: 'US', EU: 'Eurozone', GB: 'UK', BR: 'Brazil' };
const PILLARS: Array<{ id: PillarId; label: string }> = [
  { id: 'I', label: 'I. A2A' }, { id: 'II', label: 'II. Card & ATM' }, { id: 'III', label: 'III. Cross-Rail' }, { id: 'IV', label: 'IV. Treasury / RTGS / eBAM' },
];
type GlobalFilter = 'ALL' | 'A2A_ISO' | 'SWIFT' | 'CARDS' | 'CROSS_RAIL';
const GLOBAL_FILTERS: Array<{ id: GlobalFilter; label: string }> = [
  { id: 'ALL', label: 'All 60' }, { id: 'A2A_ISO', label: 'A2A ISO' }, { id: 'SWIFT', label: 'SWIFT' }, { id: 'CARDS', label: 'Cards' }, { id: 'CROSS_RAIL', label: 'Cross-Rail' },
];

interface ScenarioDrawerProps {
  isMobile?: boolean;
  scenarios: ScenarioDefinition[];
  countryCode: CountryCode;
  countryFlag: string;
  countryName: string;
  ecosystemRails: RailDefinition[];
  activeRail: RailDefinition;
  selectedSlug: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectCountry: (code: CountryCode) => void;
  onSelectScenario: (slug: string, preferredRailId?: string) => void;
  onSwitchToGlobal: () => void;
}

export function ScenarioDrawer({
  isMobile = false, scenarios, countryCode, countryFlag, countryName, ecosystemRails, activeRail,
  selectedSlug, isOpen, onToggleOpen, onSelectCountry, onSelectScenario, onSwitchToGlobal,
}: ScenarioDrawerProps) {
  const [query, setQuery] = useState('');
  const [drawerRailFilter, setDrawerRailFilter] = useState<string | null>(null);
  const [globalFilter, setGlobalFilter] = useState<GlobalFilter>('ALL');
  const [viewMode, setViewMode] = useState<'goal' | 'pillar'>('goal');
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set(['SEND_MONEY', 'BILLS_AUTOPAY']));
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { setDrawerRailFilter(null); }, [countryCode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault();
        if (!isOpen) onToggleOpen();
        window.setTimeout(() => searchRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onToggleOpen]);

  const byNumber = useMemo(() => new Map(scenarios.map((s) => [s.number, s])), [scenarios]);
  const q = query.trim().toLowerCase();
  const isGlobal = countryCode === 'GLOBAL';
  const countryNums = useMemo(() => getCountrySupportedScenarioNumbers(countryCode), [countryCode]);
  const filterRail = useMemo(() => ecosystemRails.find((r) => r.railId === drawerRailFilter) ?? null, [ecosystemRails, drawerRailFilter]);
  const filterNums = useMemo(() => (filterRail ? new Set(getSupportedScenarioNumbers(filterRail, countryCode)) : null), [filterRail, countryCode]);

  const visibleScenarios = useMemo(() => {
    if (q) {
      return scenarios.filter((s) =>
        s.title.toLowerCase().includes(q) || s.shortStory.toLowerCase().includes(q) ||
        String(s.number).padStart(2, '0').includes(q) || s.protocolsUsed.some((p) => p.toLowerCase().includes(q))
      );
    }
    if (!isGlobal) return scenarios.filter((s) => (filterNums ? filterNums.has(s.number) : countryNums.has(s.number)));
    if (globalFilter === 'ALL') return scenarios;
    if (globalFilter === 'SWIFT') return scenarios.filter((s) => [3, 4, 9, 10, 12, 17, 21, 22, 23, 24, 46, 57, 60].includes(s.number));
    if (globalFilter === 'CARDS') return scenarios.filter((s) => s.number >= 27 && s.number <= 40);
    if (globalFilter === 'CROSS_RAIL') return scenarios.filter((s) => s.number >= 41 && s.number <= 48);
    return scenarios.filter((s) => s.number <= 26 || s.number >= 49);
  }, [scenarios, q, isGlobal, countryNums, filterNums, globalFilter]);

  const toggleGroup = (id: string) => setOpenGroups((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  if (!isOpen) {
    if (isMobile) return null;
    return (
      <aside className="flex w-11 shrink-0 flex-col items-center border-r border-[var(--fin-border)] bg-[var(--fin-surface)] py-3">
        <button type="button" onClick={onToggleOpen} className="rounded p-1.5 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)]" aria-label="Open scenario drawer"><PanelLeftOpen className="h-4 w-4" /></button>
      </aside>
    );
  }

  const pickScenario = (s: ScenarioDefinition) => {
    const preferred = filterRail && getSupportedScenarioNumbers(filterRail, countryCode).includes(s.number) ? filterRail.railId : undefined;
    onSelectScenario(s.slug, preferred);
    if (isMobile) onToggleOpen();
  };

  const renderRow = (s: ScenarioDefinition) => {
    const active = s.slug === selectedSlug;
    const compat = !isGlobal ? getCompatibleRailsForScenario(countryCode, s.number) : [];
    return (
      <li key={s.slug}>
        <button type="button" onClick={() => pickScenario(s)} className={`w-full rounded-md border px-2 py-1.5 text-left transition ${active ? 'border-indigo-500/60 bg-indigo-500/15 text-[var(--fin-text)]' : 'border-transparent text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]'}`}>
          <span className={`block truncate text-[11px] ${active ? 'font-semibold' : 'font-medium'}`}>#{String(s.number).padStart(2, '0')} {getCanonicalScenarioTitle(s, countryCode)}</span>
          {compat.length > 0 && (
            <span className="mt-0.5 flex flex-wrap gap-1">
              {compat.map((r) => (
                <span key={r.railId} className={`rounded px-1 font-mono text-[8.5px] ${r.railId === activeRail.railId && active ? 'bg-emerald-500/25 text-emerald-300' : 'bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>{r.shortLabel}</span>
              ))}
            </span>
          )}
        </button>
      </li>
    );
  };

  const aside = (
    <aside className={`flex flex-col border-r border-[var(--fin-border)] bg-[var(--fin-surface)] ${isMobile ? 'h-full w-[90vw] max-w-sm shadow-2xl' : 'w-72 shrink-0'}`} onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-[var(--fin-border)] px-3 py-2">
        <span className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--fin-text)]">{countryFlag} {isGlobal ? 'Global Reference' : countryName}</span>
        <button type="button" onClick={onToggleOpen} className="rounded p-1 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)]" aria-label="Collapse drawer"><PanelLeftClose className="h-4 w-4" /></button>
      </div>

      <div className="space-y-2 border-b border-[var(--fin-border)] p-2">
        <div className="grid grid-cols-3 gap-1" role="tablist" aria-label="Payment Ecosystems">
          {ECOSYSTEM_ORDER.map((code) => {
            const c = COUNTRIES.find((x) => x.code === code);
            if (!c) return null;
            return <button key={c.code} type="button" role="tab" aria-selected={c.code === countryCode} onClick={() => onSelectCountry(c.code)} className={`rounded-md border px-1.5 py-1 text-[10px] font-semibold transition ${c.code === countryCode ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)] hover:text-[var(--fin-text)]'}`}>{c.flagEmoji} {SHORT_ECO[c.code] ?? c.code}</button>;
          })}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--fin-text-muted)]" />
          <input ref={searchRef} type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all 60 (press /)..." className="w-full rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] py-1.5 pl-8 pr-2.5 text-xs text-[var(--fin-text)] placeholder:text-[var(--fin-text-muted)] focus:border-indigo-500 focus:outline-none" />
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-2">
        {!isGlobal && !q && (
          <div className="space-y-1">
            <div className="px-1 text-[9.5px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">Filter list by rail (non-destructive)</div>
            <div className="flex flex-wrap gap-1">
              <button type="button" onClick={() => setDrawerRailFilter(null)} className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium ${drawerRailFilter === null ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>All ({countryNums.size})</button>
              {ecosystemRails.map((r) => (
                <button key={r.railId} type="button" onClick={() => setDrawerRailFilter(drawerRailFilter === r.railId ? null : r.railId)} className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium ${drawerRailFilter === r.railId ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]'}`}>{r.shortLabel}</button>
              ))}
            </div>
          </div>
        )}

        {isGlobal && !q && (
          <>
            <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2">
              <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-400"><Star className="h-3 w-3 fill-amber-400" /> Start Here: 5 Essential Flows</div>
              <div className="space-y-0.5">
                {START_HERE_ITEMS.map((item) => {
                  const sc = byNumber.get(item.number);
                  if (!sc) return null;
                  return <button key={item.number} type="button" onClick={() => pickScenario(sc)} className={`flex w-full items-center justify-between rounded px-1.5 py-1 text-left text-[10.5px] ${sc.slug === selectedSlug ? 'bg-amber-500/20 font-semibold text-amber-300' : 'text-[var(--fin-text)] hover:bg-[var(--fin-surface-2)]'}`}><span>#{String(item.number).padStart(2, '0')} {item.label}</span><span className="text-[9px] text-[var(--fin-text-muted)]">{item.hint}</span></button>;
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-1">{GLOBAL_FILTERS.map((f) => <button key={f.id} type="button" onClick={() => setGlobalFilter(f.id)} className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium ${globalFilter === f.id ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-[var(--fin-border)] text-[var(--fin-text-muted)]'}`}>{f.label}</button>)}</div>
            <div className="grid grid-cols-2 gap-1 rounded bg-[var(--fin-bg)] p-0.5 text-[10px]">
              <button type="button" onClick={() => setViewMode('goal')} className={`rounded py-0.5 font-medium ${viewMode === 'goal' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>By Goal</button>
              <button type="button" onClick={() => setViewMode('pillar')} className={`rounded py-0.5 font-medium ${viewMode === 'pillar' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>Pillar I–IV</button>
            </div>
          </>
        )}

        {(viewMode === 'goal' || !isGlobal || Boolean(q)) ? GOAL_GROUP_ORDER.map((groupId) => {
          const items = visibleScenarios.filter((s) => getScenarioGoalGroup(s.number) === groupId);
          if (items.length === 0) return null;
          const expanded = Boolean(q) || !isGlobal || globalFilter !== 'ALL' || openGroups.has(groupId);
          return (
            <div key={groupId} className="rounded-md border border-[var(--fin-border)]/70">
              <button type="button" onClick={() => toggleGroup(groupId)} className="flex w-full items-center justify-between px-2 py-1 text-left text-[10px] font-semibold text-[var(--fin-text)] hover:bg-[var(--fin-surface-2)]">
                <span className="truncate">{GOAL_GROUP_LABELS[groupId]}</span>
                <span className="flex shrink-0 items-center gap-0.5 text-[9.5px] text-[var(--fin-text-muted)]">{items.length}{expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</span>
              </button>
              {expanded && <ul className="space-y-0.5 px-1 pb-1">{items.map(renderRow)}</ul>}
            </div>
          );
        }) : PILLARS.map((p) => {
          const items = visibleScenarios.filter((s) => s.pillar === p.id);
          if (items.length === 0) return null;
          return <div key={p.id}><div className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">{p.label} ({items.length})</div><ul className="space-y-0.5">{items.map(renderRow)}</ul></div>;
        })}
      </div>

      {!isGlobal && (
        <div className="border-t border-[var(--fin-border)] p-2">
          <button type="button" onClick={onSwitchToGlobal} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-indigo-500/40 bg-indigo-500/10 px-2 py-1.5 text-[10.5px] font-medium text-indigo-400 hover:bg-indigo-500/20"><Globe className="h-3.5 w-3.5" /> All 60 schemas → Global Standards</button>
        </div>
      )}
    </aside>
  );

  return isMobile ? <div className="fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-sm" onClick={onToggleOpen}>{aside}</div> : aside;
}
