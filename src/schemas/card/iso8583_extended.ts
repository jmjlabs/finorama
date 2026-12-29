import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

const BASE_DE: Record<string, SchemaFieldDef> = {
  de2: { id: 'de2', path: 'DE.002', iso8583De: 2, iso8583Format: 'LLVAR n ..19', label: 'Primary Account Number', cardinality: '1..1', defaultActive: true, sampleValue: '411111******1111', plainMeaning: 'Masked card PAN.', laymanAnalogy: '16-digit card number.' },
  de3: { id: 'de3', path: 'DE.003', iso8583De: 3, iso8583Format: 'n 6', label: 'Processing Code', cardinality: '1..1', defaultActive: true, sampleValue: '000000', plainMeaning: 'Transaction type (00=Purchase, 01=ATM, 20=Refund, 21=Deposit).', laymanAnalogy: 'Action code.' },
  de4: { id: 'de4', path: 'DE.004', iso8583De: 4, iso8583Format: 'n 12', label: 'Transaction Amount', cardinality: '1..1', defaultActive: true, sampleValue: '000000010000', plainMeaning: 'Amount in minor units.', laymanAnalogy: '$100.00 zero-padded.' },
  de7: { id: 'de7', path: 'DE.007', iso8583De: 7, iso8583Format: 'n 10', label: 'Transmission Date/Time', cardinality: '1..1', defaultActive: true, sampleValue: '1229101500', plainMeaning: 'UTC MMDDhhmmss timestamp.', laymanAnalogy: 'Stopwatch stamp.' },
  de11: { id: 'de11', path: 'DE.011', iso8583De: 11, iso8583Format: 'n 6', label: 'STAN', cardinality: '1..1', defaultActive: true, sampleValue: '005120', plainMeaning: 'System Trace Audit Number.', laymanAnalogy: 'Ticket stub ID.' },
  de32: { id: 'de32', path: 'DE.032', iso8583De: 32, iso8583Format: 'LLVAR n ..11', label: 'Acquiring Inst ID', cardinality: '0..1', defaultActive: true, sampleValue: '400123', plainMeaning: 'Acquirer identifier.', laymanAnalogy: 'Merchant/ATM bank ID.' },
  de37: { id: 'de37', path: 'DE.037', iso8583De: 37, iso8583Format: 'an 12', label: 'Retrieval Ref Number', cardinality: '0..1', defaultActive: true, sampleValue: '636410005120', plainMeaning: 'Shared correlation key.', laymanAnalogy: 'Receipt lookup code.' },
  de38: { id: 'de38', path: 'DE.038', iso8583De: 38, iso8583Format: 'an 6', label: 'Auth ID Response', cardinality: '0..1', defaultActive: false, sampleValue: 'A99120', plainMeaning: 'Issuer approval code.', laymanAnalogy: 'AUTH code.' },
  de39: { id: 'de39', path: 'DE.039', iso8583De: 39, iso8583Format: 'an 2', label: 'Response Code', cardinality: '0..1', defaultActive: true, sampleValue: '00', plainMeaning: '00=OK, 51=NSF, 55=Bad PIN, 91=Issuer Down.', laymanAnalogy: 'Status light code.' },
  de41: { id: 'de41', path: 'DE.041', iso8583De: 41, iso8583Format: 'ans 8', label: 'Terminal ID', cardinality: '0..1', defaultActive: true, sampleValue: 'ATM00104', plainMeaning: 'Terminal or ATM identifier.', laymanAnalogy: 'Machine badge ID.' },
  de42: { id: 'de42', path: 'DE.042', iso8583De: 42, iso8583Format: 'ans 15', label: 'Merchant / Operator ID', cardinality: '0..1', defaultActive: false, sampleValue: 'METROATM0000104', plainMeaning: 'Operator ID.', laymanAnalogy: 'Owner ID.' },
  de49: { id: 'de49', path: 'DE.049', iso8583De: 49, iso8583Format: 'a/n 3', label: 'Currency Code', cardinality: '0..1', defaultActive: true, sampleValue: '840', plainMeaning: 'ISO 4217 numeric code (840=USD).', laymanAnalogy: 'Currency tag.' },
  de52: { id: 'de52', path: 'DE.052', iso8583De: 52, iso8583Format: 'b 64', label: 'PIN Block (Encrypted)', cardinality: '0..1', defaultActive: false, sampleValue: 'F1A2B3C4D5E60718', plainMeaning: 'HSM-encrypted PIN block.', laymanAnalogy: 'Locked safe holding PIN.' },
  de70: { id: 'de70', path: 'DE.070', iso8583De: 70, iso8583Format: 'n 3', label: 'Network Mgmt Code', cardinality: '0..1', defaultActive: false, sampleValue: '301', plainMeaning: '001=Sign-On, 161=Key Change, 301=Echo Test (Bit 1=1).', laymanAnalogy: 'Switch control flag.' },
  de90: { id: 'de90', path: 'DE.090', iso8583De: 90, iso8583Format: 'n 42', label: 'Original Data Elements', cardinality: '0..1', defaultActive: false, sampleValue: '02000051201229101500400123', plainMeaning: 'Original tx being reversed (Bit 1=1).', laymanAnalogy: 'Original receipt attached.' },
  de95: { id: 'de95', path: 'DE.095', iso8583De: 95, iso8583Format: 'an 42', label: 'Replacement Amounts', cardinality: '0..1', defaultActive: false, sampleValue: '000000008000000000000000', plainMeaning: 'Actual dispensed amount after partial reversal (Bit 1=1).', laymanAnalogy: 'Corrected total: $80 instead of $100.' },
  de128: { id: 'de128', path: 'DE.128', iso8583De: 128, iso8583Format: 'b 64', label: 'Message Auth Code (MAC)', cardinality: '0..1', defaultActive: false, sampleValue: '9F8E7D6C5B4A3210', plainMeaning: 'Cryptographic integrity seal (Bit 1=1).', laymanAnalogy: 'Tamper-evident wax seal.' },
};

