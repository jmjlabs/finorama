import type { RailDefinition } from '../../types/rails';
import { IN_NPCI_IMPS } from './in_imps';
import { IN_NPCI_NACH, IN_NPCI_RUPAY_NFS } from './in_nach_rupay';
import { IN_RBI_NEFT } from './in_neft';
import { IN_NPCI_UPI_AUTOPAY } from './in_upi_autopay';
import { IN_NPCI_UPI, IN_RBI_RTGS } from './in_upi_rtgs';

export const IN_RAILS: RailDefinition[] = [
  IN_NPCI_UPI,
  IN_NPCI_UPI_AUTOPAY,
  IN_NPCI_IMPS,
  IN_RBI_NEFT,
  IN_RBI_RTGS,
  IN_NPCI_NACH,
  IN_NPCI_RUPAY_NFS,
];
