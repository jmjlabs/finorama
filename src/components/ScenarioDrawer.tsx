import { PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scenarios;
    return scenarios.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.shortStory.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.protocolsUsed.some((p) => p.toLowerCase().includes(q))
    );
  }, [scenarios, query]);

  if (!isOpen) {
    return (
      <aside className="flex w-11 shrink-0 flex-col items-center border-r border-[var(--fin-border)] bg-[var(--fin-surface)] py-3">
        <button
          type="button"
          onClick={onToggleOpen}
          className="rounded p-1.5 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]"
          aria-label="Open scenario drawer"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[var(--fin-border)] bg-[var(--fin-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--fin-border)] px-3 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fin-text)]">
          Finorama ({scenarios.length})
        </span>
        <button
          type="button"
          onClick={onToggleOpen}
          className="rounded p-1 text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)]"
          aria-label="Collapse scenario drawer"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-[var(--fin-border)] p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--fin-text-muted)]" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search (press /) pacs.004, 0420..."
            className="w-full rounded-md border border-[var(--fin-border)] bg-[var(--fin-bg)] py-1.5 pl-8 pr-2.5 text-xs text-[var(--fin-text)] placeholder:text-[var(--fin-text-muted)] focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-2">
        {PILLARS.map((pillar) => {
          const items = filtered.filter((s) => s.pillar === pillar.id);
          return (
            <div key={pillar.id}>
              <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--fin-text-muted)]">
                {pillar.label}
              </div>
              {items.length === 0 ? (
                <div className="px-2 py-1 text-[11px] italic text-[var(--fin-text-muted)]/70">
                  Coming in next packages
                </div>
              ) : (
                <ul className="space-y-1">
                  {items.map((scenario) => {
                    const active = scenario.slug === selectedSlug;
                    return (
                      <li key={scenario.slug}>
                        <button
                          type="button"
                          onClick={() => onSelectScenario(scenario.slug)}
                          className={`w-full rounded-md border px-2.5 py-2 text-left transition ${
                            active
                              ? 'border-indigo-500/60 bg-indigo-500/15 text-[var(--fin-text)]'
                              : 'border-transparent text-[var(--fin-text-muted)] hover:bg-[var(--fin-surface-2)] hover:text-[var(--fin-text)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                            <span className="truncate">
                              #{String(scenario.number).padStart(2, '0')} {scenario.title}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {scenario.protocolsUsed.slice(0, 4).map((proto) => (
                              <span
                                key={proto}
                                className="rounded bg-[var(--fin-bg)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--fin-text-muted)]"
                              >
                                {proto}
                              </span>
                            ))}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
