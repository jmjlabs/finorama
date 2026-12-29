import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s15DirectDebitReversal: ScenarioDefinition = {
  number: 15, slug: '15-direct-debit-reversal', pillar: 'I',
  title: 'Direct Debit Reversal (Biller Double-Charge Correction)',
  shortStory: 'After a settled pacs.003 direct debit pull, compare biller-initiated pain.007 vs payer-dispute pacs.007 reversals.',
  ahaConcept: 'Pull payments carry dedicated reversal schemas (pain.007 / pacs.007) distinct from push-payment returns (pacs.004).',
  protocolsUsed: ['pacs.003', 'pain.007', 'pacs.007', 'camt.054'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Metro Grid Electric', amount: 124.5, currency: 'GBP', uetr: '15151515-7b6f-4491-a06f-b548d5a70015', endToEndId: 'E2E-DDRV-1501' },
  controls: [{
    id: 'initiatedBy', label: 'Initiated By', type: 'select', defaultValue: 'BILLER_ERROR_PAIN007',
    options: [
      { value: 'BILLER_ERROR_PAIN007', label: 'BILLER_ERROR_PAIN007', effectHint: 'Utility pushes back accidental double charge.' },
      { value: 'PAYER_DISPUTE_PACS007', label: 'PAYER_DISPUTE_PACS007', effectHint: 'Debtor bank claws funds back directly.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'biller', name: i.receiverName, role: 'Creditor (Biller)', identifier: i.receiverAccount, initialBalance: 5000, currency: i.currency, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Biller Bank', role: 'Creditor Agent', identifier: i.receiverBic, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
    { id: 'debtor', name: i.senderName, role: 'Debtor', identifier: i.senderAccount, initialBalance: 900, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const amt = i.amount.toFixed(2);
    const byBiller = (o.initiatedBy ?? 'BILLER_ERROR_PAIN007') === 'BILLER_ERROR_PAIN007';
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'drv-p003', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s', formatId: 'pacs.003.001.08', badgeText: 'pacs.003', headline: 'Settled Double-Charge Pull', plainStory: 'Duplicate utility pull settled.', fromBic: i.receiverBic, toBic: i.senderBic, ledgerDeltas: [{ actorId: 'debtor', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'biller', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
    ];
    if (byBiller) hops.push({ hopNumber: 2, id: 'drv-pain007', fromActorId: 'biller', toActorId: 'cdtrAgt', elapsedTime: 't + 1 hr', formatId: 'pain.007.001.09', badgeText: 'pain.007', headline: 'Biller Submits Reversal', plainStory: 'Utility discovers duplicate billing and initiates pain.007.', fieldOverrides: [{ fieldId: 'actionVal', value: 'DUPL', lineage: 'BORN' }] });
    hops.push(
      { hopNumber: hops.length + 1, id: 'drv-pacs007', fromActorId: byBiller ? 'cdtrAgt' : 'dbtrAgt', toActorId: byBiller ? 'dbtrAgt' : 'cdtrAgt', elapsedTime: 't + 2 hrs', formatId: 'pacs.007.001.09', badgeText: 'pacs.007', headline: 'Interbank Direct Debit Reversal', plainStory: 'Funds reverse between banks.', isException: true, fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'biller', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'debtor', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'rvsdIntrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }, { fieldId: 'rvslRsnCd', value: byBiller ? 'DUPL' : 'MD06', lineage: 'BORN' }] },
      { hopNumber: hops.length + 1, id: 'drv-c054', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 2.1 hrs', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Customer Refund Confirmed', plainStory: 'Debtor account balance is restored.', fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }, { fieldId: 'cdtDbtInd', value: 'CRDT', lineage: 'BORN' }] },
    );
    return hops;
  },
};

export const s16RtpExpiryCancel: ScenarioDefinition = {
  number: 16, slug: '16-rtp-expiry-cancellation', pillar: 'I',
  title: 'Request-to-Pay Merchant Cancellation & Expiry',
  shortStory: 'Race condition when an e-commerce checkout expires just as a customer taps Approve on pain.013.',
  ahaConcept: 'Race conditions when an e-commerce cart expires just as a customer approves a payment prompt.',
  protocolsUsed: ['pain.013', 'camt.055', 'camt.056', 'pacs.008', 'camt.029'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Online Store', amount: 95, currency: 'GBP', uetr: '16161616-7b6f-4491-a06f-b548d5a70016', endToEndId: 'E2E-CART-1601' },
  controls: [{
    id: 'cancelOutcome', label: 'Cancel Outcome', type: 'select', defaultValue: 'CANCELLED_IN_TIME',
    options: [
      { value: 'CANCELLED_IN_TIME', label: 'CANCELLED_IN_TIME', effectHint: 'Cancellation succeeds cleanly.' },
      { value: 'TOO_LATE_ALREADY_PAID', label: 'TOO_LATE_ALREADY_PAID', effectHint: 'pacs.008 already settled; camt.029 rejected.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'merchant', name: i.receiverName, role: 'Merchant', identifier: i.receiverAccount, initialBalance: 2000, currency: i.currency, track: 'MAIN' },
    { id: 'payer', name: i.senderName, role: 'Payer', identifier: i.senderAccount, initialBalance: 500, currency: i.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Payer Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const late = o.cancelOutcome === 'TOO_LATE_ALREADY_PAID';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'rtp-x13', fromActorId: 'merchant', toActorId: 'payer', elapsedTime: 't + 0 s', formatId: 'pain.013.001.07', badgeText: 'pain.013', headline: 'Checkout Prompt Sent', plainStory: 'Cart holds inventory for 15 minutes.', fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
    ];
    if (late) hops.push({ hopNumber: 2, id: 'rtp-x08', fromActorId: 'payer', toActorId: 'merchant', elapsedTime: 't + 14m 59s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 PAID', headline: 'Customer Paid at Last Second', plainStory: 'Funds settled 1 second before cancel arrived.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'payer', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'merchant', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] });
    hops.push(
      { hopNumber: hops.length + 1, id: 'rtp-x55', fromActorId: 'merchant', toActorId: 'dbtrAgt', elapsedTime: 't + 15m 00s', formatId: 'camt.055.001.08', badgeText: 'camt.055', headline: 'Cart Expired — Cancel Requested', plainStory: 'Merchant tries to withdraw the expired prompt.', fieldOverrides: [{ fieldId: 'rsnCd', value: 'CUST', lineage: 'BORN' }] },
      { hopNumber: hops.length + 1, id: 'rtp-x56', fromActorId: 'merchant', toActorId: 'dbtrAgt', elapsedTime: 't + 15m 01s', formatId: 'camt.056.001.08', badgeText: 'camt.056', headline: 'Interbank Cancel Propagated', plainStory: 'Checks whether payment already finalized.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'rsnCd', value: 'CUST', lineage: 'CARRIED' }] },
      { hopNumber: hops.length + 1, id: 'rtp-x29', fromActorId: 'dbtrAgt', toActorId: 'merchant', elapsedTime: 't + 15m 02s', formatId: 'camt.029.001.09', badgeText: late ? 'camt.029 RJCR' : 'camt.029 CNCL', headline: late ? 'Too Late — Already Settled' : 'Prompt Cancelled in Time', plainStory: late ? 'Merchant must issue a refund or fulfill the order.' : 'Zero funds moved; prompt invalidated.', isException: late, fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'conf', value: late ? 'RJCR' : 'CNCL', lineage: 'BORN' }] },
    );
    return hops;
  },
};

export const s17BankOwnAccount: ScenarioDefinition = {
  number: 17, slug: '17-bank-own-account-transfer', pillar: 'I',
  title: 'Bank-to-Bank Own-Account Treasury Transfer (pacs.009 CORE)',
  shortStory: 'Move pure interbank liquidity with zero retail customer fields across RTGS or a correspondent Nostro sweep.',
  ahaConcept: 'Moving pure bank treasury money with zero retail debtor or creditor tags involved.',
  protocolsUsed: ['pacs.009', 'pacs.002', 'camt.054'],
  defaultInputs: { senderName: 'Treasury Desk A', receiverName: 'Treasury Desk B', amount: 15000000, currency: 'EUR', uetr: '17171717-7b6f-4491-a06f-b548d5a70017', endToEndId: 'E2E-CORE-1701' },
  controls: [{
    id: 'settlementSystem', label: 'Settlement System', type: 'select', defaultValue: 'CENTRAL_BANK_RTGS',
    options: [
      { value: 'CENTRAL_BANK_RTGS', label: 'CENTRAL_BANK_RTGS', effectHint: 'Settles across TARGET2 / Fedwire.' },
      { value: 'CORRESPONDENT_NOSTRO', label: 'CORRESPONDENT_NOSTRO', effectHint: 'Sweeps commercial Nostro balance.' },
    ],
  }],
  buildActors: (i, o) => [
    { id: 'bankA', name: 'Bank A Treasury', role: 'Debtor FI', identifier: i.senderBic, initialBalance: 60000000, currency: i.currency, track: 'MAIN' },
    { id: 'hub', name: o.settlementSystem === 'CORRESPONDENT_NOSTRO' ? 'Nostro Bank' : 'Central Bank RTGS', role: 'Settlement', identifier: 'TRGTXE2MXXX', track: 'MAIN' },
    { id: 'bankB', name: 'Bank B Treasury', role: 'Creditor FI', identifier: i.receiverBic, initialBalance: 25000000, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const amt = i.amount.toFixed(2);
    const mtd = o.settlementSystem === 'CORRESPONDENT_NOSTRO' ? 'INDA' : 'CLRG';
    return [
      { hopNumber: 1, id: 'core-p009', fromActorId: 'bankA', toActorId: 'hub', elapsedTime: 't + 120 ms', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 CORE', headline: 'Pure FI Liquidity Transfer', plainStory: `No retail tags; settles ${i.currency} ${amt} via ${mtd}.`, fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'bankA', settledDelta: -i.amount, badgeNote: `-${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }, { fieldId: 'sttlmMtd', value: mtd, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'core-p002', fromActorId: 'hub', toActorId: 'bankA', elapsedTime: 't + 260 ms', formatId: 'pacs.002.001.10', badgeText: 'pacs.002 ACSC', headline: 'RTGS Finality Confirmed', plainStory: 'Central bank/correspondent confirms irrevocable settlement.', fromBic: 'TRGTXE2MXXX', toBic: i.senderBic, fieldOverrides: [{ fieldId: 'txSts', value: 'ACSC', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'core-c054', fromActorId: 'hub', toActorId: 'bankB', elapsedTime: 't + 320 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Treasury Reserve Credited', plainStory: 'Bank B books incoming treasury liquidity.', ledgerDeltas: [{ actorId: 'bankB', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    ];
  },
};

export const s18FiDirectDebit: ScenarioDefinition = {
  number: 18, slug: '18-interbank-fi-direct-debit', pillar: 'I',
  title: 'Interbank Margin or Settlement Pull (pacs.010 FI Direct Debit)',
  shortStory: 'A clearing house pulls authorized variation margin directly from a member bank Nostro account via pacs.010.',
  ahaConcept: 'How financial institutions pull authorized bilateral margin calls directly from another bank Nostro account.',
  protocolsUsed: ['pacs.010', 'pacs.002', 'camt.054'],
  defaultInputs: { senderName: 'Member Bank', receiverName: 'CCP Clearing', amount: 250000, currency: 'GBP', uetr: '18181818-7b6f-4491-a06f-b548d5a70018', endToEndId: 'E2E-FIDD-1801' },
  controls: [{
    id: 'nostroLiquidity', label: 'Nostro Liquidity', type: 'select', defaultValue: 'SUFFICIENT',
    options: [
      { value: 'SUFFICIENT', label: 'SUFFICIENT', effectHint: 'Instant debit succeeds.' },
      { value: 'QUEUED_INSUFFICIENT', label: 'QUEUED_INSUFFICIENT (AM04)', effectHint: 'Rejected with pacs.002 AM04.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'ccp', name: 'CCP Clearing', role: 'Creditor FI', identifier: 'CLRRGB2LXXX', initialBalance: 1000000, currency: i.currency, track: 'MAIN' },
    { id: 'nostro', name: 'Nostro Bank', role: 'Debtor FI', identifier: i.senderBic, initialBalance: 400000, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const low = o.nostroLiquidity === 'QUEUED_INSUFFICIENT';
    const amt = i.amount.toFixed(2);
    return [
      { hopNumber: 1, id: 'fidd-p010', fromActorId: 'ccp', toActorId: 'nostro', elapsedTime: 't + 0 s', formatId: 'pacs.010.001.03', badgeText: 'pacs.010', headline: 'Interbank Margin Pull', plainStory: `CCP pulls authorized margin of ${i.currency} ${amt}.`, fromBic: 'CLRRGB2LXXX', toBic: i.senderBic, ledgerDeltas: low ? undefined : [{ actorId: 'nostro', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'ccp', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'fidd-p002', fromActorId: 'nostro', toActorId: 'ccp', elapsedTime: 't + 220 ms', formatId: 'pacs.002.001.10', badgeText: low ? 'pacs.002 AM04' : 'pacs.002 ACSC', headline: low ? 'Insufficient Nostro (AM04)' : 'Margin Pull Settled', plainStory: low ? 'Rejected for insufficient Nostro liquidity.' : 'Authorized margin settled.', isException: low, fromBic: i.senderBic, toBic: 'CLRRGB2LXXX', fieldOverrides: [{ fieldId: 'txSts', value: low ? 'RJCT' : 'ACSC', lineage: 'BORN' }, ...(low ? [{ fieldId: 'rsnCd', value: 'AM04', forceActive: true, lineage: 'BORN' as const }] : [])] },
      ...(low ? [] : [{ hopNumber: 3, id: 'fidd-c054', fromActorId: 'nostro', toActorId: 'ccp', elapsedTime: 't + 300 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Margin Receipt Posted', plainStory: 'CCP records collateral replenishment.', fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' as const }] }]),
    ];
  },
};
