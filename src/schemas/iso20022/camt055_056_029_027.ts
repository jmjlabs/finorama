import type { MessageSchemaDef } from '../../types/simulator';

export const camt055Schema: MessageSchemaDef = {
  formatId: 'camt.055.001.08',
  shortCode: 'camt.055',
  versionLabel: 'ISO 20022 (V08)',
  syntax: 'XML',
  family: 'camt',
  rootTagOrMti: 'CstmrPmtCxlReq',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:camt.055.001.08',
  includeBah: false,
  title: 'Customer Payment Cancellation Request',
  purpose: 'Customer asks their bank to recall a payment sent by mistake.',
  fields: [
    { id: 'caseId', path: 'CstmrPmtCxlReq/Case/Id', label: 'Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CASE-RECALL-01', plainMeaning: 'Tracks the customer recall request.', laymanAnalogy: 'Dispute ticket number.' },
    { id: 'orgnlUetr', path: 'CstmrPmtCxlReq/Undrlyg/TxInf/OrgnlUETR', label: 'Original UETR', cardinality: '1..1', defaultActive: true, sampleValue: '97ed4827-7b6f-4491-a06f-b548d5a7512d', plainMeaning: 'Pinpoints the exact payment to recall.', laymanAnalogy: 'GPS tracker of the duplicate wire.' },
    { id: 'rsnCd', path: 'CstmrPmtCxlReq/Undrlyg/TxInf/CxlRsnInf/Rsn/Cd', label: 'Cancellation Reason', cardinality: '1..1', defaultActive: true, sampleValue: 'DUPL', plainMeaning: 'DUPL = Duplicate Payment.', laymanAnalogy: '"Oops, I paid twice!" code.' },
    { id: 'addtlInf', path: 'CstmrPmtCxlReq/Undrlyg/TxInf/CxlRsnInf/AddtlInf', label: 'Additional Info', cardinality: '0..1', defaultActive: false, sampleValue: 'Fat-finger duplicate invoice submission.', plainMeaning: 'Details explaining the mistake.', laymanAnalogy: 'Note explaining the accident.' },
    { id: 'orgnlAmt', path: 'CstmrPmtCxlReq/Undrlyg/TxInf/OrgnlIntrBkSttlmAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Original Amount', cardinality: '0..1', defaultActive: false, sampleValue: '5000.00', plainMeaning: 'Amount requested back.', laymanAnalogy: 'Mistaken transfer total.' },
    { id: 'creDtTm', path: 'CstmrPmtCxlReq/Assgnmt/CreDtTm', label: 'Request Time', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29T11:05:00Z', plainMeaning: 'Timestamp of recall submission.', laymanAnalogy: 'Time you called the bank.' },
    { id: 'orgnlEndToEndId', path: 'CstmrPmtCxlReq/Undrlyg/TxInf/OrgnlEndToEndId', label: 'Original End-to-End ID', cardinality: '0..1', defaultActive: false, sampleValue: 'E2E-DUP-9042', plainMeaning: 'Original customer reference.', laymanAnalogy: 'Invoice ID.' },
  ],
};

export const camt056Schema: MessageSchemaDef = {
  formatId: 'camt.056.001.08',
  shortCode: 'camt.056',
  versionLabel: 'CBPR+ SR2026 (V08)',
  syntax: 'XML',
  family: 'camt',
  rootTagOrMti: 'FIToFIPmtCxlReq',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:camt.056.001.08',
  includeBah: true,
  title: 'FI-to-FI Payment Cancellation Request (Recall)',
  purpose: 'Bank-to-bank recall asking the receiving bank to seek customer consent to return funds.',
  fields: [
    { id: 'caseId', path: 'FIToFIPmtCxlReq/Case/Id', label: 'Recall Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CASE-RECALL-01', plainMeaning: 'Shared interbank investigation ID.', laymanAnalogy: 'Shared bank recall folder ID.' },
    { id: 'orgnlUetr', path: 'FIToFIPmtCxlReq/Undrlyg/TxInf/OrgnlUETR', label: 'Original UETR', cardinality: '1..1', defaultActive: true, sampleValue: '97ed4827-7b6f-4491-a06f-b548d5a7512d', plainMeaning: 'Identifies the settled payment being recalled.', laymanAnalogy: 'GPS tracker of the wire.' },
    { id: 'rsnCd', path: 'FIToFIPmtCxlReq/Undrlyg/TxInf/CxlRsnInf/Rsn/Cd', label: 'Recall Reason Code', cardinality: '1..1', defaultActive: true, sampleValue: 'DUPL', plainMeaning: 'Standard reason (DUPL, FRAD, TECH).', laymanAnalogy: 'Reason stamp for the recall.' },
    { id: 'addtlInf', path: 'FIToFIPmtCxlReq/Undrlyg/TxInf/CxlRsnInf/AddtlInf', label: 'Recall Narrative', cardinality: '0..1', defaultActive: false, sampleValue: 'Please obtain beneficiary consent to return duplicate funds.', plainMeaning: 'Message to the beneficiary bank.', laymanAnalogy: 'Polite note asking the other bank to check with their client.' },
    { id: 'orgnlAmt', path: 'FIToFIPmtCxlReq/Undrlyg/TxInf/OrgnlIntrBkSttlmAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Recalled Amount', cardinality: '0..1', defaultActive: false, sampleValue: '5000.00', plainMeaning: 'Amount subject to recall.', laymanAnalogy: 'Cash requested back.' },
    { id: 'assgnrBic', path: 'FIToFIPmtCxlReq/Assgnmt/Assgnr/Agt/FinInstnId/BICFI', label: 'Assigner Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'NWBKGB2LXXX', plainMeaning: 'Bank initiating the recall.', laymanAnalogy: 'Requesting bank.' },
    { id: 'assgneBic', path: 'FIToFIPmtCxlReq/Assgnmt/Assgne/Agt/FinInstnId/BICFI', label: 'Assignee Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'BARCGB22XXX', plainMeaning: 'Bank holding the recipient account.', laymanAnalogy: 'Receiving bank.' },
  ],
};

export const camt029Schema: MessageSchemaDef = {
  formatId: 'camt.029.001.09',
  shortCode: 'camt.029',
  versionLabel: 'CBPR+ SR2026 (V09)',
  syntax: 'XML',
  family: 'camt',
  rootTagOrMti: 'RsltnOfInvstgtn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:camt.029.001.09',
  includeBah: true,
  title: 'Resolution of Investigation',
  purpose: 'Answers a camt.056 recall (for example, beneficiary refused return).',
  fields: [
    { id: 'caseId', path: 'RsltnOfInvstgtn/RslvdCase/Id', label: 'Resolved Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CASE-RECALL-01', plainMeaning: 'Matches the original camt.056 case ID.', laymanAnalogy: 'Closing ticket number.' },
    { id: 'conf', path: 'RsltnOfInvstgtn/Sts/Conf', label: 'Resolution Status', cardinality: '1..1', defaultActive: true, sampleValue: 'RJCR', plainMeaning: 'RJCR = Rejected Cancellation Request.', laymanAnalogy: 'Stamp saying "Recall Refused".' },
    { id: 'rsnCd', path: 'RsltnOfInvstgtn/CxlDtls/TxInfAndSts/CxlStsRsnInf/Rsn/Cd', label: 'Refusal Reason Code', cardinality: '1..1', defaultActive: true, sampleValue: 'CUST', plainMeaning: 'CUST = Beneficiary declined to authorize return.', laymanAnalogy: '"Recipient said no." code.' },
    { id: 'addtlInf', path: 'RsltnOfInvstgtn/CxlDtls/TxInfAndSts/CxlStsRsnInf/AddtlInf', label: 'Resolution Narrative', cardinality: '0..1', defaultActive: false, sampleValue: 'Beneficiary refused recall — settle bilaterally.', plainMeaning: 'Explanation returned to the sender bank.', laymanAnalogy: 'Final clerk note closing the case.' },
    { id: 'orgnlUetr', path: 'RsltnOfInvstgtn/CxlDtls/TxInfAndSts/OrgnlUETR', label: 'Original UETR', cardinality: '0..1', defaultActive: false, sampleValue: '97ed4827-7b6f-4491-a06f-b548d5a7512d', plainMeaning: 'Original transaction UUID.', laymanAnalogy: 'GPS tracker.' },
    { id: 'creDtTm', path: 'RsltnOfInvstgtn/Assgnmt/CreDtTm', label: 'Creation Date Time', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-30T15:00:00Z', plainMeaning: 'Case resolution timestamp.', laymanAnalogy: 'Closed date.' },
  ],
};

export const camt027Schema: MessageSchemaDef = {
  formatId: 'camt.027.001.07',
  shortCode: 'camt.027',
  versionLabel: 'CBPR+ SR2026 (V07)',
  syntax: 'XML',
  family: 'camt',
  rootTagOrMti: 'ClmNonRct',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:camt.027.001.07',
  includeBah: true,
  title: 'Claim Non-Receipt',
  purpose: 'Formal investigation claiming a wire left the sender but has not arrived.',
  fields: [
    { id: 'caseId', path: 'ClmNonRct/Case/Id', label: 'Investigation Case ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CASE-CNR-9042', plainMeaning: 'Unique identifier for the missing-funds trace.', laymanAnalogy: 'Missing-package claim number.' },
    { id: 'orgnlUetr', path: 'ClmNonRct/Undrlyg/InterBk/OrgnlUETR', label: 'Original UETR', cardinality: '1..1', defaultActive: true, sampleValue: '97ed4827-7b6f-4491-a06f-b548d5a7512d', plainMeaning: 'Tracks the stalled payment across correspondents.', laymanAnalogy: 'GPS tracker of the stuck wire.' },
    { id: 'orgnlAmt', path: 'ClmNonRct/Undrlyg/InterBk/OrgnlIntrBkSttlmAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Missing Amount', cardinality: '1..1', defaultActive: true, sampleValue: '42000.00', plainMeaning: 'Value date amount still uncredited.', laymanAnalogy: 'Missing dollar total.' },
    { id: 'orgnlSttlmDt', path: 'ClmNonRct/Undrlyg/InterBk/OrgnlIntrBkSttlmDt', label: 'Original Value Date', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29', plainMeaning: 'Expected settlement date.', laymanAnalogy: 'Promised arrival date.' },
    { id: 'missgCvr', path: 'ClmNonRct/MssngCover/MssngCoverInd', label: 'Missing Cover Flag', cardinality: '0..1', defaultActive: false, sampleValue: 'false', plainMeaning: 'Flags whether only the cover leg is missing.', laymanAnalogy: 'Checkbox: "Did the cash truck go missing?"' },
    { id: 'instrInf', path: 'ClmNonRct/InstrForAssgne/InstrInf', label: 'Instruction for Assignee', cardinality: '0..1', defaultActive: false, sampleValue: 'Confirm compliance hold reason and ETA.', plainMeaning: 'Action requested from the intermediary bank.', laymanAnalogy: 'Message asking why the parcel is paused.' },
  ],
};
