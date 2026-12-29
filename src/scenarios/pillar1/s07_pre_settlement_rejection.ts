import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s07PreSettlementRejection: ScenarioDefinition = {
  number: 7,
  slug: '07-pre-settlement-rejection',
  pillar: 'I',
  title: 'Pre-Settlement Gatekeeper Rejection (Hard Stop Before Money Moves)',
  shortStory: 'When validation fails before settlement, negative status messages (pacs.002 RJCT -> pain.002 RJCT) fire backward with zero settled balance change.',
  ahaConcept: 'When validation fails before settlement, only negative status messages fire backward—no reverse money transfer is needed.',
  protocolsUsed: ['pain.001', 'pacs.008', 'pacs.002', 'pain.002'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Alex Chen', receiverAccount: 'BAD-IBAN-000', receiverBic: 'BARCGB22XXX',
    amount: 500, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'Rent Deposit', executionDate: '2026-12-29',
    uetr: '77777777-7b6f-4491-a06f-b548d5a70007', endToEndId: 'E2E-REJ-7001',
  },
  controls: [
    {
      id: 'rejectStage', label: 'Reject Stage', type: 'select', defaultValue: 'CLEARING_AC01',
      options: [
        { value: 'DEBTOR_BANK_AM04', label: 'Debtor Bank (AM04)', effectHint: 'Insufficient funds caught before clearing.' },
        { value: 'CLEARING_AC01', label: 'Clearing (AC01)', effectHint: 'Bad IBAN checksum rejected by clearing house.' },
        { value: 'SANCTIONS_RR04', label: 'Sanctions (RR04)', effectHint: 'Regulatory compliance block at clearing.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 1200, currency: inputs.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'clearing', name: 'Clearing House', role: 'Gatekeeper', identifier: 'CLRRGB2LXXX', track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const stage = options.rejectStage ?? 'CLEARING_AC01';
    const amt = inputs.amount.toFixed(2);
    const reasonCode = stage === 'DEBTOR_BANK_AM04' ? 'AM04' : stage === 'SANCTIONS_RR04' ? 'RR04' : 'AC01';
    const reasonText =
      stage === 'DEBTOR_BANK_AM04'
        ? 'Insufficient funds at debtor bank.'
        : stage === 'SANCTIONS_RR04'
        ? 'Regulatory compliance block.'
        : 'Bad IBAN checksum at clearing.';

    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'rej-p001', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'Payment Submitted',
        plainStory: `Sender submits ${inputs.currency} ${amt}.`,
        fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: inputs.currency, lineage: 'BORN' }],
      },
    ];

    if (stage === 'DEBTOR_BANK_AM04') {
      hops.push({
        hopNumber: 2, id: 'rej-pain002', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 90 ms',
        formatId: 'pain.002.001.10', badgeText: 'pain.002 AM04', headline: 'Debtor Bank Rejects (AM04)',
        plainStory: 'Stopped at the customer gatekeeper; zero money moved.',
        isException: true,
        fieldOverrides: [
          { fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: 'AM04', forceActive: true, lineage: 'BORN' },
          { fieldId: 'addtlInf', value: reasonText, forceActive: true, lineage: 'BORN' },
        ],
      });
      return hops;
    }

    hops.push(
      {
        hopNumber: 2, id: 'rej-p008', fromActorId: 'dbtrAgt', toActorId: 'clearing', elapsedTime: 't + 220 ms',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Entered Clearing (Hold Only)',
        plainStory: 'Temporary hold placed while clearing validates the wire.',
        fromBic: inputs.senderBic, toBic: 'CLRRGB2LXXX',
        ledgerDeltas: [{ actorId: 'debtor', holdDelta: -inputs.amount, badgeNote: `Hold -${amt}` }],
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 3, id: 'rej-pacs002', fromActorId: 'clearing', toActorId: 'dbtrAgt', elapsedTime: 't + 410 ms',
        formatId: 'pacs.002.001.10', badgeText: `pacs.002 ${reasonCode}`, headline: `Clearing Rejects (${reasonCode})`,
        plainStory: `${reasonText} Hold is released with zero settledDelta.`,
        isException: true, fromBic: 'CLRRGB2LXXX', toBic: inputs.senderBic,
        ledgerDeltas: [{ actorId: 'debtor', holdDelta: inputs.amount, badgeNote: 'Hold Released' }],
        fieldOverrides: [
          { fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: reasonCode, forceActive: true, lineage: 'BORN' },
          { fieldId: 'addtlInf', value: reasonText, forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 4, id: 'rej-pain002', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 490 ms',
        formatId: 'pain.002.001.10', badgeText: `pain.002 ${reasonCode}`, headline: 'Customer Notified of Rejection',
        plainStory: 'Debtor Bank propagates the negative status backward to the customer app.',
        isException: true,
        fieldOverrides: [
          { fieldId: 'txSts', value: 'RJCT', lineage: 'CARRIED' },
          { fieldId: 'rsnCd', value: reasonCode, forceActive: true, lineage: 'CARRIED' },
          { fieldId: 'addtlInf', value: reasonText, forceActive: true, lineage: 'CARRIED' },
        ],
      }
    );
    return hops;
  },
};
