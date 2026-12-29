import type { ScenarioDefinition } from '../../types/simulator';

export const s04CoverCrossBorder: ScenarioDefinition = {
  number: 4,
  slug: '04-cover-cross-border-wire',
  pillar: 'I',
  title: 'Cross-Border Cover Wire (Direct Info Flight, Connecting Money Flight)',
  shortStory: 'Watch pain.001 split into a direct MAIN pacs.008 info flight and a parallel COVER pacs.009 COV liquidity flight matched by UETR.',
  ahaConcept: 'Customer invoice details (pacs.008) and actual bank liquidity (pacs.009 COV) can travel across separate bank paths.',
  protocolsUsed: ['pain.001', 'pacs.008', 'pacs.009', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Hans Weber GmbH', receiverAccount: 'DE89370400440532013000', receiverBic: 'DEUTDEFFXXX',
    amount: 25000, currency: 'USD', targetCurrency: 'USD', fxRate: 1,
    remittanceNote: 'Machinery Final Balance', executionDate: '2026-12-29',
    uetr: '44444444-7b6f-4491-a06f-b548d5a70004', endToEndId: 'E2E-COV-4001',
  },
  controls: [
    {
      id: 'coverTiming', label: 'Cover Timing', type: 'select', defaultValue: 'SYNC',
      options: [
        { value: 'SYNC', label: 'SYNC (Immediate Match)', effectHint: 'Cover cash lands within seconds.' },
        { value: 'DELAYED_COVER', label: 'DELAYED_COVER (Held)', effectHint: 'Beneficiary bank holds credit awaiting NY USD liquidity.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 50000, currency: 'USD', track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Origin Bank', role: 'Debtor Agent', identifier: inputs.senderBic, initialBalance: 100000, currency: 'USD', track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Beneficiary Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, initialBalance: 40000, currency: 'USD', track: 'MAIN' },
    { id: 'nyCorr', name: 'NY USD Corr', role: 'Cover Intermediary', identifier: 'CITIUS33XXX', initialBalance: 500000, currency: 'USD', track: 'COVER' },
  ],
  buildHops: (inputs, options) => {
    const delayed = options.coverTiming === 'DELAYED_COVER';
    const amt = inputs.amount.toFixed(2);
    return [
      {
        hopNumber: 1, id: 'cov-pain001', fromActorId: 'debtor', toActorId: 'dbtrAgt', track: 'MAIN', elapsedTime: 't + 0 s',
        formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'Customer Initiates High-Value USD Wire',
        plainStory: `${inputs.senderName} submits USD ${amt}; Origin Bank chooses the Cover Method.`,
        fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: 'USD', lineage: 'BORN' }, { fieldId: 'rmtInfUstrd', value: inputs.remittanceNote, lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'main-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', track: 'MAIN', elapsedTime: 't + 300 ms',
        formatId: 'pacs.008.001.08', badgeText: 'MAIN: pacs.008', headline: 'Direct Announcement Sent (No Cash Yet)',
        plainStory: 'pacs.008 arrives first with full invoice data; Beneficiary Bank places a hold waiting for NY cover.',
        fromBic: inputs.senderBic, toBic: inputs.receiverBic,
        ledgerDeltas: [{ actorId: 'cdtrAgt', holdDelta: inputs.amount, badgeNote: `Pending +${amt}` }],
        fieldOverrides: [
          { fieldId: 'uetr', value: inputs.uetr, lineage: 'BORN' },
          { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' },
          { fieldId: 'sttlmMtd', value: 'COVE', lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 3, id: 'cover-p009', fromActorId: 'dbtrAgt', toActorId: 'nyCorr', track: 'COVER', elapsedTime: delayed ? 't + 6 hrs' : 't + 900 ms',
        formatId: 'pacs.009.001.08', badgeText: delayed ? 'COVER DELAYED' : 'COVER: pacs.009',
        headline: delayed ? 'Cover Liquidity Delayed at NY Correspondent' : 'Parallel Cover Leg Sent (pacs.009 COV)',
        plainStory: delayed
          ? 'NY liquidity is delayed — Beneficiary Bank holds customer credit until the UETR matches.'
          : 'Actual USD funding moves via NY Correspondent carrying UndrlygCstmrCdtTrf for AML screening.',
        isException: delayed, fromBic: inputs.senderBic, toBic: 'CITIUS33XXX',
        ledgerDeltas: [{ actorId: 'debtor', settledDelta: -inputs.amount, badgeNote: `-${amt}` }],
        fieldOverrides: [
          { fieldId: 'uetr', value: inputs.uetr, lineage: 'CARRIED', fromLabel: 'pacs.008 UETR' },
          { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' },
          { fieldId: 'undrlygDbtrNm', value: inputs.senderName, forceActive: true, lineage: 'CARRIED' },
          { fieldId: 'undrlygCdtrNm', value: inputs.receiverName, forceActive: true, lineage: 'CARRIED' },
        ],
      },
      {
        hopNumber: 4, id: 'cover-settle', fromActorId: 'nyCorr', toActorId: 'cdtrAgt', track: 'COVER', elapsedTime: delayed ? 't + 18 hrs' : 't + 2.1 s',
        formatId: 'camt.054.001.08', badgeText: 'camt.054 Match', headline: 'UETR Matched — Funds Released',
        plainStory: 'Cover arrives and matches the waiting pacs.008 UETR; pending hold becomes settled cash.',
        ledgerDeltas: [{ actorId: 'cdtrAgt', holdDelta: -inputs.amount, settledDelta: inputs.amount, badgeNote: `Settled +${amt}` }],
        fieldOverrides: [{ fieldId: 'uetr', value: inputs.uetr, forceActive: true, lineage: 'CARRIED' }, { fieldId: 'ntryAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }],
      },
    ];
  },
};
