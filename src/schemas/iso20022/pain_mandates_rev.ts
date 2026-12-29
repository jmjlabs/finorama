import type { MessageSchemaDef } from '../../types/simulator';

function mkPainMndt(
  formatId: string,
  shortCode: string,
  root: string,
  title: string,
  purpose: string,
  actionLabel: string,
  actionVal: string
): MessageSchemaDef {
  return {
    formatId,
    shortCode,
    versionLabel: 'ISO 20022 (V06/V09)',
    syntax: 'XML',
    family: 'pain',
    rootTagOrMti: root,
    xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`,
    includeBah: false,
    title,
    purpose,
    fields: [
      { id: 'msgId', path: `${root}/GrpHdr/MsgId`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique identifier for this mandate/reversal message.', laymanAnalogy: 'Request slip number.' },
      { id: 'creDtTm', path: `${root}/GrpHdr/CreDtTm`, label: 'Creation Time', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:15:00Z', plainMeaning: 'Timestamp of submission.', laymanAnalogy: 'Time submitted.' },
      { id: 'mndtId', path: `${root}/Mndt/MndtId`, label: 'Mandate / Payment ID', cardinality: '1..1', defaultActive: true, sampleValue: 'MNDT-UTIL-8841', plainMeaning: 'Identifies the recurring billing mandate or pull.', laymanAnalogy: 'Auto-pay contract ID.' },
      { id: 'actionVal', path: `${root}/Rsn/Cd`, label: actionLabel, cardinality: '1..1', defaultActive: true, sampleValue: actionVal, plainMeaning: 'Specific lifecycle operation or reason code.', laymanAnalogy: 'Action tag on the auto-pay form.' },
      { id: 'newIban', path: `${root}/UpdtdAcct/IBAN`, label: 'Updated Debtor IBAN', cardinality: '0..1', defaultActive: false, sampleValue: 'GB82WEST12345698765432', plainMeaning: 'New account used after mandate amendment.', laymanAnalogy: 'New checking account to draft from.' },
      { id: 'addtlInf', path: `${root}/Rsn/AddtlInf`, label: 'Additional Narrative', cardinality: '0..1', defaultActive: false, sampleValue: 'Customer requested mandate update.', plainMeaning: 'Free-text explanation.', laymanAnalogy: 'Short customer note.' },
      { id: 'twnNm', path: `${root}/Pty/PstlAdr/TwnNm`, label: 'Debtor Town (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'London', plainMeaning: 'Structured city name.', laymanAnalogy: 'City on file.' },
      { id: 'ctry', path: `${root}/Pty/PstlAdr/Ctry`, label: 'Debtor Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO 3166 country code.', laymanAnalogy: 'Country code.' },
    ],
  };
}

export const pain007Schema = mkPainMndt('pain.007.001.09', 'pain.007', 'CstmrPmtRvsl', 'Customer Payment Reversal', 'Biller reverses an accidental double-charge direct debit.', 'Reversal Reason', 'DUPL');
export const pain010Schema = mkPainMndt('pain.010.001.06', 'pain.010', 'MndtAmdmntReq', 'Mandate Amendment Request', 'Updates the debtor IBAN or terms on an existing e-mandate.', 'Amendment Reason', 'ACCH');
export const pain011Schema = mkPainMndt('pain.011.001.06', 'pain.011', 'MndtCxlReq', 'Mandate Cancellation Request', 'Permanently cancels a recurring billing authorization.', 'Cancel Reason', 'CUST');
export const pain017Schema = mkPainMndt('pain.017.001.02', 'pain.017', 'MndtCpyReq', 'Mandate Copy Request', 'Requests an archived certified copy of the signed mandate.', 'Copy Reason', 'AUDT');
export const pain018Schema = mkPainMndt('pain.018.001.02', 'pain.018', 'MndtSspnsnReq', 'Mandate Suspension Request', 'Temporarily pauses auto-pay without deleting the contract.', 'Suspension Reason', 'SEAS');

export const PAIN_MANDATES_REV_SCHEMAS: MessageSchemaDef[] = [
  pain007Schema, pain010Schema, pain011Schema, pain017Schema, pain018Schema,
];
