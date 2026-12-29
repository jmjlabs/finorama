import type { MessageSchemaDef } from '../../types/simulator';
import { caaa002Schema, cain003Schema } from './caaa002_cain003';
import {
  caad001Schema,
  caaa001Schema,
  cain001Schema,
  cain002Schema,
  casp001Schema,
} from './caaa_cain_casp_caad';
import { iso8583_0100, iso8583_0110, iso8583_0220, iso8583_0400 } from './iso8583';
import { ISO8583_EXTENDED_SCHEMAS } from './iso8583_extended';
import { OCT_AFT_SCHEMAS } from './iso8583_oct_aft';
import { ISO20022_ATM_SCHEMAS } from './iso20022_atm';
import { ISO20022_CARD_POS_SCHEMAS } from './iso20022_card_pos';

export const CARD_SCHEMAS: MessageSchemaDef[] = [
  iso8583_0100,
  iso8583_0110,
  iso8583_0220,
  iso8583_0400,
  ...ISO8583_EXTENDED_SCHEMAS,
  ...OCT_AFT_SCHEMAS,
  casp001Schema,
  caaa001Schema,
  caaa002Schema,
  cain001Schema,
  cain002Schema,
  cain003Schema,
  caad001Schema,
  ...ISO20022_CARD_POS_SCHEMAS,
  ...ISO20022_ATM_SCHEMAS,
];
