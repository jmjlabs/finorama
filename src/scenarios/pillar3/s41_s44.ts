import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

const cents12 = (amt: number) => String(Math.round(amt * 100)).padStart(12, '0');

export const s41WalletOctCashout: ScenarioDefinition = {
  number: 41, slug: '41-instant-wallet-oct-cashout', pillar: 'III',
  title: 'Instant Gig-Driver Cash-Out (A2A Treasury -> Visa Direct / MC Send Card OCT)',
  shortStory: 'Push gig earnings from an A2A platform (pain.001) across debit card rails (ISO 8583 0200 OCT, DE 3=260000) to land instantly in the driver bank (camt.054).',
  ahaConcept: 'Pushing money backward over debit card rails (OCT) to land cash in a checking account within seconds.',
  protocolsUsed: ['pain.001', '0200 OCT', 'cain.003', 'camt.054', 'pacs.008'],
  defaultInputs: { senderName: 'RideShare Treasury', receiverName: 'Sam Driver', amount: 180, currency: 'USD', uetr: '41-oct', endToEndId: '636410004120' },
  controls: [{ id: 'payoutRail', label: 'Payout Rail', type: 'select', defaultValue: 'CARD_OCT_FAST', options: [{ value: 'CARD_OCT_FAST', label: 'CARD_OCT_FAST (30s OCT)', effectHint: '0200 DE 3=260000 instant debit push.' }, { value: 'CARD_EXPIRED_54', label: 'CARD_EXPIRED_54 (A2A Fallback)', effectHint: 'Card expired; falls back to pacs.008.' }] }],
  buildActors: (i) => [
    { id: 'platform', name: i.senderName, role: 'Treasury ERP', identifier: i.senderAccount, initialBalance: 5000, currency: 'USD', track: 'MAIN' },
    { id: 'acquirer', name: 'Acquirer Bridge', role: 'Translator', identifier: 'ACQOCT01', track: 'MAIN' },
    { id: 'driverBank', name: 'Driver Issuer Bank', role: 'Creditor FI', identifier: i.receiverBic, initialBalance: 120, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const expired = o.payoutRail === 'CARD_EXPIRED_54';
    const amt = i.amount.toFixed(2);
    const amt12 = cents12(i.amount);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'oct-p001', fromActorId: 'platform', toActorId: 'acquirer', elapsedTime: 't + 0 s', formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'Platform Initiates Instant Cash-Out', plainStory: `Driver requests USD ${amt} earnings payout.`, ledgerDeltas: [{ actorId: 'platform', settledDelta: -i.amount, badgeNote: `-$${amt}` }], fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: 'USD', lineage: 'BORN' }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'oct-0200', fromActorId: 'acquirer', toActorId: 'driverBank', elapsedTime: 't + 400 ms', formatId: 'iso8583.0200.oct', badgeText: expired ? '0200 OCT (DE39=54)' : '0200 OCT', headline: expired ? 'Card Expired (54) — Fallback Triggered' : 'Translated to ISO 8583 0200 OCT', plainStory: `DE 3=260000 pushes cash onto debit card; ${amt} becomes ${amt12}.`, isException: expired, fieldOverrides: [{ fieldId: 'de3', value: '260000', lineage: 'BORN' }, { fieldId: 'de4', value: amt12, lineage: 'TRANSFORMED', fromLabel: `pain.001 InstdAmt (${amt} USD)`, transformationNote: 'Decimal converted to 12-digit minor units.' }, { fieldId: 'de37', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: 'pain.001 EndToEndId', transformationNote: 'Linked to 12-char RRN.' }] },
    ];
    if (expired) hops.push({ hopNumber: 3, id: 'oct-fb', fromActorId: 'acquirer', toActorId: 'driverBank', elapsedTime: 't + 1.4 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 Fallback', headline: 'Routed Over Standard A2A Rail', plainStory: 'Expired card automatically falls back to bank IBAN push.', fromBic: 'ACQOCT01', toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: `ISO 8583 DE 4 (${amt12})` }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: 'ISO 8583 DE 37 RRN' }] });
    hops.push({ hopNumber: hops.length + 1, id: 'oct-054', fromActorId: 'driverBank', toActorId: 'driverBank', elapsedTime: expired ? 't + 2.2 s' : 't + 900 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054 CRDT', headline: 'Driver Account Credited Live', plainStory: `ISO 8583 DE 4 (${amt12}) translates back into readable camt.054 Amt (${amt} USD).`, ledgerDeltas: [{ actorId: 'driverBank', settledDelta: i.amount, badgeNote: `+$${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: `ISO 8583 DE 4 (${amt12})`, transformationNote: 'Card minor units decoded back to decimal XML.' }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: 'ISO 8583 DE 37 RRN' }] });
    return hops;
  },
};

export const s42CardFundedAft: ScenarioDefinition = {
  number: 42, slug: '42-card-funded-aft-bank-push', pillar: 'III',
  title: 'Card-Funded P2P Bank Transfer (Card Pull AFT -> Instant A2A pacs.008 Push)',
  shortStory: 'Pull funds from a card via ISO 8583 0200 AFT (DE 3=560000), translate DE 4 & DE 37 mid-flight into pacs.008, and handle AFT decline or A2A bounce.',
  ahaConcept: 'Watching ISO 8583 DE 4 and DE 37 translate mid-flight into pacs.008 IntrBkSttlmAmt and EndToEndId.',
  protocolsUsed: ['0200 AFT', 'pacs.008', 'pacs.002', 'pacs.004', '0420', 'camt.054'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Alex Chen', amount: 200, currency: 'USD', uetr: '42-aft', endToEndId: '636410004201' },
  controls: [{ id: 'failureLeg', label: 'Failure Leg', type: 'select', defaultValue: 'HAPPY_BRIDGE', options: [{ value: 'HAPPY_BRIDGE', label: 'HAPPY_BRIDGE', effectHint: 'Card pull funds instant A2A push.' }, { value: 'AFT_DECLINED_51', label: 'AFT_DECLINED_51', effectHint: 'Stops before A2A leg.' }, { value: 'A2A_BOUNCE_AC04', label: 'A2A_BOUNCE_AC04', effectHint: 'pacs.004 bounce triggers auto card 0420 refund.' }] }],
  buildActors: (i) => [
    { id: 'card', name: 'Sender Card', role: 'Issuer (AFT)', identifier: i.senderBic, initialBalance: 600, currency: 'USD', track: 'MAIN' },
    { id: 'psp', name: 'PSP Bridge Bank', role: 'Rail Translator', identifier: 'PSPBUS33XXX', track: 'MAIN' },
    { id: 'rcvr', name: 'Recipient Bank', role: 'Creditor FI', identifier: i.receiverBic, initialBalance: 100, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const leg = o.failureLeg ?? 'HAPPY_BRIDGE';
    const amt = i.amount.toFixed(2);
    const amt12 = cents12(i.amount);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'aft-0200', fromActorId: 'card', toActorId: 'psp', elapsedTime: 't + 120 ms', formatId: 'iso8583.0200.aft', badgeText: leg === 'AFT_DECLINED_51' ? '0200 AFT DE39=51' : '0200 AFT', headline: leg === 'AFT_DECLINED_51' ? 'Card Pull Declined (51)' : 'Account Funding Pull (DE 3=560000)', plainStory: leg === 'AFT_DECLINED_51' ? 'Stopped on card rail — A2A leg never fired.' : `Pulls USD ${amt} (${amt12}) off sender debit card.`, isException: leg === 'AFT_DECLINED_51', ledgerDeltas: leg === 'AFT_DECLINED_51' ? undefined : [{ actorId: 'card', settledDelta: -i.amount, badgeNote: `-$${amt}` }], fieldOverrides: [{ fieldId: 'de3', value: '560000', lineage: 'BORN' }, { fieldId: 'de4', value: amt12, lineage: 'BORN' }, { fieldId: 'de37', value: i.endToEndId, lineage: 'BORN' }] },
    ];
    if (leg === 'AFT_DECLINED_51') return hops;
    hops.push({ hopNumber: 2, id: 'aft-p008', fromActorId: 'psp', toActorId: 'rcvr', elapsedTime: 't + 480 ms', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Translated DE 4/DE 37 -> pacs.008', plainStory: 'PSP bridges card liquidity into an instant bank-to-bank push.', fromBic: 'PSPBUS33XXX', toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: `ISO 8583 DE 4 (${amt12})`, transformationNote: 'Minor units converted to decimal XML.' }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: `ISO 8583 DE 37 RRN (${i.endToEndId})` }] });
    if (leg === 'A2A_BOUNCE_AC04') {
      hops.push(
        { hopNumber: 3, id: 'aft-p004', fromActorId: 'rcvr', toActorId: 'psp', elapsedTime: 't + 2.1 s', formatId: 'pacs.004.001.09', badgeText: 'pacs.004 AC04', headline: 'Recipient Account Closed — Return', plainStory: 'A2A leg bounces back to PSP.', isException: true, fromBic: i.receiverBic, toBic: 'PSPBUS33XXX', fieldOverrides: [{ fieldId: 'rtrRsnCd', value: 'AC04', lineage: 'BORN' }, { fieldId: 'rtrdIntrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }] },
        { hopNumber: 4, id: 'aft-0420', fromActorId: 'psp', toActorId: 'card', elapsedTime: 't + 2.5 s', formatId: 'iso8583.0420', badgeText: '0420 Auto-Refund', headline: 'Automatic Card Reversal Refund', plainStory: 'PSP translates pacs.004 return into 0420 card refund.', isException: true, ledgerDeltas: [{ actorId: 'card', settledDelta: i.amount, badgeNote: `Refund +$${amt}` }], fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'TRANSFORMED', fromLabel: `pacs.004 Amt (${amt} USD)` }, { fieldId: 'de90', value: '02000041201229101500400123', forceActive: true, lineage: 'BORN' }] },
      );
      return hops;
    }
    hops.push({ hopNumber: 3, id: 'aft-c054', fromActorId: 'rcvr', toActorId: 'rcvr', elapsedTime: 't + 900 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054 CRDT', headline: 'Recipient Bank Account Credited', plainStory: 'Instant settlement complete across both rails.', ledgerDeltas: [{ actorId: 'rcvr', settledDelta: i.amount, badgeNote: `+$${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }] });
    return hops;
  },
};

