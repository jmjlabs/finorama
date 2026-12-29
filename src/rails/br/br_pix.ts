import type { RailDefinition } from '../../types/rails';
import { BR_BCB_PIX_AUTOMATICO } from './br_pix_automatico';

export const BR_BCB_PIX: RailDefinition = {
  railId: 'BR_BCB_PIX',
  name: 'Banco Central do Brasil Pix (SPI)',
  shortLabel: 'BCB Pix',
  scope: 'DOMESTIC',
  countries: ['BR'],
  operator: 'Banco Central do Brasil (BCB)',
  settlementModel: '24/7/365 SPI Instant RTGS (No Overdraft)',
  rulebookVersion: 'BCB SPI ISO 20022 + DICT',
  speedBadge: '<5s Instant',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'CROSS_RAIL_BRIDGE', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 5, 7, 8, 9, 11, 16, 20, 45, 47],
  defaultCurrency: 'BRL',
  accountIdLabel: '8-Digit ISPB + Pix Key (DICT)',
  csmActorOverride: { name: 'BCB SPI (Pix)', role: 'Central Bank Instant', identifier: '00038166' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: '8-Digit ISPB', title: 'Replaces BIC Domestically', explanation: 'Brazilian clearing routes using 8-digit ISPB institution IDs.' },
    { badge: 'DICT Pix Key', title: 'CPF / Phone / Email / EVP', explanation: 'Resolves user-friendly alias keys via central BCB DICT directory.' },
    { badge: 'No Overdraft RTGS', title: 'Dedicated PI Account', explanation: 'Settles in prefunded specific-purpose BCB accounts with zero overdraft.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = BRL', detail: 'Pix settles strictly in Brazilian Real.' },
    { changeType: 'FIELD_PROMOTED', target: 'ISPB + DICT Alias', detail: '8-digit ISPB replaces SWIFT BIC in domestic SPI messages.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'dbtrAgtBic', cardinalityOverride: '1..1', schemeCodeLabel: 'BCB ISPB', railNote: 'Uses 8-digit ISPB code instead of SWIFT BIC.' },
      { fieldId: 'cdtrAgtBic', cardinalityOverride: '1..1', schemeCodeLabel: 'BCB ISPB', railNote: 'Resolved from Pix Key via DICT directory.' },
    ],
  },
  transformFlow: ({ actors, hops }) => ({
    actors: actors.map((a) =>
      a.id === 'dbtrAgt'
        ? { ...a, identifier: '00000000', role: 'ISPB Debtor FI' }
        : a.id === 'cdtrAgt'
        ? { ...a, identifier: '60701190', role: 'ISPB Creditor FI' }
        : a
    ),
    hops,
  }),
};

export const BR_RAILS: RailDefinition[] = [BR_BCB_PIX, BR_BCB_PIX_AUTOMATICO];
