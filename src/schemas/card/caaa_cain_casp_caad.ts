import type { MessageSchemaDef } from '../../types/simulator';

export const casp001Schema: MessageSchemaDef = {
  formatId: 'casp.001.001.04',
  shortCode: 'casp.001',
  versionLabel: 'ISO 20022 Card (V04)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'SaleToPOISvcReq',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:casp.001.001.04',
  includeBah: false,
  title: 'Sale to POI Payment Request',
  purpose: 'Cash register asks the card terminal to accept a contactless tap.',
  fields: [
    { id: 'txId', path: 'SaleToPOISvcReq/Hdr/MsgFctn', label: 'Message Function', cardinality: '1..1', defaultActive: true, sampleValue: 'PMT', plainMeaning: 'Instructs terminal to initiate payment.', laymanAnalogy: 'Register saying "Take $48.50 on the reader."' },
    { id: 'amt', path: 'SaleToPOISvcReq/SvcReq/PmtReq/PmtTx/TxDtls/TtlAmt', label: 'Total Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Exact sale amount sent from till to terminal.', laymanAnalogy: 'The total shown on the PIN pad.' },
    { id: 'ccy', path: 'SaleToPOISvcReq/SvcReq/PmtReq/PmtTx/TxDtls/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'ISO 4217 currency code.', laymanAnalogy: '£, $, or € symbol.' },
    { id: 'tid', path: 'SaleToPOISvcReq/Hdr/InitgPty/Id', label: 'POS Terminal ID', cardinality: '1..1', defaultActive: true, sampleValue: 'POS00412', plainMeaning: 'Identifies the checkout lane.', laymanAnalogy: 'Register #4.' },
    { id: 'saleRef', path: 'SaleToPOISvcReq/SvcReq/PmtReq/SaleData/SaleTxId/TxId', label: 'Sale Reference', cardinality: '0..1', defaultActive: false, sampleValue: 'SALE-88102', plainMeaning: 'Merchant invoice link.', laymanAnalogy: 'Receipt barcode.' },
    { id: 'tipAmt', path: 'SaleToPOISvcReq/SvcReq/PmtReq/PmtTx/TxDtls/TipAmt', label: 'Tip Amount', cardinality: '0..1', defaultActive: false, sampleValue: '5.00', plainMeaning: 'Optional gratuity added at checkout.', laymanAnalogy: 'Coffee tip line.' },
  ],
};

export const caaa001Schema: MessageSchemaDef = {
  formatId: 'caaa.001.001.09',
  shortCode: 'caaa.001',
  versionLabel: 'ISO 20022 Card (V09)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'AccptrAuthstnReq',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:caaa.001.001.09',
  includeBah: false,
  title: 'Acceptor Authorisation Request',
  purpose: 'Modern XML replacement for terminal-to-acquirer card auth.',
  fields: [
    { id: 'pan', path: 'AccptrAuthstnReq/AuthstnReq/Envt/Card/PlainCardData/PAN', label: 'Masked PAN', cardinality: '1..1', defaultActive: true, sampleValue: '411111******1111', plainMeaning: 'Card number read from tap.', laymanAnalogy: 'Card digits sent to the bank.' },
    { id: 'amt', path: 'AccptrAuthstnReq/AuthstnReq/Tx/TxDtls/TtlAmt', label: 'Transaction Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Authorized purchase amount.', laymanAnalogy: 'Price being charged.' },
    { id: 'ccy', path: 'AccptrAuthstnReq/AuthstnReq/Tx/TxDtls/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'Transaction currency.', laymanAnalogy: 'Currency tag.' },
    { id: 'mid', path: 'AccptrAuthstnReq/AuthstnReq/Envt/Mrchnt/Id/Id', label: 'Merchant ID', cardinality: '1..1', defaultActive: true, sampleValue: 'ROASTERYLON0001', plainMeaning: 'Acquirer merchant ID.', laymanAnalogy: 'Store badge ID.' },
    { id: 'entryMode', path: 'AccptrAuthstnReq/AuthstnReq/Cntxt/PmtCntxt/CardDataNtryMd', label: 'Card Entry Mode', cardinality: '0..1', defaultActive: true, sampleValue: 'CTLS', plainMeaning: 'CTLS indicates contactless tap.', laymanAnalogy: 'Tap icon on the reader.' },
    { id: 'twnNm', path: 'AccptrAuthstnReq/AuthstnReq/Envt/Mrchnt/CmnNm', label: 'Merchant Name', cardinality: '0..1', defaultActive: false, sampleValue: 'Blue Bottle Coffee', plainMeaning: 'DBA name displayed on statements.', laymanAnalogy: 'Shop sign name.' },
  ],
};

export const cain001Schema: MessageSchemaDef = {
  formatId: 'cain.001.001.03',
  shortCode: 'cain.001',
  versionLabel: 'ISO 20022 Card (V03)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'AcqrrInitn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:cain.001.001.03',
  includeBah: true,
  title: 'Acquirer Initiation (ISO 20022)',
  purpose: 'Acquirer-to-issuer authorization request replacing ISO 8583 0100.',
  fields: [
    { id: 'msgFctn', path: 'AcqrrInitn/Hdr/MsgFctn', label: 'Message Function', cardinality: '1..1', defaultActive: true, sampleValue: 'AUTQ', plainMeaning: 'AUTQ = Authorization Request.', laymanAnalogy: 'Asking the bank "Can they pay?"' },
    { id: 'pan', path: 'AcqrrInitn/Body/Envt/Card/PAN', label: 'Masked PAN', cardinality: '1..1', defaultActive: true, sampleValue: '411111******1111', plainMeaning: 'Card number or network token.', laymanAnalogy: 'Account number on the card.' },
    { id: 'amt', path: 'AcqrrInitn/Body/Tx/TxAmts/TxAmt/Amt', label: 'Transaction Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Decimal amount (no zero padding!).', laymanAnalogy: 'Clear $48.50 instead of 000000004850.' },
    { id: 'ccy', path: 'AcqrrInitn/Body/Tx/TxAmts/TxAmt/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'ISO 4217 alpha currency code.', laymanAnalogy: 'GBP instead of numeric 826.' },
    { id: 'mcc', path: 'AcqrrInitn/Body/Envt/Accptr/MrchntCtgyCd', label: 'Merchant Category Code', cardinality: '0..1', defaultActive: true, sampleValue: '5814', plainMeaning: 'Store category classification.', laymanAnalogy: 'Coffee shop category code.' },
    { id: 'rrn', path: 'AcqrrInitn/Body/Tx/TxId/RtrvlRefNb', label: 'Retrieval Ref Number', cardinality: '0..1', defaultActive: false, sampleValue: '636410004821', plainMeaning: 'Correlation ID across acquirer and issuer.', laymanAnalogy: 'Shared receipt lookup code.' },
  ],
};

export const cain002Schema: MessageSchemaDef = {
  formatId: 'cain.002.001.03',
  shortCode: 'cain.002',
  versionLabel: 'ISO 20022 Card (V03)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'AcqrrInitnRspn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:cain.002.001.03',
  includeBah: true,
  title: 'Acquirer Initiation Response',
  purpose: 'Issuer reply replacing ISO 8583 0110.',
  fields: [
    { id: 'rspn', path: 'AcqrrInitnRspn/Body/PrcgRslt/RsltData/Rslt', label: 'Result Status', cardinality: '1..1', defaultActive: true, sampleValue: 'APPR', plainMeaning: 'APPR = Approved, DECL = Declined.', laymanAnalogy: 'Green check or red X.' },
    { id: 'rsn', path: 'AcqrrInitnRspn/Body/PrcgRslt/RsltData/RsltDtls', label: 'Result Detail Code', cardinality: '1..1', defaultActive: true, sampleValue: '0000', plainMeaning: '0000 = Approved; 0051 = Insufficient funds.', laymanAnalogy: 'Reason code on the reply.' },
    { id: 'authCd', path: 'AcqrrInitnRspn/Body/PrcgRslt/ApprvlCd', label: 'Approval Code', cardinality: '0..1', defaultActive: true, sampleValue: 'A82910', plainMeaning: 'Issuer authorization code.', laymanAnalogy: 'Auth code on receipt.' },
    { id: 'amt', path: 'AcqrrInitnRspn/Body/Tx/TxAmts/TxAmt/Amt', label: 'Approved Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Amount reserved as hold.', laymanAnalogy: 'Amount held on card.' },
    { id: 'rrn', path: 'AcqrrInitnRspn/Body/Tx/TxId/RtrvlRefNb', label: 'Retrieval Ref Number', cardinality: '0..1', defaultActive: false, sampleValue: '636410004821', plainMeaning: 'Matches request RRN.', laymanAnalogy: 'Ticket stub match.' },
  ],
};

export const caad001Schema: MessageSchemaDef = {
  formatId: 'caad.001.001.03',
  shortCode: 'caad.001',
  versionLabel: 'ISO 20022 Card (V03)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'BatchMgmtInitn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:caad.001.001.03',
  includeBah: true,
  title: 'Card Batch Clearing / Admin',
  purpose: 'Modern ISO 20022 batch settlement message replacing 0220 advice.',
  fields: [
    { id: 'batchId', path: 'BatchMgmtInitn/Body/BtchId', label: 'Batch ID', cardinality: '1..1', defaultActive: true, sampleValue: 'EOD-20261229-01', plainMeaning: 'End-of-day settlement batch identifier.', laymanAnalogy: 'Closing register slip number.' },
    { id: 'txCnt', path: 'BatchMgmtInitn/Body/NbOfMsgs', label: 'Message Count', cardinality: '1..1', defaultActive: true, sampleValue: '1', plainMeaning: 'Number of captured transactions.', laymanAnalogy: 'Total receipts in the bag.' },
    { id: 'ttlAmt', path: 'BatchMgmtInitn/Body/TtlAmt', label: 'Total Batch Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Total amount submitted for settlement.', laymanAnalogy: 'Sum printed at bottom of EOD slip.' },
    { id: 'ccy', path: 'BatchMgmtInitn/Body/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'Settlement currency.', laymanAnalogy: 'Currency label.' },
    { id: 'rrn', path: 'BatchMgmtInitn/Body/OrgMsgRef/RtrvlRefNb', label: 'Original RRN', cardinality: '0..1', defaultActive: false, sampleValue: '636410004821', plainMeaning: 'Links back to the authorized tap.', laymanAnalogy: 'Matching tap receipt to deposit.' },
  ],
};
