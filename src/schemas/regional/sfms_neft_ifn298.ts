import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

const OPTIONAL_NEFT: SchemaFieldDef[] = [
  { id: 'f5518', path: '5518', label: 'Batch Time (:5518:)', cardinality: '0..1', defaultActive: false, sampleValue: '1030', plainMeaning: 'Half-hourly RBI batch slot (e.g. 1030 = 10:30 IST).', laymanAnalogy: 'Which of the 48 daily shuttle buses carries this transfer.' },
  { id: 'flei', path: 'LEI', label: 'Legal Entity Identifier (LEI)', cardinality: '0..1', defaultActive: false, sampleValue: '335800ABCDEF12345678', plainMeaning: '20-char LEI mandatory for corporate NEFT ≥ ₹50 crore.', laymanAnalogy: 'Company passport number for giant transfers.' },
  { id: 'fnre', path: 'NRE', label: 'NRE / NRO Account Flag', cardinality: '0..1', defaultActive: false, sampleValue: 'DOMESTIC', plainMeaning: 'Identifies resident vs NRI repatriable account class.', laymanAnalogy: 'Account tax/residency tag.' },
  { id: 'f7002', path: '7002', label: 'Sender-to-Receiver Info (:7002:)', cardinality: '0..1', defaultActive: true, sampleValue: 'INVOICE 9042 PAYMENT', plainMeaning: 'Free-text remittance note passed to the receiving bank.', laymanAnalogy: 'Memo line written on the transfer slip.' },
];

export const sfmsNeftN06Schema: MessageSchemaDef = {
  formatId: 'sfms.ifn298.n06',
  shortCode: 'SFMS N06',
  versionLabel: 'RBI SFMS IFN 298 (N06)',
  syntax: 'SWIFT_MT',
  family: 'pacs',
  rootTagOrMti: 'N06',
  title: 'NEFT Outward Debit / Customer Request (N06)',
  purpose: 'Sent from originating bank service center to RBI NEFT Center for the next half-hourly batch.',
  fields: [
    { id: 'f2020', path: '2020', label: 'Transaction Ref (:2020:)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFCN26363009042', plainMeaning: 'Unique UTR / NEFT transaction reference.', laymanAnalogy: 'Receipt tracking code for this NEFT transfer.' },
    { id: 'f1106', path: '1106', label: 'Batch Loop Count (:1106:)', cardinality: '1..1', defaultActive: true, sampleValue: '1', plainMeaning: 'Number of customer items packed in this N06 block (max 10).', laymanAnalogy: 'How many transfer slips are clipped together (up to 10).' },
    { id: 'f4038', path: '4038', label: 'Amount INR (:4038:)', cardinality: '1..1', defaultActive: true, sampleValue: '25000,00', plainMeaning: 'Exact rupee amount with comma decimal.', laymanAnalogy: 'Rupee amount leaving the sender account.' },
    { id: 'f3380', path: '3380', label: 'Value Date (:3380:)', cardinality: '1..1', defaultActive: true, sampleValue: '20261229', plainMeaning: 'YYYYMMDD settlement date.', laymanAnalogy: 'Date the transfer is scheduled.' },
    { id: 'f5756', path: '5756', label: 'Sending Branch IFSC (:5756:)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC0000123', plainMeaning: '11-character IFSC of the remitter branch.', laymanAnalogy: 'Sender bank branch code.' },
    { id: 'f6021', path: '6021', label: 'Sender Account (:6021:)', cardinality: '1..1', defaultActive: true, sampleValue: '50100239481201', plainMeaning: 'Account debited at originating bank.', laymanAnalogy: 'Which pocket the money leaves from.' },
    { id: 'f6091', path: '6091', label: 'Sender Name (:6091:)', cardinality: '1..1', defaultActive: true, sampleValue: 'AARAV SHARMA', plainMeaning: 'Account holder name initiating NEFT.', laymanAnalogy: 'Sender name on the envelope.' },
    { id: 'f5569', path: '5569', label: 'Beneficiary Branch IFSC (:5569:)', cardinality: '1..1', defaultActive: true, sampleValue: 'ICIC0000456', plainMeaning: '11-character IFSC of the destination branch.', laymanAnalogy: 'Recipient bank branch code.' },
    { id: 'f6061', path: '6061', label: 'Beneficiary Account (:6061:)', cardinality: '1..1', defaultActive: true, sampleValue: '004201558912', plainMeaning: 'Destination account number to credit.', laymanAnalogy: 'Recipient mailbox number.' },
    { id: 'f6081', path: '6081', label: 'Beneficiary Name (:6081:)', cardinality: '1..1', defaultActive: true, sampleValue: 'PRIYA NAIR', plainMeaning: 'Name of the recipient.', laymanAnalogy: 'Who receives the money.' },
    ...OPTIONAL_NEFT,
  ],
};