function mkIso(mti: string, title: string, purpose: string, ids: string[], on: Record<string, boolean> = {}): MessageSchemaDef {
  return {
    formatId: `iso8583.${mti}`, shortCode: `MTI ${mti}`, versionLabel: 'ISO 8583:1987/1993',
    syntax: 'ISO8583', family: 'iso8583', rootTagOrMti: mti, title, purpose,
    fields: ids.map((id) => (id in on ? { ...BASE_DE[id], defaultActive: on[id] } : BASE_DE[id])),
  };
}

export const ISO8583_EXTENDED_SCHEMAS: MessageSchemaDef[] = [
  mkIso('0120', 'STIP Authorization Advice', 'Scheme informs issuer of a Stand-In approval.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de38', 'de39', 'de49', 'de70']),
  mkIso('0130', 'STIP Advice Response', 'Issuer acknowledges the STIP approval advice.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de37', 'de39', 'de49', 'de70']),
  mkIso('0200', 'Single-Message Financial Request', 'Immediate authorization & ledger debit (PIN Debit / ATM / OCT / AFT).', ['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de41', 'de42', 'de49', 'de52', 'de70']),
  mkIso('0210', 'Single-Message Financial Response', 'Immediate approval or decline with ledger finality.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de38', 'de39', 'de41', 'de49', 'de70']),
  mkIso('0230', 'Financial Advice Response', 'Acknowledges 0220 completion or capture advice.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de37', 'de39', 'de49', 'de70']),
  mkIso('0302', 'Issuer File Update Request', 'Updates hotlist exception file or token updater record.', ['de2', 'de3', 'de7', 'de11', 'de32', 'de37', 'de70', 'de128'], { de70: true }),
  mkIso('0312', 'Issuer File Update Response', 'Confirms exception file or token update.', ['de2', 'de3', 'de7', 'de11', 'de37', 'de39', 'de70', 'de128'], { de70: true }),
  mkIso('0420', 'Acquirer / ATM Reversal Advice', 'Automatic timeout or partial bill-jam reversal (DE 90 & DE 95 expand to 128-bit).', ['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de39', 'de41', 'de49', 'de90', 'de95'], { de90: true, de95: false }),
  mkIso('0430', 'Reversal Advice Response', 'Confirms hold release or partial reversal adjustment.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de37', 'de39', 'de49', 'de90', 'de95'], { de90: true }),
  mkIso('0500', 'Reconciliation Request', 'Cutover batch totals check between switches.', ['de3', 'de7', 'de11', 'de32', 'de49', 'de70', 'de128'], { de70: true }),
  mkIso('0510', 'Reconciliation Response', 'Confirms balanced totals at cutover.', ['de3', 'de7', 'de11', 'de39', 'de49', 'de70', 'de128'], { de70: true }),
  mkIso('0800', 'Network Management Request', 'Sign-On (001), ZPK Key Rotation (161), or 30s Echo Heartbeat (301).', ['de7', 'de11', 'de32', 'de70', 'de128'], { de70: true }),
  mkIso('0810', 'Network Management Response', 'Confirms switch heartbeat or key swap.', ['de7', 'de11', 'de39', 'de70', 'de128'], { de70: true }),
  mkIso('1442', 'Chargeback (ISO 8583:1993)', 'Issuer disputes a settled card transaction via chargeback.', ['de2', 'de3', 'de4', 'de7', 'de11', 'de32', 'de37', 'de38', 'de39', 'de41', 'de49', 'de90', 'de128'], { de90: true }),
];
