import type { MessageSchemaDef } from '../../types/simulator';

export const remt001Schema: MessageSchemaDef = {
  formatId: 'remt.001.001.04',
  shortCode: 'remt.001',
  versionLabel: 'ISO 20022 (V04)',
  syntax: 'XML',
  family: 'remt',
  rootTagOrMti: 'RmtAdvc',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:remt.001.001.04',
  includeBah: false,
  title: 'Standalone Remittance Advice',
  purpose: 'Carries hundreds of structured B2B invoice lines alongside a payment linked by UETR.',
  fields: [
    { id: 'msgId', path: 'RmtAdvc/GrpHdr/MsgId', label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: 'REMT001-20261229-01', plainMeaning: 'Unique identifier for this remittance payload.', laymanAnalogy: 'Packing slip ID matching the wire.' },
    { id: 'creDtTm', path: 'RmtAdvc/GrpHdr/CreDtTm', label: 'Creation Time', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:15:00Z', plainMeaning: 'Timestamp when invoice breakdown was emitted.', laymanAnalogy: 'Time printed on the remittance list.' },
    { id: 'uetr', path: 'RmtAdvc/RmtInf/OrgnlPmtRef/UETR', label: 'Matched UETR', cardinality: '1..1', defaultActive: true, sampleValue: '13131313-7b6f-4491-a06f-b548d5a70013', plainMeaning: 'Binds this detached invoice list to the pacs.008 cash leg.', laymanAnalogy: 'Same GPS tracking number tying the manifest to the truck.' },
    { id: 'invCnt', path: 'RmtAdvc/RmtInf/Strd/RfrdDocInf/Nb', label: 'Invoice Summary', cardinality: '1..1', defaultActive: true, sampleValue: 'INV-2026-001..200 (200 invoices)', plainMeaning: 'Structured document references settled by this payment.', laymanAnalogy: 'Full 200-line invoice checklist.' },
    { id: 'ttlAmt', path: 'RmtAdvc/RmtInf/Strd/RfrdDocAmt/RmtdAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Total Remitted Amount', cardinality: '1..1', defaultActive: true, sampleValue: '84200.00', plainMeaning: 'Total across all referenced invoices.', laymanAnalogy: 'Grand total of the 200 bills.' },
    { id: 'dscntAmt', path: 'RmtAdvc/RmtInf/Strd/RfrdDocAmt/DscntApldAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Early-Pay Discount', cardinality: '0..1', defaultActive: false, sampleValue: '420.00', plainMeaning: 'Discount deducted for prompt settlement.', laymanAnalogy: '2% early-payment savings.' },
    { id: 'cdtNoteAmt', path: 'RmtAdvc/RmtInf/Strd/RfrdDocAmt/CdtNoteAmt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Credit Note Applied', cardinality: '0..1', defaultActive: false, sampleValue: '150.00', plainMeaning: 'Prior return offset against invoice total.', laymanAnalogy: 'Store credit deducted from the bill.' },
    { id: 'dbtrTwnNm', path: 'RmtAdvc/GrpHdr/InitgPty/PstlAdr/TwnNm', label: 'Sender Town (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'London', plainMeaning: 'Structured city name of sender ERP.', laymanAnalogy: 'Sender city.' },
    { id: 'dbtrCtry', path: 'RmtAdvc/GrpHdr/InitgPty/PstlAdr/Ctry', label: 'Sender Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO country code.', laymanAnalogy: 'Sender country.' },
  ],
};

export const remt002Schema: MessageSchemaDef = {
  formatId: 'remt.002.001.02',
  shortCode: 'remt.002',
  versionLabel: 'ISO 20022 (V02)',
  syntax: 'XML',
  family: 'remt',
  rootTagOrMti: 'RmtLctnAdvc',
  xmlns: 'urn:iso:std:iso:20022:tech:xsd:remt.002.001.02',
  includeBah: false,
  title: 'Remittance Location Advice',
  purpose: 'Lightweight pointer giving the supplier a secure URI/email to fetch large remittance files.',
  fields: [
    { id: 'msgId', path: 'RmtLctnAdvc/GrpHdr/MsgId', label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: 'REMT002-20261229-01', plainMeaning: 'Unique identifier for this location pointer.', laymanAnalogy: 'Claim ticket ID.' },
    { id: 'uetr', path: 'RmtLctnAdvc/RmtLctn/OrgnlPmtRef/UETR', label: 'Matched UETR', cardinality: '1..1', defaultActive: true, sampleValue: '13131313-7b6f-4491-a06f-b548d5a70013', plainMeaning: 'Matches the payment rail UETR.', laymanAnalogy: 'Same order tracker.' },
    { id: 'lctnMtd', path: 'RmtLctnAdvc/RmtLctn/RmtLctnDtls/Mtd', label: 'Delivery Method', cardinality: '1..1', defaultActive: true, sampleValue: 'URID', plainMeaning: 'URID = HTTPS portal link; EMAL = Email.', laymanAnalogy: 'Download link vs email attachment.' },
    { id: 'lctnUri', path: 'RmtLctnAdvc/RmtLctn/RmtLctnDtls/ElctrncAdr', label: 'Portal URI / Email', cardinality: '1..1', defaultActive: true, sampleValue: 'https://ap.northwind.example/remit/9042', plainMeaning: 'Where the supplier ERP downloads the full 200-invoice XML.', laymanAnalogy: 'Link to view your itemized bill online.' },
    { id: 'rcvrNm', path: 'RmtLctnAdvc/RmtLctn/RmtLctnDtls/PstlAdr/Nm', label: 'Recipient Team', cardinality: '0..1', defaultActive: false, sampleValue: 'Accounts Receivable', plainMeaning: 'Team notified of the link.', laymanAnalogy: 'Department attention line.' },
    { id: 'expDt', path: 'RmtLctnAdvc/RmtLctn/RmtLctnDtls/XpryDt', label: 'Link Expiry Date', cardinality: '0..1', defaultActive: false, sampleValue: '2027-01-31', plainMeaning: 'When the signed download URL expires.', laymanAnalogy: 'Download link deadline.' },
    { id: 'fileFmt', path: 'RmtLctnAdvc/RmtLctn/RmtLctnDtls/Frmt', label: 'Target File Format', cardinality: '0..1', defaultActive: false, sampleValue: 'remt.001.001.04', plainMeaning: 'Format waiting at the portal URI.', laymanAnalogy: 'File type label (XML/PDF).' },
    { id: 'ctry', path: 'RmtLctnAdvc/GrpHdr/InitgPty/PstlAdr/Ctry', label: 'Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'Structured country code.', laymanAnalogy: 'Country tag.' },
  ],
};

export const REMT_SCHEMAS: MessageSchemaDef[] = [remt001Schema, remt002Schema];
