import type { MessageSchemaDef, ProtocolFamily, SchemaFieldDef } from '../../types/simulator';

function mkOps(formatId: string, shortCode: string, family: ProtocolFamily, root: string, title: string, purpose: string, extra: SchemaFieldDef[] = []): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: `ISO 20022 ${family.toUpperCase()}`, syntax: 'XML',
    family, rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah: true, title, purpose,
    fields: [
      { id: 'msgId', path: `${root}/Hdr/MsgId`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique identifier for this directory/loan/regulatory message.', laymanAnalogy: 'Official filing number.' },
      { id: 'sts', path: `${root}/Body/Sts`, label: 'Status', cardinality: '1..1', defaultActive: true, sampleValue: 'ACTIVE', plainMeaning: 'Current processing or compliance status.', laymanAnalogy: 'Status stamp.' },
      ...extra,
      { id: 'refId', path: `${root}/Body/RefId`, label: 'Reference / Contract ID', cardinality: '0..1', defaultActive: false, sampleValue: 'REF-2026-9901', plainMeaning: 'Underlying facility, BIC, or FX contract reference.', laymanAnalogy: 'Contract number.' },
      { id: 'amt', path: `${root}/Body/Amt`, xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Amount', cardinality: '0..1', defaultActive: false, sampleValue: '5000000.00', plainMeaning: 'Principal, interest, or invoice value.', laymanAnalogy: 'Dollar amount.' },
      { id: 'ctry', path: `${root}/Body/Ctry`, label: 'Jurisdiction', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO 3166 country code.', laymanAnalogy: 'Country tag.' },
      { id: 'note', path: `${root}/Body/AddtlInf`, label: 'Additional Info', cardinality: '0..1', defaultActive: false, sampleValue: 'Audit record attached.', plainMeaning: 'Context narrative.', laymanAnalogy: 'Filing memo.' },
    ],
  };
}

export const REDA_BLMT_AUTH_SCHEMAS: MessageSchemaDef[] = [
  mkOps('reda.014.001.01', 'reda.014', 'reda', 'PtyCretnReq', 'Party / BIC Directory Creation', 'Adds a newly onboarded bank BIC to routing tables.'),
  mkOps('reda.066.001.01', 'reda.066', 'reda', 'RefDataUpd', 'Routing Directory Sync', 'Publishes reachable BIC directory update.'),
  mkOps('blmt.001.001.01', 'blmt.001', 'blmt', 'LoanDrwdwnReq', 'Commercial Loan Drawdown Request', 'Borrower draws principal under a revolving credit facility.'),
  mkOps('blmt.002.001.01', 'blmt.002', 'blmt', 'LoanDrwdwnConf', 'Loan Drawdown Confirmation', 'Agent bank approves drawdown and schedules pacs.009 disbursement.'),
  mkOps('blmt.003.001.01', 'blmt.003', 'blmt', 'LoanRllvrNtc', 'Loan Rollover & Interest Notice', 'Extends principal 90 days after interest servicing.'),
  mkOps('auth.001.001.01', 'auth.001', 'auth', 'RgltryInfReq', 'AML / FIU Account Inquiry', 'Law-enforcement subpoena requesting account trail.'),
  mkOps('auth.002.001.01', 'auth.002', 'auth', 'RgltryAcctRpt', 'Account Activity Report', 'Bank exports audited transaction trail to regulator.'),
  mkOps('auth.003.001.01', 'auth.003', 'auth', 'RgltryInfAck', 'Regulatory Filing Ack', 'Confirms regulator received complete report.'),
  mkOps('auth.018.001.01', 'auth.018', 'auth', 'FXCtrctRegReq', 'FX Contract Registration Req', 'Importer registers cross-border invoice contract under currency controls.'),
  mkOps('auth.027.001.01', 'auth.027', 'auth', 'FXCtrctStsAdvc', 'FX Contract Clearance Advice', 'Unlocks outbound pacs.008 or holds pending missing certificate.'),
];
