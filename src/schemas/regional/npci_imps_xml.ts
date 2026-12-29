import type { MessageSchemaDef } from '../../types/simulator';

export const impsReqPaySchema: MessageSchemaDef = {
  formatId: 'imps.reqpay.1.0',
  shortCode: 'imps:ReqPay',
  versionLabel: 'NPCI IMPS Common-Code XML',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'imps:ReqPay',
  xmlns: 'http://npci.org/imps/schema/',
  includeBah: false,
  title: 'NPCI IMPS ReqPay (Instant P2A / P2P)',
  purpose: 'Replaced legacy ISO 8583 in July 2023; supports IFSC+Account (P2A) and Mobile+MMID (P2P).',
  fields: [
    { id: 'headVer', path: 'imps:ReqPay/Head/ver', label: 'API Version', cardinality: '1..1', defaultActive: true, sampleValue: '1.0', plainMeaning: 'NPCI IMPS Common-Code XML version.', laymanAnalogy: 'Protocol version tag.' },
    { id: 'rrn', path: 'imps:ReqPay/Txn/custRef', label: '12-Digit RRN', cardinality: '1..1', defaultActive: true, sampleValue: '636310004821', plainMeaning: 'Retrieval Reference Number shared across both banks.', laymanAnalogy: 'The IMPS reference number printed on your SMS.' },
    { id: 'txnType', path: 'imps:ReqPay/Txn/type', label: 'Mode (P2A | P2P)', cardinality: '1..1', defaultActive: true, sampleValue: 'P2A', plainMeaning: 'P2A = Account+IFSC, P2P = Mobile+7-digit MMID.', laymanAnalogy: 'Sending by bank account vs phone+MMID.' },
    { id: 'payerIfsc', path: 'imps:ReqPay/Payer/Ac/Detail/IFSC', label: 'Remitter IFSC', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC0000123', plainMeaning: '11-char originating bank branch code.', laymanAnalogy: 'Sender bank branch.' },
    { id: 'payerAcnum', path: 'imps:ReqPay/Payer/Ac/Detail/ACNUM', label: 'Remitter Account', cardinality: '1..1', defaultActive: true, sampleValue: '50100239481201', plainMeaning: 'Debited account number.', laymanAnalogy: 'Sender account.' },
    { id: 'nbin', path: 'imps:ReqPay/Payer/Info/NBIN', label: 'NBIN (4-Digit Bank ID)', cardinality: '0..1', defaultActive: true, sampleValue: '0410', plainMeaning: 'National Bank Identification Number used in IMPS routing.', laymanAnalogy: 'Short 4-digit bank ID code.' },
    { id: 'amt', path: 'imps:ReqPay/Payer/Amount/value', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Amount (INR)', cardinality: '1..1', defaultActive: true, sampleValue: '10000.00', plainMeaning: 'Instant transfer amount (up to ₹5,00,000).', laymanAnalogy: 'Rupee amount sent immediately.' },
    { id: 'payeeIfsc', path: 'imps:ReqPay/Payees/Payee/Ac/Detail/IFSC', label: 'Beneficiary IFSC', cardinality: '1..1', defaultActive: true, sampleValue: 'ICIC0000456', plainMeaning: 'Receiving bank branch code.', laymanAnalogy: 'Recipient branch.' },
    { id: 'payeeAcnum', path: 'imps:ReqPay/Payees/Payee/Ac/Detail/ACNUM', label: 'Beneficiary Account', cardinality: '1..1', defaultActive: true, sampleValue: '004201558912', plainMeaning: 'Receiving bank account number.', laymanAnalogy: 'Recipient account.' },
    { id: 'mmid', path: 'imps:ReqPay/Payees/Payee/Ac/Detail/MMID', label: '7-Digit MMID (P2P)', cardinality: '0..1', defaultActive: false, sampleValue: '9229014', plainMeaning: 'Mobile Money Identifier for phone-number IMPS transfers.', laymanAnalogy: 'Short phone-linked bank code for P2P.' },
    { id: 'mobile', path: 'imps:ReqPay/Payees/Payee/Ac/Detail/MOBNUM', label: 'Beneficiary Mobile (P2P)', cardinality: '0..1', defaultActive: false, sampleValue: '9820098200', plainMeaning: '10-digit mobile number paired with MMID.', laymanAnalogy: 'Recipient phone number.' },
    { id: 'note', path: 'imps:ReqPay/Txn/note', label: 'Remarks', cardinality: '0..1', defaultActive: false, sampleValue: 'Urgent Rent Transfer', plainMeaning: 'Customer note carried to beneficiary.', laymanAnalogy: 'Transfer memo.' },
  ],
};

export const impsRespPaySchema: MessageSchemaDef = {
  formatId: 'imps.resppay.1.0',
  shortCode: 'imps:RespPay',
  versionLabel: 'NPCI IMPS Common-Code XML',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'imps:RespPay',
  xmlns: 'http://npci.org/imps/schema/',
  includeBah: false,
  title: 'NPCI IMPS RespPay (Instant Outcome)',
  purpose: 'Confirms immediate debit/credit finality across NPCI IMPS switch.',
  fields: [
    { id: 'rrn', path: 'imps:RespPay/Txn/custRef', label: '12-Digit RRN', cardinality: '1..1', defaultActive: true, sampleValue: '636310004821', plainMeaning: 'Echoed reference number.', laymanAnalogy: 'Matching IMPS tracking ID.' },
    { id: 'result', path: 'imps:RespPay/Resp/result', label: 'Result (SUCCESS | FAILURE)', cardinality: '1..1', defaultActive: true, sampleValue: 'SUCCESS', plainMeaning: 'Final outcome returned within seconds.', laymanAnalogy: 'Green check or red X.' },
    { id: 'errCode', path: 'imps:RespPay/Resp/errCode', label: 'Response Code', cardinality: '1..1', defaultActive: true, sampleValue: '00', plainMeaning: '00=Approved, 51=Low Balance, 91=Timeout (trigger VR).', laymanAnalogy: 'Short status code.' },
    { id: 'amt', path: 'imps:RespPay/Resp/Ref/settAmount', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Settled Amount (INR)', cardinality: '0..1', defaultActive: true, sampleValue: '10000.00', plainMeaning: 'Amount credited immediately.', laymanAnalogy: 'Rupee amount confirmed.' },
    { id: 'benName', path: 'imps:RespPay/Resp/Ref/approvalNum', label: 'Approval / Name Ref', cardinality: '0..1', defaultActive: false, sampleValue: 'A88210', plainMeaning: 'Issuer/beneficiary approval code.', laymanAnalogy: 'Confirmation stamp.' },
    { id: 'note', path: 'imps:RespPay/Resp/errMsg', label: 'Message Detail', cardinality: '0..1', defaultActive: false, sampleValue: 'Credited instantly via IMPS.', plainMeaning: 'Human-readable result.', laymanAnalogy: 'Alert text.' },
  ],
};

export const impsReqChkTxnSchema: MessageSchemaDef = {
  formatId: 'imps.reqchktxn.1.0',
  shortCode: 'imps:ReqChkTxn',
  versionLabel: 'NPCI IMPS Common-Code XML',
  syntax: 'XML',
  family: 'admi',
  rootTagOrMti: 'imps:ReqChkTxn',
  xmlns: 'http://npci.org/imps/schema/',
  includeBah: false,
  title: 'NPCI IMPS Verification Request (VR Auto-Retry)',
  purpose: 'Automatic status check fired after a 30s timeout to prevent double debits or stuck money.',
  fields: [
    { id: 'orgRrn', path: 'imps:ReqChkTxn/Txn/orgTxnId', label: 'Original 12-Digit RRN', cardinality: '1..1', defaultActive: true, sampleValue: '636310004821', plainMeaning: 'Points to the timed-out IMPS transfer.', laymanAnalogy: '"Did transfer #4821 go through?"' },
    { id: 'subType', path: 'imps:ReqChkTxn/Txn/subType', label: 'Check Type (VR)', cardinality: '1..1', defaultActive: true, sampleValue: 'VR', plainMeaning: 'VR = Verification Request auto-retry.', laymanAnalogy: 'Status ping after 30 seconds.' },
    { id: 'amt', path: 'imps:ReqChkTxn/Txn/amount', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Original Amount (INR)', cardinality: '0..1', defaultActive: true, sampleValue: '10000.00', plainMeaning: 'Amount under reconciliation.', laymanAnalogy: 'Amount being checked.' },
    { id: 'retryCount', path: 'imps:ReqChkTxn/Txn/retryCount', label: 'Retry Attempt', cardinality: '0..1', defaultActive: false, sampleValue: '1', plainMeaning: 'Auto-retry sequence number.', laymanAnalogy: 'Attempt #1.' },
    { id: 'orgDate', path: 'imps:ReqChkTxn/Txn/orgTxnDate', label: 'Original Txn Date', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29', plainMeaning: 'Date of original attempt.', laymanAnalogy: 'Original date.' },
  ],
};

export const NPCI_IMPS_SCHEMAS: MessageSchemaDef[] = [
  impsReqPaySchema,
  impsRespPaySchema,
  impsReqChkTxnSchema,
];
