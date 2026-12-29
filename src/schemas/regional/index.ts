import type { MessageSchemaDef } from '../../types/simulator';
import { nachaAchSchema } from './nacha_ach';
import { NPCI_UPI_SCHEMAS } from './npci_upi_xml';
import { swiftMt103Schema } from './swift_mt103';

export const REGIONAL_SCHEMAS: MessageSchemaDef[] = [
  swiftMt103Schema,
  nachaAchSchema,
  ...NPCI_UPI_SCHEMAS,
];
