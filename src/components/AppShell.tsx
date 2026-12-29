import { useEffect, useMemo, useState } from 'react';
import { synthesizeIso8583Payload } from '../engine/iso8583Synthesizer';
import { synthesizeJsonPayload } from '../engine/jsonSynthesizer';
import {
  applyCountryAndRailToFlow,
  autoResolveRail,
  getEffectiveSchema,
  getValidRailsForScenario,
  inferScenarioArchetype,
  isCompatibleManualArchetype,
  type ManualRailSelection,
} from '../engine/railResolver';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from '../engine/textFormatSynthesizer';
import { decodeUrlState, encodeUrlState } from '../engine/urlState';
import { synthesizeXmlPayload } from '../engine/xmlSynthesizer';
import { COUNTRY_BY_CODE } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { CountryCode } from '../types/rails';
import type { TransactionHop, TransactionInputs } from '../types/simulator';
import { ControlDeck } from './ControlDeck';
import { FieldExplorerPane, type ExplorerTab } from './FieldExplorerPane';
import { HopScrubber } from './HopScrubber';
import { NetworkStageSvg } from './NetworkStageSvg';
import { RailIntelligenceBar } from './RailIntelligenceBar';
import { ScenarioDrawer } from './ScenarioDrawer';
import { WirePayloadPane } from './WirePayloadPane';

