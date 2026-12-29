import type { ScenarioDefinition } from '../../types/simulator';

const REASON_LABELS: Record<string, string> = {
  AC04: 'Beneficiary account closed prior to posting.',
  MD07: 'Beneficiary (end customer) is deceased.',
  AG01: 'Transaction forbidden on this account type.',
};

export const s08PostSettlementReturn: ScenarioDefinition = {
  number: 8,
  slug: '08-post-settlement-return',
  pillar: 'I',
  title: 'Post-Settlement Return / Bounce (Closed Account After Clearing)',
  shortStory: 'pain.001 -> pacs.008 -> pacs.002 (ACSC) settles first — then the receiving bank sends a reverse pacs.004 return and credits camt.054.',
  ahaConcept: 'Once real money settles between banks, rejecting is not enough—the receiving bank originates a reverse pacs.004 transfer.',
  protocolsUsed: ['pain.001', 'pacs.008', 'pacs.002', 'pacs.004', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Closed Vendor Ltd', receiverAccount: 'GB82WEST00000000000099', receiverBic: 'BARCGB22XXX',
    amount: 750, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'Final Contractor Invoice', executionDate: '2026-12-29',
    uetr: '88888888-7b6f-4491-a06f-b548d5a70008', endToEndId: 'E2E-RET-8001',
  },
  controls: [
    {
      id: 'returnReason', label: 'Return Reason', type: 'select', defaultValue: 'AC04',
      options: [
        { value: 'AC04', label: 'AC04 Closed Account', effectHint: 'Account closed after clearing.' },
        { value: 'MD07', label: 'MD07 Deceased Customer', effectHint: 'Estate freeze requires return.' },
        { value: 'AG01', label: 'AG01 Transaction Forbidden', effectHint: 'Account restriction blocks posting.' },
      ],
    },
    { id: 'deductReturnFee', label: 'Deduct Return Fee (£15)', type: 'toggle', defaultValue: 'false' },
  ],
  buildActors: (inputs) => [
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 2000, currency: inputs.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, initialBalance: 0, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const rsn = options.returnReason ?? 'AC04';
    const fee = options.deductReturnFee === 'true' ? 15 : 0;
    const refunded = Math.max(0, inputs.amount - fee);
    const amt = inputs.amount.toFixed(2);
    return [
      {
        hopNumber: 1, id: 'ret-p001', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'Customer Initiates Payment',
        plainStory: `${inputs.senderName} sends ${inputs.currency} ${amt}.`,
        fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: inputs.currency, lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'ret-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 380 ms',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Interbank Wire Dispatched',
        plainStory: 'Funds travel to Creditor Bank for settlement.',
        fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }, { fieldId: 'uetr', value: inputs.uetr, lineage: 'BORN' }],
      },
      {
        hopNumber: 3, id: 'ret-p002', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 620 ms',
        formatId: 'pacs.002.001.10', badgeText: 'pacs.002 ACSC', headline: 'Settled Irrevocably (ACSC)',
        plainStory: 'Interbank settlement finishes before the closed-account posting check runs.',
        fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        ledgerDeltas: [
          { actorId: 'debtor', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
          { actorId: 'cdtrAgt', settledDelta: inputs.amount, badgeNote: `+${amt}` },
        ],
        fieldOverrides: [{ fieldId: 'txSts', value: 'ACSC', lineage: 'BORN' }, { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 4, id: 'ret-p004', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 6 hrs',
        formatId: 'pacs.004.001.09', badgeText: `pacs.004 ${rsn}`, headline: `Reverse Return Sent (${rsn})`,
        plainStory: fee
          ? `${REASON_LABELS[rsn]} Returns ${inputs.currency} ${refunded.toFixed(2)} after £${fee} fee.`
          : `${REASON_LABELS[rsn]} Returns full principal.`,
        isException: true, fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        ledgerDeltas: [
          { actorId: 'cdtrAgt', settledDelta: -refunded, badgeNote: `-${refunded.toFixed(2)}` },
          { actorId: 'debtor', settledDelta: refunded, badgeNote: `+${refunded.toFixed(2)}` },
        ],
        fieldOverrides: [
          { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' },
          { fieldId: 'rtrdIntrBkSttlmAmt', value: refunded.toFixed(2), attrValue: inputs.currency, lineage: 'TRANSFORMED' },
          { fieldId: 'rtrRsnCd', value: rsn, lineage: 'BORN' },
          { fieldId: 'rtrAddtlInf', value: fee ? `${REASON_LABELS[rsn]} Fee £${fee} deducted.` : REASON_LABELS[rsn], forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 5, id: 'ret-camt054', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 6.1 hrs',
        formatId: 'camt.054.001.08', badgeText: 'camt.054 CRDT', headline: 'Refund Credit Notification',
        plainStory: `${inputs.senderName} receives credit notification for the returned funds.`,
        fieldOverrides: [{ fieldId: 'ntryAmt', value: refunded.toFixed(2), attrValue: inputs.currency, lineage: 'CARRIED' }, { fieldId: 'cdtDbtInd', value: 'CRDT', lineage: 'BORN' }],
      },
    ];
  },
};
