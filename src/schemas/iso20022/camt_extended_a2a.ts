import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkCamt(
  formatId: string,
  shortCode: string,
  root: string,
  title: string,
  purpose: string,
  extra: SchemaFieldDef[] = [],
  includeBah = true
): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: 'ISO 20022 SR2026', syntax: 'XML',
    family: 'camt', rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah, title, purpose,
    fields: [
      { id: 'msgId', path: `${root}/GrpHdr/MsgId`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique identifier for this cash management message.', laymanAnalogy: 'Ticket/envelope tracking ID.' },
      { id: 'creDtTm', path: `${root}/GrpHdr/CreDtTm`, label: 'Creation Time', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:30:00Z', plainMeaning: 'UTC emission timestamp.', laymanAnalogy: 'Clock stamp.' },
      ...extra,
      { id: 'uetr', path: `${root}/TxRef/UETR`, label: 'Related UETR', cardinality: '0..1', defaultActive: false, sampleValue: '21212121-7b6f-4491-a06f-b548d5a70021', plainMeaning: 'Links back to the original wire.', laymanAnalogy: 'Same parcel tracker.' },
      { id: 'addtlInf', path: `${root}/AddtlInf`, label: 'Additional Narrative', cardinality: '0..1', defaultActive: false, sampleValue: 'Operational update logged for audit.', plainMeaning: 'Human-readable context note.', laymanAnalogy: 'Sticky note for ops team.' },
      { id: 'rsnCd', path: `${root}/Rsn/Cd`, label: 'Reason Code', cardinality: '0..1', defaultActive: false, sampleValue: 'NARR', plainMeaning: 'Standardized ISO reason code.', laymanAnalogy: 'Short category code.' },
      { id: 'ctry', path: `${root}/InitgPty/PstlAdr/Ctry`, label: 'Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO 3166 country code.', laymanAnalogy: 'Country tag.' },
    ],
  };
}

const amtField = (id: string, path: string, label: string, val: string): SchemaFieldDef => ({
  id, path, xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label, cardinality: '1..1', defaultActive: true, sampleValue: val,
  plainMeaning: 'Monetary amount carried in this message.', laymanAnalogy: 'Dollar/Euro/Pound amount.',
});

