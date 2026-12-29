import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

const cents12 = (amt: number) => String(Math.round(amt * 100)).padStart(12, '0');

export const s28HotelPreauth: ScenarioDefinition = {
  number: 28, slug: '28-hotel-preauth-incremental', pillar: 'II',
  title: 'Hotel Check-In Pre-Auth, Room-Service Incremental Hold & Folio Capture',
  shortStory: 'Check in with a $300 hold, add a $100 incremental room-service hold, and settle $365 (releasing $35) with cain.025/026 folio addendum.',
  ahaConcept: 'How hotels and gas pumps adjust card holds mid-stay without swiping your card twice.',
  protocolsUsed: ['MTI 0100', 'MTI 0220', 'cain.001', 'cain.003', 'cain.025', 'cain.026'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Grand Hotel', amount: 300, currency: 'USD', uetr: '28-hotel', endToEndId: '636410002801' },
  controls: [
    { id: 'finalBill', label: 'Final Bill', type: 'select', defaultValue: 'UNDER_HOLD_365', options: [{ value: 'UNDER_HOLD_365', label: 'UNDER_HOLD_365 (Release $35)', effectHint: 'Final checkout $365 releases $35.' }, { value: 'NO_SHOW_PENALTY', label: 'NO_SHOW_PENALTY ($180)', effectHint: 'Captures 1-night no-show fee.' }] },
    { id: 'wireView', label: 'Wire View', type: 'select', defaultValue: 'ISO8583', options: [{ value: 'ISO8583', label: 'ISO 8583', effectHint: '0100/0220 bitmaps.' }, { value: 'ISO20022', label: 'ISO 20022', effectHint: 'cain.001/003 XML.' }] },
  ],
  buildActors: (i) => [
    { id: 'hotel', name: i.receiverName, role: 'Merchant', identifier: 'HOTELMETR0001', initialBalance: 0, currency: 'USD', track: 'MAIN' },
    { id: 'issuer', name: 'Card Issuer', role: 'Issuer Bank', identifier: i.senderBic, initialBalance: 1000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const xml = o.wireView === 'ISO20022';
    const noShow = o.finalBill === 'NO_SHOW_PENALTY';
    const finalAmt = noShow ? 180 : 365;
    const totalHold = noShow ? 300 : 400;
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'h-init', fromActorId: 'hotel', toActorId: 'issuer', elapsedTime: 'Day 1 15:00', formatId: xml ? 'cain.001.001.03' : 'iso8583.0100', badgeText: xml ? 'cain.001 $300' : '0100 $300 Hold', headline: 'Check-In Pre-Auth Hold ($300)', plainStory: 'Initial deposit reserved without settling.', ledgerDeltas: [{ actorId: 'issuer', holdDelta: -300, badgeNote: 'Hold -$300' }], fieldOverrides: [xml ? { fieldId: 'amt', value: '300.00', lineage: 'BORN' } : { fieldId: 'de4', value: cents12(300), lineage: 'BORN' }] },
    ];
    if (!noShow) hops.push({ hopNumber: 2, id: 'h-inc', fromActorId: 'hotel', toActorId: 'issuer', elapsedTime: 'Day 2 20:15', formatId: xml ? 'cain.001.001.03' : 'iso8583.0100', badgeText: xml ? 'cain.001 +$100' : '0100 +$100 Hold', headline: 'Incremental Room-Service Hold', plainStory: 'Adds $100 hold without re-swiping the guest card.', ledgerDeltas: [{ actorId: 'issuer', holdDelta: -100, badgeNote: 'Hold -$100' }], fieldOverrides: [xml ? { fieldId: 'amt', value: '100.00', lineage: 'BORN' } : { fieldId: 'de4', value: cents12(100), lineage: 'BORN' }] });
    hops.push(
      { hopNumber: hops.length + 1, id: 'h-cap', fromActorId: 'hotel', toActorId: 'issuer', elapsedTime: 'Day 3 11:00', formatId: xml ? 'cain.003.001.03' : 'iso8583.0220', badgeText: xml ? `cain.003 $${finalAmt}` : `0220 $${finalAmt}`, headline: `Final Capture ($${finalAmt})`, plainStory: `Releases unused $${totalHold - finalAmt} hold and settles $${finalAmt}.`, ledgerDeltas: [{ actorId: 'issuer', holdDelta: totalHold, settledDelta: -finalAmt, badgeNote: `Settled -$${finalAmt}` }, { actorId: 'hotel', settledDelta: finalAmt, badgeNote: `+$${finalAmt}` }], fieldOverrides: [xml ? { fieldId: 'amt', value: `${finalAmt}.00`, lineage: 'TRANSFORMED' } : { fieldId: 'de4', value: cents12(finalAmt), lineage: 'TRANSFORMED' }] },
      { hopNumber: hops.length + 1, id: 'h-add', fromActorId: 'hotel', toActorId: 'issuer', elapsedTime: 'Day 3 11:05', formatId: 'cain.025.001.03', badgeText: 'cain.025 Folio', headline: 'Itemized Hotel Folio Addendum', plainStory: 'Sends room rate, taxes, and dining lines.', fieldOverrides: [{ fieldId: 'amt', value: `${finalAmt}.00`, forceActive: true, lineage: 'CARRIED' }] },
      { hopNumber: hops.length + 1, id: 'h-ack', fromActorId: 'issuer', toActorId: 'hotel', elapsedTime: 'Day 3 11:06', formatId: 'cain.026.001.03', badgeText: 'cain.026 Ack', headline: 'Folio Addendum Accepted', plainStory: 'Digital receipt attached to cardholder statement.', fieldOverrides: [] },
    );
    return hops;
  },
};

