import { useEffect, useMemo, useState } from 'react';
import { getDefaultInputs, getDefaultOptions } from '../engine/appDefaults';
import {
  findBestTargetForScenario, getCanonicalScenarioTitle, getRailMechanicsSubtitle, getRailsForEcosystem,
  getSameGoalComparisons, getSupportedScenarioNumbers, partitionRailsForScenario,
  resolveEcosystemSelection, type OtherDomainRailEntry,
} from '../engine/ecosystemNavigator';
import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import { dispatchPayloadSynthesis } from '../engine/payloadDispatcher';
import { applyCountryAndRailToFlow, getEffectiveSchema } from '../engine/railResolver';
import { resolveScreenPeek } from '../engine/screenPeekResolver';
import { resolveHopPlumbingDetails } from '../engine/settlementPlumbingResolver';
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
import { MobileHopDock } from './MobileHopDock';
import { MobileStoryCard } from './MobileStoryCard';
import { NetworkStageSvg } from './NetworkStageSvg';
import { RailIntelligenceBar } from './RailIntelligenceBar';
import { ScenarioDrawer } from './ScenarioDrawer';
import { StageScreenPeekBar } from './StageScreenPeekBar';
import { StoryDockPanel } from './StoryDockPanel';
import { StoryEnvelopeCard } from './StoryEnvelopeCard';
import { StoryStepPlumbingCard } from './StoryStepPlumbingCard';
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
  const [pendingSwitch, setPendingSwitch] = useState<OtherDomainRailEntry | null>(null);
  const [countryNotice, setCountryNotice] = useState<string | null>(null);

  const readingDepth: ReadingDepth = viewMode === 'story' ? 'simple' : 'technical';
  const showScreens = screensOverride ?? viewMode === 'story';
  const applyViewMode = (next: AppViewMode) => { setViewMode(next); setWireViewMode(next === 'story' ? 'translated' : 'raw'); setScreensOverride(null); if (next === 'tech' && isMobile) setMobileTab('wire'); };

  const scenario = useMemo(() => SCENARIO_LIST.find((s) => s.slug === slug) ?? SCENARIO_LIST[0], [slug]);
  const countryProfile = COUNTRY_BY_CODE[countryCode] ?? COUNTRY_BY_CODE.GLOBAL;
  const ecosystemRails = useMemo(() => getRailsForEcosystem(countryCode), [countryCode]);
  const { compatibleRails, otherDomainRails } = useMemo(() => partitionRailsForScenario(countryCode, scenario.number), [countryCode, scenario.number]);
  const activeRail = useMemo(() => compatibleRails.find((r) => r.railId === railId) ?? ecosystemRails.find((r) => r.railId === railId) ?? compatibleRails[0] ?? ecosystemRails[0], [compatibleRails, ecosystemRails, railId]);
  const displayTitle = useMemo(() => getCanonicalScenarioTitle(scenario, countryCode), [scenario, countryCode]);
  const railMechanicsSubtitle = useMemo(() => getRailMechanicsSubtitle(scenario, activeRail), [scenario, activeRail]);
  const comparisons = useMemo(() => getSameGoalComparisons(scenario.number, countryCode, activeRail.railId), [scenario.number, countryCode, activeRail.railId]);

  const { actors, hops, effectiveInputs } = useMemo(() => applyCountryAndRailToFlow({ countryCode, rail: activeRail, scenario, inputs, options, altFormatLabel }), [countryCode, activeRail, scenario, inputs, options, altFormatLabel]);
  const safeHopIdx = Math.min(hopIndex, Math.max(0, hops.length - 1));
  const activeHop = hops[safeHopIdx];
  const baseSchema = SCHEMA_REGISTRY[activeHop.formatId] ?? SCHEMA_REGISTRY['pacs.008.001.08'];
  const { schema: effectiveSchema, patchesByField, forbiddenIds } = useMemo(() => getEffectiveSchema(baseSchema, activeRail, activeHop.formatId), [baseSchema, activeRail, activeHop.formatId]);
  const vaultsOpen = vaultsOverride ?? shouldDefaultVaultsOpen(scenario, activeRail, actors, hops);
  const vaultResult = useMemo(() => resolveActorVaultBadges({ scenario, rail: activeRail, actors, hops, currentHopIndex: safeHopIdx, chairPerspective }), [scenario, activeRail, actors, hops, safeHopIdx, chairPerspective]);
  const screenPeek = useMemo(() => resolveScreenPeek({ scenario, rail: activeRail, actors, hops, currentHopIndex: safeHopIdx, inputs: effectiveInputs }), [scenario, activeRail, actors, hops, safeHopIdx, effectiveInputs]);

  const effectiveHop: TransactionHop = useMemo(() => {
    const merged = activeHop.fieldOverrides.map((ov) => (customValues[ov.fieldId] !== undefined ? { ...ov, value: customValues[ov.fieldId] } : ov));
    const seen = new Set(merged.map((o) => o.fieldId));
    for (const [fieldId, value] of Object.entries(customValues)) if (!seen.has(fieldId)) merged.push({ fieldId, value, lineage: 'BORN' });
    return { ...activeHop, fieldOverrides: merged };
  }, [activeHop, customValues]);

  const synthesized = useMemo(() => dispatchPayloadSynthesis(effectiveSchema, effectiveHop, effectiveInputs, userOptionals, new Set([...disabledOptionals, ...forbiddenIds])), [effectiveSchema, effectiveHop, effectiveInputs, userOptionals, disabledOptionals, forbiddenIds]);
  const subtitles = useMemo(() => formatWireSubtitles(synthesized, effectiveSchema, effectiveHop.fieldOverrides), [synthesized, effectiveSchema, effectiveHop.fieldOverrides]);
  const plumbing = useMemo(() => resolveHopPlumbingDetails({ scenario, rail: activeRail, actors, hops, currentHopIndex: safeHopIdx, inputs: effectiveInputs, schema: effectiveSchema }), [scenario, activeRail, actors, hops, safeHopIdx, effectiveInputs, effectiveSchema]);
  const envelopeSummary = useMemo(() => extractStoryEnvelopeFacts({ hop: effectiveHop, schema: effectiveSchema, actors, inputs: effectiveInputs, feeAndSchemeRuleLabel: plumbing.feeAndSchemeRuleLabel }), [effectiveHop, effectiveSchema, actors, effectiveInputs, plumbing.feeAndSchemeRuleLabel]);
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
      const el = e.target as HTMLElement | null;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el?.isContentEditable) return;
      if (e.key === 'Home') { e.preventDefault(); setIsPlaying(false); setHopIndex(0); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { if (e.key === 'ArrowDown') e.preventDefault(); setHopIndex((p) => Math.min(hops.length - 1, p + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { if (e.key === 'ArrowUp') e.preventDefault(); setHopIndex((p) => Math.max(0, p - 1)); }
      else if (e.key === ' ') { e.preventDefault(); setIsPlaying((p) => !p); }
      else if (e.key === 't' || e.key === 'T') applyViewMode(viewMode === 'story' ? 'tech' : 'story');
      else if (e.key === 'Escape') { setDecodedTerm(null); setPendingSwitch(null); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hops.length, viewMode, isMobile]);

  const resetTransient = (nextSlug: string, nextCountry: CountryCode, forceInputs = false) => {
    setSlug(nextSlug); setHopIndex(0); setAltFormatLabel(undefined); setVaultsOverride(null); setPendingSwitch(null);
    if (!inputsEdited || forceInputs) { setInputs(getDefaultInputs(nextSlug, nextCountry)); if (forceInputs) setInputsEdited(false); }
    setOptions(getDefaultOptions(nextSlug)); setUserOptionals(new Set()); setDisabledOptionals(new Set()); setCustomValues({}); setHighlightedFieldId(undefined); setIsPlaying(false);
  };

  const handleSelectCountry = (nextCountry: CountryCode) => {
    const next = resolveEcosystemSelection(nextCountry, scenario.number);
    const nextSc = SCENARIO_LIST.find((s) => s.number === next.scenarioNumber) ?? SCENARIO_LIST[0];
    setCountryCode(next.country); setRailId(next.rail.railId);
    setCountryNotice(next.keptScenario ? null : `#${String(scenario.number).padStart(2, '0')} has no domestic rail in ${COUNTRY_BY_CODE[nextCountry]?.name ?? nextCountry} — switched to #${String(nextSc.number).padStart(2, '0')} on ${next.rail.shortLabel}.`);
    resetTransient(nextSc.slug, next.country, !inputsEdited);
  };

  const handleSelectCompatibleRail = (nextRailId: string) => {
    setRailId(nextRailId); setHopIndex(0); setAltFormatLabel(undefined); setVaultsOverride(null); setPendingSwitch(null); setHighlightedFieldId(undefined); setIsPlaying(false);
  };

  const handleConfirmOtherSwitch = (entry: OtherDomainRailEntry) => {
    const nextSc = SCENARIO_LIST.find((s) => s.number === entry.suggestedScenarioNumber) ?? scenario;
    setRailId(entry.rail.railId); setPendingSwitch(null); resetTransient(nextSc.slug, countryCode);
  };

  const handleSelectScenario = (nextSlug: string, preferredRailId?: string) => {
    const nextSc = SCENARIO_LIST.find((s) => s.slug === nextSlug) ?? SCENARIO_LIST[0];
    setCountryNotice(null);
    if (preferredRailId && getSupportedScenarioNumbers(RAIL_REGISTRY[preferredRailId], countryCode).includes(nextSc.number)) {
      setRailId(preferredRailId); resetTransient(nextSc.slug, countryCode); return;
    }
    if (getSupportedScenarioNumbers(activeRail, countryCode).includes(nextSc.number)) { resetTransient(nextSc.slug, countryCode); return; }
    const target = findBestTargetForScenario(nextSc.number, countryCode);
    setCountryCode(target.country); setRailId(target.rail.railId); resetTransient(nextSc.slug, target.country);
  };

  const stepHop = (delta: number) => setHopIndex((p) => Math.min(hops.length - 1, Math.max(0, p + delta)));
  const fieldPane = <FieldExplorerPane isMobile={isMobile} actors={actors} schema={effectiveSchema} hop={effectiveHop} hopIndex={safeHopIdx} hopCount={hops.length} readingDepth={readingDepth} activeTab={activeTab} userToggledOptionalIds={userOptionals} disabledOptionalIds={disabledOptionals} customFieldValues={customValues} highlightedFieldId={highlightedFieldId} patchesByField={patchesByField} forbiddenIds={forbiddenIds} plumbing={plumbing} onChangeReadingDepth={(d) => applyViewMode(d === 'simple' ? 'story' : 'tech')} onChangeTab={setActiveTab} onHighlightField={setHighlightedFieldId} onDecodeTerm={(t) => setDecodedTerm(t)} onViewInWire={(fid) => { setHighlightedFieldId(fid); setMobileTab('wire'); }} onToggleOptional={(fieldId, active) => { if (active) { setUserOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setDisabledOptionals((p) => new Set(p).add(fieldId)); } else { setDisabledOptionals((p) => { const n = new Set(p); n.delete(fieldId); return n; }); setUserOptionals((p) => new Set(p).add(fieldId)); } }} onChangeCustomValue={(id, val) => setCustomValues((p) => ({ ...p, [id]: val }))} />;
  const wirePane = <WirePayloadPane isMobile={isMobile} schema={effectiveSchema} result={synthesized} subtitles={subtitles} readingDepth={readingDepth} wireViewMode={wireViewMode} highlightedFieldId={highlightedFieldId} onChangeWireViewMode={setWireViewMode} onDecodeTerm={(t) => setDecodedTerm(t)} onSelectField={setHighlightedFieldId} onSwitchToTechnical={() => applyViewMode('tech')} />;
  const stageProps = { scenario, rail: activeRail, theme, actors, hops, activeHopIndex: safeHopIdx, schemas: SCHEMA_REGISTRY, isPlaying, showZones, showScreens, vaultsOpen, vaultBadges: vaultResult.badges, hasCorrespondentAccount: vaultResult.hasCorrespondentAccount, chairPerspective, chairExplainer: vaultResult.chairExplainer, onTogglePlay: () => setIsPlaying((p) => !p), onStep: stepHop, onToggleZones: () => setShowZones((z) => !z), onToggleScreens: () => setScreensOverride(!showScreens), onToggleVaults: () => setVaultsOverride(!vaultsOpen), onChangeChairPerspective: setChairPerspective, onDecodeTerm: (t: string) => setDecodedTerm(t), onSelectHop: (idx: number) => { setIsPlaying(false); setHopIndex(idx); } };

  return (
    <div className="flex h-dvh w-screen overflow-hidden overflow-x-clip bg-[var(--fin-bg)] text-[var(--fin-text)]">
      <ScenarioDrawer isMobile={isMobile} scenarios={SCENARIO_LIST} countryCode={countryCode} countryFlag={countryProfile.flagEmoji} countryName={countryProfile.name} ecosystemRails={ecosystemRails} activeRail={activeRail} selectedSlug={scenario.slug} isOpen={drawerOpen} onToggleOpen={() => setDrawerOpen((p) => !p)} onSelectCountry={handleSelectCountry} onSelectScenario={handleSelectScenario} onSwitchToGlobal={() => handleSelectCountry('GLOBAL')} />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ControlDeck isMobile={isMobile} scenario={scenario} displayTitle={displayTitle} inputs={effectiveInputs} options={options} inputsEdited={inputsEdited} theme={theme} readingDepth={readingDepth} countryCode={countryCode} ecosystemRails={ecosystemRails} compatibleRails={compatibleRails} otherDomainRails={otherDomainRails.map((o) => o.rail)} activeRail={activeRail} altFormatLabel={altFormatLabel} onToggleDrawer={() => setDrawerOpen((p) => !p)} onChangeReadingDepth={(d) => applyViewMode(d === 'simple' ? 'story' : 'tech')} onChangeCountry={handleSelectCountry} onChangeRail={(r) => { const found = otherDomainRails.find((o) => o.rail.railId === r); if (found) setPendingSwitch(found); else handleSelectCompatibleRail(r); }} onChangeAltFormat={(fmt) => { setAltFormatLabel(fmt); setHopIndex(0); }} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} onChangeInput={(k, v) => { setInputsEdited(true); setInputs((prev) => ({ ...prev, [k]: v })); }} onChangeOption={(id, val) => { setOptions((prev) => ({ ...prev, [id]: val })); setHopIndex(0); }} onReset={() => resetTransient(scenario.slug, countryCode, true)} />
        <RailIntelligenceBar isMobile={isMobile} countryCode={countryCode} countryName={countryProfile.name} scenarioNumber={scenario.number} rail={activeRail} railMechanicsSubtitle={railMechanicsSubtitle} compatibleRails={compatibleRails} otherDomainRails={otherDomainRails} otherEcosystemComparisons={comparisons.otherEcosystemRails} pendingSwitch={pendingSwitch} onSelectCompatibleRail={handleSelectCompatibleRail} onRequestOtherDomainRail={setPendingSwitch} onConfirmOtherDomainSwitch={handleConfirmOtherSwitch} onDismissPendingSwitch={() => setPendingSwitch(null)} onJumpToComparison={(c, r) => { setCountryCode(c); setRailId(r); setCountryNotice(null); setAltFormatLabel(undefined); setHopIndex(0); setHighlightedFieldId(undefined); if (!inputsEdited) setInputs(getDefaultInputs(scenario.slug, c)); }} />
        {countryNotice && (
          <div className="flex items-center justify-between gap-2 border-b border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[10.5px] text-sky-300">
            <span>{countryNotice}</span>
            <button type="button" onClick={() => setCountryNotice(null)} className="shrink-0 rounded border border-sky-500/40 px-2 py-0.5 text-[10px]">Dismiss</button>
          </div>
        )}
        {isMobile ? (
          viewMode === 'story' ? (
            <><div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-24"><div className="shrink-0"><NetworkStageSvg isMobile hideFloatingDock {...stageProps} /></div>{showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}<div className="px-3"><StoryStepPlumbingCard compact actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} plumbing={plumbing} onStep={stepHop} onDecodeTerm={(t) => setDecodedTerm(t)} /></div><div className="px-3"><StoryEnvelopeCard compact summary={envelopeSummary} technicalBadge={activeLabel.technicalBadge} onInspectWire={() => applyViewMode('tech')} /></div></div><MobileHopDock actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={stepHop} onSelectHop={setHopIndex} /></>
          ) : (
            <><div className="grid shrink-0 grid-cols-3 border-b border-[var(--fin-border)] bg-[var(--fin-surface)] text-[11px] font-semibold">{([['stage', '1. Stage'], ['fields', `2. Fields (${effectiveSchema.fields.length})`], ['wire', '3. Wire Code']] as const).map(([id, lbl]) => <button key={id} type="button" onClick={() => setMobileTab(id)} className={`min-h-11 border-b-2 px-1 transition ${mobileTab === id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-[var(--fin-text-muted)]'}`}>{lbl}</button>)}</div><div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-24">{mobileTab === 'stage' && (<><div className="shrink-0"><NetworkStageSvg isMobile hideFloatingDock {...stageProps} /></div><MobileStoryCard actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} onStep={stepHop} onDecodeTerm={(t) => setDecodedTerm(t)} /></>)}{mobileTab === 'fields' && fieldPane}{mobileTab === 'wire' && wirePane}</div><MobileHopDock actors={actors} hops={hops} activeHopIndex={safeHopIdx} schemas={SCHEMA_REGISTRY} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying((p) => !p)} onStep={stepHop} onSelectHop={setHopIndex} /></>
          )
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {viewMode === 'story' ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <div className="relative min-h-[260px] flex-1 overflow-hidden"><NetworkStageSvg {...stageProps} /></div>
                {showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}
                <StoryDockPanel actors={actors} hop={effectiveHop} schema={effectiveSchema} hopIndex={safeHopIdx} hopCount={hops.length} plumbing={plumbing} envelopeSummary={envelopeSummary} onDecodeTerm={(t) => setDecodedTerm(t)} onInspectWire={() => applyViewMode('tech')} />
              </div>
            ) : (
              <>
                <div className="relative h-[220px] shrink-0 overflow-hidden xl:h-[240px]"><NetworkStageSvg compact {...stageProps} /></div>
                {showScreens && <StageScreenPeekBar leftScreen={screenPeek.leftScreen} rightScreen={screenPeek.rightScreen} />}
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">{fieldPane}{wirePane}</div>
              </>
            )}
          </div>
        )}
      </main>
      {decodedTerm && <AcronymDecoderPopover term={decodedTerm} onClose={() => setDecodedTerm(null)} onSelectTerm={setDecodedTerm} />}
    </div>
  );
}
