import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkCardXml(formatId: string, shortCode: string, root: string, title: string, purpose: string, extra: SchemaFieldDef[] = []): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: 'ISO 20022 Card', syntax: 'XML',
    family: 'iso20022-card', rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah: true, title, purpose,
    fields: [
      { id: 'msgId', path: `${root}/Hdr/MsgId`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique message identifier.', laymanAnalogy: 'Tracking slip ID.' },
      { id: 'sts', path: `${root}/Body/Sts`, label: 'Status / Action', cardinality: '1..1', defaultActive: true, sampleValue: 'ACTC', plainMeaning: 'Processing outcome or action code.', laymanAnalogy: 'Outcome badge.' },
      ...extra,
      { id: 'rrn', path: `${root}/Body/TxId/RtrvlRefNb`, label: 'Retrieval Ref Number', cardinality: '0..1', defaultActive: false, sampleValue: '636410005120', plainMeaning: 'Shared correlation ID.', laymanAnalogy: 'Receipt lookup code.' },
      { id: 'amt', path: `${root}/Body/Tx/Amt`, xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Amount', cardinality: '0..1', defaultActive: false, sampleValue: '100.00', plainMeaning: 'Transaction/fee amount.', laymanAnalogy: 'Amount tag.' },
      { id: 'mid', path: `${root}/Body/Envt/MrchntId`, label: 'Merchant ID', cardinality: '0..1', defaultActive: false, sampleValue: 'HOTELMETR0001', plainMeaning: 'Acquirer merchant ID.', laymanAnalogy: 'Store ID.' },
      { id: 'note', path: `${root}/Body/AddtlInf`, label: 'Additional Narrative', cardinality: '0..1', defaultActive: false, sampleValue: 'Card network lifecycle message.', plainMeaning: 'Human-readable context.', laymanAnalogy: 'Ops note.' },
    ],
  };
}

