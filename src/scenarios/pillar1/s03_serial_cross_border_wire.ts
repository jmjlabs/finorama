import type { ScenarioDefinition } from '../../types/simulator';

export const s03SerialCrossBorder: ScenarioDefinition = {
  number: 3,
  slug: '03-serial-cross-border-wire',
  pillar: 'I',
  title: 'Cross-Border Serial Wire (Correspondent Hops, FX & Fee Slicing)',
  shortStory: 'Follow a serial wire across Nostro/Vostro hops and toggle chargeBearer plus fxEnabled to watch fee slicing and FX conversion live.',
  ahaConcept: 'Why $10,000 sent often lands as $9,975 as Nostro/Vostro hops deduct handling fees along a serial chain.',
  protocolsUsed: ['pain.001', 'pacs.008', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'DE89370400440532013000', senderBic: 'DEUTDEFFXXX',
    receiverName: 'Acme Imports Inc', receiverAccount: 'US123456789012', receiverBic: 'BOFAUS3NXXX',
    amount: 10000, currency: 'EUR', targetCurrency: 'USD', fxRate: 1.08,
    remittanceNote: 'Equipment Deposit', executionDate: '2026-12-29',
    uetr: '33333333-7b6f-4491-a06f-b548d5a70003', endToEndId: 'E2E-FX-3001',
  },
  controls: [
    {
      id: 'chargeBearer', label: 'Charge Bearer', type: 'select', defaultValue: 'SHAR',
      options: [
        { value: 'SHAR', label: 'SHAR ($25 shaved)', effectHint: 'Intermediary deducts $25 from IntrBkSttlmAmt.' },
        { value: 'DEBT', label: 'DEBT / OUR (Full)', effectHint: 'Sender pays fee separately; full principal delivered.' },
        { value: 'CRED', label: 'CRED / BEN', effectHint: 'Receiver absorbs $25 deduction.' },
      ],
    },
    { id: 'fxEnabled', label: 'FX Conversion (EUR->USD)', type: 'toggle', defaultValue: 'true' },
  ],
  buildActors: (inputs, options) => {
    const fxOn = options.fxEnabled !== 'false';
    const srcCcy = fxOn ? 'EUR' : 'USD';
    return [
      { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 25000, currency: srcCcy, track: 'MAIN' },
      { id: 'dbtrAgt', name: 'Origin Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
      { id: 'interm', name: 'US Correspondent', role: 'Intermediary', identifier: 'CITIUS33XXX', initialBalance: 0, currency: 'USD', track: 'MAIN' },
      { id: 'cdtrAgt', name: 'Beneficiary Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, track: 'MAIN' },
      { id: 'creditor', name: inputs.receiverName, role: 'Creditor', identifier: inputs.receiverAccount, initialBalance: 5000, currency: 'USD', track: 'MAIN' },
    ];
  },
  buildHops: (inputs, options) => {
    const chrgBr = options.chargeBearer ?? 'SHAR';
    const fxOn = options.fxEnabled !== 'false';
    const srcCcy = fxOn ? 'EUR' : 'USD';
    const convertedUsd = fxOn ? inputs.amount * inputs.fxRate : inputs.amount;
    const fee = chrgBr === 'DEBT' ? 0 : 25;
    const finalUsd = Math.max(0, convertedUsd - fee);
    const senderDebit = chrgBr === 'DEBT' ? inputs.amount + 25 : inputs.amount;

    return [
      {
        hopNumber: 1, id: 'p001-fx', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s',
        formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: `Sender Submits ${srcCcy} Wire`,
        plainStory: `${inputs.senderName} instructs ${srcCcy} ${inputs.amount.toFixed(2)} with Charge Bearer ${chrgBr}.`,
        fieldOverrides: [
          { fieldId: 'instdAmt', value: inputs.amount.toFixed(2), attrValue: srcCcy, lineage: 'BORN' },
          { fieldId: 'dbtrTwnNm', value: 'Frankfurt', forceActive: true, lineage: 'BORN' },
          { fieldId: 'dbtrCtry', value: 'DE', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 2, id: 'p008-leg1', fromActorId: 'dbtrAgt', toActorId: 'interm', elapsedTime: 't + 1.4 s',
        formatId: 'pacs.008.001.08', badgeText: 'pacs.008 (Leg 1)', headline: 'Origin Bank -> US Correspondent',
        plainStory: fxOn
          ? `Converted at XchgRate ${inputs.fxRate} to USD ${convertedUsd.toFixed(2)}.`
          : `Straight USD wire of USD ${convertedUsd.toFixed(2)} (FX disabled).`,
        fromBic: inputs.senderBic, toBic: 'CITIUS33XXX',
        ledgerDeltas: [{ actorId: 'debtor', settledDelta: -senderDebit, badgeNote: `-${srcCcy} ${senderDebit.toFixed(2)}` }],
        fieldOverrides: [
          { fieldId: 'intrBkSttlmAmt', value: convertedUsd.toFixed(2), attrValue: 'USD', lineage: 'TRANSFORMED', transformationNote: fxOn ? `EUR->USD @ ${inputs.fxRate}` : 'No FX conversion' },
          { fieldId: 'chrgBr', value: chrgBr, lineage: 'BORN' },
          { fieldId: 'dbtrTwnNm', value: 'Frankfurt', forceActive: true, lineage: 'CARRIED' },
          { fieldId: 'dbtrCtry', value: 'DE', forceActive: true, lineage: 'CARRIED' },
        ],
      },
      {
        hopNumber: 3, id: 'p008-leg2', fromActorId: 'interm', toActorId: 'cdtrAgt', elapsedTime: 't + 5.1 s',
        formatId: 'pacs.008.001.08', badgeText: fee ? 'pacs.008 (-$25)' : 'pacs.008 (Full)', headline: 'US Correspondent -> Beneficiary Bank',
        plainStory: fee
          ? `Handling fee of $25 shaved from IntrBkSttlmAmt (${chrgBr}): USD ${finalUsd.toFixed(2)} forwarded.`
          : `DEBT/OUR delivers full principal USD ${finalUsd.toFixed(2)}; fee billed separately.`,
        fromBic: 'CITIUS33XXX', toBic: inputs.receiverBic,
        ledgerDeltas: fee ? [{ actorId: 'interm', settledDelta: fee, badgeNote: `Fee +$${fee}` }] : undefined,
        fieldOverrides: [
          { fieldId: 'intrBkSttlmAmt', value: finalUsd.toFixed(2), attrValue: 'USD', lineage: 'TRANSFORMED', transformationNote: `Fee $${fee} (${chrgBr})` },
          { fieldId: 'chrgBr', value: chrgBr, lineage: 'CARRIED' },
        ],
      },
      {
        hopNumber: 4, id: 'camt054-fx', fromActorId: 'cdtrAgt', toActorId: 'creditor', elapsedTime: 't + 6.4 s',
        formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Beneficiary Credited',
        plainStory: `${inputs.receiverName} receives USD ${finalUsd.toFixed(2)}.`,
        ledgerDeltas: [{ actorId: 'creditor', settledDelta: finalUsd, badgeNote: `+USD ${finalUsd.toFixed(2)}` }],
        fieldOverrides: [{ fieldId: 'ntryAmt', value: finalUsd.toFixed(2), attrValue: 'USD', lineage: 'CARRIED' }],
      },
    ];
  },
};