export const s29PinDebit: ScenarioDefinition = {
  number: 29, slug: '29-single-message-pin-debit', pillar: 'II',
  title: 'Single-Message PIN Debit Purchase (0200/0210)',
  shortStory: 'Authorize and debit a checking account in ONE shot using encrypted PIN block DE 52.',
  ahaConcept: 'Unlike dual-message credit cards, single-message PIN debit authorizes and debits your checking account in one shot.',
  protocolsUsed: ['caaa.001', 'MTI 0200', 'MTI 0210', 'cain.003', 'cain.004'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Corner Grocery', amount: 62.4, currency: 'USD', uetr: '29-pin', endToEndId: '636410002901' },
  controls: [{ id: 'pinCheck', label: 'PIN Check', type: 'select', defaultValue: 'VALID_PIN_00', options: [{ value: 'VALID_PIN_00', label: 'VALID_PIN_00 (Instant Debit)', effectHint: 'Debits checking immediately.' }, { value: 'WRONG_PIN_55', label: 'WRONG_PIN_55 (Declined)', effectHint: 'HSM rejects PIN; zero debit.' }] }],
  buildActors: (i) => [
    { id: 'pos', name: 'POS PIN Pad', role: 'Terminal', identifier: 'POS00912', track: 'MAIN' },
    { id: 'issuer', name: 'Debit Issuer HSM', role: 'Issuer Bank', identifier: i.senderBic, initialBalance: 500, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const bad = o.pinCheck === 'WRONG_PIN_55';
    const amt12 = cents12(i.amount);
    return [
      { hopNumber: 1, id: 'pd-caaa', fromActorId: 'pos', toActorId: 'issuer', elapsedTime: 't + 40 ms', formatId: 'caaa.001.001.09', badgeText: 'caaa.001 PIN', headline: 'Encrypted PIN Captured', plainStory: 'Reader encrypts 4-digit PIN inside tamper-resistant hardware.', fieldOverrides: [{ fieldId: 'amt', value: i.amount.toFixed(2), lineage: 'BORN' }] },
      { hopNumber: 2, id: 'pd-0200', fromActorId: 'pos', toActorId: 'issuer', elapsedTime: 't + 140 ms', formatId: 'iso8583.0200', badgeText: '0200 DE52', headline: 'Single-Message Debit (0200)', plainStory: 'Carries DE 52 PIN block for immediate debit (no EOD 0220).', fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'BORN' }, { fieldId: 'de52', value: 'F1A2B3C4D5E60718', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 3, id: 'pd-0210', fromActorId: 'issuer', toActorId: 'pos', elapsedTime: 't + 320 ms', formatId: 'iso8583.0210', badgeText: bad ? '0210 DE39=55' : '0210 DE39=00', headline: bad ? 'Invalid PIN (Code 55)' : 'Approved & Debited Immediately', plainStory: bad ? 'HSM rejected PIN; balance untouched.' : 'Checking account settled immediately in one shot.', isException: bad, ledgerDeltas: bad ? undefined : [{ actorId: 'issuer', settledDelta: -i.amount, badgeNote: `-$${i.amount.toFixed(2)}` }], fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'CARRIED' }, { fieldId: 'de39', value: bad ? '55' : '00', lineage: 'BORN' }] },
    ];
  },
};

