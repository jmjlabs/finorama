import type { RailDefinition } from '../../types/rails';

export const EU_SEPA_DD_CORE: RailDefinition = {
  railId: 'EU_SEPA_DD_CORE',
  name: 'SEPA Direct Debit Core (Consumer)',
  shortLabel: 'SDD Core',
  scope: 'REGIONAL',
  countries: ['EU'],
  operator: 'EPC / EBA STEP2 SDD',
  settlementModel: 'Scheduled Batch Pull + 8-Week Refund Right',
  rulebookVersion: 'EPC SDD Core 2025/2026',
  speedBadge: '8w Refund',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['DIRECT_DEBIT'],
  supportedScenarioNumbers: [6, 7, 14, 15],
  defaultCurrency: 'EUR',
  accountIdLabel: 'IBAN + Mandate ID + AT-C002',
  csmActorOverride: { name: 'EBA STEP2 SDD', role: 'SEPA DD CSM', identifier: 'STPEFRPPXXX' },
  featuresBrought: [
    { badge: '8-Week MD06 Refund', title: 'Consumer Protection', explanation: 'Payers can claim a no-questions-asked refund within 8 weeks.' },
    { badge: 'AT-C002 Creditor ID', title: 'Verified Biller ID', explanation: 'Every SEPA pull identifies the merchant via a unique Creditor Scheme ID.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_PROMOTED', target: 'LclInstrm=CORE / SeqTp', detail: 'Identifies consumer direct debit and FRST/RCUR/OOFF cadence.' },
    { changeType: 'FIELD_PROMOTED', target: 'MndtRltdInf', detail: 'Mandate ID & signature date mandatory on every collection.' },
  ],
  schemaPatches: {
    'pacs.003.001.08': [
      { fieldId: 'mndtId', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC AT-C002', railNote: 'Required Mandate Reference linked to Creditor Scheme ID.' },
      { fieldId: 'seqTp', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC SDD Core', railNote: 'Sequence Type (OOFF/RCUR) required.' },
      { fieldId: 'dtOfSgntr', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC SDD Core', railNote: 'Signature date required for 8-week MD06 eligibility.' },
    ],
  },
};

export const EU_SEPA_DD_B2B: RailDefinition = {
  railId: 'EU_SEPA_DD_B2B',
  name: 'SEPA Direct Debit B2B (Business-to-Business)',
  shortLabel: 'SDD B2B',
  scope: 'REGIONAL',
  countries: ['EU'],
  operator: 'EPC / EBA STEP2 SDD',
  settlementModel: 'Pre-Verified Mandate Pull (No Refund Right)',
  rulebookVersion: 'EPC SDD B2B 2025/2026',
  speedBadge: 'Final B2B',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['DIRECT_DEBIT'],
  supportedScenarioNumbers: [6, 7, 14, 15],
  defaultCurrency: 'EUR',
  accountIdLabel: 'IBAN + Pre-Lodged B2B Mandate',
  csmActorOverride: { name: 'EBA STEP2 SDD', role: 'SEPA B2B CSM', identifier: 'STPEFRPPXXX' },
  featuresBrought: [
    { badge: 'No Unconditional Refund', title: 'Irrevocable B2B Pull', explanation: 'Debtor bank verifies mandate BEFORE debit; 8-week MD06 refunds are blocked.' },
    { badge: 'LclInstrm=B2B', title: 'Pre-Lodged Verification', explanation: 'Mandate must be lodged with Debtor Bank prior to collection.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'LclInstrm = B2B', detail: 'Distinguishes corporate irrevocable pulls from consumer CORE.' },
    { changeType: 'FIELD_FORBIDDEN', target: 'MD06 Refund Right', detail: 'Unconditional 8-week refund is disallowed on B2B mandates.' },
  ],
  schemaPatches: {
    'pacs.003.001.08': [
      { fieldId: 'mndtId', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC B2B Mandate', railNote: 'Must be pre-verified at Debtor Bank before posting.' },
      { fieldId: 'seqTp', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC SDD B2B', railNote: 'Sequence Type mandatory.' },
    ],
  },
  transformFlow: ({ actors, hops }) => ({
    actors,
    hops: hops.map((h) =>
      h.formatId === 'pacs.007.001.09'
        ? { ...h, badgeText: 'pacs.007 BLOCKED', headline: 'B2B Mandate Final — MD06 Refund Blocked', plainStory: 'Unlike SDD Core, SEPA B2B prohibits unconditional 8-week refunds once pre-verified.' }
        : h
    ),
  }),
};
