import type { ScenarioDefinition } from '../types/simulator';
import { PILLAR1_SCENARIOS } from './pillar1';
import { PILLAR2_SCENARIOS } from './pillar2';
import { PILLAR3_SCENARIOS } from './pillar3';
import { PILLAR4_SCENARIOS } from './pillar4';

export const SCENARIO_LIST: ScenarioDefinition[] = [
  ...PILLAR1_SCENARIOS,
  ...PILLAR2_SCENARIOS,
  ...PILLAR3_SCENARIOS,
  ...PILLAR4_SCENARIOS,
];
