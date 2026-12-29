import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s05RequestToPay: ScenarioDefinition = {
  number: 5,
  slug: '05-request-to-pay',
  pillar: 'I',
  title: 'Request-to-Pay (Digital Bill Prompt -> Customer Instant Push)',
  shortStory: 'A biller sends pain.013 backward with pre-filled invoice data; the payer responds via pain.014 to approve, partially edit, or decline.',
  ahaConcept: 'A payment request travels backward with pre-filled invoice data before a standard push payment moves forward.',
  protocolsUsed: ['pain.013', 'pain.014', 'pacs.008', 'pacs.002', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Metro Gym Club', receiverAccount: 'GB82WEST12345698765432', receiverBic: 'BARCGB22XXX',
    amount: 180, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'Annual Membership Renewal', executionDate: '2026-12-29',
    uetr: '55555555-7b6f-4491-a06f-b548d5a70005', endToEndId: 'E2E-RTP-5001',
  },
  controls: [
    {
      id: 'payerDecision', label: 'Payer Decision', type: 'select', defaultValue: 'APPROVE',
      options: [
        { value: 'APPROVE', label: 'APPROVE (Full)', effectHint: 'Sends full pacs.008 -> pacs.002 -> camt.054.' },
        { value: 'APPROVE_PARTIAL', label: 'APPROVE_PARTIAL (50%)', effectHint: 'Edited bill amount sent via pain.014.' },
        { value: 'DECLINE', label: 'DECLINE (pain.014 RJCT)', effectHint: 'Zero money moved.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'biller', name: inputs.receiverName, role: 'Creditor (Biller)', identifier: inputs.receiverAccount, initialBalance: 4000, currency: inputs.currency, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Biller Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Payer Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'payer', name: inputs.senderName, role: 'Debtor (Payer)', identifier: inputs.senderAccount, initialBalance: 900, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const decision = options.payerDecision ?? 'APPROVE';
    const finalAmt = decision === 'APPROVE_PARTIAL' ? inputs.amount * 0.5 : inputs.amount;
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'p013', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pain.013.001.07', badgeText: 'pain.013', headline: 'Backward Payment Prompt Sent',
        plainStory: `${inputs.receiverName}'s bank sends a structured bill prompt for ${inputs.currency} ${inputs.amount.toFixed(2)}.`,
        fieldOverrides: [
          { fieldId: 'instdAmt', value: inputs.amount.toFixed(2), attrValue: inputs.currency, lineage: 'BORN' },
          { fieldId: 'amtModAllwd', value: 'MOD_OK', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 2, id: 'p014', fromActorId: 'payer', toActorId: 'biller', elapsedTime: 't + 12 s',
        formatId: 'pain.014.001.07', badgeText: decision === 'DECLINE' ? 'pain.014 RJCT' : 'pain.014 ACCP',
        headline: decision === 'DECLINE' ? 'Payer Declined Prompt' : decision === 'APPROVE_PARTIAL' ? 'Payer Edited Bill Amount (50%)' : 'Payer Approved Full Amount',
        plainStory: decision === 'DECLINE' ? 'pain.014 RJCT returned; zero money moved.' : `Payer approved ${inputs.currency} ${finalAmt.toFixed(2)}.`,
        isException: decision === 'DECLINE',
        fieldOverrides: [
          { fieldId: 'txSts', value: decision === 'DECLINE' ? 'RJCT' : decision === 'APPROVE_PARTIAL' ? 'ACTC' : 'ACCP', lineage: 'BORN' },
          ...(decision === 'DECLINE' ? [{ fieldId: 'rsnCd', value: 'CUST', forceActive: true, lineage: 'BORN' as const }] : []),
          ...(decision === 'APPROVE_PARTIAL' ? [{ fieldId: 'modAmt', value: finalAmt.toFixed(2), attrValue: inputs.currency, forceActive: true, lineage: 'TRANSFORMED' as const }] : []),
        ],
      },
    ];
    if (decision === 'DECLINE') return hops;
    hops.push(
      {
        hopNumber: 3, id: 'rtp-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 13 s',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Instant Push Transfer Sent',
        plainStory: 'Approval triggers a standard forward pacs.008 push payment.',
        fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        ledgerDeltas: [{ actorId: 'payer', holdDelta: -finalAmt, badgeNote: `Hold -${finalAmt.toFixed(2)}` }],
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: finalAmt.toFixed(2), attrValue: inputs.currency, lineage: 'TRANSFORMED' }],
      },
      {
        hopNumber: 4, id: 'rtp-p002', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 13.4 s',
        formatId: 'pacs.002.001.10', badgeText: 'pacs.002 ACSC', headline: 'Settlement Confirmed',
        plainStory: 'Both banks finalize settlement for the approved invoice amount.',
        fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        ledgerDeltas: [{ actorId: 'payer', holdDelta: finalAmt, settledDelta: -finalAmt, badgeNote: `Settled -${finalAmt.toFixed(2)}` }],
        fieldOverrides: [{ fieldId: 'txSts', value: 'ACSC', lineage: 'BORN' }],
      },
      {
        hopNumber: 5, id: 'rtp-camt054', fromActorId: 'cdtrAgt', toActorId: 'biller', elapsedTime: 't + 13.8 s',
        formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Invoice Auto-Reconciled',
        plainStory: 'Biller receives credit alert matching EndToEndId automatically.',
        ledgerDeltas: [{ actorId: 'biller', settledDelta: finalAmt, badgeNote: `+${finalAmt.toFixed(2)}` }],
        fieldOverrides: [{ fieldId: 'ntryAmt', value: finalAmt.toFixed(2), attrValue: inputs.currency, lineage: 'CARRIED' }],
      }
    );
    return hops;
  },
};
