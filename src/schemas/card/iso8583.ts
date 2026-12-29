import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

const DE_POOL: Record<string, SchemaFieldDef> = {
  de2: { id: 'de2', path: 'DE.002', iso8583De: 2, iso8583Format: 'LLVAR n ..19', label: 'Primary Account Number (PAN)', cardinality: '1..1', defaultActive: true, sampleValue: '411111******1111', plainMeaning: 'Masked card number identifying the cardholder account.', laymanAnalogy: 'The 16-digit number embossed on your card.' },
  de3: { id: 'de3', path: 'DE.003', iso8583De: 3, iso8583Format: 'n 6', label: 'Processing Code', cardinality: '1..1', defaultActive: true, sampleValue: '000000', plainMeaning: 'Transaction type and account pair (000000 = Purchase).', laymanAnalogy: 'Button code saying "This is a store purchase."' },
  de4: { id: 'de4', path: 'DE.004', iso8583De: 4, iso8583Format: 'n 12', label: 'Transaction Amount', cardinality: '1..1', defaultActive: true, sampleValue: '000000004850', plainMeaning: 'Amount in minor units (cents/pence), zero-padded to 12 digits.', laymanAnalogy: '$48.50 written as 000000004850.' },
  de7: { id: 'de7', path: 'DE.007', iso8583De: 7, iso8583Format: 'n 10', label: 'Transmission Date & Time', cardinality: '1..1', defaultActive: true, sampleValue: '1229101500', plainMeaning: 'UTC MMDDhhmmss timestamp when the message was sent.', laymanAnalogy: 'Stopwatch stamp at tap time.' },
  de11: { id: 'de11', path: 'DE.011', iso8583De: 11, iso8583Format: 'n 6', label: 'System Trace Audit Number', cardinality: '1..1', defaultActive: true, sampleValue: '004821', plainMeaning: 'Unique sequence number pairing request and response.', laymanAnalogy: 'Ticket stub #4821 matching your tap to its reply.' },
  de12: { id: 'de12', path: 'DE.012', iso8583De: 12, iso8583Format: 'n 6', label: 'Local Transaction Time', cardinality: '0..1', defaultActive: true, sampleValue: '101500', plainMeaning: 'Local hhmmss time at the terminal.', laymanAnalogy: 'Time printed on the paper store receipt.' },
  de13: { id: 'de13', path: 'DE.013', iso8583De: 13, iso8583Format: 'n 4', label: 'Local Transaction Date', cardinality: '0..1', defaultActive: true, sampleValue: '1229', plainMeaning: 'Local MMDD date at the terminal.', laymanAnalogy: 'Date printed on the paper store receipt.' },
  de14: { id: 'de14', path: 'DE.014', iso8583De: 14, iso8583Format: 'n 4', label: 'Date of Expiration', cardinality: '0..1', defaultActive: false, sampleValue: '2912', plainMeaning: 'Card expiry YYMM.', laymanAnalogy: 'The "Valid Thru" date on your card.' },
  de18: { id: 'de18', path: 'DE.018', iso8583De: 18, iso8583Format: 'n 4', label: 'Merchant Category Code', cardinality: '1..1', defaultActive: true, sampleValue: '5814', plainMeaning: '4-digit MCC classifying the merchant (5814 = Fast Food).', laymanAnalogy: 'Store category tag used for rewards and risk.' },
  de22: { id: 'de22', path: 'DE.022', iso8583De: 22, iso8583Format: 'n 3', label: 'POS Entry Mode', cardinality: '1..1', defaultActive: true, sampleValue: '071', plainMeaning: 'How card data was captured (071 = Contactless EMV).', laymanAnalogy: 'Tap vs chip insert vs swipe vs typed.' },
  de32: { id: 'de32', path: 'DE.032', iso8583De: 32, iso8583Format: 'LLVAR n ..11', label: 'Acquiring Inst ID', cardinality: '1..1', defaultActive: true, sampleValue: '400123', plainMeaning: 'ID of the merchant’s acquirer bank.', laymanAnalogy: 'ID of the coffee shop’s bank.' },
  de35: { id: 'de35', path: 'DE.035', iso8583De: 35, iso8583Format: 'LLVAR z ..37', label: 'Track 2 Equivalent Data', cardinality: '0..1', defaultActive: false, sampleValue: '411111******1111D2912201', plainMeaning: 'Chip/magnetic stripe formatted account & expiry payload.', laymanAnalogy: 'Compact data strip read directly from the chip.' },
  de37: { id: 'de37', path: 'DE.037', iso8583De: 37, iso8583Format: 'an 12', label: 'Retrieval Reference Number', cardinality: '1..1', defaultActive: true, sampleValue: '636410004821', plainMeaning: '12-char reference used for clearing, voids, and disputes.', laymanAnalogy: 'Receipt lookup code shared by merchant and bank.' },
  de38: { id: 'de38', path: 'DE.038', iso8583De: 38, iso8583Format: 'an 6', label: 'Authorization ID Response', cardinality: 'CONDITIONAL', defaultActive: true, sampleValue: 'A82910', plainMeaning: '6-char approval code assigned by the issuer.', laymanAnalogy: 'The "AUTH CODE" stamped on an approved receipt.' },
  de39: { id: 'de39', path: 'DE.039', iso8583De: 39, iso8583Format: 'an 2', label: 'Response Code', cardinality: '1..1', defaultActive: true, sampleValue: '00', plainMeaning: '00 = Approved; 51 = Insufficient Funds.', laymanAnalogy: 'Green light (00) or red light (51).', allowedCodes: [{ code: '00', label: 'Approved', meaning: 'Authorized and hold placed.' }, { code: '51', label: 'Insufficient Funds', meaning: 'Balance below requested amount.' }] },
  de41: { id: 'de41', path: 'DE.041', iso8583De: 41, iso8583Format: 'ans 8', label: 'Terminal ID (TID)', cardinality: '1..1', defaultActive: true, sampleValue: 'POS00412', plainMeaning: 'Unique ID of the physical card reader.', laymanAnalogy: 'Label sticker on Register #4.' },
  de42: { id: 'de42', path: 'DE.042', iso8583De: 42, iso8583Format: 'ans 15', label: 'Merchant ID (MID)', cardinality: '1..1', defaultActive: true, sampleValue: 'ROASTERYLON0001', plainMeaning: 'Unique merchant account ID at the acquirer.', laymanAnalogy: 'The coffee shop’s store badge ID.' },
  de43: { id: 'de43', path: 'DE.043', iso8583De: 43, iso8583Format: 'ans 40', label: 'Card Acceptor Name/Loc', cardinality: '0..1', defaultActive: true, sampleValue: 'BLUE BOTTLE COFFEE   LONDON        GB', plainMeaning: 'Fixed-width merchant name, city, and country.', laymanAnalogy: 'What shows up on your card statement.' },
  de48: { id: 'de48', path: 'DE.048', iso8583De: 48, iso8583Format: 'LLLVAR ans', label: 'Additional Private Data', cardinality: '0..1', defaultActive: false, sampleValue: 'TCC=R;TOKEN=DPAN', plainMeaning: 'Network-specific flags like tokenization indicators.', laymanAnalogy: 'Extra sticky note for Visa/Mastercard rules.' },
  de49: { id: 'de49', path: 'DE.049', iso8583De: 49, iso8583Format: 'a/n 3', label: 'Currency Code', cardinality: '1..1', defaultActive: true, sampleValue: '826', plainMeaning: 'ISO 4217 numeric currency code (826 = GBP, 840 = USD).', laymanAnalogy: 'Numeric tag for £, $, or €.' },
  de52: { id: 'de52', path: 'DE.052', iso8583De: 52, iso8583Format: 'b 64', label: 'PIN Data (Encrypted)', cardinality: '0..1', defaultActive: false, sampleValue: 'E9A1C2F47B80D312', plainMeaning: 'Encrypted 64-bit PIN block when PIN is entered.', laymanAnalogy: 'Locked safe containing your 4-digit PIN.' },
  de55: { id: 'de55', path: 'DE.055', iso8583De: 55, iso8583Format: 'LLLVAR b', label: 'EMV Chip Data (TLV)', cardinality: '0..1', defaultActive: true, sampleValue: '9F2608A1B2C3D4E5F60708', plainMeaning: 'Cryptogram proving the physical chip or phone wallet is genuine.', laymanAnalogy: 'Hologram seal forged fresh for every tap.' },
  de61: { id: 'de61', path: 'DE.061', iso8583De: 61, iso8583Format: 'LLLVAR ans', label: 'POS Data Code', cardinality: '0..1', defaultActive: false, sampleValue: '1000000000000000', plainMeaning: 'Terminal capabilities and cardholder presence flags.', laymanAnalogy: 'Checklist describing the checkout machine.' },
  de70: { id: 'de70', path: 'DE.070', iso8583De: 70, iso8583Format: 'n 3', label: 'Network Mgmt Info Code', cardinality: '0..1', defaultActive: false, sampleValue: '301', plainMeaning: 'Secondary-bitmap field (DE > 64) triggering Bit 1 = 1.', laymanAnalogy: 'Control flag for network echo/health tests.' },
  de90: { id: 'de90', path: 'DE.090', iso8583De: 90, iso8583Format: 'n 42', label: 'Original Data Elements', cardinality: 'CONDITIONAL', defaultActive: false, sampleValue: '01000048211229101500400123', plainMeaning: 'Original MTI/STAN/timestamp being reversed (DE > 64 sets Bit 1).', laymanAnalogy: 'Attaching the original receipt to a refund request.' },
  de95: { id: 'de95', path: 'DE.095', iso8583De: 95, iso8583Format: 'an 42', label: 'Replacement Amounts', cardinality: '0..1', defaultActive: false, sampleValue: '000000000000000000000000', plainMeaning: 'Partial reversal replacement amount.', laymanAnalogy: 'Updated total when voiding only part of a bill.' },
  de102: { id: 'de102', path: 'DE.102', iso8583De: 102, iso8583Format: 'LLVAR ans', label: 'Account ID 1 (From)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB29NWBK60161331926819', plainMeaning: 'Extended source account identifier (triggers 128-bit bitmap).', laymanAnalogy: 'Full IBAN linked to your debit card.' },
  de123: { id: 'de123', path: 'DE.123', iso8583De: 123, iso8583Format: 'LLLVAR ans', label: 'AVS / Extended Security', cardinality: '0..1', defaultActive: false, sampleValue: 'AVS=Y;CVV=M', plainMeaning: 'Extended verification metadata (triggers 128-bit bitmap).', laymanAnalogy: 'Extra security badges checked during authorization.' },
};