export const camt026Schema = mkCamt('camt.026.001.07', 'camt.026', 'UblToApply', 'Unable to Apply', 'Reports funds landed in suspense due to missing beneficiary info.', [
  { id: 'caseId', path: 'UblToApply/Case/Id', label: 'Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'UTA-2026-01', plainMeaning: 'Investigation ID.', laymanAnalogy: 'Open case ticket.' },
  { id: 'justfn', path: 'UblToApply/Justfn/Cd', label: 'Missing Field Code', cardinality: '1..1', defaultActive: true, sampleValue: 'MM21', plainMeaning: 'Specifies missing account/name detail.', laymanAnalogy: '"Missing apartment number."' },
]);
export const camt028Schema = mkCamt('camt.028.001.09', 'camt.028', 'AddtlPmtInf', 'Additional Payment Information', 'Supplies corrected beneficiary info resolving a suspense hold.', [
  { id: 'caseId', path: 'AddtlPmtInf/Case/Id', label: 'Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'UTA-2026-01', plainMeaning: 'Matches camt.026 case.', laymanAnalogy: 'Matching ticket.' },
  { id: 'cdtrNm', path: 'AddtlPmtInf/Inf/Cdtr/Nm', label: 'Corrected Beneficiary', cardinality: '1..1', defaultActive: true, sampleValue: 'Studio Chen LLP', plainMeaning: 'Missing beneficiary name supplied.', laymanAnalogy: 'Full name added to delivery label.' },
]);
export const camt050Schema = mkCamt('camt.050.001.05', 'camt.050', 'LqdtyCdtTrf', 'Liquidity Credit Transfer', 'Tops up a 24/7 instant payment sub-account from main RTGS reserves.', [
  amtField('amt', 'LqdtyCdtTrf/LqdtyCdtTrf/TrfdAmt/AmtWthCcy', 'Liquidity Amount', '5000000.00'),
  { id: 'toAcct', path: 'LqdtyCdtTrf/LqdtyCdtTrf/CdtrAcct/Id/Othr/Id', label: 'Target Instant Pool', cardinality: '1..1', defaultActive: true, sampleValue: 'RTGS-INSTANT-POOL-01', plainMeaning: '24/7 dedicated instant liquidity pool.', laymanAnalogy: 'Weekend cash reserve bucket.' },
]);
export const camt051Schema = mkCamt('camt.051.001.05', 'camt.051', 'LqdtyDbtTrf', 'Liquidity Debit Transfer', 'Drains excess cash from instant sub-account back to main RTGS reserve.', [
  amtField('amt', 'LqdtyDbtTrf/LqdtyDbtTrf/TrfdAmt/AmtWthCcy', 'Drained Amount', '2000000.00'),
  { id: 'fromAcct', path: 'LqdtyDbtTrf/LqdtyDbtTrf/DbtrAcct/Id/Othr/Id', label: 'Source Instant Pool', cardinality: '1..1', defaultActive: true, sampleValue: 'RTGS-INSTANT-POOL-01', plainMeaning: 'Pool being swept back.', laymanAnalogy: 'Putting extra cash back in the main vault.' },
]);
export const camt057Schema = mkCamt('camt.057.001.06', 'camt.057', 'NtfctnToRcv', 'Notification to Receive', 'Treasury heads-up warning the bank about an expected incoming wire.', [
  amtField('amt', 'NtfctnToRcv/Ntfctn/Itm/Amt', 'Expected Amount', '50000000.00'),
  { id: 'expDt', path: 'NtfctnToRcv/Ntfctn/Itm/XpctdValDt', label: 'Expected Value Date', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29', plainMeaning: 'When the $50M wire should land.', laymanAnalogy: '"Expect a big deposit today."' },
], false);
export const camt058Schema = mkCamt('camt.058.001.06', 'camt.058', 'NtfctnToRcvCxlAdvc', 'Notification to Receive Cancellation', 'Cancels a prior camt.057 pre-advice when a deal falls through.', [
  { id: 'orgnlId', path: 'NtfctnToRcvCxlAdvc/OrgnlNtfctn/OrgnlNtfctnId', label: 'Original Pre-Advice ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CAMT057-20261229-01', plainMeaning: 'Links to canceled camt.057.', laymanAnalogy: '"Never mind, that deposit isn’t coming."' },
], false);
export const camt086Schema = mkCamt('camt.086.001.04', 'camt.086', 'BkSvcsBllgStmt', 'Bank Services Billing Statement', 'Monthly corporate fee invoice replacing EDI 822.', [
  amtField('feeAmt', 'BkSvcsBllgStmt/Rpt/Svc/ChrgAmt', 'Monthly Fee Total', '1450.00'),
  { id: 'period', path: 'BkSvcsBllgStmt/Rpt/Grp/Prd', label: 'Billing Period', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12', plainMeaning: 'Month covered by bank service fees.', laymanAnalogy: 'December bank fee bill.' },
], false);
export const camt087Schema = mkCamt('camt.087.001.06', 'camt.087', 'ReqToModfyPmt', 'Request to Modify Payment', 'Asks to fix a value date or reference on an existing wire without bouncing cash.', [
  { id: 'modVal', path: 'ReqToModfyPmt/Mod/RmtInf/Ustrd', label: 'Corrected Invoice Ref', cardinality: '1..1', defaultActive: true, sampleValue: 'INV-9042-FIXED', plainMeaning: 'Updated invoice reference.', laymanAnalogy: 'Correcting a typo on a shipping label.' },
]);
export const camt105Schema = mkCamt('camt.105.001.02', 'camt.105', 'ChrgsPmtNtfctn', 'Charges Payment Notification', 'Advises correspondent of settled OUR handling fee.', [
  amtField('chgAmt', 'ChrgsPmtNtfctn/Chrgs/TtlChrgsAmt', 'Charges Amount', '25.00'),
]);
export const camt106Schema = mkCamt('camt.106.001.02', 'camt.106', 'ChrgsPmtReq', 'Charges Payment Request', 'Claims out-of-band $25 OUR correspondent fee after delivering full principal.', [
  amtField('chgAmt', 'ChrgsPmtReq/Chrgs/TtlChrgsAmt', 'Claimed OUR Fee', '25.00'),
]);
export const camt107Schema = mkCamt('camt.107.001.01', 'camt.107', 'ChqPresntmntNtfctn', 'Cheque Presentment Notification', 'Digitally presents a bank draft/cheque for clearing.', [
  amtField('chqAmt', 'ChqPresntmntNtfctn/Chq/Amt', 'Cheque Amount', '15000.00'),
  { id: 'chqNb', path: 'ChqPresntmntNtfctn/Chq/ChqNb', label: 'Cheque Serial Number', cardinality: '1..1', defaultActive: true, sampleValue: 'CHQ-008941', plainMeaning: 'Serial number printed on the draft.', laymanAnalogy: 'Check #8941.' },
]);
export const camt108Schema = mkCamt('camt.108.001.01', 'camt.108', 'ChqCxlOrStopReq', 'Cheque Stop-Payment Request', 'Urgent stop-cheque order when a physical draft is lost or stolen.', [
  { id: 'chqNb', path: 'ChqCxlOrStopReq/Chq/ChqNb', label: 'Cheque Serial Number', cardinality: '1..1', defaultActive: true, sampleValue: 'CHQ-008941', plainMeaning: 'Lost draft to block.', laymanAnalogy: 'Cancel check #8941 immediately.' },
]);
export const camt109Schema = mkCamt('camt.109.001.01', 'camt.109', 'ChqCxlOrStopRpt', 'Cheque Stop-Payment Report', 'Confirms the cheque stop-payment flag is active.', [
  { id: 'stopSts', path: 'ChqCxlOrStopRpt/Rpt/Sts', label: 'Stop Status', cardinality: '1..1', defaultActive: true, sampleValue: 'STPP', plainMeaning: 'STPP = Stop order confirmed.', laymanAnalogy: 'Lost check is blocked.' },
]);
export const camt110Schema = mkCamt('camt.110.001.01', 'camt.110', 'InvstgtnReq', 'CBPR+ SR2026 Investigation Request', 'Unified SR 2026 replacement for camt.026/028/087 investigations.', [
  { id: 'invTp', path: 'InvstgtnReq/Req/Tp/Cd', label: 'Investigation Type', cardinality: '1..1', defaultActive: true, sampleValue: 'MODI', plainMeaning: 'MODI = Modify, UTAP = Unable to Apply.', laymanAnalogy: 'Unified ticket type.' },
]);
export const camt111Schema = mkCamt('camt.111.001.01', 'camt.111', 'InvstgtnRspn', 'CBPR+ SR2026 Investigation Response', 'Unified SR 2026 answer closing a camt.110 case.', [
  { id: 'invSts', path: 'InvstgtnRspn/Rspn/Sts/Cd', label: 'Resolution Status', cardinality: '1..1', defaultActive: true, sampleValue: 'ACPT', plainMeaning: 'ACPT = Resolved cleanly.', laymanAnalogy: 'Ticket closed.' },
]);

export const CAMT_EXTENDED_SCHEMAS: MessageSchemaDef[] = [
  camt026Schema, camt028Schema, camt050Schema, camt051Schema, camt057Schema,
  camt058Schema, camt086Schema, camt087Schema, camt105Schema, camt106Schema,
  camt107Schema, camt108Schema, camt109Schema, camt110Schema, camt111Schema,
];
