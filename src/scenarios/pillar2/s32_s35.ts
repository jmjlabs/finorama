import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

const cents12 = (amt: number) => String(Math.round(amt * 100)).padStart(12, '0');

export const s32CardRefund: ScenarioDefinition = {
  number: 32, slug: '32-post-settlement-card-refund', pillar: 'II',
  title: 'Post-Settlement Retail Card Refund (Jacket Return 4 Days Later)',
  shortStory: 'Once a card batch settles, voids (0400) no longer work — merchants send a credit refund (DE 3 = 200000).',
  ahaConcept: 'Once a card batch settles, a void (0400) is no longer valid—the merchant sends a credit processing code (20xxxx) instead.',
  protocolsUsed: ['casp.001', 'caaa.001', 'MTI 0220', 'MTI 0200', 'cain.003'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Apparel Store', amount: 120, currency: 'USD', uetr: '32-ref', endToEndId: '636410003201' },
  controls: [{ id: 'refundSpeed', label: 'Refund Speed', type: 'select', defaultValue: 'BATCH_0220_REFUND', options: [{ value: 'BATCH_0220_REFUND', label: 'BATCH_0220_REFUND (2 days)', effectHint: 'Queued in overnight batch.' }, { value: 'ONLINE_0200_REFUND', label: 'ONLINE_0200_REFUND (Instant)', effectHint: 'Real-time refund credit.' }] }],
  buildActors: (i) => [
    { id: 'pos', name: i.receiverName, role: 'Merchant', identifier: 'APPAREL0001', initialBalance: 800, currency: 'USD', track: 'MAIN' },
    { id: 'issuer', name: 'Card Issuer', role: 'Issuer Bank', identifier: i.senderBic, initialBalance: 200, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const instant = o.refundSpeed === 'ONLINE_0200_REFUND';
    const amt12 = cents12(i.amount);
    return [
      { hopNumber: 1, id: 'rf-casp', fromActorId: 'pos', toActorId: 'pos', elapsedTime: 'Day 4', formatId: 'casp.001.001.04', badgeText: 'casp.001 Refund', headline: 'Cashier Initiates Jacket Return', plainStory: 'Refund mode selected on register.', fieldOverrides: [{ fieldId: 'amt', value: i.amount.toFixed(2), lineage: 'BORN' }] },
      { hopNumber: 2, id: 'rf-msg', fromActorId: 'pos', toActorId: 'issuer', elapsedTime: instant ? 't + 1 s' : 't + 2 days', formatId: instant ? 'iso8583.0200' : 'iso8583.0220', badgeText: instant ? '0200 DE3=200000' : '0220 DE3=200000', headline: 'Credit Refund Processing Code', plainStory: 'DE 3 = 200000 credits cardholder balance instead of voiding.', ledgerDeltas: [{ actorId: 'pos', settledDelta: -i.amount, badgeNote: `-$${i.amount}` }, { actorId: 'issuer', settledDelta: i.amount, badgeNote: `+$${i.amount}` }], fieldOverrides: [{ fieldId: 'de3', value: '200000', lineage: 'BORN' }, { fieldId: 'de4', value: amt12, lineage: 'CARRIED' }] },
    ];
  },
};

export const s33CardChargeback: ScenarioDefinition = {
  number: 33, slug: '33-card-dispute-chargeback-fraud', pillar: 'II',
  title: 'Card Dispute, Receipt Retrieval, Chargeback & Fraud Disposition',
  shortStory: 'Multi-week dispute workflow across retrieval (cain.014/015), chargeback (cain.027 / 1442), fees (cafc), and fraud reporting (cafr).',
  ahaConcept: 'The structured multi-week tug-of-war behind clicking "Report Unrecognized Charge" in a card app.',
  protocolsUsed: ['cain.014', 'cain.015', 'cain.027', 'cain.028', 'MTI 1442', 'cafc.001', 'cafr.001'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Gadget Shop', amount: 420, currency: 'USD', uetr: '33-cb', endToEndId: '636410003301' },
  controls: [{ id: 'merchantDefense', label: 'Merchant Defense', type: 'select', defaultValue: 'NO_EVIDENCE_ACCEPT', options: [{ value: 'NO_EVIDENCE_ACCEPT', label: 'NO_EVIDENCE_ACCEPT', effectHint: 'Issuer wins chargeback + dispute fee.' }, { value: 'COMPELLED_3DS_PROOF_CAIN028', label: 'COMPELLED_3DS_PROOF_CAIN028', effectHint: 'Merchant wins representment.' }] }],
  buildActors: (i) => [
    { id: 'issuer', name: 'Card Issuer', role: 'Disputing FI', identifier: i.senderBic, initialBalance: 1000, currency: 'USD', track: 'MAIN' },
    { id: 'merchant', name: i.receiverName, role: 'Merchant Bank', identifier: i.receiverBic, initialBalance: 2000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const defended = o.merchantDefense === 'COMPELLED_3DS_PROOF_CAIN028';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'cb-14', fromActorId: 'issuer', toActorId: 'merchant', elapsedTime: 'Day 1', formatId: 'cain.014.001.03', badgeText: 'cain.014', headline: 'Receipt Retrieval Request', plainStory: 'Issuer asks merchant for transaction proof.', fieldOverrides: [] },
      { hopNumber: 2, id: 'cb-15', fromActorId: 'merchant', toActorId: 'issuer', elapsedTime: 'Day 5', formatId: 'cain.015.001.03', badgeText: 'cain.015', headline: 'Retrieval Fulfilment', plainStory: defended ? 'Supplies 3DS authentication & delivery photo.' : 'Incomplete evidence supplied.', fieldOverrides: [] },
      { hopNumber: 3, id: 'cb-27', fromActorId: 'issuer', toActorId: 'merchant', elapsedTime: 'Day 10', formatId: 'cain.027.001.03', badgeText: 'cain.027 / 1442', headline: 'Chargeback Initiated', plainStory: 'Funds provisionally pulled back from merchant.', isException: true, ledgerDeltas: [{ actorId: 'merchant', settledDelta: -i.amount, badgeNote: `-$${amt}` }, { actorId: 'issuer', settledDelta: i.amount, badgeNote: `+$${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 4, id: 'cb-fee', fromActorId: 'issuer', toActorId: 'merchant', elapsedTime: 'Day 11', formatId: 'cafc.001.001.02', badgeText: 'cafc.001 Fee', headline: 'Dispute Fee Assessed', plainStory: 'Standard scheme chargeback fee applied.', fieldOverrides: [{ fieldId: 'amt', value: '15.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 5, id: 'cb-frd', fromActorId: 'issuer', toActorId: 'merchant', elapsedTime: 'Day 12', formatId: 'cafr.001.001.02', badgeText: 'cafr.001', headline: 'Fraud Report Filed', plainStory: 'Logged to global scheme fraud database.', fieldOverrides: [] },
    ];
    if (defended) hops.push({ hopNumber: 6, id: 'cb-28', fromActorId: 'merchant', toActorId: 'issuer', elapsedTime: 'Day 20', formatId: 'cain.028.001.03', badgeText: 'cain.028 Win', headline: '3DS Representment Reverses Chargeback', plainStory: 'Merchant wins with compelled 3DS proof; funds return.', ledgerDeltas: [{ actorId: 'issuer', settledDelta: -i.amount, badgeNote: `-$${amt}` }, { actorId: 'merchant', settledDelta: i.amount, badgeNote: `+$${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, forceActive: true, lineage: 'CARRIED' }] });
    return hops;
  },
};

export const s34HotlistUpdater: ScenarioDefinition = {
  number: 34, slug: '34-stolen-card-hotlist-updater', pillar: 'II',
  title: 'Stolen Card Hotlist & Subscription Token Account Updater',
  shortStory: 'Block a stolen PAN globally via 0302/cafm.001 or rotate a replacement card token smoothly to streaming merchants.',
  ahaConcept: 'Blocking a stolen physical card at global switches while seamlessly keeping legitimate tokenized subscriptions alive.',
  protocolsUsed: ['MTI 0302', 'MTI 0312', 'cafm.001', 'cafm.002'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Card Network Vault', amount: 0, currency: 'USD', uetr: '34-hot', endToEndId: '636410003401' },
  controls: [{ id: 'fileActionType', label: 'File Action Type', type: 'select', defaultValue: 'VIP_STOP_HOTLIST', options: [{ value: 'VIP_STOP_HOTLIST', label: 'VIP_STOP_HOTLIST', effectHint: 'Blocks physical PAN worldwide.' }, { value: 'ACCOUNT_UPDATER_TOKEN', label: 'ACCOUNT_UPDATER_TOKEN', effectHint: 'Rotates replacement token to merchants.' }] }],
  buildActors: (i) => [
    { id: 'issuer', name: 'Issuer Bank', role: 'Card Issuer', identifier: i.senderBic, track: 'MAIN' },
    { id: 'scheme', name: i.receiverName, role: 'Exception / Token File', identifier: 'VISAVAULT', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const token = o.fileActionType === 'ACCOUNT_UPDATER_TOKEN';
    return [
      { hopNumber: 1, id: 'hu-0302', fromActorId: 'issuer', toActorId: 'scheme', elapsedTime: 't + 0 s', formatId: 'iso8583.0302', badgeText: '0302 File', headline: token ? 'Token Account Updater Push' : 'Stolen PAN Added to Hotlist', plainStory: token ? 'Rotates DPAN token cleanly for streaming bills.' : 'Physical card flagged PICK-UP globally.', isException: !token, fieldOverrides: [{ fieldId: 'de70', value: token ? '201' : '001', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'hu-0312', fromActorId: 'scheme', toActorId: 'issuer', elapsedTime: 't + 300 ms', formatId: 'iso8583.0312', badgeText: '0312 Ack', headline: 'Network File Updated', plainStory: 'Global switches synced within milliseconds.', fieldOverrides: [{ fieldId: 'de39', value: '00', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'hu-cafm', fromActorId: 'issuer', toActorId: 'scheme', elapsedTime: 't + 1 s', formatId: 'cafm.001.001.02', badgeText: 'cafm.001 XML', headline: 'ISO 20022 File Action Record', plainStory: 'Modern XML mirror of 0302.', fieldOverrides: [] },
    ];
  },
};

export const s35AtmCashJam: ScenarioDefinition = {
  number: 35, slug: '35-atm-cash-withdrawal-jam', pillar: 'II',
  title: 'ATM Cash Withdrawal — Happy Dispense vs. Shutter Bill-Jam Reversal',
  shortStory: 'Withdraw $100 (5×$20). Toggle shutter bill jam to see optical sensors trigger an automatic 0420 partial reversal (DE 95 = $80) restoring $20 live!',
  ahaConcept: 'Physical ATM optical sensors talk directly to financial reversal messages (DE 95) so a stuck $20 bill is never stolen from your balance.',
  protocolsUsed: ['catp.001', 'MTI 0200', 'MTI 0210', 'catp.002', 'MTI 0220', 'catp.003', 'MTI 0420', 'catp.005'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Lobby ATM #104', amount: 100, currency: 'USD', uetr: '35-atm', endToEndId: '636410003501' },
  controls: [
    { id: 'dispenserHardware', label: 'Dispenser Hardware', type: 'select', defaultValue: 'CLEAN_5_NOTES', options: [{ value: 'CLEAN_5_NOTES', label: 'CLEAN_5_NOTES ($100)', effectHint: 'All 5×$20 bills dispense cleanly.' }, { value: 'SHUTTER_JAM_4_NOTES', label: 'SHUTTER_JAM_4_NOTES (DE95=$80)', effectHint: '1 bill jams; 0420 restores $20 live!' }] },
    { id: 'wireView', label: 'Wire View', type: 'select', defaultValue: 'ISO8583', options: [{ value: 'ISO8583', label: 'ISO 8583 Bitmap', effectHint: '0200/0210/0420 with DE 95.' }, { value: 'ISO20022', label: 'ISO 20022 ATM XML', effectHint: 'catp.001–005 XML.' }] },
  ],
  buildActors: (i) => [
    { id: 'atm', name: 'ATM #104', role: 'Cash Dispenser', identifier: 'ATM00104', track: 'MAIN' },
    { id: 'issuer', name: 'Customer Account', role: 'Issuer Bank', identifier: i.senderBic, initialBalance: 500, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const jam = o.dispenserHardware === 'SHUTTER_JAM_4_NOTES';
    const xml = o.wireView === 'ISO20022';
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'atm-req', fromActorId: 'atm', toActorId: 'issuer', elapsedTime: 't + 0 s', formatId: xml ? 'catp.001.001.03' : 'iso8583.0200', badgeText: xml ? 'catp.001 $100' : '0200 $100', headline: 'ATM Withdrawal Request (5×$20)', plainStory: 'Customer requests $100 cash withdrawal.', fieldOverrides: [xml ? { fieldId: 'amt', value: '100.00', forceActive: true, lineage: 'BORN' } : { fieldId: 'de4', value: cents12(100), lineage: 'BORN' }] },
      { hopNumber: 2, id: 'atm-rsp', fromActorId: 'issuer', toActorId: 'atm', elapsedTime: 't + 310 ms', formatId: xml ? 'catp.002.001.03' : 'iso8583.0210', badgeText: xml ? 'catp.002 OK' : '0210 DE39=00', headline: 'Approved — $100 Debited', plainStory: 'Account debited $100; rollers spin up.', ledgerDeltas: [{ actorId: 'issuer', settledDelta: -100, badgeNote: '-$100' }], fieldOverrides: [xml ? { fieldId: 'amt', value: '100.00', forceActive: true, lineage: 'CARRIED' } : { fieldId: 'de39', value: '00', lineage: 'BORN' }] },
    ];
    if (jam) {
      hops.push(
        { hopNumber: 3, id: 'atm-jam', fromActorId: 'atm', toActorId: 'issuer', elapsedTime: 't + 3.2 s', formatId: 'iso8583.0420', badgeText: '0420 DE95=$80', headline: 'Bill Jam! Partial Reversal ($20 Restored)', plainStory: 'Optical sensor counts only 4 bills ($80). DE 95 = $80 restores $20 live on customer balance!', isException: true, ledgerDeltas: [{ actorId: 'issuer', settledDelta: 20, badgeNote: 'Restored +$20' }], fieldOverrides: [{ fieldId: 'de4', value: cents12(100), lineage: 'CARRIED' }, { fieldId: 'de90', value: '02000051201229101500400123', forceActive: true, lineage: 'BORN' }, { fieldId: 'de95', value: '000000008000000000000000', forceActive: true, lineage: 'BORN', transformationNote: 'Actual dispensed amount = $80.00' }] },
        { hopNumber: 4, id: 'atm-c05', fromActorId: 'atm', toActorId: 'issuer', elapsedTime: 't + 3.4 s', formatId: 'catp.005.001.03', badgeText: 'catp.005 Jam', headline: 'ISO 20022 ATM Reject Telemetry', plainStory: 'Records shutter jam for armored maintenance crew.', isException: true, fieldOverrides: [{ fieldId: 'amt', value: '20.00', forceActive: true, lineage: 'BORN' }] },
      );
      return hops;
    }
    hops.push({ hopNumber: 3, id: 'atm-done', fromActorId: 'atm', toActorId: 'issuer', elapsedTime: 't + 2.8 s', formatId: xml ? 'catp.003.001.03' : 'iso8583.0220', badgeText: xml ? 'catp.003 OK' : '0220 Complete', headline: 'All 5×$20 Notes Dispensed Cleanly', plainStory: 'Optical sensors verify full $100 taken by customer.', fieldOverrides: [xml ? { fieldId: 'amt', value: '100.00', forceActive: true, lineage: 'CARRIED' } : { fieldId: 'de4', value: cents12(100), lineage: 'CARRIED' }] });
    return hops;
  },
};
