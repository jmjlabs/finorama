import type { RailDefinition } from '../../types/rails';

export const US_FEDNOW: RailDefinition = {
  railId: 'US_FEDNOW',
  name: 'Federal Reserve FedNow Service',
  shortLabel: 'FedNow',
  scope: 'DOMESTIC',
  countries: ['US'],
  operator: 'Federal Reserve Banks',
  settlementModel: '24/7/365 Real-Time Gross Settlement (Master Accounts)',
  rulebookVersion: 'FedNow ISO 20022 (20s Timeout SLA)',
  speedBadge: '<20s Instant',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 5, 7, 8, 9, 16, 20],
  defaultCurrency: 'USD',
  accountIdLabel: 'ABA Routing (USABA) + Account',
  csmActorOverride: { name: 'FedNow Service', role: 'Federal Reserve CSM', identifier: '021000021' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: '24/7/365 RTGS', title: 'Fed Master Account Finality', explanation: 'Every instant payment settles individually in central-bank money.' },
    { badge: '20s SLA', title: 'Fast Timeout Rule', explanation: 'Receiver bank must accept or reject within 20 seconds.' },
    { badge: 'USABA Routing', title: '9-Digit ABA Codes', explanation: 'Domestic US routing replaces European BICs inside clearing.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = USD', detail: 'FedNow only settles domestic USD payments.' },
    { changeType: 'ENVELOPE_CHANGE', target: 'head.001 + pacs.008', detail: 'Business Application Header required on every FedNow leg.' },
    { changeType: 'FIELD_FORBIDDEN', target: 'RgltryRptg', detail: 'Cross-border balance-of-payments codes are disallowed on domestic FedNow.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'intrBkSttlmAmt', fixedValue: undefined, schemeCodeLabel: 'FedNow USD', railNote: 'Must be denominated in USD ($500K network cap).' },
      { fieldId: 'chrgBr', cardinalityOverride: '1..1', fixedValue: 'SLEV', schemeCodeLabel: 'FedNow Rule', railNote: 'Intermediary fee slicing is prohibited on FedNow.' },
      { fieldId: 'rgltryRptgCd', cardinalityOverride: 'FORBIDDEN_BY_RAIL', schemeCodeLabel: 'Domestic Only', railNote: 'Not permitted on domestic FedNow messages.' },
    ],
  },
};

export const US_FEDWIRE: RailDefinition = {
  railId: 'US_FEDWIRE',
  name: 'Fedwire Funds Service (ISO 20022 RTGS)',
  shortLabel: 'Fedwire',
  scope: 'DOMESTIC',
  countries: ['US'],
  operator: 'Federal Reserve Bank of New York',
  settlementModel: 'Gross Final Settlement (22-Hour Business Day)',
  rulebookVersion: 'Fedwire ISO 20022 (Cutover July 2025)',
  speedBadge: 'Gross RTGS',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['HIGH_VALUE_RTGS', 'CROSS_BORDER_WIRE', 'TREASURY_EBAM_REG'],
  supportedScenarioNumbers: [1, 7, 8, 9, 10, 12, 17, 52, 53],
  defaultCurrency: 'USD',
  accountIdLabel: 'ABA Routing + IMAD/OMAD',
  csmActorOverride: { name: 'Fedwire RTGS', role: 'Fed Reserve High-Value', identifier: 'FRNYUS33XXX' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: 'July 2025 ISO', title: 'Replaced Legacy FAIM', explanation: 'Migrated from proprietary tag format to CBPR+-aligned ISO 20022.' },
    { badge: 'IMAD / OMAD', title: 'Fed Tracking Stamps', explanation: 'Input/Output Message Accountability Data uniquely indexes every wire.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = USD', detail: 'Fedwire settles irrevocable USD central-bank funds.' },
    { changeType: 'FIELD_PROMOTED', target: 'UETR', detail: 'Carried on domestic legs of cross-border USD wires.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'uetr', cardinalityOverride: '1..1', schemeCodeLabel: 'Fedwire ISO', railNote: 'Mandatory UUIDv4 tracking for end-to-end transparency.' },
    ],
  },
};

