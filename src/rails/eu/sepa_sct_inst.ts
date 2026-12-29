import type { RailDefinition } from '../../types/rails';

export const EU_SEPA_SCT_INST: RailDefinition = {
  railId: 'EU_SEPA_SCT_INST',
  name: 'SEPA Instant Credit Transfer (SCT Inst)',
  shortLabel: 'SEPA Inst',
  scope: 'REGIONAL',
  countries: ['EU'],
  operator: 'EPC / ECB TIPS & EBA RT1',
  settlementModel: '24/7/365 Prefunded Instant RTGS (< 10s SLA)',
  rulebookVersion: 'EPC SCT Inst 2025/2026 IG + VoP',
  speedBadge: '<10s Instant',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 5, 7, 8, 9, 11, 16, 20, 47],
  defaultCurrency: 'EUR',
  accountIdLabel: 'IBAN (SEPA 36 Countries)',
  csmActorOverride: { name: 'ECB TIPS / RT1', role: 'SEPA Instant CSM', identifier: 'TRGTXE2MXXX' },
  featuresBrought: [
    { badge: 'EPC VoP Pre-Check', title: 'Verification of Payee', explanation: 'Mandatory Match / Close Match / No Match name check before euro push.' },
    { badge: '< 10s 24/7/365', title: 'Instant Finality', explanation: 'Settles in seconds all year including weekends and holidays.' },
    { badge: 'ChrgBr=SLEV', title: 'No Fee Slicing', explanation: 'SEPA strictly enforces shared/local charging with full EUR delivered.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = EUR', detail: 'SEPA Instant settles exclusively in Euro.' },
    { changeType: 'FIELD_LOCKED', target: 'ChrgBr = SLEV', detail: 'Intermediary fee slicing is prohibited inside SEPA.' },
    { changeType: 'FIELD_PROMOTED', target: 'SvcLvl=SEPA / LclInstrm=INST', detail: 'Routes transaction onto 10-second instant rails.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'chrgBr', cardinalityOverride: '1..1', fixedValue: 'SLEV', schemeCodeLabel: 'EPC AT-T002', railNote: 'SEPA mandates SLEV — full EUR principal arrives.' },
      { fieldId: 'dbtrTwnNm', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC SR2026', railNote: 'Structured town name required for compliance.' },
      { fieldId: 'dbtrCtry', cardinalityOverride: '1..1', schemeCodeLabel: 'EPC SR2026', railNote: 'Two-letter ISO country code required.' },
    ],
  },
};
