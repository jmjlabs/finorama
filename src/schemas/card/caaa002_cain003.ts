import type { MessageSchemaDef } from '../../types/simulator';

export const caaa002Schema: MessageSchemaDef = {
  formatId: 'caaa.002.001.09',
  shortCode: 'caaa.002',
  versionLabel: 'ISO 20022 Card (V09)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'AccptrAuthstnRspn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:caaa.002.001.09',
  includeBah: false,
  title: 'Acceptor Authorisation Response',
  purpose: 'Acquirer reply delivered back to the merchant POS terminal confirming approval or decline.',
  fields: [
    { id: 'rspn', path: 'AccptrAuthstnRspn/AuthstnRspn/TxRspn/AuthstnRslt/RspnToAuthstn/Rspn', label: 'Response Status', cardinality: '1..1', defaultActive: true, sampleValue: 'APPR', plainMeaning: 'APPR = Approved; DECL = Declined.', laymanAnalogy: 'Terminal screen: "APPROVED" or "DECLINED".' },
    { id: 'rspnRsn', path: 'AccptrAuthstnRspn/AuthstnRspn/TxRspn/AuthstnRslt/RspnToAuthstn/RspnRsn', label: 'Response Reason', cardinality: '0..1', defaultActive: true, sampleValue: '0000', plainMeaning: 'Numeric/coded reason (0000 = OK, 0051 = Insufficient funds).', laymanAnalogy: 'Short code behind the terminal beep.' },
    { id: 'authCd', path: 'AccptrAuthstnRspn/AuthstnRspn/TxRspn/AuthstnRslt/AuthstnCd', label: 'Authorisation Code', cardinality: '0..1', defaultActive: true, sampleValue: 'A82910', plainMeaning: 'Issuer approval code printed on the merchant receipt.', laymanAnalogy: 'The AUTH code on your receipt.' },
    { id: 'amt', path: 'AccptrAuthstnRspn/AuthstnRspn/Tx/TxDtls/TtlAmt', label: 'Authorised Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Total approved amount reserved on the card.', laymanAnalogy: 'Final approved charge.' },
    { id: 'ccy', path: 'AccptrAuthstnRspn/AuthstnRspn/Tx/TxDtls/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'ISO 4217 currency code.', laymanAnalogy: 'Currency label.' },
    { id: 'mid', path: 'AccptrAuthstnRspn/AuthstnRspn/Envt/Mrchnt/Id/Id', label: 'Merchant ID', cardinality: '0..1', defaultActive: false, sampleValue: 'ROASTERYLON0001', plainMeaning: 'Echoed merchant identifier.', laymanAnalogy: 'Store ID on the reply.' },
  ],
};

export const cain003Schema: MessageSchemaDef = {
  formatId: 'cain.003.001.03',
  shortCode: 'cain.003',
  versionLabel: 'ISO 20022 Card (V03)',
  syntax: 'XML',
  family: 'iso20022-card',
  rootTagOrMti: 'AcqrrFinInitn',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:cain.003.001.03',
  includeBah: true,
  title: 'Acquirer Financial Initiation (ISO 20022)',
  purpose: 'Modern XML financial capture / settlement initiation replacing ISO 8583 0200/0220.',
  fields: [
    { id: 'msgFctn', path: 'AcqrrFinInitn/Hdr/MsgFctn', label: 'Message Function', cardinality: '1..1', defaultActive: true, sampleValue: 'FINQ', plainMeaning: 'FINQ = Financial request/capture.', laymanAnalogy: 'Telling the issuer "Finalize this charge now."' },
    { id: 'pan', path: 'AcqrrFinInitn/Body/Envt/Card/PAN', label: 'Masked PAN', cardinality: '1..1', defaultActive: true, sampleValue: '411111******1111', plainMeaning: 'Masked card or token number.', laymanAnalogy: 'Card digits.' },
    { id: 'amt', path: 'AcqrrFinInitn/Body/Tx/TxAmts/TxAmt/Amt', label: 'Financial Amount', cardinality: '1..1', defaultActive: true, sampleValue: '48.50', plainMeaning: 'Decimal settled amount.', laymanAnalogy: 'Final charge total.' },
    { id: 'ccy', path: 'AcqrrFinInitn/Body/Tx/TxAmts/TxAmt/Ccy', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'ISO 4217 alpha currency code.', laymanAnalogy: 'Currency tag.' },
    { id: 'authCd', path: 'AcqrrFinInitn/Body/Tx/TxId/ApprvlCd', label: 'Approval Code', cardinality: '0..1', defaultActive: true, sampleValue: 'A82910', plainMeaning: 'Matches the earlier cain.002 approval.', laymanAnalogy: 'Matching auth stamp.' },
    { id: 'rrn', path: 'AcqrrFinInitn/Body/Tx/TxId/RtrvlRefNb', label: 'Retrieval Ref Number', cardinality: '0..1', defaultActive: false, sampleValue: '636410004821', plainMeaning: 'Shared transaction tracking reference.', laymanAnalogy: 'Receipt lookup code.' },
  ],
};
