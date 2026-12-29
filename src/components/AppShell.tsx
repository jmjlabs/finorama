import { useEffect, useMemo, useState } from 'react';
import { synthesizeIso8583Payload } from '../engine/iso8583Synthesizer';
import { synthesizeJsonPayload } from '../engine/jsonSynthesizer';
import { decodeUrlState, encodeUrlState } from '../engine/urlState';
import { synthesizeXmlPayload } from '../engine/xmlSynthesizer';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { TransactionHop, TransactionInputs } from '../types/simulator';
import { ControlDeck } from './ControlDeck';
import { FieldExplorerPane, type ExplorerTab } from './FieldExplorerPane';
import { HopScrubber } from './HopScrubber';
import { NetworkStageSvg } from './NetworkStageSvg';
import { ScenarioDrawer } from './ScenarioDrawer';
import { WirePayloadPane } from './WirePayloadPane';

function getDefaultInputs(slug: string): TransactionInputs {
  const s = SCENARIO_LIST.find((sc) => sc.slug === slug) ?? SCENARIO_LIST[0];
  return {
    senderName: s.defaultInputs.senderName ?? 'Maya Patel',
    senderAccount: s.defaultInputs.senderAccount ?? 'GB29NWBK60161331926819',
    senderBic: s.defaultInputs.senderBic ?? 'NWBKGB2LXXX',
    receiverName: s.defaultInputs.receiverName ?? 'Alex Chen',
    receiverAccount: s.defaultInputs.receiverAccount ?? 'GB82WEST12345698765432',
    receiverBic: s.defaultInputs.receiverBic ?? 'BARCGB22XXX',
    amount: s.defaultInputs.amount ?? 250,
    currency: s.defaultInputs.currency ?? 'GBP',
    targetCurrency: s.defaultInputs.targetCurrency ?? 'GBP',
    fxRate: s.defaultInputs.fxRate ?? 1,
    remittanceNote: s.defaultInputs.remittanceNote ?? 'Invoice #9042',
    executionDate: s.defaultInputs.executionDate ?? '2026-12-29',
    uetr: s.defaultInputs.uetr ?? '97ed4827-7b6f-4491-a06f-b548d5a7512d',
    endToEndId: s.defaultInputs.endToEndId ?? 'E2E-INV-9042',
  };
}

function getDefaultOptions(slug: string): Record<string, string> {
  const s = SCENARIO_LIST.find((sc) => sc.slug === slug) ?? SCENARIO_LIST[0];
  return Object.fromEntries(s.controls.map((c) => [c.id, c.defaultValue]));
}

