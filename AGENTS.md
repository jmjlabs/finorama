# FINORAMA — AI Coding Agent Instructions

`finorama` is a 100% client-side, interactive payment message simulator hosted on GitHub Pages (`base: '/finorama/'`). It visualizes behind-the-scenes actors, ledger holds vs. settlements, dynamic flow branching, and live message synthesis across ISO 20022, ISO 8583, and Cross-Rail APIs.

## 1. Authoritative Repository Pointers
Before writing or modifying code, inspect these four anchor files:
1. **`SCENE_CATALOG.md`** — **Single source of truth for all scenarios** (Pillar I–IV, Scenarios 01–60, plus any 61+ additions). Check `[ ]` vs `[x]` status, slugs, default chains, and required mutator controls here.
2. **`src/types/simulator.ts`** — **FROZEN TypeScript contract** (created in Package 1). Do NOT rename or break existing interfaces when implementing Packages 2–6 or new scenarios.
3. **`src/schemas/index.ts`** — Barrel registry (`SCHEMA_REGISTRY`) mapping `formatId` (e.g., `'pacs.008.001.08'`, `'iso8583.0100'`) to `MessageSchemaDef`.
4. **`src/scenarios/index.ts`** — Barrel list (`SCENARIO_LIST`) exporting all implemented `ScenarioDefinition` objects sorted by `number`.

## 2. Non-Negotiable Architecture Rules
- **Static GitHub Pages Hosting:** Vite + React 19 + TypeScript + `@tailwindcss/vite` + `lucide-react`. `vite.config.ts` MUST set `base: '/finorama/'`. Build script MUST copy `dist/index.html` to `dist/404.html`. Store UI state in `window.location.hash` (`urlState.ts`), never `BrowserRouter` paths.
- **One Scenario Per File (< 200 lines):** Place each scenario in its own modular file under `src/scenarios/pillar<1|2|3|4>/s<NN>_<short_name>.ts` (e.g., `src/scenarios/pillar1/s01_instant_domestic.ts`). Keep every file under 200–250 lines.
- **Dynamic Payload Synthesis Only:** Never hardcode raw XML blocks or static ISO 8583 hex bitmaps inside scenario files. Scenarios pass declarative `fieldOverrides` into `SCHEMA_REGISTRY` definitions so `xmlSynthesizer.ts`, `iso8583Synthesizer.ts`, and `jsonSynthesizer.ts` generate payloads and per-line hover maps dynamically.
- **All Available Fields at Every Hop:** Every schema in `src/schemas/` must define both Mandatory (`defaultActive: true`) and at least 4–6 Optional/Conditional (`defaultActive: false`) fields with `plainMeaning`, `laymanAnalogy`, and `sampleValue`. Users can toggle optional fields ON/OFF in `FieldExplorerPane` and watch the XML or ISO 8583 64/128-bit hex bitmap recalculate live.
- **SR 2026 ISO 20022 Compliance:** Use structured postal address paths (`PstlAdr/StrtNm`, `PstlAdr/BldgNb`, `PstlAdr/PstCd`, `PstlAdr/TwnNm`, `PstlAdr/Ctry`), not unstructured `AdrLine`. Wrap interbank ISO 20022 messages (`includeBah: true`) with `head.001.001.02` (`BusMsgEnvlp/AppHdr`).
- **Default Flow + Flow Mutators:** Every scenario must open in a zero-configuration Default Happy Path (`defaultInputs` + `defaultValue` on controls) AND alter its hops, actors, error flags, or payload math when the user changes any option in `controls`.
- **No Stubs or TODOs:** Output complete, compiling TypeScript.

## 3. Standard Operating Procedure (SOP): Implementing or Adding a Scenario
Follow these 6 steps whenever asked to build pending `[ ]` scenarios from `SCENE_CATALOG.md` OR add a brand-new scenario (61+):