export const sfmsNeftN02Schema: MessageSchemaDef = {
  formatId: 'sfms.ifn298.n02',
  shortCode: 'SFMS N02',
  versionLabel: 'RBI SFMS IFN 298 (N02)',
  syntax: 'SWIFT_MT',
  family: 'pacs',
  rootTagOrMti: 'N02',
  title: 'NEFT Inward Credit List (N02)',
  purpose: 'RBI NEFT Center forwards batched inward credits to the destination bank gateway.',
  fields: [
    { id: 'f2020', path: '2020', label: 'Transaction Ref (:2020:)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFCN26363009042', plainMeaning: 'Same UTR echoed from outward N06.', laymanAnalogy: 'Matching tracking number.' },
    { id: 'f4038', path: '4038', label: 'Amount INR (:4038:)', cardinality: '1..1', defaultActive: true, sampleValue: '25000,00', plainMeaning: 'Credited rupee amount.', laymanAnalogy: 'Amount arriving in the batch.' },
    { id: 'f5569', path: '5569', label: 'Beneficiary IFSC (:5569:)', cardinality: '1..1', defaultActive: true, sampleValue: 'ICIC0000456', plainMeaning: 'Destination branch code.', laymanAnalogy: 'Recipient branch.' },
    { id: 'f6061', path: '6061', label: 'Beneficiary Account (:6061:)', cardinality: '1..1', defaultActive: true, sampleValue: '004201558912', plainMeaning: 'Target account awaiting N04 settlement.', laymanAnalogy: 'Mailbox waiting for settlement green light.' },
    { id: 'f6081', path: '6081', label: 'Beneficiary Name (:6081:)', cardinality: '1..1', defaultActive: true, sampleValue: 'PRIYA NAIR', plainMeaning: 'Beneficiary name.', laymanAnalogy: 'Recipient name.' },
    ...OPTIONAL_NEFT,
  ],
};

export const sfmsNeftN04Schema: MessageSchemaDef = {
  formatId: 'sfms.ifn298.n04',
  shortCode: 'SFMS N04',
  versionLabel: 'RBI SFMS IFN 298 (N04)',
  syntax: 'SWIFT_MT',
  family: 'pacs',
  rootTagOrMti: 'N04',
  title: 'NEFT Half-Hourly Batch DNS Settlement (N04)',
  purpose: 'RBI settles the 30-minute net batch across banks, unlocking beneficiary credit.',
  fields: [
    { id: 'f2020', path: '2020', label: 'Batch Settlement Ref (:2020:)', cardinality: '1..1', defaultActive: true, sampleValue: 'RBINDNS263631030', plainMeaning: 'Unique identifier for this 30-minute RBI DNS batch.', laymanAnalogy: 'Receipt proving the 10:30 batch settled.' },
    { id: 'f3380', path: '3380', label: 'Settlement Date (:3380:)', cardinality: '1..1', defaultActive: true, sampleValue: '20261229', plainMeaning: 'Date of net batch finality.', laymanAnalogy: 'Settlement day.' },
    { id: 'f4038', path: '4038', label: 'Net Batch Position INR (:4038:)', cardinality: '1..1', defaultActive: true, sampleValue: '25000,00', plainMeaning: 'Settled net amount unlocking N02 credits.', laymanAnalogy: 'Final cash handed across the RBI table.' },
    { id: 'f1106', path: '1106', label: 'Items Settled (:1106:)', cardinality: '1..1', defaultActive: true, sampleValue: '1', plainMeaning: 'Count of settled credits in this batch.', laymanAnalogy: 'Number of transfers unlocked.' },
    { id: 'f5518', path: '5518', label: 'Batch Slot Time (:5518:)', cardinality: '0..1', defaultActive: true, sampleValue: '1030', plainMeaning: 'One of 48 half-hourly daily settlement slots.', laymanAnalogy: '10:30 AM batch departure.' },
    ...OPTIONAL_NEFT.filter((f) => f.id !== 'f5518'),
  ],
};

