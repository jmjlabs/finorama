import type { RailDefinition } from '../types/rails';
import { BR_RAILS } from './br/br_pix';
import { EU_RAILS } from './eu';
import { GB_RAILS } from './gb/gb_chaps_fps';
import { GLOBAL_RAILS } from './global/globalRails';
import { IN_RAILS } from './in/in_upi_rtgs';
import { US_RAILS } from './us/usRails';

export { COUNTRIES, COUNTRY_BY_CODE } from './countries';

export const RAIL_LIST: RailDefinition[] = [
  ...GLOBAL_RAILS,
  ...EU_RAILS,
  ...US_RAILS,
  ...IN_RAILS,
  ...GB_RAILS,
  ...BR_RAILS,
];

export const RAIL_REGISTRY: Record<string, RailDefinition> = Object.fromEntries(
  RAIL_LIST.map((r) => [r.railId, r])
);