1. **Read or Append to `SCENE_CATALOG.md`:**
   - If implementing existing catalog items, read their row(s) in `SCENE_CATALOG.md`.
   - If the user asks for a brand-new scenario not yet in `SCENE_CATALOG.md`, first append a new numbered row under the matching Pillar (or "Custom & Regional Extensions") using the template at the bottom of `SCENE_CATALOG.md`.
2. **Ensure All Schemas Exist (`src/schemas/`):**
   - Check every message format needed by the scenario's Default Chain and Mutator branches.
   - If a format is missing from `src/schemas/index.ts`, create its schema file under `src/schemas/iso20022/`, `src/schemas/card/`, or `src/schemas/crossrail/` and register it in `SCHEMA_REGISTRY`.
3. **Create the Scenario Module (`src/scenarios/pillar<N>/s<NN>_<short_name>.ts`):**
   - Export a `ScenarioDefinition` matching the number, `slug`, `pillar`, and `title` in `SCENE_CATALOG.md`.
   - Populate `controls` matching the **Mutators / Interactive Options** column in `SCENE_CATALOG.md`.
   - Implement `buildActors(inputs, options)` with realistic identifiers (BIC/IBAN/MID/TID) and starting balances. Use `track: 'COVER'` when rendering parallel liquidity corridors (e.g., `pacs.009 COV`).
   - Implement `buildHops(inputs, options)` with `elapsedTime`, `ledgerDeltas` (`holdDelta` vs `settledDelta`), `fieldOverrides` tagged with `lineage` (`'BORN' | 'CARRIED' | 'TRANSFORMED' | 'STRIPPED'`), and `strippedFromPrevious` notices at trust boundaries.
4. **Register in Barrel (`src/scenarios/index.ts`):**
   - Import the new `ScenarioDefinition` and insert it into `SCENARIO_LIST` in ascending `number` order.
5. **Verify Compilation & Catalog Integrity (Bun only — never `npm`/`npx`):**
   - Run `bun run verify`, `bun test` (via `src/engine/validateCatalog.test.ts`), and `bun run build`. Fix all TypeScript or missing `formatId` / `actorId` issues.
6. **Update Progress in `SCENE_CATALOG.md`:**
   - Flip the completed scenario checkbox from `- [ ]` to `- [x]` in `SCENE_CATALOG.md`.

## 4. Visual Color Grammar (Keep Consistent in UI Components)
- Obsidian Dark Canvas: `#0B0F19` (with Light Mode toggle)
- `pain` / Customer & Edge Initiation: Indigo `#6366F1`
- `pacs` / Interbank Clearing & Settlement: Emerald `#10B981`
- `camt` & `remt` / Ledger Reporting & Investigations: Amber `#F59E0B`
- `iso8583` & `iso20022-card` / Card & ATM Switch: Magenta `#D946EF`
- `api-json` / Open Banking & Webhooks: Violet `#8B5CF6`
- `acmt`, `blmt`, `reda`, `auth` / Accounts, Loans, Directories, Regulatory: Sky/Teal `#0EA5E9`
- Exceptions, Rejects, Bounces & Reversals (`isException: true`): Coral Red `#F43F5E`

## 5. Country, Rail & Custom Format Extension Architecture (Packages 7+)
1. **Source of Truth:** `RAIL_CATALOG.md` lists all countries, rails, format remaps, and scheme features. Check `[ ]` vs `[x]` status there whenever adding rails or formats.
2. **Zero-Breakage Overlay Rule:** Do NOT rewrite the 60 existing scenario files (`src/scenarios/pillar1..4/`) when adding a country or rail. Instead:
   - Define new non-ISO message schemas (such as `upi.reqpay.1.0`, `nacha.ach.file`, `swift.mt103`) in `src/schemas/regional/` and register them in `src/schemas/index.ts`.
   - Define country profiles in `src/rails/countries.ts` and individual rail modules in `src/rails/<country_or_global>/` registered in `src/rails/index.ts`.
   - `src/engine/railResolver.ts` infers each scenario's `FlowArchetype`, auto-selects the active country's matching `RailDefinition`, swaps or patches hop `formatId`s (`formatRemap` + `schemaPatches`), localizes currency/actors, and feeds `RailIntelligenceBar.tsx`.
