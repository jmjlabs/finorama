import type { RailDefinition } from '../../types/rails';
import { EU_SEPA_DD_B2B, EU_SEPA_DD_CORE } from './sepa_dd';
import { EU_SEPA_SCT } from './sepa_sct';
import { EU_SEPA_SCT_INST } from './sepa_sct_inst';
import { EU_TARGET_T2 } from './target_t2';

export const EU_RAILS: RailDefinition[] = [
  EU_SEPA_SCT_INST,
  EU_SEPA_SCT,
  EU_SEPA_DD_CORE,
  EU_SEPA_DD_B2B,
  EU_TARGET_T2,
];