function pick(ids: string[], defaults?: Record<string, boolean>): SchemaFieldDef[] {
  return ids.map((id) => {
    const base = DE_POOL[id];
    const overrideActive = defaults?.[id];
    return overrideActive === undefined ? base : { ...base, defaultActive: overrideActive };
  });
}

export const iso8583_0100: MessageSchemaDef = {
  formatId: 'iso8583.0100',
  shortCode: 'MTI 0100',
  versionLabel: 'ISO 8583:1987/1993',
  syntax: 'ISO8583',
  family: 'iso8583',
  rootTagOrMti: '0100',
  title: 'Authorization Request',
  purpose: 'Real-time request asking the card issuer to reserve funds.',
  fields: pick(['de2', 'de3', 'de4', 'de7', 'de11', 'de12', 'de13', 'de14', 'de18', 'de22', 'de32', 'de35', 'de37', 'de41', 'de42', 'de43', 'de48', 'de49', 'de52', 'de55', 'de61', 'de102', 'de123']),
};

export const iso8583_0110: MessageSchemaDef = {
  formatId: 'iso8583.0110',
  shortCode: 'MTI 0110',
  versionLabel: 'ISO 8583:1987/1993',
  syntax: 'ISO8583',
  family: 'iso8583',
  rootTagOrMti: '0110',
  title: 'Authorization Response',
  purpose: 'Issuer reply approving (00) or declining (51) the card tap.',
  fields: pick(['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de38', 'de39', 'de41', 'de42', 'de49', 'de55', 'de70']),
};

export const iso8583_0220: MessageSchemaDef = {
  formatId: 'iso8583.0220',
  shortCode: 'MTI 0220',
  versionLabel: 'ISO 8583:1987/1993',
  syntax: 'ISO8583',
  family: 'iso8583',
  rootTagOrMti: '0220',
  title: 'Financial Advice / Capture',
  purpose: 'End-of-day clearing message finalizing the previously authorized amount.',
  fields: pick(['de2', 'de3', 'de4', 'de7', 'de11', 'de12', 'de13', 'de18', 'de22', 'de32', 'de37', 'de38', 'de41', 'de42', 'de43', 'de49', 'de102']),
};

export const iso8583_0400: MessageSchemaDef = {
  formatId: 'iso8583.0400',
  shortCode: 'MTI 0400',
  versionLabel: 'ISO 8583:1987/1993',
  syntax: 'ISO8583',
  family: 'iso8583',
  rootTagOrMti: '0400',
  title: 'Acquirer Reversal Request',
  purpose: 'Cashier void releasing an authorization hold immediately (DE 90 sets Bit 1).',
  fields: pick(['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de38', 'de41', 'de42', 'de49', 'de90', 'de95'], { de90: true }),
};
