import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

const OCT_AFT_FIELDS = (procCode: string, label: string, amtSample: string): SchemaFieldDef[] => [
  { id: 'de2', path: 'DE.002', iso8583De: 2, iso8583Format: 'LLVAR n ..19', label: 'Card / Token PAN', cardinality: '1..1', defaultActive: true, sampleValue: '411111******4141', plainMeaning: 'Recipient (OCT) or source (AFT) debit card.', laymanAnalogy: 'Debit card number linked to bank account.' },
  { id: 'de3', path: 'DE.003', iso8583De: 3, iso8583Format: 'n 6', label: label, cardinality: '1..1', defaultActive: true, sampleValue: procCode, plainMeaning: procCode === '260000' ? '26xxxx = Original Credit Transaction (Push).' : '56xxxx = Account Funding Transaction (Pull).', laymanAnalogy: procCode === '260000' ? 'Push cash onto debit card.' : 'Pull cash off debit card.' },
  { id: 'de4', path: 'DE.004', iso8583De: 4, iso8583Format: 'n 12', label: 'Transaction Amount', cardinality: '1..1', defaultActive: true, sampleValue: amtSample, plainMeaning: 'Amount in minor units.', laymanAnalogy: 'Dollar/Pound cents zero-padded.' },
  { id: 'de7', path: 'DE.007', iso8583De: 7, iso8583Format: 'n 10', label: 'Transmission Date/Time', cardinality: '1..1', defaultActive: true, sampleValue: '1229101500', plainMeaning: 'UTC MMDDhhmmss.', laymanAnalogy: 'Clock stamp.' },
  { id: 'de11', path: 'DE.011', iso8583De: 11, iso8583Format: 'n 6', label: 'STAN', cardinality: '1..1', defaultActive: true, sampleValue: '004120', plainMeaning: 'Switch trace ID.', laymanAnalogy: 'Ticket stub.' },
  { id: 'de37', path: 'DE.037', iso8583De: 37, iso8583Format: 'an 12', label: 'Retrieval Ref Number (RRN)', cardinality: '1..1', defaultActive: true, sampleValue: '636410004120', plainMeaning: 'Translates directly into ISO 20022 EndToEndId.', laymanAnalogy: 'Cross-rail golden thread ID.' },
  { id: 'de49', path: 'DE.049', iso8583De: 49, iso8583Format: 'a/n 3', label: 'Currency Code', cardinality: '1..1', defaultActive: true, sampleValue: '840', plainMeaning: 'ISO 4217 numeric code (840 = USD).', laymanAnalogy: 'Currency tag.' },
  { id: 'de104', path: 'DE.104', iso8583De: 104, iso8583Format: 'LLLVAR ans', label: 'Sender / Recipient Meta (Bit 1=1)', cardinality: '0..1', defaultActive: false, sampleValue: 'SENDER=GIG_PLATFORM', plainMeaning: 'KYC sender details required for fast push/pull (triggers 128-bit bitmap).', laymanAnalogy: 'Origin tag on instant card transfers.' },
];

export const iso8583OctSchema: MessageSchemaDef = {
  formatId: 'iso8583.0200.oct', shortCode: '0200 OCT', versionLabel: 'ISO 8583 Fast-Push',
  syntax: 'ISO8583', family: 'iso8583', rootTagOrMti: '0200', title: 'Original Credit Transaction (DE 3 = 260000)',
  purpose: 'Pushes instant cash backward across debit card rails (Visa Direct / MC Send).',
  fields: OCT_AFT_FIELDS('260000', 'OCT Processing Code', '000000018000'),
};

export const iso8583AftSchema: MessageSchemaDef = {
  formatId: 'iso8583.0200.aft', shortCode: '0200 AFT', versionLabel: 'ISO 8583 Funding Pull',
  syntax: 'ISO8583', family: 'iso8583', rootTagOrMti: '0200', title: 'Account Funding Transaction (DE 3 = 560000)',
  purpose: 'Pulls cash off a card to fund an outgoing A2A bank transfer.',
  fields: OCT_AFT_FIELDS('560000', 'AFT Processing Code', '000000020000'),
};

export const OCT_AFT_SCHEMAS: MessageSchemaDef[] = [iso8583OctSchema, iso8583AftSchema];