export const s43MerchantCardPayout: ScenarioDefinition = {
  number: 43, slug: '43-merchant-card-batch-payout', pillar: 'III',
  title: 'How a Bakery Gets Paid From Card Taps (Card Batch -> RTGS -> Bank Deposit)',
  shortStory: 'Connect Tuesday card taps (0220) through scheme casr.001 and central-bank pacs.009 to Wednesday bakery deposit (pacs.008 -> camt.053) minus 2.2% MDR.',
  ahaConcept: 'Connecting the missing link between a shopper tapping plastic on Tuesday and real cash landing in the shop bank on Wednesday.',
  protocolsUsed: ['MTI 0220', 'casr.001', 'pacs.009', 'pain.001', 'pacs.008', 'camt.053'],
  defaultInputs: { senderName: 'Bakery Shop', receiverName: 'Bakery Bank Acct', amount: 1000, currency: 'USD', uetr: '43-mdr', endToEndId: 'PAYOUT-4301' },
  controls: [{ id: 'pricingModel', label: 'MDR Pricing', type: 'select', defaultValue: 'BLENDED_2_2_PCT', options: [{ value: 'BLENDED_2_2_PCT', label: 'BLENDED_2_2_PCT ($978.00)', effectHint: 'Flat 2.2% merchant discount deducted.' }, { value: 'INTERCHANGE_PLUS', label: 'INTERCHANGE_PLUS ($981.00)', effectHint: 'Itemized interchange + scheme fee.' }] }],
  buildActors: (i) => [
    { id: 'scheme', name: 'Card Scheme', role: 'Settlement', identifier: 'VISASETTLE', track: 'MAIN' },
    { id: 'acq', name: 'Acquirer Bank', role: 'Merchant Bank', identifier: 'ACQBUS33XXX', initialBalance: 0, currency: 'USD', track: 'MAIN' },
    { id: 'bakery', name: 'Corner Bakery', role: 'Merchant Acct', identifier: i.receiverAccount, initialBalance: 500, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const icPlus = o.pricingModel === 'INTERCHANGE_PLUS';
    const fee = icPlus ? 19 : 22;
    const net = (i.amount - fee).toFixed(2);
    return [
      { hopNumber: 1, id: 'bp-0220', fromActorId: 'acq', toActorId: 'scheme', elapsedTime: 'Tue 22:00', formatId: 'iso8583.0220', badgeText: '0220 Batch', headline: 'Tuesday Card Taps Batched ($1,000)', plainStory: 'Acquirer uploads day total of card purchases.', fieldOverrides: [{ fieldId: 'de4', value: cents12(i.amount), lineage: 'BORN' }] },
      { hopNumber: 2, id: 'bp-casr', fromActorId: 'scheme', toActorId: 'acq', elapsedTime: 'Wed 02:00', formatId: 'casr.001.001.02', badgeText: 'casr.001', headline: 'Scheme Net Interchange Report', plainStory: icPlus ? 'Itemized $17.50 interchange + $1.50 scheme fee.' : 'Blended 2.2% MDR fee calculated.', fieldOverrides: [{ fieldId: 'interchange', value: '17.50', lineage: 'BORN' }, { fieldId: 'schemeFee', value: '1.50', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'bp-p009', fromActorId: 'scheme', toActorId: 'acq', elapsedTime: 'Wed 07:00', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 RTGS', headline: 'Central Bank Settles Acquirer', plainStory: 'Real interbank cash reaches acquirer bank.', fromBic: 'VISASETTLE', toBic: 'ACQBUS33XXX', ledgerDeltas: [{ actorId: 'acq', settledDelta: i.amount - fee, badgeNote: `+$${net}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: net, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: `0220 DE 4 (${cents12(i.amount)}) minus fees` }] },
      { hopNumber: 4, id: 'bp-p008', fromActorId: 'acq', toActorId: 'bakery', elapsedTime: 'Wed 08:30', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 Payout', headline: 'A2A Deposit Sent to Bakery', plainStory: `Net deposit of USD ${net} pushed to shop checking account.`, fromBic: 'ACQBUS33XXX', toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'acq', settledDelta: -(i.amount - fee), badgeNote: `-$${net}` }, { actorId: 'bakery', settledDelta: i.amount - fee, badgeNote: `+$${net}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: net, attrValue: 'USD', lineage: 'CARRIED' }] },
      { hopNumber: 5, id: 'bp-c053', fromActorId: 'acq', toActorId: 'bakery', elapsedTime: 'Wed 23:59', formatId: 'camt.053.001.08', badgeText: 'camt.053', headline: 'Bakery EOD Statement Reconciled', plainStory: `Confirms net deposit $${net} after $${fee} MDR.`, fieldOverrides: [{ fieldId: 'balAmt', value: (500 + i.amount - fee).toFixed(2), attrValue: 'USD', lineage: 'TRANSFORMED' }] },
    ];
  },
};

export const s44CreditOnQr: ScenarioDefinition = {
  number: 44, slug: '44-credit-on-qr-instant-switch', pillar: 'III',
  title: 'Credit Card Linked to an Instant QR Rail (e.g., Credit-on-UPI / QR-to-Card Switch)',
  shortStory: 'Scan a merchant QR code: switch bridges A2A intent into an ISO 8583 credit issuer hold (0100/0110) while settling the merchant via pacs.008.',
  ahaConcept: 'How modern instant-payment QR switches let shoppers spend from a credit card bitmap engine while merchants receive standard A2A transfers.',
  protocolsUsed: ['pain.001', 'MTI 0100', 'MTI 0110', 'pacs.008', 'camt.054'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Tea Stall QR', amount: 42, currency: 'USD', uetr: '44-qr', endToEndId: '636410004401' },
  controls: [{ id: 'fundingSource', label: 'Funding Source', type: 'select', defaultValue: 'LINKED_CREDIT_CARD', options: [{ value: 'LINKED_CREDIT_CARD', label: 'LINKED_CREDIT_CARD (0100/0110)', effectHint: 'Bridges through ISO 8583 credit line.' }, { value: 'CHECKING_ACCOUNT', label: 'CHECKING_ACCOUNT (Pure A2A)', effectHint: 'Direct pacs.008 without card rail.' }] }],
  buildActors: (i) => [
    { id: 'app', name: 'QR App', role: 'Shopper', identifier: 'QRAPP01', track: 'MAIN' },
    { id: 'switch', name: 'Instant QR Switch', role: 'Bridge', identifier: 'QRSWITCH', track: 'MAIN' },
    { id: 'cardIssuer', name: 'Credit Card Issuer', role: 'ISO 8583', identifier: 'CCISSU01', initialBalance: 1500, currency: 'USD', track: 'COVER' },
    { id: 'merchant', name: 'Merchant Bank', role: 'Creditor FI', identifier: i.receiverBic, initialBalance: 200, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const cc = (o.fundingSource ?? 'LINKED_CREDIT_CARD') === 'LINKED_CREDIT_CARD';
    const amt = i.amount.toFixed(2);
    const amt12 = cents12(i.amount);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'qr-p001', fromActorId: 'app', toActorId: 'switch', track: 'MAIN', elapsedTime: 't + 40 ms', formatId: 'pain.001.001.09', badgeText: 'pain.001 QR', headline: 'Shopper Scans Merchant QR', plainStory: `QR encodes merchant account and USD ${amt}.`, fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: 'USD', lineage: 'BORN' }] },
    ];
    if (cc) {
      hops.push(
        { hopNumber: 2, id: 'qr-0100', fromActorId: 'switch', toActorId: 'cardIssuer', track: 'COVER', elapsedTime: 't + 180 ms', formatId: 'iso8583.0100', badgeText: '0100 Credit Auth', headline: 'Translated to ISO 8583 Credit Hold', plainStory: 'Switch queries credit card limit over bitmap rail.', fieldOverrides: [{ fieldId: 'de4', value: amt12, lineage: 'TRANSFORMED', fromLabel: `pain.001 InstdAmt (${amt} USD)` }, { fieldId: 'de37', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: 'pain.001 EndToEndId' }] },
        { hopNumber: 3, id: 'qr-0110', fromActorId: 'cardIssuer', toActorId: 'switch', track: 'COVER', elapsedTime: 't + 360 ms', formatId: 'iso8583.0110', badgeText: '0110 DE39=00', headline: 'Credit Limit Reserved', plainStory: 'Issuer places hold on credit card line.', ledgerDeltas: [{ actorId: 'cardIssuer', holdDelta: -i.amount, badgeNote: `Hold -$${amt}` }], fieldOverrides: [{ fieldId: 'de39', value: '00', lineage: 'BORN' }, { fieldId: 'de4', value: amt12, lineage: 'CARRIED' }] },
      );
    }
    hops.push(
      { hopNumber: hops.length + 1, id: 'qr-p008', fromActorId: 'switch', toActorId: 'merchant', track: 'MAIN', elapsedTime: 't + 540 ms', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Merchant Settled via A2A', plainStory: 'Merchant receives standard A2A funds unaware of card engine behind it.', fromBic: 'QRSWITCH', toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: cc ? `ISO 8583 DE 4 (${amt12})` : 'pain.001 InstdAmt' }] },
      { hopNumber: hops.length + 1, id: 'qr-054', fromActorId: 'merchant', toActorId: 'merchant', track: 'MAIN', elapsedTime: 't + 800 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Merchant QR Soundbox Beeps!', plainStory: `Instant confirmation of USD ${amt} received.`, ledgerDeltas: [{ actorId: 'merchant', settledDelta: i.amount, badgeNote: `+$${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }] },
    );
    return hops;
  },
};
