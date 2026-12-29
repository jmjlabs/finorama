import type { MessageSchemaDef } from '../../types/simulator';
import { BCB_PIX_AUTO_SCHEMAS } from './bcb_pix_automatico';
import { nachaAchSchema } from './nacha_ach';
import { NPCI_IMPS_SCHEMAS } from './npci_imps_xml';
import { NPCI_UPI_AUTOPAY_SCHEMAS } from './npci_upi_autopay_xml';
import { NPCI_UPI_SCHEMAS } from './npci_upi_xml';
import { SFMS_NEFT_SCHEMAS } from './sfms_neft_ifn298';
import { swiftMt103Schema } from './swift_mt103';
import { UK_BACS_SCHEMAS } from './uk_bacs_std18';

export const REGIONAL_SCHEMAS: MessageSchemaDef[] = [
  swiftMt103Schema,
  nachaAchSchema,
  ...NPCI_UPI_SCHEMAS,
  ...NPCI_UPI_AUTOPAY_SCHEMAS,
  ...NPCI_IMPS_SCHEMAS,
  ...SFMS_NEFT_SCHEMAS,
  ...UK_BACS_SCHEMAS,
  ...BCB_PIX_AUTO_SCHEMAS,
];
