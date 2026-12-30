import type { RailDefinition } from '../../types/rails';

export const IN_NPCI_IMPS: RailDefinition = {
  railId: 'IN_NPCI_IMPS',
  name: 'NPCI Immediate Payment Service (IMPS)',
  shortLabel: 'IMPS',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'National Payments Corporation of India (NPCI)',
  settlementModel: '24x7x365 Instant P2A/P2P + Scheduled RBI Net Settlement',
  rulebookVersion: 'NPCI IMPS Common-Code XML (July 2023+)',
  speedBadge: 'Instant 24×7',
  syntaxBadge: 'IMPS XML',
  supportedArchetypes: ['INSTANT_PUSH', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 7, 8, 9, 10, 11],
  defaultCurrency: 'INR',
  accountIdLabel: 'IFSC + Account (P2A) / Mobile + MMID (P2P)',
  csmActorOverride: { name: 'NPCI IMPS Switch', role: 'Central IMPS Hub', identifier: 'NPCIIMPS' },
  formatRemap: {
    'pain.001.001.09': 'imps.reqpay.1.0',
    'pacs.008.001.08': 'imps.reqpay.1.0',
    'pacs.002.001.10': 'imps.resppay.1.0',
    'camt.054.001.08': 'imps.resppay.1.0',
    'pain.002.001.10': 'imps.resppay.1.0',
  },
  alternateFormats: [
    {
      label: 'IMPS XML (Current)',
      remap: {
        'pain.001.001.09': 'imps.reqpay.1.0',
        'pacs.008.001.08': 'imps.reqpay.1.0',
        'pacs.002.001.10': 'imps.resppay.1.0',
        'camt.054.001.08': 'imps.resppay.1.0',
        'pain.002.001.10': 'imps.resppay.1.0',
      },
    },
    {
      label: 'Legacy IMPS ISO 8583 (Pre-July 2023 Sunset)',
      remap: {
        'pain.001.001.09': 'iso8583.0200',
        'pacs.008.001.08': 'iso8583.0200',
        'pacs.002.001.10': 'iso8583.0210',
        'camt.054.001.08': 'iso8583.0210',
        'pain.002.001.10': 'iso8583.0210',
      },
    },
  ],
  includeBahOverride: false,
  featuresBrought: [
    { badge: 'P2A & P2P MMID', title: 'Account or Mobile Routing', explanation: 'Supports IFSC+Account (P2A) and Mobile+7-digit MMID (P2P) via NBIN.' },
    { badge: 'VR 30s Auto-Retry', title: 'Verification Request', explanation: 'imps:ReqChkTxn (VR) prevents stuck money or double debits on timeout.' },
    { badge: '₹5 Lakh Limit', title: 'Higher Than UPI Retail', explanation: 'Instant bank-to-bank transfers up to ₹5,00,000, 24×7.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.008 → imps:ReqPay', detail: 'Migrated from legacy ISO 8583 bitmaps to Common-Code XML in July 2023.' },
    { changeType: 'FIELD_LOCKED', target: 'curr = INR', detail: 'IMPS settles strictly in Indian Rupees.' },
    { changeType: 'ENVELOPE_CHANGE', target: 'No head.001 BAH', detail: 'NPCI custom XML omits ISO 20022 Business Application Header.' },
  ],
  transformFlow: ({ inputs, actors, hops }) => ({
    actors: actors.map((a) =>
      a.id === 'debtor'
        ? { ...a, identifier: 'HDFC0000123 / 5010023948', currency: 'INR' }
        : a.id === 'creditor'
        ? { ...a, identifier: 'ICIC0000456 / 0042015589', currency: 'INR' }
        : a
    ),
    hops: hops.map((h) => {
      if (h.formatId === 'imps.reqpay.1.0') {
        return {
          ...h,
          badgeText: 'imps:ReqPay',
          fieldOverrides: [
            ...h.fieldOverrides,
            { fieldId: 'amt', value: inputs.amount.toFixed(2), attrValue: 'INR', lineage: 'TRANSFORMED', fromLabel: 'Original Transfer Amount' },
            { fieldId: 'payerIfsc', value: 'HDFC0000123', lineage: 'BORN' },
            { fieldId: 'payeeIfsc', value: 'ICIC0000456', lineage: 'BORN' },
          ],
        };
      }
      if (h.formatId === 'imps.resppay.1.0') {
        return {
          ...h,
          badgeText: 'imps:RespPay',
          fieldOverrides: [
            ...h.fieldOverrides,
            { fieldId: 'result', value: h.isException ? 'FAILURE' : 'SUCCESS', lineage: 'BORN' },
            { fieldId: 'errCode', value: h.isException ? '51' : '00', lineage: 'BORN' },
            { fieldId: 'amt', value: inputs.amount.toFixed(2), attrValue: 'INR', lineage: 'CARRIED' },
          ],
        };
      }
      return h;
    }),
  }),
};
