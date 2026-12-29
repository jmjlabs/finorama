import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s06RecurringDirectDebit: ScenarioDefinition = {
  number: 6,
  slug: '06-recurring-direct-debit',
  pillar: 'I',
  title: 'Recurring Subscription / Utility Auto-Pay (Direct Debit)',
  shortStory: 'Register an e-mandate (pain.009/012), pull monthly utility bills (pain.008/pacs.003), and test MD01_MISSING or CUSTOMER_REFUND (pacs.007).',
  ahaConcept: 'Initiator and Debtor roles flip—the biller starts the message chain to pull funds from the payer bank.',
  protocolsUsed: ['pain.009', 'pain.012', 'pain.008', 'pacs.003', 'pacs.002', 'pacs.007', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Metro Grid Electric', receiverAccount: 'GB82WEST12345698765432', receiverBic: 'BARCGB22XXX',
    amount: 124.5, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'December Electricity Bill', executionDate: '2026-12-29',
    uetr: '66666666-7b6f-4491-a06f-b548d5a70006', endToEndId: 'E2E-UTIL-202612',
  },
  controls: [
    {
      id: 'mandateState', label: 'Mandate State', type: 'select', defaultValue: 'VALID',
      options: [
        { value: 'VALID', label: 'VALID (Happy Pull)', effectHint: 'Settles via pacs.003 + camt.054.' },
        { value: 'MD01_MISSING', label: 'MD01_MISSING (pacs.002 RJCT)', effectHint: 'Rejected at interbank layer via pacs.002.' },
        { value: 'CUSTOMER_REFUND', label: 'CUSTOMER_REFUND (pacs.007)', effectHint: 'Triggers no-questions pacs.007 reversal.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'biller', name: inputs.receiverName, role: 'Creditor (Biller)', identifier: inputs.receiverAccount, initialBalance: 10000, currency: inputs.currency, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Biller Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 800, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const state = options.mandateState ?? 'VALID';
    const amt = inputs.amount.toFixed(2);
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'p009', fromActorId: 'debtor', toActorId: 'biller', elapsedTime: 't - 30 days',
        formatId: 'pain.009.001.06', badgeText: 'pain.009', headline: 'E-Mandate Registered',
        plainStory: 'Customer signs pre-authorization MNDT-UTIL-8841.',
        fieldOverrides: [{ fieldId: 'mndtId', value: 'MNDT-UTIL-8841', lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'p012', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't - 29 days',
        formatId: 'pain.012.001.06', badgeText: 'pain.012 OK', headline: 'Mandate Accepted',
        plainStory: 'Both banks store the active mandate reference.',
        fieldOverrides: [{ fieldId: 'accptd', value: 'true', lineage: 'BORN' }],
      },
      {
        hopNumber: 3, id: 'p008-dd', fromActorId: 'biller', toActorId: 'cdtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pain.008.001.08', badgeText: 'pain.008', headline: 'Biller Initiates Monthly Pull',
        plainStory: `Biller submits direct debit pull for ${inputs.currency} ${amt}.`,
        fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: inputs.currency, lineage: 'BORN' }],
      },
      {
        hopNumber: 4, id: 'p003-dd', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 1.2 s',
        formatId: 'pacs.003.001.08', badgeText: 'pacs.003', headline: 'Interbank Direct Debit Pull',
        plainStory: 'Creditor bank sends pacs.003 to collect funds from Debtor Bank.',
        fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        ledgerDeltas: state === 'MD01_MISSING' ? undefined : [
          { actorId: 'debtor', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
          { actorId: 'biller', settledDelta: inputs.amount, badgeNote: `+${amt}` },
        ],
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }],
      },
    ];
    if (state === 'MD01_MISSING') {
      hops.push({
        hopNumber: 5, id: 'p002-md01', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 1.6 s',
        formatId: 'pacs.002.001.10', badgeText: 'pacs.002 MD01', headline: 'Rejected: No Valid Mandate (MD01)',
        plainStory: 'Debtor Bank finds no active mandate on file and rejects via pacs.002 (zero money moved).',
        isException: true, fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        fieldOverrides: [{ fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' }, { fieldId: 'rsnCd', value: 'MD01', forceActive: true, lineage: 'BORN' }],
      });
      return hops;
    }
    if (state === 'CUSTOMER_REFUND') {
      hops.push({
        hopNumber: 5, id: 'p007-ref', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 5 days',
        formatId: 'pacs.007.001.09', badgeText: 'pacs.007 MD06', headline: 'No-Questions Statutory Refund',
        plainStory: 'Customer requests statutory refund; Debtor Bank claws funds back via pacs.007.',
        isException: true, fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        ledgerDeltas: [
          { actorId: 'biller', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
          { actorId: 'debtor', settledDelta: inputs.amount, badgeNote: `+${amt}` },
        ],
        fieldOverrides: [{ fieldId: 'rvsdIntrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }, { fieldId: 'rvslRsnCd', value: 'MD06', lineage: 'BORN' }],
      });
      return hops;
    }
    hops.push({
      hopNumber: 5, id: 'camt054-dd', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 2.0 s',
      formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Customer Debit Alert',
      plainStory: 'Customer receives real-time alert confirming the utility auto-pay debit.',
      fieldOverrides: [{ fieldId: 'cdtDbtInd', value: 'DBIT', lineage: 'BORN' }, { fieldId: 'ntryAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }],
    });
    return hops;
  },
};
