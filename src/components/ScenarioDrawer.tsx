import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GOAL_GROUPS, START_HERE_ITEMS } from '../scenarios/goalGroups';
import type { PillarId, ScenarioDefinition } from '../types/simulator';

const PILLARS: Array<{ id: PillarId; label: string }> = [
  { id: 'I', label: 'I. A2A' },
  { id: 'II', label: 'II. Card & ATM' },
  { id: 'III', label: 'III. Cross-Rail' },
  { id: 'IV', label: 'IV. Treasury / RTGS / eBAM' },
];

interface ScenarioDrawerProps {
  scenarios: ScenarioDefinition[];
  selectedSlug: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectScenario: (slug: string) => void;
}

export function ScenarioDrawer({
  scenarios,
  selectedSlug,
  isOpen,
  onToggleOpen,
  onSelectScenario,
}: ScenarioDrawerProps) {
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'goal' | 'pillar'>('goal');
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(GOAL_GROUPS.filter((g) => g.defaultExpanded).map((g) => g.id))
  );
  const searchRef = useRef<HTMLInputElement | null>(null);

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

  const filtered = useMemo(() => {
    if (!q) return scenarios;
    return scenarios.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.shortStory.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        String(s.number).padStart(2, '0').includes(q) ||
        s.protocolsUsed.some((p) => p.toLowerCase().includes(q))
    );
  }, [scenarios, q]);

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (!isOpen) {
    return (
      <aside className="flex w-11 shrink-0 flex-col items-center border-r border-[var(--fin-border)] bg-[var(--fin-surface)] py-3">
        <button type="button" onClick={onToggleOpen} className="rounded p-1.5 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]" aria-label="Open scenario drawer">
          <PanelLeftOpen className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  const renderScenarioButton = (scenario: ScenarioDefinition) => {
    const active = scenario.slug === selectedSlug;
    return (
      <li key={scenario.slug}>
        <button
          type="button"
          onClick={() => onSelectScenario(scenario.slug)}
          className={`w-full rounded-md border px-2.5 py-1.5 text-left transition ${
            active
              ? 'border-indigo-500/60 bg-indigo-500/15 text-[var(--fin-text)]'
              : 'border-transparent text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]'
          }`}
        >
          <div className="truncate text-[11px] font-semibold">
            #{String(scenario.number).padStart(2, '0')} {scenario.title}
          </div>
        </button>
      </li>
    );
  };

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[var(--fin-border)] bg-[var(--fin-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--fin-border)] px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fin-text)]">
          Finorama ({scenarios.length})
        </span>
        <button type="button" onClick={onToggleOpen} className="rounded p-1 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)]" aria-label="Collapse scenario drawer">
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2 border-b border-[var(--fin-border)] p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--fin-text-muted)]" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search (press /) UPI, NEFT, card..."
            className="w-full rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] py-1.5 pl-8 pr-2.5 text-xs text-[var(--fin-text)] placeholder:text-[var(--fin-text-muted)] focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-md bg-[var(--fin-bg)] p-0.5 text-[10.5px]">
          <button type="button" onClick={() => setViewMode('goal')} className={`rounded py-1 font-medium transition ${viewMode === 'goal' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>
            By Everyday Goal
          </button>
          <button type="button" onClick={() => setViewMode('pillar')} className={`rounded py-1 font-medium transition ${viewMode === 'pillar' ? 'bg-indigo-500 text-white' : 'text-[var(--fin-text-muted)]'}`}>
            All 60 by Pillar
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-2">
        {!q && (
          <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2">
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
              <Star className="h-3 w-3 fill-amber-400" /> Start Here (5 Essential Flows)
            </div>
            <div className="space-y-1">
              {START_HERE_ITEMS.map((item) => {
                const sc = byNumber.get(item.number);
                if (!sc) return null;
                const active = sc.slug === selectedSlug;
                return (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => onSelectScenario(sc.slug)}
                    className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition ${
                      active ? 'bg-amber-500/20 font-semibold text-amber-300' : 'text-[var(--fin-text)] hover:bg-[var(--fin-surface-2)]'
                    }`}
                  >
                    <span>#{String(item.number).padStart(2, '0')} {item.label}</span>
                    <span className="text-[9.5px] text-[var(--fin-text-muted)]">{item.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'goal' ? (
          GOAL_GROUPS.map((group) => {
            const items = filtered.filter((s) => group.numbers.includes(s.number));
            if (q && items.length === 0) return null;
            const expanded = Boolean(q) || openGroups.has(group.id);
            return (
              <div key={group.id} className="rounded-md border border-[var(--fin-border)]/70">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="flex w-full items-center justify-between px-2 py-1.5 text-left text-[10.5px] font-semibold text-[var(--fin-text)] hover:bg-[var(--fin-surface-2)]"
                >
                  <span className="truncate">{group.label}</span>
                  <span className="flex shrink-0 items-center gap-1 text-[10px] text-[var(--fin-text-muted)]">
                    {items.length}
                    {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                  </span>
                </button>
                {expanded && <ul className="space-y-0.5 px-1 pb-1.5">{items.map(renderScenarioButton)}</ul>}
              </div>
            );
          })
        ) : (
          PILLARS.map((pillar) => {
            const items = filtered.filter((s) => s.pillar === pillar.id);
            if (items.length === 0) return null;
            return (
              <div key={pillar.id}>
                <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">
                  {pillar.label} ({items.length})
                </div>
                <ul className="space-y-0.5">{items.map(renderScenarioButton)}</ul>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