export const s30NetworkStip: ScenarioDefinition = {
  number: 30, slug: '30-network-stip-stand-in', pillar: 'II',
  title: 'Network Stand-In Processing (STIP) During Issuer Bank Outage',
  shortStory: 'Issuer mainframe is unreachable: scheme STIP approves small $35 taps and queues 0120/0130 advice, or declines $2,500 with DE39=91.',
  ahaConcept: 'Why your $35 coffee tap still approves in 200 ms even when your bank mainframe briefly reboots.',
  protocolsUsed: ['MTI 0100', 'MTI 0110', 'MTI 0120', 'MTI 0130'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Metro Cafe', amount: 35, currency: 'USD', uetr: '30-stip', endToEndId: '636410003001' },
  controls: [{ id: 'purchaseSize', label: 'Purchase Size', type: 'select', defaultValue: 'UNDER_STIP_LIMIT_35', options: [{ value: 'UNDER_STIP_LIMIT_35', label: 'UNDER_STIP_LIMIT_35 (STIP OK)', effectHint: 'Scheme approves on issuer behalf.' }, { value: 'HIGH_VALUE_2500', label: 'HIGH_VALUE_2500 (DE39=91)', effectHint: 'Exceeds STIP floor; Issuer Inoperative.' }] }],
  buildActors: () => [
    { id: 'pos', name: 'POS Terminal', role: 'Merchant', identifier: 'POS00301', track: 'MAIN' },
    { id: 'scheme', name: 'Card Scheme STIP', role: 'Stand-In Engine', identifier: 'VISASTIP', track: 'MAIN' },
    { id: 'issuer', name: 'Issuer (Offline)', role: 'Rebooting', identifier: 'ISSUOFFL', initialBalance: 600, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const high = o.purchaseSize === 'HIGH_VALUE_2500';
    const amt = high ? 2500 : 35;
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'st-0100', fromActorId: 'pos', toActorId: 'scheme', elapsedTime: 't + 80 ms', formatId: 'iso8583.0100', badgeText: '0100', headline: `Auth Request ($${amt})`, plainStory: 'Issuer link times out; scheme activates STIP.', fieldOverrides: [{ fieldId: 'de4', value: cents12(amt), lineage: 'BORN' }] },
      { hopNumber: 2, id: 'st-0110', fromActorId: 'scheme', toActorId: 'pos', elapsedTime: 't + 200 ms', formatId: 'iso8583.0110', badgeText: high ? '0110 DE39=91' : '0110 STIP=00', headline: high ? 'Exceeds STIP Floor (Code 91)' : 'STIP Approved on Bank Behalf', plainStory: high ? 'Too risky without live issuer balance; declined 91 (Issuer Inoperative).' : 'Below $100 floor; cardholder buys coffee smoothly.', isException: high, ledgerDeltas: high ? undefined : [{ actorId: 'issuer', holdDelta: -amt, badgeNote: `STIP -$${amt}` }], fieldOverrides: [{ fieldId: 'de4', value: cents12(amt), lineage: 'CARRIED' }, { fieldId: 'de39', value: high ? '91' : '00', lineage: 'BORN' }] },
    ];
    if (!high) {
      hops.push(
        { hopNumber: 3, id: 'st-0120', fromActorId: 'scheme', toActorId: 'issuer', elapsedTime: 't + 4 min', formatId: 'iso8583.0120', badgeText: '0120 Advice', headline: 'Queued Auth Advice Delivered', plainStory: 'Once issuer returns online, scheme forwards 0120.', fieldOverrides: [{ fieldId: 'de4', value: cents12(amt), lineage: 'CARRIED' }] },
        { hopNumber: 4, id: 'st-0130', fromActorId: 'issuer', toActorId: 'scheme', elapsedTime: 't + 4 min 1s', formatId: 'iso8583.0130', badgeText: '0130 Ack', headline: 'Issuer Books STIP Hold', plainStory: 'Issuer acknowledges and syncs ledger.', fieldOverrides: [{ fieldId: 'de39', value: '00', lineage: 'BORN' }] },
      );
    }
    return hops;
  },
};

