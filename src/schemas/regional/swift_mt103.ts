import type { MessageSchemaDef } from '../../types/simulator';

export const swiftMt103Schema: MessageSchemaDef = {
  formatId: 'swift.mt103',
  shortCode: 'MT103',
  versionLabel: 'SWIFT FIN Legacy MT (pre-Nov 2025)',
  syntax: 'SWIFT_MT',
  family: 'pacs',
  rootTagOrMti: '103',
  title: 'Single Customer Credit Transfer (Legacy FIN MT103)',
  purpose: 'Historical tag-based cross-border wire replaced by ISO 20022 pacs.008 under CBPR+.',
  fields: [
    { id: 'f20', path: '20', label: 'Sender Reference (:20:)', cardinality: '1..1', defaultActive: true, sampleValue: 'E2E-FX-3001', plainMeaning: 'Unique 16-char wire reference.', laymanAnalogy: 'Tracking code printed on the old wire slip.' },
    { id: 'f23b', path: '23B', label: 'Bank Operation Code (:23B:)', cardinality: '1..1', defaultActive: true, sampleValue: 'CRED', plainMeaning: 'CRED = standard customer credit transfer.', laymanAnalogy: 'Wire service tier.' },
    { id: 'f32a', path: '32A', label: 'Value Date / CCY / Amount (:32A:)', cardinality: '1..1', defaultActive: true, sampleValue: '261229USD10000,00', plainMeaning: 'YYMMDD + currency + comma-decimal settlement amount.', laymanAnalogy: 'Date, currency, and cash squished into one tag.' },
    { id: 'f33b', path: '33B', label: 'Instructed Amount (:33B:)', cardinality: '0..1', defaultActive: true, sampleValue: 'EUR10000,00', plainMeaning: 'Original amount before FX or fee deduction.', laymanAnalogy: 'Original amount sent before fees.' },
    { id: 'f50k', path: '50K', label: 'Ordering Customer (:50K:)', cardinality: '1..1', defaultActive: true, sampleValue: '/DE89370400440532013000 MAYA PATEL', plainMeaning: 'Unstructured sender account & name/address.', laymanAnalogy: 'Free-text "From" box (no structured street tags!).' },
    { id: 'f57a', path: '57A', label: 'Account With Institution (:57A:)', cardinality: '0..1', defaultActive: false, sampleValue: 'BOFAUS3NXXX', plainMeaning: 'Beneficiary bank BIC.', laymanAnalogy: 'Recipient bank code.' },
    { id: 'f59', path: '59', label: 'Beneficiary Customer (:59:)', cardinality: '1..1', defaultActive: true, sampleValue: '/US123456789012 ACME IMPORTS INC', plainMeaning: 'Recipient account and name.', laymanAnalogy: 'Free-text "To" box.' },
    { id: 'f70', path: '70', label: 'Remittance Info (:70:)', cardinality: '0..1', defaultActive: true, sampleValue: '/INV/9042 EQUIPMENT DEPOSIT', plainMeaning: '140-char max payment memo.', laymanAnalogy: 'Tiny sticky note capped at 140 chars.' },
    { id: 'f71a', path: '71A', label: 'Details of Charges (:71A:)', cardinality: '1..1', defaultActive: true, sampleValue: 'SHA', plainMeaning: 'OUR / SHA / BEN (legacy 3-char codes vs DEBT/SHAR/CRED).', laymanAnalogy: 'Who pays the intermediary fee.' },
    { id: 'f72', path: '72', label: 'Sender-to-Receiver Info (:72:)', cardinality: '0..1', defaultActive: false, sampleValue: '/ACC/PHONE BENEFICIARY', plainMeaning: 'Free-format bank instruction.', laymanAnalogy: 'Courier handling note.' },
    { id: 'f36', path: '36', label: 'Exchange Rate (:36:)', cardinality: '0..1', defaultActive: false, sampleValue: '1,08', plainMeaning: 'FX rate applied when 33B differs from 32A.', laymanAnalogy: 'Currency conversion multiplier.' },
  ],
};