export const US_NACHA_ACH: RailDefinition = {
  railId: 'US_NACHA_ACH',
  name: 'US NACHA ACH (Batch & Same-Day ACH)',
  shortLabel: 'NACHA ACH',
  scope: 'DOMESTIC',
  countries: ['US'],
  operator: 'FedACH / EPN',
  settlementModel: 'Deferred Net Batch Settlement (Same-Day or T+1)',
  rulebookVersion: 'NACHA 94-Character ASCII',
  speedBadge: '1-2d Batch',
  syntaxBadge: '94-Char ASCII',
  supportedArchetypes: ['BATCH_ACH', 'DIRECT_DEBIT'],
  supportedScenarioNumbers: [1, 2, 6, 7, 8, 9, 14, 15, 43],
  scenarioTitleOverrides: {
    1: '1–2 Day / Same-Day ACH Credit (Code 22)',
  },
  defaultCurrency: 'USD',
  accountIdLabel: '9-Digit ABA + Account',
  csmActorOverride: { name: 'FedACH / EPN', role: 'ACH Operator', identifier: '021000021' },
  formatRemap: {
    'pain.001.001.09': 'nacha.ach.file',
    'pacs.008.001.08': 'nacha.ach.file',
    'pain.008.001.08': 'nacha.ach.file',
    'pacs.003.001.08': 'nacha.ach.file',
  },
  alternateFormats: [
    { label: 'NACHA 94-Char ASCII', remap: { 'pain.001.001.09': 'nacha.ach.file', 'pacs.008.001.08': 'nacha.ach.file', 'pain.008.001.08': 'nacha.ach.file', 'pacs.003.001.08': 'nacha.ach.file' } },
    { label: 'ISO 20022 XML View', remap: {} },
  ],
  featuresBrought: [
    { badge: '94-Byte ASCII', title: 'Positional Fixed-Width', explanation: 'Complete syntax switch from XML to fixed 94-char records 1/5/6/8/9.' },
    { badge: 'SEC PPD/CCD', title: 'Entry Hash Checksum', explanation: 'Batch Control record 8 sums RDFI routing numbers for integrity.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.008 → nacha.ach.file', detail: 'Replaces XML hierarchy with positional 94-column ASCII lines.' },
    { changeType: 'FIELD_LOCKED', target: 'TxCode = 22 / 27', detail: '22 credits checking; 27 debits checking.' },
  ],
  transformFlow: ({ scenario, inputs, actors, hops }) => {
    if (scenario.number !== 1) return { actors, hops };
    const cents = String(Math.round(inputs.amount * 100)).padStart(10, '0');
    return {
      actors,
      hops: hops.map((h) =>
        h.formatId === 'nacha.ach.file'
          ? {
              ...h,
              badgeText: 'NACHA 94-ch (22)',
              fieldOverrides: [
                { fieldId: 'r6_txcd', value: '22', lineage: 'TRANSFORMED', fromLabel: 'pacs.008 Credit Transfer' },
                { fieldId: 'r6_amt', value: cents, lineage: 'TRANSFORMED', fromLabel: `USD ${inputs.amount.toFixed(2)} → cents` },
                { fieldId: 'r6_name', value: inputs.receiverName.toUpperCase().slice(0, 22), lineage: 'CARRIED' },
              ],
            }
          : h
      ),
    };
  },
};

export const US_TCH_RTP: RailDefinition = {
  railId: 'US_TCH_RTP',
  name: 'The Clearing House RTP Network',
  shortLabel: 'TCH RTP',
  scope: 'DOMESTIC',
  countries: ['US'],
  operator: 'The Clearing House (TCH)',
  settlementModel: '24/7/365 Real-Time Prefunded Joint Account',
  rulebookVersion: 'TCH RTP ISO 20022 (Request-for-Payment)',
  speedBadge: '$10M Instant',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 5, 7, 8, 9, 13, 16],
  defaultCurrency: 'USD',
  accountIdLabel: 'ABA Routing (USABA) + Account',
  csmActorOverride: { name: 'TCH RTP Network', role: 'Private Real-Time CSM', identifier: '021200339' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: '$10M Limit', title: 'High-Value Instant USD', explanation: 'Supports instant USD credit transfers and RfP up to $10M.' },
    { badge: 'pain.013 RfP', title: 'Native Request-for-Pay', explanation: 'Rich biller Request-for-Payment prompts with instant push response.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = USD', detail: 'TCH RTP settles strictly in domestic USD.' },
    { changeType: 'ENVELOPE_CHANGE', target: 'head.001 + pacs.008', detail: 'Business Application Header required on every RTP leg.' },
  ],
  schemaPatches: {
    'pacs.008.001.08': [
      { fieldId: 'chrgBr', cardinalityOverride: '1..1', fixedValue: 'SLEV', schemeCodeLabel: 'TCH RTP Rule', railNote: 'No intermediary fee deductions on TCH RTP.' },
    ],
  },
};

export const US_RAILS: RailDefinition[] = [US_FEDNOW, US_TCH_RTP, US_FEDWIRE, US_NACHA_ACH];
