import type { RailDefinition } from '../../types/rails';

export const IN_NPCI_UPI: RailDefinition = {
  railId: 'IN_NPCI_UPI',
  name: 'NPCI Unified Payments Interface (UPI)',
  shortLabel: 'NPCI UPI',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'National Payments Corporation of India (NPCI)',
  settlementModel: '24/7/365 Instant Deferred Net (< 2s SLA)',
  rulebookVersion: 'NPCI UPI API v2.0 (Custom XML over HTTPS)',
  speedBadge: '~2s Instant',
  syntaxBadge: 'NPCI XML',
  supportedArchetypes: ['INSTANT_PUSH', 'REQUEST_TO_PAY', 'CROSS_RAIL_BRIDGE'],
  supportedScenarioNumbers: [1, 5, 7, 8, 11, 16, 44, 45],
  defaultCurrency: 'INR',
  accountIdLabel: 'VPA (@okhdfc) / IFSC + Account',
  csmActorOverride: { name: 'NPCI UPI Switch', role: 'Central UPI Hub', identifier: 'NPCIINBB' },
  formatRemap: {
    'pain.001.001.09': 'upi.reqpay.1.0',
    'pain.002.001.10': 'upi.ack.1.0',
    'pain.013.001.07': 'upi.reqpay.1.0',
    'pacs.008.001.08': 'upi.reqpay.1.0',
    'pacs.002.001.10': 'upi.resppay.1.0',
    'camt.054.001.08': 'upi.resppay.1.0',
  },
  alternateFormats: [
    {
      label: 'NPCI upi:ReqPay XML',
      remap: {
        'pain.001.001.09': 'upi.reqpay.1.0',
        'pain.002.001.10': 'upi.ack.1.0',
        'pain.013.001.07': 'upi.reqpay.1.0',
        'pacs.008.001.08': 'upi.reqpay.1.0',
        'pacs.002.001.10': 'upi.resppay.1.0',
        'camt.054.001.08': 'upi.resppay.1.0',
      },
    },
    { label: 'ISO 20022 Reference View', remap: {} },
  ],
  includeBahOverride: false,
  featuresBrought: [
    { badge: 'VPA Alias', title: 'Virtual Payment Address', explanation: 'Users pay aarav@okhdfc without typing account or IFSC numbers.' },
    { badge: 'Device + MPIN', title: 'Built-In 2FA Security', explanation: '<Device> SIM binding & encrypted MPIN travel inside every ReqPay.' },
    { badge: 'Custom UPI XML', title: 'Zero ISO 20022 BAH', explanation: 'Uses lightweight <upi:ReqPay> / <upi:RespPay> over HTTPS.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.008 → upi:ReqPay', detail: 'Replaces ISO 20022 XML with NPCI custom <upi:ReqPay> schema.' },
    { changeType: 'FIELD_LOCKED', target: 'curr = INR', detail: 'UPI settles domestic Indian Rupee transfers.' },
    { changeType: 'ENVELOPE_CHANGE', target: 'No head.001 BAH', detail: 'NPCI custom XML omits ISO 20022 Business Application Header.' },
  ],
  transformFlow: ({ inputs, actors, hops }) => ({
    actors: actors.map((a) =>
      a.id === 'debtor'
        ? { ...a, identifier: inputs.senderAccount.includes('@') ? inputs.senderAccount : 'aarav@okhdfc', currency: 'INR' }
        : a.id === 'creditor'
        ? { ...a, identifier: inputs.receiverAccount.includes('@') ? inputs.receiverAccount : 'priya@okicici', currency: 'INR' }
        : a
    ),
    hops: hops.map((h) => {
      if (h.formatId === 'upi.ack.1.0') {
        return {
          ...h,
          badgeText: 'upi:Ack',
          fieldOverrides: [
            { fieldId: 'api', value: 'ReqPay', lineage: 'BORN' },
            { fieldId: 'err', value: h.isException ? 'U30' : '', lineage: 'BORN' },
          ],
        };
      }
      if (h.formatId === 'upi.reqpay.1.0') {
        return {
          ...h,
          badgeText: 'upi:ReqPay',
          fieldOverrides: [
            ...h.fieldOverrides,
            { fieldId: 'payerAddr', value: 'aarav@okhdfc', lineage: 'TRANSFORMED', fromLabel: 'Debtor IBAN -> VPA Alias' },
            { fieldId: 'payeeAddr', value: 'priya@okicici', lineage: 'TRANSFORMED', fromLabel: 'Creditor IBAN -> VPA Alias' },
            { fieldId: 'amt', value: inputs.amount.toFixed(2), attrValue: 'INR', lineage: 'CARRIED' },
          ],
        };
      }
      if (h.formatId === 'upi.resppay.1.0') {
        return {
          ...h,
          badgeText: 'upi:RespPay',
          fieldOverrides: [
            ...h.fieldOverrides,
            { fieldId: 'result', value: h.isException ? 'FAILURE' : 'SUCCESS', lineage: 'BORN' },
            { fieldId: 'amt', value: inputs.amount.toFixed(2), attrValue: 'INR', lineage: 'CARRIED' },
          ],
        };
      }
      return h;
    }),
  }),
};

export const IN_RBI_RTGS: RailDefinition = {
  railId: 'IN_RBI_RTGS',
  name: 'RBI Real Time Gross Settlement (India RTGS)',
  shortLabel: 'RBI RTGS',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'Reserve Bank of India (RBI)',
  settlementModel: '24/7/365 Central-Bank RTGS (₹2 Lakh Floor)',
  rulebookVersion: 'RBI ISO 20022 RTGS',
  speedBadge: '₹2L+ Gross',
  syntaxBadge: 'ISO 20022 XML',
  supportedArchetypes: ['INSTANT_PUSH', 'HIGH_VALUE_RTGS', 'TREASURY_EBAM_REG'],
  supportedScenarioNumbers: [1, 7, 8, 9, 11, 12, 17, 20, 53],
  scenarioTitleOverrides: {
    1: '₹2L+ Real-Time Gross Settlement (min floor)',
  },
  defaultCurrency: 'INR',
  accountIdLabel: '11-Char IFSC + Account',
  csmActorOverride: { name: 'RBI RTGS', role: 'Reserve Bank of India', identifier: 'RBISINBBXXX' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: '₹2L Min Floor', title: 'High-Value Lane', explanation: 'Production RBI RTGS enforces a ₹2,00,000 minimum floor.' },
    { badge: 'IFSC Routing', title: '11-Char Member IDs', explanation: 'Routes directly using Indian Financial System Codes.' },
  ],
  messageChanges: [
    { changeType: 'FIELD_LOCKED', target: 'Ccy = INR', detail: 'RBI RTGS settles strictly in Indian Rupees.' },
  ],
};

export const IN_RAILS: RailDefinition[] = [IN_NPCI_UPI, IN_RBI_RTGS];
