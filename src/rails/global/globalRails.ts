import type { RailDefinition } from '../../types/rails';

export const GLOBAL_ISO20022: RailDefinition = {
  railId: 'GLOBAL_ISO20022',
  name: 'Generic ISO 20022 Baseline',
  shortLabel: 'ISO 20022',
  scope: 'GLOBAL',
  countries: ['GLOBAL'],
  operator: 'ISO TC 68 / Generic Clearing',
  settlementModel: 'Unconstrained Baseline XSD',
  rulebookVersion: 'ISO 20022 SR2026',
  speedBadge: 'Baseline',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: [
    'INSTANT_PUSH', 'BATCH_ACH', 'HIGH_VALUE_RTGS', 'CROSS_BORDER_WIRE',
    'REQUEST_TO_PAY', 'DIRECT_DEBIT', 'POST_PAYMENT_EXCEPTION',
    'CROSS_RAIL_BRIDGE', 'TREASURY_EBAM_REG',
  ],
  supportedScenarioNumbers: [1, 2, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 24, 25, 26, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
  accountIdLabel: 'IBAN / Account ID',
  featuresBrought: [
    { badge: 'Raw XSD', title: 'Unconstrained Baseline', explanation: 'Shows native ISO 20022 tags with no regional scheme locks.' },
    { badge: 'SR2026 PstlAdr', title: 'Structured Addresses', explanation: 'Uses StrtNm / TwnNm / Ctry instead of deprecated AdrLine.' },
  ],
  messageChanges: [
    { changeType: 'ENVELOPE_CHANGE', target: 'head.001.001.02', detail: 'BAH included on interbank pacs/acmt/camt messages.' },
  ],
};

export const GLOBAL_SWIFT_CBPR: RailDefinition = {
  railId: 'GLOBAL_SWIFT_CBPR',
  name: 'SWIFT CBPR+ (FINplus Cross-Border)',
  shortLabel: 'SWIFT CBPR+',
  scope: 'GLOBAL',
  countries: ['GLOBAL', 'EU', 'US', 'IN', 'GB', 'BR'],
  operator: 'Swift FINplus',
  settlementModel: 'Correspondent Nostro/Vostro & gpi Tracking',
  rulebookVersion: 'CBPR+ SR2026 (Hybrid Addresses)',
  speedBadge: 'gpi Tracked',
  syntaxBadge: 'CBPR+ / MT103',
  supportedArchetypes: ['CROSS_BORDER_WIRE', 'HIGH_VALUE_RTGS', 'POST_PAYMENT_EXCEPTION', 'TREASURY_EBAM_REG'],
  supportedScenarioNumbers: [3, 4, 9, 10, 12, 17, 21, 22, 23, 24, 46, 57, 60],
  accountIdLabel: 'BIC + IBAN / Account',
  alternateFormats: [
    { label: 'CBPR+ pacs.008 XML', remap: {} },
    { label: 'Legacy MT103', remap: { 'pacs.008.001.08': 'swift.mt103' } },
  ],
  featuresBrought: [
    { badge: 'Mandatory UETR', title: 'gpi UUIDv4 Tracker', explanation: 'Every CBPR+ wire carries an immutable end-to-end UUID.' },
    { badge: 'Hybrid PstlAdr', title: 'SR2026 Address Rules', explanation: 'Unstructured removal & camt.110 mandate remain phased to 2027.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_PROMOTED', target: 'UETR', detail: 'Mandatory globally tracked UUIDv4 across pacs.008/009/004.' },
    { changeType: 'FORMAT_SWAP', target: 'pacs.008 ↔ MT103', detail: 'Toggle between modern ISO 20022 XML and legacy FIN MT103 tags.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'uetr', cardinalityOverride: '1..1', schemeCodeLabel: 'CBPR+ gpi', railNote: 'Mandatory UUIDv4 tracking ID on FINplus.' },
      { fieldId: 'dbtrTwnNm', cardinalityOverride: '1..1', schemeCodeLabel: 'CBPR+ SR2026', railNote: 'Town name mandatory under hybrid/structured rules.' },
      { fieldId: 'dbtrCtry', cardinalityOverride: '1..1', schemeCodeLabel: 'CBPR+ SR2026', railNote: 'ISO 3166 country code required.' },
    ],
  },
};

export const GLOBAL_CARD_8583: RailDefinition = {
  railId: 'GLOBAL_CARD_8583',
  name: 'Global Card & ATM Network Switch',
  shortLabel: 'Card Switch',
  scope: 'GLOBAL',
  countries: ['GLOBAL', 'EU', 'US', 'IN', 'GB', 'BR'],
  operator: 'Visa / Mastercard / EMVCo',
  settlementModel: 'Dual-Message Auth (0100) + Batch Clearing (0220)',
  rulebookVersion: 'ISO 8583:1987/1993 + ISO 20022 Card',
  speedBadge: '~200ms Bitmap',
  syntaxBadge: 'ISO 8583',
  supportedArchetypes: ['CARD_POS_ATM', 'CROSS_RAIL_BRIDGE'],
  supportedScenarioNumbers: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44],
  accountIdLabel: 'PAN / Network Token',
  featuresBrought: [
    { badge: 'Bitmap Engine', title: '64/128-Bit DE Matrix', explanation: 'DE > 64 flips Bit 1 to 1, doubling header bitmap to 32 hex chars.' },
    { badge: 'Dual-Rail', title: 'ISO 8583 & XML Ready', explanation: 'Supports classic MTIs alongside casp/caaa/cain/catp XML.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'MTI ↔ cain/catp', detail: 'Modern acquirers translate bitmap DEs into ISO 20022 Card XML.' },
  ],
};

export const GLOBAL_RAILS: RailDefinition[] = [GLOBAL_ISO20022, GLOBAL_SWIFT_CBPR, GLOBAL_CARD_8583];
