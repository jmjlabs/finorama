import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

function toMinorUnits12(amount: number): string {
  return String(Math.round(amount * 100)).padStart(12, '0');
}

export const s27ContactlessCard: ScenarioDefinition = {
  number: 27,
  slug: '27-contactless-card-tap-clearing',
  pillar: 'II',
  title: 'Contactless POS Tap & End-of-Day Batch Clearing (Dual-Message)',
  shortStory: 'Trace a card tap through POS, acquirer, real-time authorization hold, optional decline/void, and overnight batch clearing.',
  ahaConcept: 'A card tap only places an instant hold (0100/0110); actual money capture happens hours later in clearing (0220).',
  protocolsUsed: ['casp.001', 'caaa.001', 'caaa.002', 'MTI 0100', 'MTI 0110', 'MTI 0220', 'MTI 0400', 'cain.001', 'cain.002', 'cain.003', 'caad.001'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: '411111******1111', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Blue Bottle Coffee', receiverAccount: 'ROASTERYLON0001', receiverBic: 'ACQRGB22XXX',
    amount: 48.5, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'Coffee & pastries', executionDate: '2026-12-29',
    uetr: '550e8400-e29b-41d4-a716-446655440027', endToEndId: '636410004821',
  },
  controls: [
    {
      id: 'wireView', label: 'Wire Format', type: 'select', defaultValue: 'ISO8583_BITMAP',
      options: [
        { value: 'ISO8583_BITMAP', label: 'ISO 8583 Bitmaps', effectHint: 'Classic 0100/0110/0220/0400 wire format.' },
        { value: 'ISO20022_CARD_XML', label: 'ISO 20022 Card XML', effectHint: 'Modern cain.001/002/003 & caad.001 XML.' },
      ],
    },
    {
      id: 'outcome', label: 'Outcome', type: 'select', defaultValue: 'APPROVED_00',
      options: [
        { value: 'APPROVED_00', label: 'Approved (00) + EOD Capture', effectHint: 'Hold placed then settled overnight.' },
        { value: 'DECLINED_51', label: 'Declined (51) Insufficient Funds', effectHint: 'Declined with zero hold.' },
        { value: 'CASHIER_VOID_0400', label: 'Cashier Void (0400)', effectHint: 'DE 90 expands bitmap to 128-bit and releases hold.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'pos', name: 'POS Terminal', role: 'Card Reader', identifier: 'POS00412', track: 'MAIN' },
    { id: 'acquirer', name: 'Acquirer Bank', role: 'Merchant Bank', identifier: inputs.receiverBic, initialBalance: 12000, currency: inputs.currency, track: 'MAIN' },
    { id: 'scheme', name: 'Card Network', role: 'Visa / MC Switch', identifier: 'VISASWITCH', track: 'MAIN' },
    { id: 'issuer', name: 'Issuer Bank', role: 'Cardholder Bank', identifier: inputs.senderBic, initialBalance: 650, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const isIso20022 = (options.wireView ?? 'ISO8583_BITMAP') === 'ISO20022_CARD_XML';
    const outcome = options.outcome ?? 'APPROVED_00';
    const isDecline = outcome === 'DECLINED_51';
    const isVoid = outcome === 'CASHIER_VOID_0400';
    const amtDec = inputs.amount.toFixed(2);
    const amt12 = toMinorUnits12(inputs.amount);
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'casp001', fromActorId: 'pos', toActorId: 'pos', elapsedTime: 't + 20 ms',
        formatId: 'casp.001.001.04', badgeText: 'casp.001', headline: 'Sale to POI Tap Request',
        plainStory: `Cash register prompts the reader to collect ${inputs.currency} ${amtDec}.`,
        fieldOverrides: [{ fieldId: 'amt', value: amtDec, lineage: 'BORN' }, { fieldId: 'ccy', value: inputs.currency, lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'caaa001', fromActorId: 'pos', toActorId: 'acquirer', elapsedTime: 't + 80 ms',
        formatId: 'caaa.001.001.09', badgeText: 'caaa.001', headline: 'Terminal to Acquirer Auth Request',
        plainStory: 'Contactless tap payload sent from terminal to merchant acquirer.',
        fieldOverrides: [{ fieldId: 'amt', value: amtDec, lineage: 'CARRIED' }, { fieldId: 'ccy', value: inputs.currency, lineage: 'CARRIED' }],
      },
    ];

    if (isIso20022) {
      hops.push(
        {
          hopNumber: 3, id: 'cain001', fromActorId: 'acquirer', toActorId: 'issuer', elapsedTime: 't + 240 ms',
          formatId: 'cain.001.001.03', badgeText: 'cain.001', headline: 'ISO 20022 Auth Request',
          plainStory: 'Acquirer forwards readable XML with decimal amount to Issuer.',
          fromBic: inputs.receiverBic, toBic: inputs.senderBic,
          fieldOverrides: [{ fieldId: 'amt', value: amtDec, lineage: 'CARRIED' }, { fieldId: 'ccy', value: inputs.currency, lineage: 'CARRIED' }],
        },
        {
          hopNumber: 4, id: 'cain002', fromActorId: 'issuer', toActorId: 'acquirer', elapsedTime: 't + 460 ms',
          formatId: 'cain.002.001.03', badgeText: isDecline ? 'cain.002 DECL' : 'cain.002 APPR',
          headline: isDecline ? 'Issuer Declines (0051)' : 'Issuer Approves & Places Hold',
          plainStory: isDecline ? 'Insufficient funds; zero hold placed.' : 'Hold reserved on cardholder account.',
          isException: isDecline, fromBic: inputs.senderBic, toBic: inputs.receiverBic,
          ledgerDeltas: isDecline ? undefined : [{ actorId: 'issuer', holdDelta: -inputs.amount, badgeNote: `Hold -${amtDec}` }],
          fieldOverrides: [{ fieldId: 'rspn', value: isDecline ? 'DECL' : 'APPR', lineage: 'BORN' }, { fieldId: 'rsn', value: isDecline ? '0051' : '0000', lineage: 'BORN' }, { fieldId: 'amt', value: amtDec, lineage: 'CARRIED' }],
        }
      );
    } else {
      hops.push(
        {
          hopNumber: 3, id: 'iso-0100', fromActorId: 'acquirer', toActorId: 'scheme', elapsedTime: 't + 240 ms',
          formatId: 'iso8583.0100', badgeText: 'ISO 8583 0100', headline: 'Authorization Request (0100)',
          plainStory: `Classic ISO 8583 bitmap carries ${amt12} in minor units.`,
          fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'TRANSFORMED', fromLabel: 'caaa.001 TtlAmt' }, { fieldId: 'de22', value: '071', lineage: 'BORN' }, { fieldId: 'de37', value: inputs.endToEndId, lineage: 'BORN' }],
        },
        {
          hopNumber: 4, id: 'iso-0110', fromActorId: 'issuer', toActorId: 'acquirer', elapsedTime: 't + 460 ms',
          formatId: 'iso8583.0110', badgeText: isDecline ? '0110 DE39=51' : '0110 DE39=00',
          headline: isDecline ? 'Declined: DE 39 = 51' : 'Approved: DE 39 = 00',
          plainStory: isDecline ? 'Insufficient funds; no hold placed.' : 'Temporary hold placed on cardholder balance.',
          isException: isDecline,
          ledgerDeltas: isDecline ? undefined : [{ actorId: 'issuer', holdDelta: -inputs.amount, badgeNote: `Hold -${amtDec}` }],
          fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'CARRIED' }, { fieldId: 'de39', value: isDecline ? '51' : '00', lineage: 'BORN' }, { fieldId: 'de38', value: isDecline ? '000000' : 'A82910', lineage: 'BORN' }],
        }
      );
    }

    hops.push({
      hopNumber: 5, id: 'caaa002', fromActorId: 'acquirer', toActorId: 'pos', elapsedTime: 't + 540 ms',
      formatId: 'caaa.002.001.09', badgeText: isDecline ? 'caaa.002 DECL' : 'caaa.002 APPR',
      headline: isDecline ? 'Terminal Displays DECLINED' : 'Terminal Displays APPROVED',
      plainStory: isDecline ? 'Shopper asked to try another card.' : 'Receipt prints with approval code A82910.',
      isException: isDecline,
      fieldOverrides: [{ fieldId: 'rspn', value: isDecline ? 'DECL' : 'APPR', lineage: 'CARRIED' }, { fieldId: 'rspnRsn', value: isDecline ? '0051' : '0000', lineage: 'CARRIED' }, { fieldId: 'amt', value: amtDec, lineage: 'CARRIED' }],
    });

    if (isDecline) return hops;

    if (isVoid) {
      hops.push({
        hopNumber: 6, id: 'iso-0400', fromActorId: 'acquirer', toActorId: 'issuer', elapsedTime: 't + 45 s',
        formatId: 'iso8583.0400', badgeText: 'ISO 8583 0400', headline: 'Cashier Void Reversal (128-bit Bitmap!)',
        plainStory: 'DE 90 sets Bit 1 = 1, expanding bitmap to 128 bits and releasing the hold.',
        isException: true,
        ledgerDeltas: [{ actorId: 'issuer', holdDelta: inputs.amount, badgeNote: `Hold Released +${amtDec}` }],
        fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'CARRIED' }, { fieldId: 'de90', value: '01000048211229101500400123', forceActive: true, lineage: 'BORN' }],
      });
      return hops;
    }

    if (isIso20022) {
      hops.push(
        {
          hopNumber: 6, id: 'caad001', fromActorId: 'acquirer', toActorId: 'scheme', elapsedTime: 't + 14 hrs',
          formatId: 'caad.001.001.03', badgeText: 'caad.001', headline: 'Batch Settlement Opened',
          plainStory: 'Merchant submits overnight batch file.',
          fromBic: inputs.receiverBic, toBic: 'VISASWITCH',
          fieldOverrides: [{ fieldId: 'ttlAmt', value: amtDec, lineage: 'CARRIED' }, { fieldId: 'ccy', value: inputs.currency, lineage: 'CARRIED' }],
        },
        {
          hopNumber: 7, id: 'cain003', fromActorId: 'scheme', toActorId: 'issuer', elapsedTime: 't + 14.1 hrs',
          formatId: 'cain.003.001.03', badgeText: 'cain.003', headline: 'Financial Capture Settled',
          plainStory: 'Hold converts into final settled debit on cardholder account.',
          fromBic: 'VISASWITCH', toBic: inputs.senderBic,
          ledgerDeltas: [
            { actorId: 'issuer', holdDelta: inputs.amount, settledDelta: -inputs.amount, badgeNote: `Settled -${amtDec}` },
            { actorId: 'acquirer', settledDelta: inputs.amount, badgeNote: `+${amtDec}` },
          ],
          fieldOverrides: [{ fieldId: 'amt', value: amtDec, lineage: 'CARRIED' }, { fieldId: 'ccy', value: inputs.currency, lineage: 'CARRIED' }],
        }
      );
    } else {
      hops.push({
        hopNumber: 6, id: 'iso-0220', fromActorId: 'acquirer', toActorId: 'issuer', elapsedTime: 't + 14 hrs',
        formatId: 'iso8583.0220', badgeText: 'ISO 8583 0220', headline: 'Overnight Clearing Capture (0220)',
        plainStory: 'Hours later, batch capture (0220) converts the hold into a settled debit.',
        ledgerDeltas: [
          { actorId: 'issuer', holdDelta: inputs.amount, settledDelta: -inputs.amount, badgeNote: `Settled -${amtDec}` },
          { actorId: 'acquirer', settledDelta: inputs.amount, badgeNote: `+${amtDec}` },
        ],
        fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'CARRIED' }, { fieldId: 'de38', value: 'A82910', lineage: 'CARRIED' }],
      });
    }
    return hops;
  },
};
