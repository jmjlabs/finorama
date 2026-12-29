import type { MessageSchemaDef } from '../../types/simulator';
import { nachaAchSchema } from './nacha_ach';
import { NPCI_IMPS_SCHEMAS } from './npci_imps_xml';
import { NPCI_UPI_SCHEMAS } from './npci_upi_xml';
import { SFMS_NEFT_SCHEMAS } from './sfms_neft_ifn298';
import { swiftMt103Schema } from './swift_mt103';

export const REGIONAL_SCHEMAS: MessageSchemaDef[] = [
  swiftMt103Schema,
  nachaAchSchema,
  ...NPCI_UPI_SCHEMAS,
  ...NPCI_IMPS_SCHEMAS,
  ...SFMS_NEFT_SCHEMAS,
];
