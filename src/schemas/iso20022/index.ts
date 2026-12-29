import type { MessageSchemaDef } from '../../types/simulator';
import { ACMT_EBAM_SCHEMAS } from './acmt_ebam';
import { ACMT_SWITCH_SCHEMAS } from './acmt_switch';
import { acmt023Schema, acmt024Schema } from './acmt023_024';
import { ADMI_SCHEMAS } from './admi002_004_007_024';
import { camt052Schema, camt053Schema } from './camt052_053';
import { camt054Schema } from './camt054';
import { camt027Schema, camt029Schema, camt055Schema, camt056Schema } from './camt055_056_029_027';
import { CAMT_EXTENDED_SCHEMAS } from './camt_extended_a2a';
import { CAMT_RTGS_SCHEMAS } from './camt_rtgs';
import { REDA_BLMT_AUTH_SCHEMAS } from './reda_blmt_auth';
import { pacs002Schema } from './pacs002';
import { pacs003Schema } from './pacs003';
import { pacs004Schema } from './pacs004';
import { pacs007Schema } from './pacs007';
import { pacs008Schema } from './pacs008';
import { pacs009Schema } from './pacs009';
import { pacs028Schema } from './pacs028';
import { PACS_EXTENDED_SCHEMAS } from './pacs010_029';
import { pain001Schema } from './pain001';
import { pain002Schema } from './pain002';
import { pain008Schema, pain009Schema, pain012Schema } from './pain008_009_012';
import { pain013Schema, pain014Schema } from './pain013_014';
import { PAIN_MANDATES_REV_SCHEMAS } from './pain_mandates_rev';
import { REMT_SCHEMAS } from './remt001_002';

export const ISO20022_SCHEMAS: MessageSchemaDef[] = [
  pain001Schema, pain002Schema, pain008Schema, pain009Schema, pain012Schema,
  pain013Schema, pain014Schema, ...PAIN_MANDATES_REV_SCHEMAS,
  pacs002Schema, pacs003Schema, pacs004Schema, pacs007Schema, pacs008Schema,
  pacs009Schema, pacs028Schema, ...PACS_EXTENDED_SCHEMAS,
  camt027Schema, camt029Schema, camt052Schema, camt053Schema, camt054Schema,
  camt055Schema, camt056Schema, ...CAMT_EXTENDED_SCHEMAS, ...CAMT_RTGS_SCHEMAS,
  acmt023Schema, acmt024Schema, ...ACMT_SWITCH_SCHEMAS, ...ACMT_EBAM_SCHEMAS,
  ...REMT_SCHEMAS,
  ...ADMI_SCHEMAS,
  ...REDA_BLMT_AUTH_SCHEMAS,
];
