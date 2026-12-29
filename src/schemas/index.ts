import type { MessageSchemaDef } from '../types/simulator';
import { CARD_SCHEMAS } from './card';
import { CROSSRAIL_SCHEMAS } from './crossrail';
import { ISO20022_SCHEMAS } from './iso20022';
import { REGIONAL_SCHEMAS } from './regional';

const ALL_SCHEMAS: MessageSchemaDef[] = [
  ...ISO20022_SCHEMAS,
  ...CARD_SCHEMAS,
  ...CROSSRAIL_SCHEMAS,
  ...REGIONAL_SCHEMAS,
];

export const SCHEMA_REGISTRY: Record<string, MessageSchemaDef> = Object.fromEntries(
  ALL_SCHEMAS.map((schema) => [schema.formatId, schema])
);