function getDefaultInputs(slug: string, countryCode: CountryCode): TransactionInputs {
  const s = SCENARIO_LIST.find((sc) => sc.slug === slug) ?? SCENARIO_LIST[0];
  const profile = COUNTRY_BY_CODE[countryCode];
  const useCountry = countryCode !== 'GLOBAL' && profile;
  return {
    senderName: useCountry ? profile.sampleSender.name : (s.defaultInputs.senderName ?? 'Maya Patel'),
    senderAccount: useCountry ? profile.sampleSender.account : (s.defaultInputs.senderAccount ?? 'GB29NWBK60161331926819'),
    senderBic: useCountry ? profile.sampleSender.bic : (s.defaultInputs.senderBic ?? 'NWBKGB2LXXX'),
    receiverName: useCountry ? profile.sampleReceiver.name : (s.defaultInputs.receiverName ?? 'Alex Chen'),
    receiverAccount: useCountry ? profile.sampleReceiver.account : (s.defaultInputs.receiverAccount ?? 'GB82WEST12345698765432'),
    receiverBic: useCountry ? profile.sampleReceiver.bic : (s.defaultInputs.receiverBic ?? 'BARCGB22XXX'),
    amount: s.defaultInputs.amount ?? 250,
    currency: useCountry ? profile.defaultCurrency : (s.defaultInputs.currency ?? 'GBP'),
    targetCurrency: s.defaultInputs.targetCurrency ?? 'USD',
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
  const initialCountry = (initialUrl.country as CountryCode) || 'GLOBAL';

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [slug, setSlug] = useState(initialUrl.slug);
  const [countryCode, setCountryCode] = useState<CountryCode>(initialCountry);
  const [explicitUrlRailId, setExplicitUrlRailId] = useState<string | undefined>(initialUrl.rail);
  const [manualRailSelection, setManualRailSelection] = useState<ManualRailSelection | null>(null);
  const [altFormatLabel, setAltFormatLabel] = useState<string | undefined>(initialUrl.altFmt);
  const [hopIndex, setHopIndex] = useState(initialUrl.hop);
  const [inputs, setInputs] = useState<TransactionInputs>(() => getDefaultInputs(initialUrl.slug, initialCountry));
  const [inputsEdited, setInputsEdited] = useState(false);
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

  const scenario = useMemo(() => SCENARIO_LIST.find((s) => s.slug === slug) ?? SCENARIO_LIST[0], [slug]);
  const validRails = useMemo(() => getValidRailsForScenario(countryCode, scenario), [countryCode, scenario]);
  const resolution = useMemo(
    () => autoResolveRail(countryCode, scenario, manualRailSelection, explicitUrlRailId),
    [countryCode, scenario, manualRailSelection, explicitUrlRailId]
  );
  const { rail: activeRail, archetype, resolutionKind, contextNote, fallbackNotice } = resolution;

  const { actors, hops, effectiveInputs } = useMemo(
    () => applyCountryAndRailToFlow({ countryCode, rail: activeRail, scenario, inputs, options, altFormatLabel }),
    [countryCode, activeRail, scenario, inputs, options, altFormatLabel]
  );

  const safeHopIdx = Math.min(hopIndex, Math.max(0, hops.length - 1));
  const activeHop = hops[safeHopIdx];
  const baseSchema = SCHEMA_REGISTRY[activeHop.formatId] ?? SCHEMA_REGISTRY['pacs.008.001.08'];
  const { schema: effectiveSchema, patchesByField, forbiddenIds } = useMemo(
    () => getEffectiveSchema(baseSchema, activeRail, activeHop.formatId),
    [baseSchema, activeRail, activeHop.formatId]
  );

  const effectiveHop: TransactionHop = useMemo(() => {
    const mergedOverrides = activeHop.fieldOverrides.map((ov) =>
      customValues[ov.fieldId] !== undefined ? { ...ov, value: customValues[ov.fieldId] } : ov
    );
    const existingIds = new Set(mergedOverrides.map((o) => o.fieldId));
    for (const [fieldId, value] of Object.entries(customValues)) {
      if (!existingIds.has(fieldId)) mergedOverrides.push({ fieldId, value, lineage: 'BORN' });
    }
    return { ...activeHop, fieldOverrides: mergedOverrides };
  }, [activeHop, customValues]);

  const synthesized = useMemo(() => {
    const blocked = new Set([...disabledOptionals, ...forbiddenIds]);
    if (effectiveSchema.syntax === 'ISO8583') return synthesizeIso8583Payload(effectiveSchema, effectiveHop, userOptionals, blocked);
    if (effectiveSchema.syntax === 'JSON') return synthesizeJsonPayload(effectiveSchema, effectiveHop, userOptionals, blocked);
    if (effectiveSchema.syntax === 'FIXED_TEXT') return synthesizeFixedTextPayload(effectiveSchema, effectiveHop, userOptionals, blocked);
    if (effectiveSchema.syntax === 'SWIFT_MT') return synthesizeSwiftMtPayload(effectiveSchema, effectiveHop, effectiveInputs, userOptionals, blocked);
    return synthesizeXmlPayload(effectiveSchema, effectiveHop, effectiveInputs, userOptionals, blocked);
  }, [effectiveSchema, effectiveHop, effectiveInputs, userOptionals, disabledOptionals, forbiddenIds]);

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);

  useEffect(() => {
    const nextHash = encodeUrlState({
      slug: scenario.slug, hop: safeHopIdx, country: countryCode,
      rail: activeRail.railId, altFmt: altFormatLabel, opts: options, fields: [...userOptionals],
    });
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, [scenario.slug, safeHopIdx, countryCode, activeRail.railId, altFormatLabel, options, userOptionals]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHopIndex((prev) => { if (prev >= hops.length - 1) { setIsPlaying(false); return prev; } return prev + 1; });
    }, 1600);
    return () => window.clearInterval(timer);
  }, [isPlaying, hops.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') setHopIndex((p) => Math.min(hops.length - 1, p + 1));
      else if (e.key === 'ArrowLeft') setHopIndex((p) => Math.max(0, p - 1));
      else if (e.key === ' ') { e.preventDefault(); setIsPlaying((p) => !p); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hops.length]);

  const selectScenario = (nextSlug: string, resetManual = false) => {
    const nextSc = SCENARIO_LIST.find((s) => s.slug === nextSlug) ?? SCENARIO_LIST[0];
    const nextArch = inferScenarioArchetype(nextSc);
    setExplicitUrlRailId(undefined);
    if (
      resetManual ||
      (manualRailSelection &&
        (manualRailSelection.country !== countryCode ||
          !isCompatibleManualArchetype(manualRailSelection.archetype, nextArch)))
    ) {
      setManualRailSelection(null);
    }
    setSlug(nextSlug);
    setHopIndex(0);
    setAltFormatLabel(undefined);
    if (!inputsEdited || resetManual) {
      setInputs(getDefaultInputs(nextSlug, countryCode));
      if (resetManual) setInputsEdited(false);
    }
    setOptions(getDefaultOptions(nextSlug));
    setUserOptionals(new Set());
    setDisabledOptionals(new Set());
    setCustomValues({});
    setHighlightedFieldId(undefined);
    setIsPlaying(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--fin-bg)] text-[var(--fin-text)]">
      <ScenarioDrawer scenarios={SCENARIO_LIST} selectedSlug={scenario.slug} isOpen={drawerOpen} onToggleOpen={() => setDrawerOpen((p) => !p)} onSelectScenario={(s) => selectScenario(s, false)} />
      <main className="flex min-w-0 flex-1 flex-col">
        <ControlDeck
          scenario={scenario}
          inputs={effectiveInputs}
          options={options}
          theme={theme}
          countryCode={countryCode}
          validRails={validRails}
          activeRail={activeRail}
          altFormatLabel={altFormatLabel}
          resolutionKind={resolutionKind}
          resolutionNote={fallbackNotice ?? contextNote}
          onChangeCountry={(next) => {
            setCountryCode(next);
            setExplicitUrlRailId(undefined);
            setManualRailSelection(null);
            setAltFormatLabel(undefined);
            if (!inputsEdited) setInputs(getDefaultInputs(scenario.slug, next));
            setHopIndex(0);
          }}
          onChangeRail={(railId) => {
            setExplicitUrlRailId(undefined);
            setManualRailSelection({ country: countryCode, archetype, railId });
            setAltFormatLabel(undefined);
            setHopIndex(0);
          }}
          onChangeAltFormat={(fmt) => { setAltFormatLabel(fmt); setHopIndex(0); }}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onChangeInput={(k, v) => { setInputsEdited(true); setInputs((prev) => ({ ...prev, [k]: v })); }}
          onChangeOption={(id, val) => { setOptions((prev) => ({ ...prev, [id]: val })); setHopIndex(0); }}
          onReset={() => selectScenario(scenario.slug, true)}
        />
        <RailIntelligenceBar rail={activeRail} archetype={archetype} resolutionKind={resolutionKind} contextNote={contextNote} fallbackNotice={fallbackNotice} />
        <div className="h-48 shrink-0">
          <NetworkStageSvg actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} onSelectHop={setHopIndex} />
        </div>
        <HopScrubber hops={hops} activeHopIndex={safeHopIdx} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={(d) => setHopIndex((p) => Math.min(hops.length - 1, Math.max(0, p + d)))} onSelectHop={setHopIndex} />
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <FieldExplorerPane
            schema={effectiveSchema}
            hop={effectiveHop}
            activeTab={activeTab}
            userToggledOptionalIds={userOptionals}
            disabledOptionalIds={disabledOptionals}
            customFieldValues={customValues}
            highlightedFieldId={highlightedFieldId}
            patchesByField={patchesByField}
            forbiddenIds={forbiddenIds}
            onChangeTab={setActiveTab}
            onHighlightField={setHighlightedFieldId}
            onToggleOptional={(fieldId, active) => {
              if (active) { setUserOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setDisabledOptionals((p) => new Set(p).add(fieldId)); }
              else { setDisabledOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setUserOptionals((p) => new Set(p).add(fieldId)); }
            }}
            onChangeCustomValue={(id, val) => setCustomValues((p) => ({ ...p, [id]: val }))}
          />
          <WirePayloadPane schema={effectiveSchema} result={synthesized} highlightedFieldId={highlightedFieldId} onSelectField={setHighlightedFieldId} />
        </div>
      </main>
    </div>
  );
}
