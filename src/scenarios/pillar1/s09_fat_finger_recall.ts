import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s09FatFingerRecall: ScenarioDefinition = {
  number: 9,
  slug: '09-fat-finger-recall',
  pillar: 'I',
  title: 'The "Fat-Finger" Duplicate Recall (Post-Settlement Cancellation)',
  shortStory: 'Oops — a settled wire was sent twice! Issue camt.055 -> camt.056 and fork on beneficiaryConsent (APPROVED -> pacs.004 + camt.054 vs REFUSED -> camt.029).',
  ahaConcept: 'Settled push payments are final—banks must ask the recipient permission to claw money back.',
  protocolsUsed: ['pacs.008', 'camt.055', 'camt.056', 'pacs.004', 'camt.054', 'camt.029'],
  defaultInputs: {
    senderName: 'Northwind AP', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Acme Supplier', receiverAccount: 'GB82WEST12345698765432', receiverBic: 'BARCGB22XXX',
    amount: 5000, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'DUPLICATE Invoice #441', executionDate: '2026-12-29',
    uetr: '99999999-7b6f-4491-a06f-b548d5a70009', endToEndId: 'E2E-DUP-9001',
  },
  controls: [
    {
      id: 'beneficiaryConsent', label: 'Beneficiary Consent', type: 'select', defaultValue: 'APPROVED',
      options: [
        { value: 'APPROVED', label: 'APPROVED (pacs.004 + camt.054)', effectHint: 'Vendor approves return.' },
        { value: 'REFUSED', label: 'REFUSED (camt.029)', effectHint: 'Vendor keeps cash; negative resolution.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 20000, currency: inputs.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, track: 'MAIN' },
    { id: 'vendor', name: inputs.receiverName, role: 'Creditor', identifier: inputs.receiverAccount, initialBalance: 5000, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const approved = (options.beneficiaryConsent ?? 'APPROVED') === 'APPROVED';
    const amt = inputs.amount.toFixed(2);
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'rec-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Duplicate Wire Already Settled',
        plainStory: `Second payment of ${inputs.currency} ${amt} landed irrevocably.`,
        fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        ledgerDeltas: [
          { actorId: 'debtor', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
          { actorId: 'vendor', settledDelta: inputs.amount, badgeNote: `+${amt}` },
        ],
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'rec-c055', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 20 min',
        formatId: 'camt.055.001.08', badgeText: 'camt.055', headline: 'Customer Requests Cancellation',
        plainStory: 'AP spots the duplicate and sends camt.055 (DUPL).',
        fieldOverrides: [{ fieldId: 'rsnCd', value: 'DUPL', lineage: 'BORN' }, { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 3, id: 'rec-c056', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 22 min',
        formatId: 'camt.056.001.08', badgeText: 'camt.056', headline: 'Bank-to-Bank Recall Issued',
        plainStory: 'Debtor Bank asks Creditor Bank to request vendor permission to return.',
        fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        fieldOverrides: [{ fieldId: 'rsnCd', value: 'DUPL', lineage: 'CARRIED' }, { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }],
      },
    ];
    if (approved) {
      hops.push(
        {
          hopNumber: 4, id: 'rec-p004', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 1 day',
          formatId: 'pacs.004.001.09', badgeText: 'pacs.004 DUPL', headline: 'Vendor Approved — Funds Returned',
          plainStory: 'Vendor authorizes return; Creditor Bank emits pacs.004.',
          fromBic: inputs.receiverBic, toBic: inputs.senderBic,
          ledgerDeltas: [
            { actorId: 'vendor', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
            { actorId: 'debtor', settledDelta: inputs.amount, badgeNote: `+${amt}` },
          ],
          fieldOverrides: [{ fieldId: 'rtrRsnCd', value: 'DUPL', lineage: 'CARRIED' }, { fieldId: 'rtrdIntrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }],
        },
        {
          hopNumber: 5, id: 'rec-camt054', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 1 day 1m',
          formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Recall Credit Confirmed',
          plainStory: 'AP team receives live credit notification closing the duplicate error.',
          fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }, { fieldId: 'cdtDbtInd', value: 'CRDT', lineage: 'BORN' }],
        }
      );
    } else {
      hops.push({
        hopNumber: 4, id: 'rec-c029', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 1 day',
        formatId: 'camt.029.001.09', badgeText: 'camt.029 RJCR', headline: 'Vendor Refused Recall',
        plainStory: 'Beneficiary declined; bank replies camt.029 negative resolution.',
        isException: true, fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        fieldOverrides: [{ fieldId: 'conf', value: 'RJCR', lineage: 'BORN' }, { fieldId: 'rsnCd', value: 'CUST', lineage: 'BORN' }],
      });
    }
    return hops;
  },
};
