import { useEffect, useMemo, useState } from 'react';
import { getDefaultInputs, getDefaultOptions } from '../engine/appDefaults';
import {
  findBestTargetForScenario, getRailsForEcosystem, getSameGoalComparisons,
  getScenarioDisplayTitle, getSupportedScenarioNumbers, resolveEcosystemSelection, resolveRailSelection,
} from '../engine/ecosystemNavigator';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import { dispatchPayloadSynthesis } from '../engine/payloadDispatcher';
import { applyCountryAndRailToFlow, getEffectiveSchema } from '../engine/railResolver';
import { resolveScreenPeek } from '../engine/screenPeekResolver';
import { extractStoryEnvelopeFacts } from '../engine/storyEnvelopeExtractor';
import { decodeUrlState, encodeUrlState, type AppViewMode } from '../engine/urlState';
import { resolveActorVaultBadges, shouldDefaultVaultsOpen, type NostroChairPerspective } from '../engine/vaultAccountResolver';
import { formatWireSubtitles } from '../engine/wireSubtitleFormatter';
import { useViewport } from '../hooks/useViewport';
import { COUNTRY_BY_CODE, RAIL_REGISTRY } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { CountryCode } from '../types/rails';
import type { TransactionHop, TransactionInputs } from '../types/simulator';
import { AcronymDecoderPopover } from './AcronymDecoderPopover';
import { ControlDeck, type ReadingDepth } from './ControlDeck';
import { FieldExplorerPane, type ExplorerTab } from './FieldExplorerPane';
import { HopTimelinePanel } from './HopTimelinePanel';
import { MobileHopDock } from './MobileHopDock';
import { MobileRelayStage } from './MobileRelayStage';
import { MobileStoryCard } from './MobileStoryCard';
import { NetworkStageSvg } from './NetworkStageSvg';
import { RailIntelligenceBar } from './RailIntelligenceBar';
import { ScenarioDrawer } from './ScenarioDrawer';
import { StageScreenPeekBar } from './StageScreenPeekBar';
import { StoryDockPanel } from './StoryDockPanel';
import { StoryEnvelopeCard } from './StoryEnvelopeCard';
import { WirePayloadPane, type WireViewMode } from './WirePayloadPane';

type MobileTab = 'stage' | 'fields' | 'wire';