export const s31TimeoutReversal: ScenarioDefinition = {
  number: 31, slug: '31-timeout-auto-reversal-void', pillar: 'II',
  title: 'Cellular Timeout Auto-Reversal & Cashier Void (0400/0420)',
  shortStory: 'When a wireless card reader loses signal mid-tap, automatic 0420/cain.005 reversal releases the orphan $80 hold.',
  ahaConcept: 'How card switches automatically undo orphan holds when a wireless terminal drops connection mid-tap.',
  protocolsUsed: ['MTI 0100', 'caaa.005', 'MTI 0420', 'MTI 0430', 'MTI 0400', 'cain.005', 'cain.006'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Food Truck', amount: 80, currency: 'USD', uetr: '31-rev', endToEndId: '636410003101' },
  controls: [{ id: 'reversalTrigger', label: 'Trigger', type: 'select', defaultValue: 'NETWORK_TIMEOUT_0420', options: [{ value: 'NETWORK_TIMEOUT_0420', label: 'NETWORK_TIMEOUT_0420', effectHint: 'Wireless terminal drop auto-reversal.' }, { value: 'CUSTOMER_CHANGE_MIND_0400', label: 'CUSTOMER_CHANGE_MIND_0400', effectHint: 'Cashier manual void.' }] }],
  buildActors: (i) => [
    { id: 'pos', name: i.receiverName, role: 'Wireless POS', identifier: 'POS00311', track: 'MAIN' },
    { id: 'issuer', name: 'Issuer Bank', role: 'Issuer', identifier: i.senderBic, initialBalance: 400, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const manual = o.reversalTrigger === 'CUSTOMER_CHANGE_MIND_0400';
    const amt12 = cents12(i.amount);
    return [
      { hopNumber: 1, id: 'tr-0100', fromActorId: 'pos', toActorId: 'issuer', elapsedTime: 't + 0 s', formatId: 'iso8583.0100', badgeText: '0100', headline: 'Orphan $80 Hold Placed', plainStory: manual ? 'Card approved before shopper changed mind.' : 'Issuer approved, but response dropped over cellular.', ledgerDeltas: [{ actorId: 'issuer', holdDelta: -i.amount, badgeNote: `Hold -$${i.amount}` }], fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'tr-caaa5', fromActorId: 'pos', toActorId: 'pos', elapsedTime: 't + 15 s', formatId: 'caaa.005.001.09', badgeText: 'caaa.005', headline: 'Terminal Triggers Reversal', plainStory: manual ? 'Cashier taps Void.' : 'POS timeout watchdog fires auto-reversal.', isException: true, fieldOverrides: [{ fieldId: 'amt', value: i.amount.toFixed(2), forceActive: true, lineage: 'CARRIED' }] },
      { hopNumber: 3, id: 'tr-04xx', fromActorId: 'pos', toActorId: 'issuer', elapsedTime: 't + 16 s', formatId: manual ? 'iso8583.0400' : 'iso8583.0420', badgeText: manual ? '0400 Void' : '0420 Auto-Rev', headline: '128-Bit Reversal Sent (DE 90)', plainStory: 'DE 90 expands bitmap to 128 bits citing the original 0100.', isException: true, fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'CARRIED' }, { fieldId: 'de90', value: '01000051201229101500400123', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 4, id: 'tr-0430', fromActorId: 'issuer', toActorId: 'pos', elapsedTime: 't + 16.4 s', formatId: 'iso8583.0430', badgeText: '0430 OK', headline: 'Hold Released Immediately', plainStory: 'Full $80 restored to customer available balance.', ledgerDeltas: [{ actorId: 'issuer', holdDelta: i.amount, badgeNote: 'Hold Released' }], fieldOverrides: [{ fieldId: 'de39', value: '00', lineage: 'BORN' }] },
    ];
  },
};
