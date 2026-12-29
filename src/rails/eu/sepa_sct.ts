import type { RailDefinition } from '../../types/rails';

export const EU_SEPA_SCT: RailDefinition = {
  railId: 'EU_SEPA_SCT',
  name: 'SEPA Credit Transfer (Standard Batch / Same-Day)',
  shortLabel: 'SEPA SCT',
  scope: 'REGIONAL',
  countries: ['EU'],
  operator: 'EPC / EBA CLEARING STEP2',
  settlementModel: 'Deferred Net Batch (Same-Day / T+1)',
  rulebookVersion: 'EPC SCT 2025/2026 IG',
  supportedArchetypes: ['BATCH_ACH'],
  defaultCurrency: 'EUR',
  accountIdLabel: 'IBAN-Only',
  csmActorOverride: { name: 'EBA STEP2', role: 'SEPA Batch CSM', identifier: 'STPEFRPPXXX' },
  featuresBrought: [
    { badge: 'IBAN-Only', title: 'Single Euro Area', explanation: 'Domestic and cross-border EU batches share identical IBAN rules.' },
    { badge: 'SvcLvl=SEPA', title: 'Standard Batch Lane', explanation: 'Omits INST tag for lower-cost payroll and supplier runs.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = EUR / SLEV', detail: 'Locks EUR currency and SLEV fee rule.' },
    { changeType: 'FIELD_PROMOTED', target: 'SvcLvl/Cd = SEPA', detail: 'Standard batch processing (no INST code).' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'chrgBr', cardinalityOverride: '1..1', fixedValue: 'SLEV', schemeCodeLabel: 'EPC SCT', railNote: 'Full EUR principal settled without intermediary deductions.' },
    ],
  },
};
