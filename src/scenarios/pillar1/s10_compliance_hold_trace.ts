import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s10ComplianceHoldTrace: ScenarioDefinition = {
  number: 10,
  slug: '10-compliance-hold-trace',
  pillar: 'I',
  title: '"Where Is My Wire?" Watchlist Hold & Payment Trace',
  shortStory: 'A wire pauses at an intermediary sanctions filter. Trace it via pacs.028 & camt.027, then watch release (pacs.008 -> camt.054) or freeze (camt.029).',
  ahaConcept: 'How banks trace an in-flight cross-border wire paused in an AML/sanctions screening queue.',
  protocolsUsed: ['pacs.008', 'pacs.028', 'camt.027', 'camt.054', 'camt.029'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Oceanic Trade Co', receiverAccount: 'US123456789012', receiverBic: 'BOFAUS3NXXX',
    amount: 42000, currency: 'USD', targetCurrency: 'USD', fxRate: 1,
    remittanceNote: 'Freight Charter #118', executionDate: '2026-12-29',
    uetr: '10101010-7b6f-4491-a06f-b548d5a70010', endToEndId: 'E2E-TRC-1001',
  },
  controls: [
    {
      id: 'screeningOutcome', label: 'Screening Outcome', type: 'select', defaultValue: 'FALSE_POSITIVE_RELEASED',
      options: [
        { value: 'FALSE_POSITIVE_RELEASED', label: 'False Positive Released (18h)', effectHint: 'pacs.008 resumes -> camt.054.' },
        { value: 'CONFIRMED_MATCH_FROZEN', label: 'Confirmed Match Frozen', effectHint: 'camt.029 compliance hold report.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'dbtrAgt', name: 'Origin Bank', role: 'Debtor Agent', identifier: inputs.senderBic, initialBalance: 90000, currency: 'USD', track: 'MAIN' },
    { id: 'interm', name: 'NY Intermediary', role: 'Compliance Gate', identifier: 'CITIUS33XXX', initialBalance: 0, currency: 'USD', track: 'MAIN' },
    { id: 'cdtrAgt', name: 'US Beneficiary Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, initialBalance: 15000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const released = (options.screeningOutcome ?? 'FALSE_POSITIVE_RELEASED') === 'FALSE_POSITIVE_RELEASED';
    const amt = inputs.amount.toFixed(2);
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'trc-p008', fromActorId: 'dbtrAgt', toActorId: 'interm', elapsedTime: 't + 1.1 s',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008 PAUSED', headline: 'Wire Paused at Sanctions Filter',
        plainStory: 'Intermediary detects a partial watchlist hit and holds the wire for manual AML review.',
        isException: true, fromBic: inputs.senderBic, toBic: 'CITIUS33XXX',
        ledgerDeltas: [
          { actorId: 'dbtrAgt', settledDelta: -inputs.amount, badgeNote: `-${amt}` },
          { actorId: 'interm', holdDelta: inputs.amount, badgeNote: `Hold +${amt}` },
        ],
        fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'BORN' }, { fieldId: 'uetr', value: inputs.uetr, lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'trc-p028', fromActorId: 'dbtrAgt', toActorId: 'interm', elapsedTime: 't + 4 hrs',
        formatId: 'pacs.028.001.03', badgeText: 'pacs.028', headline: '"Where Is My Wire?" Status Inquiry',
        plainStory: 'Origin Bank pings the intermediary using the shared UETR.',
        fromBic: inputs.senderBic, toBic: 'CITIUS33XXX',
        fieldOverrides: [{ fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 3, id: 'trc-c027', fromActorId: 'cdtrAgt', toActorId: 'interm', elapsedTime: 't + 8 hrs',
        formatId: 'camt.027.001.07', badgeText: 'camt.027', headline: 'Formal Claim of Non-Receipt',
        plainStory: 'Beneficiary bank opens an investigation case for uncredited funds.',
        fromBic: inputs.receiverBic, toBic: 'CITIUS33XXX',
        fieldOverrides: [{ fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }, { fieldId: 'orgnlAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }],
      },
    ];
    if (released) {
      hops.push(
        {
          hopNumber: 4, id: 'trc-p008-rel', fromActorId: 'interm', toActorId: 'cdtrAgt', elapsedTime: 't + 18 hrs',
          formatId: 'pacs.008.001.08', badgeText: 'pacs.008 RELEASED', headline: 'False Positive Cleared — Wire Released',
          plainStory: 'Compliance clears the alert after 18 hours and forwards the pacs.008 onward.',
          fromBic: 'CITIUS33XXX', toBic: inputs.receiverBic,
          ledgerDeltas: [{ actorId: 'interm', holdDelta: -inputs.amount, badgeNote: 'Released' }, { actorId: 'cdtrAgt', settledDelta: inputs.amount, badgeNote: `+${amt}` }],
          fieldOverrides: [{ fieldId: 'uetr', value: inputs.uetr, lineage: 'CARRIED' }, { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }],
        },
        {
          hopNumber: 5, id: 'trc-camt054', fromActorId: 'cdtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 18.2 hrs',
          formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Beneficiary Bank Confirms Credit',
          plainStory: 'Released funds are booked and credited to the beneficiary account.',
          fieldOverrides: [{ fieldId: 'uetr', value: inputs.uetr, forceActive: true, lineage: 'CARRIED' }, { fieldId: 'ntryAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }],
        }
      );
    } else {
      hops.push({
        hopNumber: 4, id: 'trc-c029', fromActorId: 'interm', toActorId: 'dbtrAgt', elapsedTime: 't + 18 hrs',
        formatId: 'camt.029.001.09', badgeText: 'camt.029 FROZEN', headline: 'Confirmed Watchlist Match — Frozen',
        plainStory: 'Intermediary emits a camt.029 compliance hold report; funds remain frozen pending regulator.',
        isException: true, fromBic: 'CITIUS33XXX', toBic: inputs.senderBic,
        fieldOverrides: [
          { fieldId: 'conf', value: 'RJCR', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: 'RR04', lineage: 'BORN' },
          { fieldId: 'addtlInf', value: 'Confirmed sanctions match; funds held in blocked suspense account.', forceActive: true, lineage: 'BORN' },
        ],
      });
    }
    return hops;
  },
};
