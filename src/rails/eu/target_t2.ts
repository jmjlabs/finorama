import type { RailDefinition } from '../../types/rails';

export const EU_TARGET_T2: RailDefinition = {
  railId: 'EU_TARGET_T2',
  name: 'Eurosystem T2 (RTGS High-Value & CLM)',
  shortLabel: 'TARGET T2',
  scope: 'REGIONAL',
  countries: ['EU'],
  operator: 'European Central Bank (ECB)',
  settlementModel: 'Central-Bank RTGS & CLM Liquidity Engine',
  rulebookVersion: 'T2 ISO 20022 (CLM + RTGS)',
  speedBadge: 'ECB RTGS',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['HIGH_VALUE_RTGS', 'TREASURY_EBAM_REG'],
  supportedScenarioNumbers: [1, 7, 8, 12, 17, 18, 19, 20, 52, 53, 54, 55, 56, 58],
  scenarioTitleOverrides: {
    1: 'Urgent High-Value EUR RTGS (T2)',
  },
  defaultCurrency: 'EUR',
  accountIdLabel: 'BIC + DCA (Dedicated Cash Account)',
  csmActorOverride: { name: 'Eurosystem T2', role: 'ECB RTGS / CLM', identifier: 'TRGTXE2MXXX' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: 'Central-Bank EUR', title: 'Zero Credit Risk', explanation: 'Settles in sovereign central-bank money across Eurozone.' },
    { badge: 'CLM + RTGS', title: 'Unified Liquidity', explanation: 'camt.050/051 sweep cash between CLM, RTGS, and TIPS.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = EUR', detail: 'T2 settles exclusively in Euro central-bank reserves.' },
    { changeType: 'ENVELOPE_CHANGE', target: 'head.001.001.02', detail: 'Mandatory BAH on every T2 pacs/camt message.' },
  ],
};
