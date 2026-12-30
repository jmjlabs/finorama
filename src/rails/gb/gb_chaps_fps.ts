import type { RailDefinition } from '../../types/rails';
import { GB_PAYUK_BACS } from './gb_bacs';

export const GB_BOE_CHAPS: RailDefinition = {
  railId: 'GB_BOE_CHAPS',
  name: 'Bank of England CHAPS (High-Value RTGS)',
  shortLabel: 'BoE CHAPS',
  scope: 'DOMESTIC',
  countries: ['GB'],
  operator: 'Bank of England',
  settlementModel: 'Real-Time Gross Settlement (Sovereign GBP)',
  rulebookVersion: 'BoE CHAPS ISO 20022 (Enhanced Data)',
  speedBadge: 'Gross RTGS',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['HIGH_VALUE_RTGS', 'TREASURY_EBAM_REG'],
  supportedScenarioNumbers: [1, 7, 8, 9, 11, 12, 17, 21, 53],
  scenarioTitleOverrides: {
    1: 'Same-Day High-Value GBP RTGS (CHAPS)',
  },
  defaultCurrency: 'GBP',
  accountIdLabel: '6-Digit Sort Code / IBAN',
  csmActorOverride: { name: 'BoE CHAPS RTGS', role: 'Bank of England', identifier: 'BKENGB2LXXX' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: 'Enhanced Data', title: 'BoE Purpose Codes & LEI', explanation: 'Promotes Purp/Cd & LEI on FI and property settlements (expanding Nov 2027).' },
    { badge: 'Central-Bank GBP', title: 'Zero Settlement Risk', explanation: 'Immediate sovereign finality in Bank of England reserves.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = GBP', detail: 'CHAPS settles strictly in British Pounds.' },
    { changeType: 'FIELD_PROMOTED', target: 'Purp/Cd & LEI', detail: 'BoE Enhanced Data tags promoted for analytics and AML.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'purpCd', cardinalityOverride: '1..1', schemeCodeLabel: 'BoE Enhanced Data', railNote: 'Purpose Code required on CHAPS FI/property flows.' },
      { fieldId: 'dbtrTwnNm', cardinalityOverride: '1..1', schemeCodeLabel: 'BoE SR2026', railNote: 'Structured town name required.' },
    ],
  },
};

export const GB_FASTER_PAYMENTS: RailDefinition = {
  railId: 'GB_FASTER_PAYMENTS',
  name: 'Pay.UK Faster Payments Service (FPS)',
  shortLabel: 'UK FPS',
  scope: 'DOMESTIC',
  countries: ['GB'],
  operator: 'Pay.UK',
  settlementModel: '24/7/365 Real-Time Prefunded Net Settlement',
  rulebookVersion: 'Pay.UK FPS + UK CoP',
  speedBadge: 'Instant 24×7',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 7, 8, 9, 11, 25, 47],
  defaultCurrency: 'GBP',
  accountIdLabel: '6-Digit Sort Code + 8-Digit Acct',
  csmActorOverride: { name: 'Pay.UK FPS', role: 'UK Instant CSM', identifier: 'PAYUKGB2' },
  featuresBrought: [
    { badge: 'UK CoP Check', title: 'Confirmation of Payee', explanation: 'Name-check via acmt.023/024 fights APP scams before push.' },
    { badge: '£1M Tx Limit', title: 'High-Value Instant', explanation: 'Supports instant GBP transfers up to £1,000,000.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = GBP', detail: 'Faster Payments settles strictly in GBP.' },
    { changeType: 'FIELD_PROMOTED', target: 'acmt.023/024 CoP', detail: 'Pre-payment name match protects UK retail payers.' },
  ],
};

export const GB_RAILS: RailDefinition[] = [GB_FASTER_PAYMENTS, GB_PAYUK_BACS, GB_BOE_CHAPS];