export const sfmsNeftN07Schema: MessageSchemaDef = {
  formatId: 'sfms.ifn298.n07',
  shortCode: 'SFMS N07',
  versionLabel: 'RBI SFMS IFN 298 (N07)',
  syntax: 'SWIFT_MT',
  family: 'pacs',
  rootTagOrMti: 'N07',
  title: 'NEFT Return Transaction (N07, B+2 Hours)',
  purpose: 'Uncredited funds returned by destination bank within B+2 hours (e.g. closed account).',
  fields: [
    { id: 'f2020', path: '2020', label: 'Return UTR (:2020:)', cardinality: '1..1', defaultActive: true, sampleValue: 'ICICR26363009042', plainMeaning: 'Original/return reference tracked through RBI.', laymanAnalogy: 'Return-to-sender tracking stamp.' },
    { id: 'f4038', path: '4038', label: 'Returned Amount INR (:4038:)', cardinality: '1..1', defaultActive: true, sampleValue: '25000,00', plainMeaning: 'Full amount refunded to remitter bank.', laymanAnalogy: 'Cash sent back to sender.' },
    { id: 'f5756', path: '5756', label: 'Returning Bank IFSC (:5756:)', cardinality: '1..1', defaultActive: true, sampleValue: 'ICIC0000456', plainMeaning: 'Bank issuing the return.', laymanAnalogy: 'Branch sending the check back.' },
    { id: 'f6021', path: '6021', label: 'Original Remitter Account (:6021:)', cardinality: '1..1', defaultActive: true, sampleValue: '50100239481201', plainMeaning: 'Account to refund.', laymanAnalogy: 'Where the refund returns.' },
    { id: 'f6346', path: '6346', label: 'Return Reason Code (:6346:)', cardinality: '1..1', defaultActive: true, sampleValue: 'R01 - Account Closed', plainMeaning: 'Reason beneficiary could not be credited.', laymanAnalogy: '"Account closed" sticker.' },
    ...OPTIONAL_NEFT,
  ],
};

export const sfmsNeftN10Schema: MessageSchemaDef = {
  formatId: 'sfms.ifn298.n10',
  shortCode: 'SFMS N10',
  versionLabel: 'RBI SFMS IFN 298 (N10)',
  syntax: 'SWIFT_MT',
  family: 'camt',
  rootTagOrMti: 'N10',
  title: 'NEFT Positive Credit Confirmation (N10)',
  purpose: 'Sent back to originating bank confirming beneficiary credit so SMS/email alert fires.',
  fields: [
    { id: 'f2020', path: '2020', label: 'Confirmed UTR (:2020:)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFCN26363009042', plainMeaning: 'Matches the outward N06 transaction reference.', laymanAnalogy: 'Signed delivery receipt.' },
    { id: 'f4038', path: '4038', label: 'Credited Amount INR (:4038:)', cardinality: '1..1', defaultActive: true, sampleValue: '25000,00', plainMeaning: 'Final credited amount confirmed.', laymanAnalogy: 'Proof the exact rupee amount arrived.' },
    { id: 'f3380', path: '3380', label: 'Credit Date (:3380:)', cardinality: '1..1', defaultActive: true, sampleValue: '20261229', plainMeaning: 'Date funds hit recipient account.', laymanAnalogy: 'Delivery date.' },
    { id: 'f5569', path: '5569', label: 'Crediting Branch IFSC (:5569:)', cardinality: '1..1', defaultActive: true, sampleValue: 'ICIC0000456', plainMeaning: 'Branch that completed posting.', laymanAnalogy: 'Post office confirming delivery.' },
    { id: 'f6061', path: '6061', label: 'Credited Account (:6061:)', cardinality: '1..1', defaultActive: true, sampleValue: '004201558912', plainMeaning: 'Recipient account credited.', laymanAnalogy: 'Recipient mailbox.' },
    ...OPTIONAL_NEFT,
  ],
};

export const SFMS_NEFT_SCHEMAS: MessageSchemaDef[] = [
  sfmsNeftN06Schema,
  sfmsNeftN02Schema,
  sfmsNeftN04Schema,
  sfmsNeftN07Schema,
  sfmsNeftN10Schema,
];