3. **3-Level `Ecosystem → Rail → Supported Scenarios` Navigation (`ecosystemNavigator.ts` & `railResolver.ts`):**
   - Every `RailDefinition` declares `speedBadge`, `syntaxBadge`, `supportedScenarioNumbers`, and optional `scenarioTitleOverrides`.
   - **Cold-Start (`GLOBAL`):** Missing URL hash defaults `country = 'GLOBAL'`, `railId = 'GLOBAL_ISO20022'`, `scenarioNumber = 1`.
   - **Ecosystem Switch:** Picks the highest-priority rail in the new ecosystem supporting the active scenario (or falls back to the ecosystem's primary rail + its first supported scenario).
   - **Rail Switch:** Keeps the active scenario when listed in `supportedScenarioNumbers` (e.g., `UPI → IMPS → NEFT → RTGS` on `#01`), otherwise jumps to `supportedScenarioNumbers[0]`.
   - **Cross-Rail Comparison:** `getSameGoalComparisons` feeds the `"Compare Same Goal On:"` strip in `RailIntelligenceBar.tsx` for instant same-country and cross-country rail switching.
   - **Country Resolution Precedence:** `railResolver.ts` retains the 4-step precedence helper (`MANUAL_OVERRIDE` → `COUNTRY_PRIMARY` → `GLOBAL_DOMAIN_WITH_COUNTRY_CONTEXT` → `FALLBACK_GLOBAL_ISO`) for programmatic lookups and URL hydration.
4. **Bun-Only Toolchain:** Always use `bun install`, `bun run dev`, `bun run verify`, `bun test`, and `bun run build` (never `npm` or `npx`). `.github/workflows/deploy.yml` reuses `jmjlabs/.github/.github/workflows/deploy-pages.yaml@main`, which auto-detects Bun.
5. **Wire Syntax Support:** `WirePayloadPane.tsx` must render `XML`, `ISO8583` (bit matrix), `JSON`, `FIXED_TEXT` (with character-position column ruler for formats like 94-char NACHA ACH & 100/106-char UK Bacs STD18), and `SWIFT_MT` (FIN block tag viewer) with bi-directional `fieldId` hover highlighting.
6. **Stage Comprehension Overlays (`trustZoneResolver.ts` & `screenPeekResolver.ts`):** `NetworkStageSvg.tsx` automatically renders 3 adaptive trust-zone swimlanes (`Customer Edge` / `Interbank Highway` / `Recipient Ledger`, switching cleanly for Card/ATM and Institutional/RTGS flows) and `StageScreenPeekBar.tsx` synthesizes live sender/receiver device toasts for every scenario (`1..60+`) without modifying scenario files.
7. **Responsive Breakpoint Architecture (`useViewport.ts`):** Desktop (`>= 1024px`) preserves the 4-zone split workbench; Tablet (`768–1023px`) stacks stage + full-width workbench; Mobile (`< 768px`) keeps the unified `NetworkStageSvg` (touch-pan `Follow` / `Fit` auto-centering + `r=18` hit targets), slide-over drawer, swipeable Ecosystem/Rail strip, `MobileTuneSheet`, `StoryStepPlumbingCard`, and sticky thumb-zone `MobileHopDock`.
8. **Layout-Level `viewMode: 'story' | 'tech'` Split (`urlState.ts` & `StoryEnvelopeCard.tsx`):** Defaults to `'story'` (synced via `mode=story`/`mode=tech` hash and toggled via `T` shortcut). Story Mode gives Desktop/Tablet a Hero Stage (`~62%`) + `StageScreenPeekBar` + `StoryDockPanel` (zero raw wire/field panes) and Mobile a clean single vertical flow without tabs; Technical Mode collapses the stage (`compact={true}`) and hides `StageScreenPeekBar` by default to dedicate `~70%` vertical height to `FieldExplorerPane` + `WirePayloadPane` (and restores the 3-tab switcher on mobile).