export function AppShell() {
  const fallbackSlug = SCENARIO_LIST[0].slug;
  const initialUrl = useMemo(() => decodeUrlState(window.location.hash, fallbackSlug), [fallbackSlug]);
  const initialCountry: CountryCode = (initialUrl.country as CountryCode) || 'GLOBAL';
  const initialScenario = useMemo(() => SCENARIO_LIST.find((s) => s.slug === initialUrl.slug) ?? SCENARIO_LIST[0], [initialUrl.slug]);
  const initialRailId = useMemo(() => (initialUrl.rail && RAIL_REGISTRY[initialUrl.rail] ? initialUrl.rail : resolveEcosystemSelection(initialCountry, initialScenario.number).rail.railId), [initialUrl.rail, initialCountry, initialScenario.number]);

  const { isMobile, isDesktop } = useViewport();
  const [drawerOpen, setDrawerOpen] = useState(isDesktop);
  const [mobileTab, setMobileTab] = useState<MobileTab>('stage');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [viewMode, setViewMode] = useState<AppViewMode>(initialUrl.mode ?? 'story');
  const [wireViewMode, setWireViewMode] = useState<WireViewMode>(initialUrl.mode === 'tech' ? 'raw' : 'translated');
  const [slug, setSlug] = useState(initialScenario.slug);
  const [countryCode, setCountryCode] = useState<CountryCode>(initialCountry);
  const [railId, setRailId] = useState<string>(initialRailId);
  const [altFormatLabel, setAltFormatLabel] = useState<string | undefined>(initialUrl.altFmt);
  const [hopIndex, setHopIndex] = useState(initialUrl.hop);
  const [inputs, setInputs] = useState<TransactionInputs>(() => getDefaultInputs(initialScenario.slug, initialCountry));
  const [inputsEdited, setInputsEdited] = useState(false);
  const [options, setOptions] = useState<Record<string, string>>(() => ({ ...getDefaultOptions(initialScenario.slug), ...initialUrl.opts }));
  const [activeTab, setActiveTab] = useState<ExplorerTab>('active');
  const [highlightedFieldId, setHighlightedFieldId] = useState<string | undefined>();
  const [userOptionals, setUserOptionals] = useState<Set<string>>(() => new Set(initialUrl.fields));
  const [disabledOptionals, setDisabledOptionals] = useState<Set<string>>(() => new Set());
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [vaultsOverride, setVaultsOverride] = useState<boolean | null>(null);
  const [screensOverride, setScreensOverride] = useState<boolean | null>(null);
  const [showZones, setShowZones] = useState(true);
  const [chairPerspective, setChairPerspective] = useState<NostroChairPerspective>('ORIGIN_CHAIR');
  const [decodedTerm, setDecodedTerm] = useState<string | null>(null);

  const readingDepth: ReadingDepth = viewMode === 'story' ? 'simple' : 'technical';
  const showScreens = screensOverride ?? viewMode === 'story';

  const applyViewMode = (next: AppViewMode) => {
    setViewMode(next);
    setWireViewMode(next === 'story' ? 'translated' : 'raw');
    setScreensOverride(null);
    if (next === 'tech' && isMobile) setMobileTab('wire');
  };

  const scenario = useMemo(() => SCENARIO_LIST.find((s) => s.slug === slug) ?? SCENARIO_LIST[0], [slug]);
  const countryProfile = COUNTRY_BY_CODE[countryCode] ?? COUNTRY_BY_CODE.GLOBAL;
  const ecosystemRails = useMemo(() => getRailsForEcosystem(countryCode), [countryCode]);
  const activeRail = useMemo(() => ecosystemRails.find((r) => r.railId === railId) ?? RAIL_REGISTRY[railId] ?? ecosystemRails[0], [ecosystemRails, railId]);
  const displayTitle = useMemo(() => getScenarioDisplayTitle(scenario, activeRail), [scenario, activeRail]);
  const comparisons = useMemo(() => getSameGoalComparisons(scenario.number, countryCode, activeRail.railId), [scenario.number, countryCode, activeRail.railId]);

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

  const vaultsOpen = vaultsOverride ?? shouldDefaultVaultsOpen(scenario, activeRail, actors, hops);
  const vaultResult = useMemo(() => resolveActorVaultBadges({ scenario, rail: activeRail, actors, hops, currentHopIndex: safeHopIdx, chairPerspective }), [scenario, activeRail, actors, hops, safeHopIdx, chairPerspective]);
  const screenPeek = useMemo(() => resolveScreenPeek({ scenario, rail: activeRail, actors, hops, currentHopIndex: safeHopIdx, inputs: effectiveInputs }), [scenario, activeRail, actors, hops, safeHopIdx, effectiveInputs]);

  const effectiveHop: TransactionHop = useMemo(() => {
    const mergedOverrides = activeHop.fieldOverrides.map((ov) => (customValues[ov.fieldId] !== undefined ? { ...ov, value: customValues[ov.fieldId] } : ov));
    const existingIds = new Set(mergedOverrides.map((o) => o.fieldId));
    for (const [fieldId, value] of Object.entries(customValues)) {
      if (!existingIds.has(fieldId)) mergedOverrides.push({ fieldId, value, lineage: 'BORN' });
    }
    return { ...activeHop, fieldOverrides: mergedOverrides };
  }, [activeHop, customValues]);

  const synthesized = useMemo(
    () => dispatchPayloadSynthesis(effectiveSchema, effectiveHop, effectiveInputs, userOptionals, new Set([...disabledOptionals, ...forbiddenIds])),
    [effectiveSchema, effectiveHop, effectiveInputs, userOptionals, disabledOptionals, forbiddenIds]
  );

  const subtitles = useMemo(() => formatWireSubtitles(synthesized, effectiveSchema, effectiveHop.fieldOverrides), [synthesized, effectiveSchema, effectiveHop.fieldOverrides]);
  const envelopeSummary = useMemo(() => extractStoryEnvelopeFacts({ hop: effectiveHop, schema: effectiveSchema, actors, inputs: effectiveInputs }), [effectiveHop, effectiveSchema, actors, effectiveInputs]);
  const activeLabel = useMemo(() => deriveHopLaymanLabel(effectiveHop, effectiveSchema, actors), [effectiveHop, effectiveSchema, actors]);

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);
  useEffect(() => {
    const nextHash = encodeUrlState({ slug: scenario.slug, hop: safeHopIdx, mode: viewMode, country: countryCode, rail: activeRail.railId, altFmt: altFormatLabel, opts: options, fields: [...userOptionals] });
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, [scenario.slug, safeHopIdx, viewMode, countryCode, activeRail.railId, altFormatLabel, options, userOptionals]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => setHopIndex((prev) => { if (prev >= hops.length - 1) { setIsPlaying(false); return prev; } return prev + 1; }), 1600);
    return () => window.clearInterval(timer);
  }, [isPlaying, hops.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { if (e.key === 'ArrowDown') e.preventDefault(); setHopIndex((p) => Math.min(hops.length - 1, p + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { if (e.key === 'ArrowUp') e.preventDefault(); setHopIndex((p) => Math.max(0, p - 1)); }
      else if (e.key === ' ') { e.preventDefault(); setIsPlaying((p) => !p); }
      else if (e.key === 't' || e.key === 'T') applyViewMode(viewMode === 'story' ? 'tech' : 'story');
      else if (e.key === 'Escape') setDecodedTerm(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hops.length, viewMode, isMobile]);

  const resetTransientState = (nextSlug: string, nextCountry: CountryCode, forceResetInputs = false) => {
    setSlug(nextSlug); setHopIndex(0); setAltFormatLabel(undefined); setVaultsOverride(null);
    if (!inputsEdited || forceResetInputs) { setInputs(getDefaultInputs(nextSlug, nextCountry)); if (forceResetInputs) setInputsEdited(false); }
    setOptions(getDefaultOptions(nextSlug)); setUserOptionals(new Set()); setDisabledOptionals(new Set()); setCustomValues({}); setHighlightedFieldId(undefined); setIsPlaying(false);
  };

  const handleSelectCountry = (nextCountry: CountryCode) => {
    const next = resolveEcosystemSelection(nextCountry, scenario.number);
    const nextSc = SCENARIO_LIST.find((s) => s.number === next.scenarioNumber) ?? SCENARIO_LIST[0];
    setCountryCode(next.country); setRailId(next.rail.railId); resetTransientState(nextSc.slug, next.country, !inputsEdited);
  };

  const handleSelectRail = (nextRailId: string) => {
    const next = resolveRailSelection(nextRailId, scenario.number, countryCode);
    const nextSc = SCENARIO_LIST.find((s) => s.number === next.scenarioNumber) ?? scenario;
    setRailId(next.rail.railId);
    if (nextSc.slug !== slug) resetTransientState(nextSc.slug, countryCode);
    else { setHopIndex(0); setAltFormatLabel(undefined); setVaultsOverride(null); setHighlightedFieldId(undefined); setIsPlaying(false); }
  };

  const handleSelectScenario = (nextSlug: string) => {
    const nextSc = SCENARIO_LIST.find((s) => s.slug === nextSlug) ?? SCENARIO_LIST[0];
    if (getSupportedScenarioNumbers(activeRail, countryCode).includes(nextSc.number)) { resetTransientState(nextSc.slug, countryCode); return; }
    const target = findBestTargetForScenario(nextSc.number, countryCode);
    setCountryCode(target.country); setRailId(target.rail.railId); resetTransientState(nextSc.slug, target.country);
  };

  const stepHop = (delta: number) => setHopIndex((p) => Math.min(hops.length - 1, Math.max(0, p + delta)));
  const fieldPane = <FieldExplorerPane isMobile={isMobile} actors={actors} schema={effectiveSchema} hop={effectiveHop} hopIndex={safeHopIdx} hopCount={hops.length} readingDepth={readingDepth} activeTab={activeTab} userToggledOptionalIds={userOptionals} disabledOptionalIds={disabledOptionals} customFieldValues={customValues} highlightedFieldId={highlightedFieldId} patchesByField={patchesByField} forbiddenIds={forbiddenIds} onStep={stepHop} onChangeReadingDepth={(d) => applyViewMode(d === 'simple' ? 'story' : 'tech')} onChangeTab={setActiveTab} onHighlightField={setHighlightedFieldId} onDecodeTerm={(t) => setDecodedTerm(t)} onViewInWire={(fid) => { setHighlightedFieldId(fid); setMobileTab('wire'); }} onToggleOptional={(fieldId, active) => { if (active) { setUserOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setDisabledOptionals((p) => new Set(p).add(fieldId)); } else { setDisabledOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setUserOptionals((p) => new Set(p).add(fieldId)); } }} onChangeCustomValue={(id, val) => setCustomValues((p) => ({ ...p, [id]: val }))} />;
  const wirePane = <WirePayloadPane isMobile={isMobile} schema={effectiveSchema} result={synthesized} subtitles={subtitles} readingDepth={readingDepth} wireViewMode={wireViewMode} highlightedFieldId={highlightedFieldId} onChangeWireViewMode={setWireViewMode} onDecodeTerm={(t) => setDecodedTerm(t)} onSelectField={setHighlightedFieldId} onSwitchToTechnical={() => applyViewMode('tech')} />;
  const stageProps = {
    scenario, rail: activeRail, theme, actors, hops, activeHopIndex: safeHopIdx, schemas: SCHEMA_REGISTRY,
    showZones, showScreens, vaultsOpen, vaultBadges: vaultResult.badges, hasCorrespondentAccount: vaultResult.hasCorrespondentAccount,
    chairPerspective, chairExplainer: vaultResult.chairExplainer,
    onToggleZones: () => setShowZones((z) => !z), onToggleScreens: () => setScreensOverride(!showScreens),
    onToggleVaults: () => setVaultsOverride(!vaultsOpen), onChangeChairPerspective: setChairPerspective,
    onDecodeTerm: (t: string) => setDecodedTerm(t), onSelectHop: setHopIndex,
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden overflow-x-clip bg-[var(--fin-bg)] text-[var(--fin-text)]">
      <ScenarioDrawer isMobile={isMobile} scenarios={SCENARIO_LIST} countryCode={countryCode} countryFlag={countryProfile.flagEmoji} countryName={countryProfile.name} ecosystemRails={ecosystemRails} activeRail={activeRail} selectedSlug={scenario.slug} isOpen={drawerOpen} onToggleOpen={() => setDrawerOpen((p) => !p)} onSelectCountry={handleSelectCountry} onSelectRail={handleSelectRail} onSelectScenario={handleSelectScenario} onSwitchToGlobal={() => handleSelectCountry('GLOBAL')} />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ControlDeck isMobile={isMobile} scenario={scenario} displayTitle={displayTitle} inputs={effectiveInputs} options={options} inputsEdited={inputsEdited} theme={theme} readingDepth={readingDepth} countryCode={countryCode} ecosystemRails={ecosystemRails} activeRail={activeRail} altFormatLabel={altFormatLabel} onToggleDrawer={() => setDrawerOpen((p) => !p)} onChangeReadingDepth={(d) => applyViewMode(d === 'simple' ? 'story' : 'tech')} onChangeCountry={handleSelectCountry} onChangeRail={handleSelectRail} onChangeAltFormat={(fmt) => { setAltFormatLabel(fmt); setHopIndex(0); }} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} onChangeInput={(k, v) => { setInputsEdited(true); setInputs((prev) => ({ ...prev, [k]: v })); }} onChangeOption={(id, val) => { setOptions((prev) => ({ ...prev, [id]: val })); setHopIndex(0); }} onReset={() => resetTransientState(scenario.slug, countryCode, true)} />
        <RailIntelligenceBar isMobile={isMobile} drawerOpen={drawerOpen} countryCode={countryCode} countryName={countryProfile.name} rail={activeRail} sameCountryComparisons={comparisons.sameCountryRails} otherEcosystemComparisons={comparisons.otherEcosystemRails} onJumpToComparison={(c, r) => { setCountryCode(c); setRailId(r); setAltFormatLabel(undefined); setHopIndex(0); setHighlightedFieldId(undefined); if (!inputsEdited) setInputs(getDefaultInputs(scenario.slug, c)); }} />
        {isMobile ? (
          viewMode === 'story' ? (
            <>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-20">
                <MobileStoryCard actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} onStep={stepHop} onDecodeTerm={(t) => setDecodedTerm(t)} />
                {showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}
                <MobileRelayStage {...stageProps} />
                <div className="px-3"><StoryEnvelopeCard compact summary={envelopeSummary} technicalBadge={activeLabel.technicalBadge} onInspectWire={() => applyViewMode('tech')} /></div>
              </div>
              <MobileHopDock actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={stepHop} onSelectHop={setHopIndex} />
            </>
          ) : (
            <>
              <div className="grid shrink-0 grid-cols-3 border-b border-[var(--fin-border)] bg-[var(--fin-surface)] text-[11px] font-semibold">
                {([['stage', '1. Stage'], ['fields', `2. Fields (${effectiveSchema.fields.length})`], ['wire', '3. Wire Code']] as const).map(([id, lbl]) => (
                  <button key={id} type="button" onClick={() => setMobileTab(id)} className={`min-h-11 border-b-2 px-1 transition ${mobileTab === id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-[var(--fin-text-muted)]'}`}>{lbl}</button>
                ))}
              </div>
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-20">
                {mobileTab === 'stage' && (<><MobileStoryCard actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} onStep={stepHop} onDecodeTerm={(t) => setDecodedTerm(t)} /><MobileRelayStage {...stageProps} /></>)}
                {mobileTab === 'fields' && fieldPane}
                {mobileTab === 'wire' && wirePane}
              </div>
              <MobileHopDock actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={stepHop} onSelectHop={setHopIndex} />
            </>
          )
        ) : (
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              {viewMode === 'story' ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                  <div className="min-h-[260px] flex-1"><NetworkStageSvg {...stageProps} /></div>
                  {showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}
                  <StoryDockPanel actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} envelopeSummary={envelopeSummary} onStep={stepHop} onDecodeTerm={(t) => setDecodedTerm(t)} onInspectWire={() => applyViewMode('tech')} />
                </div>
              ) : (
                <>
                  <div className={`${vaultsOpen ? 'h-44' : 'h-36'} shrink-0 transition-all`}><NetworkStageSvg compact {...stageProps} /></div>
                  {showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}
                  <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">{fieldPane}{wirePane}</div>
                </>
              )}
            </div>
            <HopTimelinePanel actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={stepHop} onSelectHop={setHopIndex} />
          </div>
        )}
      </main>
      {decodedTerm && <AcronymDecoderPopover term={decodedTerm} onClose={() => setDecodedTerm(null)} onSelectTerm={setDecodedTerm} />}
    </div>
  );
}