export const ISO20022_CARD_POS_SCHEMAS: MessageSchemaDef[] = [
  mkCardXml('caaa.005.001.09', 'caaa.005', 'AccptrCxlReq', 'Acceptor Cancellation Request', 'POS triggers timeout reversal or cashier void.'),
  mkCardXml('caaa.006.001.09', 'caaa.006', 'AccptrCxlRspn', 'Acceptor Cancellation Response', 'Confirms cancellation accepted.'),
  mkCardXml('caaa.011.001.09', 'caaa.011', 'AccptrBtchTrf', 'Acceptor Batch Transfer', 'POS uploads end-of-day batch.'),
  mkCardXml('caaa.012.001.09', 'caaa.012', 'AccptrBtchTrfRspn', 'Acceptor Batch Transfer Response', 'Confirms batch receipt.'),
  mkCardXml('cain.004.001.03', 'cain.004', 'AcqrrFinInitnRspn', 'Acquirer Financial Response', 'Issuer response to cain.003.'),
  mkCardXml('cain.005.001.03', 'cain.005', 'AcqrrRvslInitn', 'Acquirer Reversal Initiation', 'ISO 20022 replacement for 0420 reversal.'),
  mkCardXml('cain.006.001.03', 'cain.006', 'AcqrrRvslRspn', 'Acquirer Reversal Response', 'Confirms reversal processed.'),
  mkCardXml('cain.014.001.03', 'cain.014', 'RtrvlReq', 'Retrieval Request', 'Issuer requests receipt copy.'),
  mkCardXml('cain.015.001.03', 'cain.015', 'RtrvlFlflmnt', 'Retrieval Fulfilment', 'Merchant provides signed receipt or 3DS proof.'),
  mkCardXml('cain.025.001.03', 'cain.025', 'AddndmInitn', 'Addendum Initiation', 'Hotel folio or rental itemized line items.'),
  mkCardXml('cain.026.001.03', 'cain.026', 'AddndmRspn', 'Addendum Response', 'Acknowledges itemized folio addendum.'),
  mkCardXml('cain.027.001.03', 'cain.027', 'ChrgbckInitn', 'Chargeback Initiation', 'Issuer initiates dispute chargeback.'),
  mkCardXml('cain.028.001.03', 'cain.028', 'ChrgbckRspn', 'Chargeback Representment', 'Merchant defends with 3DS/delivery proof.'),
  mkCardXml('casr.001.001.02', 'casr.001', 'SttlmRptgInitn', 'Settlement Reporting Initiation', 'Scheme daily interchange & net settlement report.', [
    { id: 'interchange', path: 'SttlmRptgInitn/Body/Fees/IntrchgAmt', label: 'Interchange Fee', cardinality: '0..1', defaultActive: true, sampleValue: '1.75', plainMeaning: 'Issuer interchange share.', laymanAnalogy: 'Cardholder bank cut.' },
    { id: 'schemeFee', path: 'SttlmRptgInitn/Body/Fees/SchmeFeeAmt', label: 'Scheme Fee', cardinality: '0..1', defaultActive: true, sampleValue: '0.15', plainMeaning: 'Network switch fee.', laymanAnalogy: 'Visa/MC toll.' },
  ]),
  mkCardXml('casr.002.001.02', 'casr.002', 'SttlmRptgRspn', 'Settlement Reporting Ack', 'Bank confirms daily net position.'),
  mkCardXml('cafr.001.001.02', 'cafr.001', 'FrdRptInitn', 'Fraud Report Initiation', 'Reports confirmed card fraud.'),
  mkCardXml('cafr.002.001.02', 'cafr.002', 'FrdRptRspn', 'Fraud Report Response', 'Acknowledges fraud case.'),
  mkCardXml('cafr.003.001.02', 'cafr.003', 'FrdDspstnInitn', 'Fraud Disposition', 'Updates fraud liability outcome.'),
  mkCardXml('cafr.004.001.02', 'cafr.004', 'FrdDspstnRspn', 'Fraud Disposition Response', 'Confirms disposition closed.'),
  mkCardXml('cafc.001.001.02', 'cafc.001', 'FeeColltnInitn', 'Dispute Fee Collection', 'Assesses chargeback handling fee.'),
  mkCardXml('cafc.002.001.02', 'cafc.002', 'FeeColltnRspn', 'Dispute Fee Response', 'Confirms fee settlement.'),
  mkCardXml('cafm.001.001.02', 'cafm.001', 'FileActnInitn', 'File Action Initiation', 'Updates hotlist or token account updater.'),
  mkCardXml('cafm.002.001.02', 'cafm.002', 'FileActnRspn', 'File Action Response', 'Confirms hotlist/token update.'),
  mkCardXml('canm.001.001.02', 'canm.001', 'NtwkMgmtInitn', 'Network Mgmt / Key Exchange', 'Rotates PIN ZPK encryption keys.'),
  mkCardXml('canm.002.001.02', 'canm.002', 'NtwkMgmtRspn', 'Network Mgmt Response', 'Confirms key rotation active.'),
  mkCardXml('canm.003.001.02', 'canm.003', 'KeyChngInitn', 'Key Change Initiation', 'Dispatches new cryptographic key block.'),
  mkCardXml('canm.004.001.02', 'canm.004', 'KeyChngRspn', 'Key Change Response', 'Acknowledges new key loaded.'),
  mkCardXml('catm.001.001.10', 'catm.001', 'StsRpt', 'Terminal Status Report', 'POS checks in at 2:00 AM.'),
  mkCardXml('catm.002.001.10', 'catm.002', 'MntncDlgtn', 'Terminal EMV Dataset', 'Downloads contactless floor limits.'),
  mkCardXml('catm.003.001.10', 'catm.003', 'MgmtPlan', 'Terminal Management Plan', 'Assigns overnight update schedule.'),
  mkCardXml('catm.004.001.10', 'catm.004', 'TermnlMgmtRjct', 'Terminal Management Reject', 'Reports rejected configuration payload.'),
  mkCardXml('catm.005.001.10', 'catm.005', 'CertMgmtReq', 'Certificate Mgmt Request', 'Requests PKI cert check.'),
  mkCardXml('catm.006.001.10', 'catm.006', 'CertMgmtRspn', 'Certificate Mgmt Response', 'Returns cert validity state.'),
  mkCardXml('catm.007.001.10', 'catm.007', 'CertMgmtReqV2', 'TLS/PKI Cert Renewal Req', 'Renews expiring terminal TLS certificate.'),
  mkCardXml('catm.008.001.10', 'catm.008', 'CertMgmtRspnV2', 'TLS/PKI Cert Renewal Rspn', 'Installs renewed cert or quarantines reader.'),
];
