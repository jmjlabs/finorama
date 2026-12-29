import type { MessageSchemaDef } from '../../types/simulator';

export const pacs010Schema: MessageSchemaDef = {
  formatId: 'pacs.010.001.03',
  shortCode: 'pacs.010',
  versionLabel: 'CBPR+ SR2026 (V03)',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'FIDrctDbt',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:pacs.010.001.03',
  includeBah: true,
  title: 'Financial Institution Direct Debit',
  purpose: 'Interbank pull collecting authorized margin or settlement fees from another bank Nostro account.',
  fields: [
    { id: 'msgId', path: 'FIDrctDbt/GrpHdr/MsgId', label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: 'PACS010-20261229-01', plainMeaning: 'Unique identifier for this FI direct debit.', laymanAnalogy: 'Interbank pull ticket ID.' },
    { id: 'uetr', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/PmtId/UETR', label: 'UETR', cardinality: '1..1', defaultActive: true, sampleValue: '18181818-7b6f-4491-a06f-b548d5a70018', plainMeaning: 'Global UUID tracking the margin pull.', laymanAnalogy: 'Tracking number.' },
    { id: 'amt', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/IntrBkSttlmAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Pulled Amount', cardinality: '1..1', defaultActive: true, sampleValue: '250000.00', plainMeaning: 'Authorized margin amount pulled from Nostro.', laymanAnalogy: 'Cash collected from the partner bank vault.' },
    { id: 'dbtrBic', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/Dbtr/FinInstnId/BICFI', label: 'Debtor FI BIC', cardinality: '1..1', defaultActive: true, sampleValue: 'NWBKGB2LXXX', plainMeaning: 'Bank whose Nostro is debited.', laymanAnalogy: 'Paying bank.' },
    { id: 'cdtrBic', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/Cdtr/FinInstnId/BICFI', label: 'Creditor FI BIC', cardinality: '1..1', defaultActive: true, sampleValue: 'CLRRGB2LXXX', plainMeaning: 'Bank/CCP pulling the funds.', laymanAnalogy: 'Collecting institution.' },
    { id: 'mndtId', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/MndtRltdInf/MndtId', label: 'Nostro Mandate Ref', cardinality: '0..1', defaultActive: false, sampleValue: 'MARGIN-CCP-2026', plainMeaning: 'Bilateral debit authority agreement.', laymanAnalogy: 'Signed pull authorization.' },
    { id: 'purpCd', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/Purp/Cd', label: 'Purpose Code', cardinality: '0..1', defaultActive: false, sampleValue: 'COLL', plainMeaning: 'Collateral/margin classification.', laymanAnalogy: 'Reason tag.' },
    { id: 'sttlmDt', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/IntrBkSttlmDt', label: 'Settlement Date', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29', plainMeaning: 'Value date for debit finality.', laymanAnalogy: 'Pull date.' },
    { id: 'rmtInf', path: 'FIDrctDbt/CdtInstr/DrctDbtTxInf/RmtInf/Ustrd', label: 'Margin Call Note', cardinality: '0..1', defaultActive: false, sampleValue: 'Intraday Variation Margin Call', plainMeaning: 'Narrative explaining the pull.', laymanAnalogy: 'Memo note.' },
  ],
};

export const pacs029Schema: MessageSchemaDef = {
  formatId: 'pacs.029.001.01',
  shortCode: 'pacs.029',
  versionLabel: 'ISO 20022 (V01)',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'MltltrlSttlmReq',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:pacs.029.001.01',
  includeBah: true,
  title: 'Multilateral Net Settlement Request',
  purpose: 'Submits netted winner/loser positions for thousands of retail payments to the central bank.',
  fields: [
    { id: 'msgId', path: 'MltltrlSttlmReq/GrpHdr/MsgId', label: 'Batch Settlement ID', cardinality: '1..1', defaultActive: true, sampleValue: 'PACS029-CYCLE-1600', plainMeaning: 'Unique identifier for this net settlement cycle.', laymanAnalogy: 'End-of-shift scoreboard ID.' },
    { id: 'txCnt', path: 'MltltrlSttlmReq/GrpHdr/NbOfTxs', label: 'Underlying Retail Count', cardinality: '1..1', defaultActive: true, sampleValue: '10000', plainMeaning: 'How many retail payments were netted together.', laymanAnalogy: '10,000 tiny transfers boiled down to 1 tally.' },
    { id: 'netAmt', path: 'MltltrlSttlmReq/SttlmPos/NetAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Total Net Position', cardinality: '1..1', defaultActive: true, sampleValue: '4200000.00', plainMeaning: 'Net obligation settled atomically at the central bank.', laymanAnalogy: 'Final net check each bank owes or receives.' },
    { id: 'sts', path: 'MltltrlSttlmReq/SttlmPos/AllOrNone', label: 'Atomic All-or-None', cardinality: '1..1', defaultActive: true, sampleValue: 'true', plainMeaning: 'Either every member settles together or the batch rejects.', laymanAnalogy: 'Everyone pays at once or nobody leaves the table.' },
    { id: 'cycleNm', path: 'MltltrlSttlmReq/GrpHdr/SttlmCycle', label: 'Clearing Cycle Name', cardinality: '0..1', defaultActive: false, sampleValue: 'CYCLE-04-PM', plainMeaning: 'Daily clearing window identifier.', laymanAnalogy: '4 PM cutoff batch.' },
    { id: 'loserBic', path: 'MltltrlSttlmReq/SttlmPos/NetDbtr/BICFI', label: 'Net Debtor Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'NWBKGB2LXXX', plainMeaning: 'Participant owing net liquidity.', laymanAnalogy: 'Net payer bank.' },
    { id: 'winnerBic', path: 'MltltrlSttlmReq/SttlmPos/NetCdtr/BICFI', label: 'Net Creditor Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'BARCGB22XXX', plainMeaning: 'Participant owed net liquidity.', laymanAnalogy: 'Net receiver bank.' },
    { id: 'sttlmDt', path: 'MltltrlSttlmReq/GrpHdr/IntrBkSttlmDt', label: 'Settlement Date', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29', plainMeaning: 'Central bank value date.', laymanAnalogy: 'Settlement date.' },
  ],
};

export const PACS_EXTENDED_SCHEMAS: MessageSchemaDef[] = [pacs010Schema, pacs029Schema];