export function AppShell() {
  const fallbackSlug = SCENARIO_LIST[0].slug;
  const initialUrl = useMemo(() => decodeUrlState(window.location.hash, fallbackSlug), [fallbackSlug]);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [slug, setSlug] = useState(initialUrl.slug);
  const [hopIndex, setHopIndex] = useState(initialUrl.hop);
  const [inputs, setInputs] = useState<TransactionInputs>(() => getDefaultInputs(initialUrl.slug));
  const [options, setOptions] = useState<Record<string, string>>(() => ({
    ...getDefaultOptions(initialUrl.slug),
    ...initialUrl.opts,
  }));
  const [activeTab, setActiveTab] = useState<ExplorerTab>('active');
  const [highlightedFieldId, setHighlightedFieldId] = useState<string | undefined>();
  const [userOptionals, setUserOptionals] = useState<Set<string>>(() => new Set(initialUrl.fields));
  const [disabledOptionals, setDisabledOptionals] = useState<Set<string>>(() => new Set());
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario = useMemo(
    () => SCENARIO_LIST.find((s) => s.slug === slug) ?? SCENARIO_LIST[0],
    [slug]
  );
  const actors = useMemo(() => scenario.buildActors(inputs, options), [scenario, inputs, options]);
  const hops = useMemo(() => scenario.buildHops(inputs, options), [scenario, inputs, options]);
  const safeHopIdx = Math.min(hopIndex, Math.max(0, hops.length - 1));
  const activeHop = hops[safeHopIdx];
  const activeSchema = SCHEMA_REGISTRY[activeHop.formatId];

  const effectiveHop: TransactionHop = useMemo(() => {
    const mergedOverrides = activeHop.fieldOverrides.map((ov) =>
      customValues[ov.fieldId] !== undefined ? { ...ov, value: customValues[ov.fieldId] } : ov
    );
    const existingIds = new Set(mergedOverrides.map((o) => o.fieldId));
    for (const [fieldId, value] of Object.entries(customValues)) {
      if (!existingIds.has(fieldId)) {
        mergedOverrides.push({ fieldId, value, lineage: 'BORN' });
      }
    }
    return { ...activeHop, fieldOverrides: mergedOverrides };
  }, [activeHop, customValues]);

  const synthesized = useMemo(() => {
    if (activeSchema.syntax === 'ISO8583') {
      return synthesizeIso8583Payload(activeSchema, effectiveHop, userOptionals, disabledOptionals);
    }
    if (activeSchema.syntax === 'JSON') {
      return synthesizeJsonPayload(activeSchema, effectiveHop, userOptionals, disabledOptionals);
    }
    return synthesizeXmlPayload(activeSchema, effectiveHop, inputs, userOptionals, disabledOptionals);
  }, [activeSchema, effectiveHop, inputs, userOptionals, disabledOptionals]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const nextHash = encodeUrlState({
      slug: scenario.slug,
      hop: safeHopIdx,
      opts: options,
      fields: [...userOptionals],
    });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, [scenario.slug, safeHopIdx, options, userOptionals]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHopIndex((prev) => {
        if (prev >= hops.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);
    return () => window.clearInterval(timer);
  }, [isPlaying, hops.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') setHopIndex((p) => Math.min(hops.length - 1, p + 1));
      else if (e.key === 'ArrowLeft') setHopIndex((p) => Math.max(0, p - 1));
      else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hops.length]);

  const selectScenario = (nextSlug: string) => {
    setSlug(nextSlug);
    setHopIndex(0);
    setInputs(getDefaultInputs(nextSlug));
    setOptions(getDefaultOptions(nextSlug));
    setUserOptionals(new Set());
    setDisabledOptionals(new Set());
    setCustomValues({});
    setHighlightedFieldId(undefined);
    setIsPlaying(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--fin-bg)] text-[var(--fin-text)]">
      <ScenarioDrawer
        scenarios={SCENARIO_LIST}
        selectedSlug={scenario.slug}
        isOpen={drawerOpen}
        onToggleOpen={() => setDrawerOpen((p) => !p)}
        onSelectScenario={selectScenario}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <ControlDeck
          scenario={scenario}
          inputs={inputs}
          options={options}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onChangeInput={(k, v) => setInputs((prev) => ({ ...prev, [k]: v }))}
          onChangeOption={(id, val) => {
            setOptions((prev) => ({ ...prev, [id]: val }));
            setHopIndex(0);
          }}
          onReset={() => selectScenario(scenario.slug)}
        />
        <div className="h-52 shrink-0">
          <NetworkStageSvg
            actors={actors}
            hops={hops}
            activeHopIndex={safeHopIdx}
            schemas={SCHEMA_REGISTRY}
            onSelectHop={setHopIndex}
          />
        </div>
        <HopScrubber
          hops={hops}
          activeHopIndex={safeHopIdx}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStep={(d) => setHopIndex((p) => Math.min(hops.length - 1, Math.max(0, p + d)))}
          onSelectHop={setHopIndex}
        />
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <FieldExplorerPane
            schema={activeSchema}
            hop={effectiveHop}
            activeTab={activeTab}
            userToggledOptionalIds={userOptionals}
            disabledOptionalIds={disabledOptionals}
            customFieldValues={customValues}
            highlightedFieldId={highlightedFieldId}
            onChangeTab={setActiveTab}
            onHighlightField={setHighlightedFieldId}
            onToggleOptional={(fieldId, active) => {
              if (active) {
                setUserOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; });
                setDisabledOptionals((p) => new Set(p).add(fieldId));
              } else {
                setDisabledOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; });
                setUserOptionals((p) => new Set(p).add(fieldId));
              }
            }}
            onChangeCustomValue={(id, val) => setCustomValues((p) => ({ ...p, [id]: val }))}
          />
          <WirePayloadPane
            schema={activeSchema}
            result={synthesized}
            highlightedFieldId={highlightedFieldId}
            onSelectField={setHighlightedFieldId}
          />
        </div>
      </main>
    </div>
  );
}
