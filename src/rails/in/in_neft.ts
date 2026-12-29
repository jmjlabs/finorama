import type { RailDefinition } from '../../types/rails';
import type { TransactionHop } from '../../types/simulator';

export const IN_RBI_NEFT: RailDefinition = {
  railId: 'IN_RBI_NEFT',
  name: 'RBI National Electronic Funds Transfer (NEFT)',
  shortLabel: 'NEFT',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'Reserve Bank of India (SFMS)',
  settlementModel: '24x7x365 Half-Hourly Deferred Net Settlement (48 Batches/Day)',
  rulebookVersion: 'RBI SFMS IFN 298 (N06 / N02 / N04 / N07 / N10)',
  speedBadge: '30m DNS Batch',
  syntaxBadge: 'SFMS IFN 298',
  supportedArchetypes: ['INSTANT_PUSH', 'BATCH_ACH', 'POST_PAYMENT_EXCEPTION', 'HIGH_VALUE_RTGS'],
  supportedScenarioNumbers: [1, 2, 7, 8, 11],
  scenarioTitleOverrides: {
    1: 'NEFT Transfer Across 30-Min RBI Batch',
    2: 'Corporate Bulk Salary NEFT Run',
  },
  defaultCurrency: 'INR',
  accountIdLabel: '11-Char IFSC + Account',
  csmActorOverride: { name: 'RBI NEFT Center', role: 'SFMS Batch Hub', identifier: 'RBISINBBNEFT' },
  featuresBrought: [
    { badge: '48 Batches / Day', title: 'Half-Hourly DNS', explanation: 'Every transfer queues for the next 30-minute net settlement slot.' },
    { badge: 'No Min / ₹0 Fee', title: 'Accessible Retail Rail', explanation: 'No minimum amount floor and ₹0 online retail customer charge.' },
    { badge: 'B+2h Return / N10', title: 'Positive Confirmation', explanation: 'Destination bank sends N10 SMS alert proof or N07 return within B+2 hrs.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.008 → SFMS N06/N02/N04', detail: 'Uses RBI SFMS IFN 298 block tags {A:...}{4:...:2020:... -}.' },
    { changeType: 'FIELD_LOCKED', target: 'Ccy = INR', detail: 'NEFT settles strictly in Indian Rupees.' },
    { changeType: 'ENVELOPE_CHANGE', target: '30m DNS Wait Gate', detail: 'Beneficiary credit unlocks only after RBI issues N04 batch settlement.' },
  ],
  transformFlow: ({ inputs, actors, hops }) => {
    const amtComma = inputs.amount.toFixed(2).replace('.', ',');
    const isReturn = hops.some((h) => h.formatId === 'pacs.004.001.09' || h.isException);
    const hasActor = (id: string) => actors.some((a) => a.id === id);
    const fromA = hasActor('dbtrAgt') ? 'dbtrAgt' : actors[0]?.id ?? 'debtor';
    const csm = hasActor('clearing') ? 'clearing' : hasActor('cdtrAgt') ? 'cdtrAgt' : actors[actors.length - 1]?.id ?? fromA;
    const toA = hasActor('cdtrAgt') ? 'cdtrAgt' : actors[actors.length - 1]?.id ?? fromA;

    const neftHops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'neft-n06', fromActorId: fromA, toActorId: csm, elapsedTime: 't + 0 s',
        formatId: 'sfms.ifn298.n06', badgeText: 'SFMS N06', headline: 'Outward NEFT Request Queued (N06)',
        plainStory: `Originating bank packs INR ${inputs.amount.toFixed(2)} into an SFMS N06 request (up to 10 items) and waits for the next 30-min batch.`,
        fromBic: 'HDFC0000123', toBic: 'RBISINBBNEFT',
        fieldOverrides: [
          { fieldId: 'f4038', value: amtComma, lineage: 'BORN' },
          { fieldId: 'f6091', value: inputs.senderName.toUpperCase(), lineage: 'BORN' },
          { fieldId: 'f6081', value: inputs.receiverName.toUpperCase(), lineage: 'BORN' },
          { fieldId: 'f5518', value: '1030', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 2, id: 'neft-n02', fromActorId: csm, toActorId: toA, elapsedTime: 't + 18 min',
        formatId: 'sfms.ifn298.n02', badgeText: 'SFMS N02', headline: 'RBI Inward Credit List (N02)',
        plainStory: 'RBI NEFT Center forwards the batched inward credits to the destination bank gateway.',
        fromBic: 'RBISINBBNEFT', toBic: 'ICIC0000456',
        fieldOverrides: [{ fieldId: 'f4038', value: amtComma, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 3, id: 'neft-n04', fromActorId: csm, toActorId: toA, elapsedTime: 't + 30 min',
        formatId: 'sfms.ifn298.n04', badgeText: 'SFMS N04 DNS', headline: 'Half-Hourly Batch Settled (N04)',
        plainStory: 'RBI finalizes the 10:30 Deferred Net Settlement batch, unlocking beneficiary credit.',
        fromBic: 'RBISINBBNEFT', toBic: 'ICIC0000456',
        fieldOverrides: [{ fieldId: 'f4038', value: amtComma, lineage: 'CARRIED' }],
      },
      isReturn
        ? {
            hopNumber: 4, id: 'neft-n07', fromActorId: toA, toActorId: fromA, elapsedTime: 't + 2 hrs',
            formatId: 'sfms.ifn298.n07', badgeText: 'SFMS N07 Return', headline: 'NEFT Return Within B+2 Hours (N07)',
            plainStory: 'Beneficiary account could not be credited; destination bank returns funds via SFMS N07.',
            isException: true, fromBic: 'ICIC0000456', toBic: 'HDFC0000123',
            fieldOverrides: [{ fieldId: 'f4038', value: amtComma, lineage: 'CARRIED' }],
          }
        : {
            hopNumber: 4, id: 'neft-n10', fromActorId: toA, toActorId: fromA, elapsedTime: 't + 31 min',
            formatId: 'sfms.ifn298.n10', badgeText: 'SFMS N10 Ack', headline: 'Positive Credit Confirmation (N10)',
            plainStory: 'Destination bank confirms credit back to remitter bank so the customer receives SMS/email confirmation.',
            fromBic: 'ICIC0000456', toBic: 'HDFC0000123',
            fieldOverrides: [{ fieldId: 'f4038', value: amtComma, lineage: 'CARRIED' }],
          },
    ];

    return { actors, hops: neftHops };
  },
};
