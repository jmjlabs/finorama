import type { RailDefinition } from '../../types/rails';

export const IN_NPCI_NACH: RailDefinition = {
  railId: 'IN_NPCI_NACH',
  name: 'NPCI NACH (Bulk Credit & E-Mandate Debit)',
  shortLabel: 'NACH',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'National Payments Corporation of India (NPCI)',
  settlementModel: 'Scheduled Batch Clearing (Salary, Dividends, EMI/SIP)',
  rulebookVersion: 'NPCI NACH MMS + ISO 20022 E-Mandate (UMRN)',
  speedBadge: 'Bulk / EMI',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['BATCH_ACH', 'DIRECT_DEBIT'],
  supportedScenarioNumbers: [1, 2, 6, 7, 8, 14, 15],
  scenarioTitleOverrides: {
    1: 'NACH Direct Credit Settlement Entry',
  },
  defaultCurrency: 'INR',
  accountIdLabel: '20-Char UMRN + IFSC + Account',
  csmActorOverride: { name: 'NPCI NACH', role: 'Automated Clearing House', identifier: 'NPCINACH' },
  featuresBrought: [
    { badge: '20-Char UMRN', title: 'Unique Mandate Ref', explanation: 'Every recurring EMI, SIP, or utility auto-pay carries a unique 20-char UMRN.' },
    { badge: 'Bulk Credits', title: 'Salary & Dividends', explanation: 'Consolidates corporate payroll & government DBT subsidies nationwide.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = INR', detail: 'NACH processes strictly domestic INR bulk runs.' },
    { changeType: 'FIELD_PROMOTED', target: 'UMRN Mandate ID', detail: '20-char Unique Mandate Reference Number required on debit pulls.' },
  ],
  schemaPatches: {
    'pacs.003.001.08': [
      { fieldId: 'mndtId', cardinalityOverride: '1..1', fixedValue: 'HDFC0000123000008841', schemeCodeLabel: 'NACH UMRN', railNote: '20-character Unique Mandate Reference Number assigned by NPCI.' },
      { fieldId: 'seqTp', cardinalityOverride: '1..1', schemeCodeLabel: 'NACH RCUR', railNote: 'Identifies recurring EMI/SIP vs final pull.' },
    ],
  },
};

export const IN_NPCI_RUPAY_NFS: RailDefinition = {
  railId: 'IN_NPCI_RUPAY_NFS',
  name: 'NPCI RuPay Card & NFS ATM Switch',
  shortLabel: 'RuPay / NFS',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'National Payments Corporation of India (NPCI)',
  settlementModel: 'Domestic ISO 8583 Switch + qSPARC EMV',
  rulebookVersion: 'NPCI RuPay / NFS ISO 8583 (INR)',
  speedBadge: '~200ms Bitmap',
  syntaxBadge: 'ISO 8583',
  supportedArchetypes: ['CARD_POS_ATM'],
  supportedScenarioNumbers: [27, 28, 29, 30, 31, 32, 33, 35, 36, 39, 40],
  defaultCurrency: 'INR',
  accountIdLabel: 'RuPay PAN + NBIN / IFSC',
  csmActorOverride: { name: 'NPCI RuPay / NFS', role: 'Domestic Card/ATM Switch', identifier: 'NPCIRUPAY' },
  featuresBrought: [
    { badge: 'qSPARC EMV', title: 'Contactless Transit & POS', explanation: 'Supports offline-capable National Common Mobility Card (NCMC) via DE 55.' },
    { badge: 'NFS ATM Network', title: 'Largest Interbank ATM Grid', explanation: 'Connects 2.5L+ Indian ATMs using NBIN routing codes.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'DE 49 = 356 (INR)', detail: 'Locks numeric ISO 4217 currency code 356 for domestic INR.' },
    { changeType: 'FIELD_PROMOTED', target: 'DE 55 qSPARC EMV', detail: 'Chip cryptogram carries RuPay contactless & NCMC wallet data.' },
  ],
  schemaPatches: {
    'iso8583.0100': [
      { fieldId: 'de49', cardinalityOverride: '1..1', fixedValue: '356', schemeCodeLabel: 'RuPay INR', railNote: 'ISO 4217 numeric 356 = Indian Rupee (INR).' },
      { fieldId: 'de55', cardinalityOverride: '1..1', schemeCodeLabel: 'qSPARC EMV', railNote: 'Carries RuPay EMV cryptogram & transit tags.' },
    ],
    'iso8583.0200': [
      { fieldId: 'de49', cardinalityOverride: '1..1', fixedValue: '356', schemeCodeLabel: 'NFS INR', railNote: 'ISO 4217 numeric 356 = INR.' },
    ],
  },
};
