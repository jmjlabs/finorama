import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s45CardlessQrAtm: ScenarioDefinition = {
  number: 45, slug: '45-cardless-qr-atm-withdrawal', pillar: 'III',
  title: 'Cardless QR Cash Withdrawal at an ATM (Instant A2A Push -> Physical Cash)',
  shortStory: 'Scan a dynamic ATM QR with your phone: pacs.008 settlement triggers physical ATM dispense (catp.002/003) with zero plastic card.',
  ahaConcept: 'Using an instant bank-to-bank pacs.008 settlement confirmation to unlock physical ATM cash rollers with zero plastic card.',
  protocolsUsed: ['pain.013', 'pain.014', 'pacs.008', 'pacs.002', 'catp.002', 'catp.003', 'pacs.004'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'ATM Operator', amount: 100, currency: 'GBP', uetr: '45-qratm', endToEndId: 'QRATM-4501' },
  controls: [{ id: 'withdrawalResult', label: 'Dispense Result', type: 'select', defaultValue: 'DISPENSED_CLEAN', options: [{ value: 'DISPENSED_CLEAN', label: 'DISPENSED_CLEAN', effectHint: 'Cash taken cleanly.' }, { value: 'SHUTTER_TIMEOUT_AUTO_RETURN', label: 'SHUTTER_TIMEOUT_AUTO_RETURN', effectHint: 'Cash retracted; auto pacs.004 return.' }] }],
  buildActors: (i) => [
    { id: 'phone', name: 'Mobile App', role: 'Payer', identifier: i.senderAccount, initialBalance: 500, currency: 'GBP', track: 'MAIN' },
    { id: 'bank', name: 'ATM Operator Bank', role: 'Bridge', identifier: i.receiverBic, track: 'MAIN' },
    { id: 'atm', name: 'Physical ATM', role: 'catp Hardware', identifier: 'ATM00450', track: 'COVER' },
  ],
  buildHops: (i, o) => {
    const retract = o.withdrawalResult === 'SHUTTER_TIMEOUT_AUTO_RETURN';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'qa-13', fromActorId: 'atm', toActorId: 'phone', track: 'MAIN', elapsedTime: 't + 0 s', formatId: 'pain.013.001.07', badgeText: 'pain.013 QR', headline: 'Dynamic ATM QR Scanned', plainStory: `ATM displays QR prompt for GBP ${amt}.`, fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: 'GBP', lineage: 'BORN' }] },
      { hopNumber: 2, id: 'qa-14', fromActorId: 'phone', toActorId: 'bank', track: 'MAIN', elapsedTime: 't + 3 s', formatId: 'pain.014.001.07', badgeText: 'pain.014 ACCP', headline: 'Approved via Biometrics', plainStory: 'User confirms cash withdrawal on phone.', fieldOverrides: [{ fieldId: 'txSts', value: 'ACCP', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'qa-08', fromActorId: 'phone', toActorId: 'bank', track: 'MAIN', elapsedTime: 't + 3.4 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Instant A2A Push Settled', plainStory: 'Funds transfer to ATM operator bank.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'phone', settledDelta: -i.amount, badgeNote: `-£${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'GBP', lineage: 'CARRIED' }] },
      { hopNumber: 4, id: 'qa-02', fromActorId: 'bank', toActorId: 'atm', track: 'COVER', elapsedTime: 't + 3.8 s', formatId: 'catp.002.001.03', badgeText: 'catp.002 Dispense', headline: 'pacs.002 Unlocks ATM Rollers', plainStory: 'A2A settlement confirmation translates into hardware dispense command.', fieldOverrides: [{ fieldId: 'amt', value: amt, forceActive: true, lineage: 'TRANSFORMED', fromLabel: `pacs.008 IntrBkSttlmAmt (${amt} GBP)`, transformationNote: 'Interbank XML unlocked physical cash dispenser.' }] },
    ];
    if (retract) {
      hops.push({ hopNumber: 5, id: 'qa-p004', fromActorId: 'bank', toActorId: 'phone', track: 'MAIN', elapsedTime: 't + 35 s', formatId: 'pacs.004.001.09', badgeText: 'pacs.004 Retract', headline: 'Uncollected Cash Retracted — Returned!', plainStory: 'ATM pulls cash into purge bin and fires instant pacs.004 refund.', isException: true, fromBic: i.receiverBic, toBic: i.senderBic, ledgerDeltas: [{ actorId: 'phone', settledDelta: i.amount, badgeNote: `Refund +£${amt}` }], fieldOverrides: [{ fieldId: 'rtrdIntrBkSttlmAmt', value: amt, attrValue: 'GBP', lineage: 'CARRIED' }, { fieldId: 'rtrRsnCd', value: 'NARR', lineage: 'BORN' }] });
    } else {
      hops.push({ hopNumber: 5, id: 'qa-03', fromActorId: 'atm', toActorId: 'bank', track: 'COVER', elapsedTime: 't + 8 s', formatId: 'catp.003.001.03', badgeText: 'catp.003 OK', headline: 'Cash Taken Cleanly', plainStory: 'Sensors confirm customer took notes; flow finalized.', fieldOverrides: [{ fieldId: 'amt', value: amt, forceActive: true, lineage: 'CARRIED' }] });
    }
    return hops;
  },
};

export const s46InstantFxHub: ScenarioDefinition = {
  number: 46, slug: '46-cross-border-instant-fx-hub', pillar: 'III',
  title: 'Cross-Border Instant Hub (Domestic Instant In -> FX Pool -> Domestic Instant Out)',
  shortStory: 'Link two domestic instant rails (Nexus / UPI-PayNow style) via a central FX liquidity hub delivering cross-border funds in 6 seconds.',
  ahaConcept: 'Interlinking two domestic instant systems (Nexus / UPI-PayNow model) without slow multi-day serial correspondent chains.',
  protocolsUsed: ['pacs.008', 'pacs.009', 'camt.054', 'pacs.004'],
  defaultInputs: { senderName: 'Anna (EUR)', receiverName: 'Mei (SGD)', amount: 500, currency: 'EUR', targetCurrency: 'SGD', fxRate: 1.45, uetr: '46-hub', endToEndId: 'NEXUS-4601' },
  controls: [{ id: 'liquidityPool', label: 'FX Liquidity Pool', type: 'select', defaultValue: 'POOL_AVAILABLE', options: [{ value: 'POOL_AVAILABLE', label: 'POOL_AVAILABLE (6s Delivery)', effectHint: 'Instant cross-border delivery.' }, { value: 'FX_SLIPPAGE_EXCEEDED', label: 'FX_SLIPPAGE_EXCEEDED (Return)', effectHint: 'Quote expired; returns via pacs.004.' }] }],
  buildActors: () => [
    { id: 'railA', name: 'Country A IPS (EUR)', role: 'Origin Rail', identifier: 'IPSEU01', initialBalance: 2000, currency: 'EUR', track: 'MAIN' },
    { id: 'hub', name: 'FX Liquidity Hub', role: 'Cross-Rail Bridge', identifier: 'NEXUSHUB', track: 'MAIN' },
    { id: 'railB', name: 'Country B IPS (SGD)', role: 'Dest Rail', identifier: 'IPSSG01', initialBalance: 1000, currency: 'SGD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const expired = o.liquidityPool === 'FX_SLIPPAGE_EXCEEDED';
    const outSgd = (i.amount * i.fxRate).toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'fxh-in', fromActorId: 'railA', toActorId: 'hub', elapsedTime: 't + 1 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 EUR', headline: 'Domestic Instant In (EUR)', plainStory: `Sender initiates EUR ${i.amount.toFixed(2)}.`, fromBic: 'IPSEU01', toBic: 'NEXUSHUB', ledgerDeltas: [{ actorId: 'railA', settledDelta: -i.amount, badgeNote: `-EUR ${i.amount}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: i.amount.toFixed(2), attrValue: 'EUR', lineage: 'BORN' }] },
    ];
    if (expired) {
      hops.push({ hopNumber: 2, id: 'fxh-ret', fromActorId: 'hub', toActorId: 'railA', elapsedTime: 't + 2.5 s', formatId: 'pacs.004.001.09', badgeText: 'pacs.004 Expired', headline: 'FX Slippage Exceeded — Instant Return', plainStory: 'Quote expired; hub immediately refunds EUR.', isException: true, fromBic: 'NEXUSHUB', toBic: 'IPSEU01', ledgerDeltas: [{ actorId: 'railA', settledDelta: i.amount, badgeNote: `+EUR ${i.amount}` }], fieldOverrides: [{ fieldId: 'rtrdIntrBkSttlmAmt', value: i.amount.toFixed(2), attrValue: 'EUR', lineage: 'CARRIED' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 2, id: 'fxh-pool', fromActorId: 'hub', toActorId: 'hub', elapsedTime: 't + 3 s', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 FX Pool', headline: 'FX Pool Rebalance (1.45)', plainStory: `Converts EUR ${i.amount.toFixed(2)} -> SGD ${outSgd}.`, fromBic: 'NEXUSHUB', toBic: 'NEXUSHUB', fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: outSgd, attrValue: 'SGD', lineage: 'TRANSFORMED', fromLabel: `pacs.008 EUR ${i.amount.toFixed(2)}`, transformationNote: `Applied FX rate ${i.fxRate}` }] },
      { hopNumber: 3, id: 'fxh-out', fromActorId: 'hub', toActorId: 'railB', elapsedTime: 't + 4.8 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 SGD', headline: 'Domestic Instant Out (SGD)', plainStory: 'Pushes SGD into Country B domestic instant rail.', fromBic: 'NEXUSHUB', toBic: 'IPSSG01', fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: outSgd, attrValue: 'SGD', lineage: 'CARRIED' }] },
      { hopNumber: 4, id: 'fxh-c054', fromActorId: 'railB', toActorId: 'railB', elapsedTime: 't + 6.0 s', formatId: 'camt.054.001.08', badgeText: 'camt.054 (6s!)', headline: 'Cross-Border Credit in 6 Seconds', plainStory: `Mei receives SGD ${outSgd}.`, ledgerDeltas: [{ actorId: 'railB', settledDelta: Number(outSgd), badgeNote: `+SGD ${outSgd}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: outSgd, attrValue: 'SGD', lineage: 'CARRIED' }] },
    );
    return hops;
  },
};

export const s47OpenBankingPayByBank: ScenarioDefinition = {
  number: 47, slug: '47-open-banking-pay-by-bank', pillar: 'III',
  title: 'Open Banking "Pay-by-Bank" E-Commerce Checkout (REST JSON -> ISO 20022 -> Webhook)',
  shortStory: 'Trace developer REST JSON through OAuth consent, pain.001 -> pacs.008 -> pacs.002 -> camt.054, and back out to a store fulfillment webhook.',
  ahaConcept: 'Tracing an e-commerce checkout from developer REST JSON down into interbank ISO 20022 XML and back out to a store webhook.',
  protocolsUsed: ['OB POST JSON', 'pain.001', 'pacs.008', 'pacs.002', 'camt.054', 'Webhook JSON'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Nordic Home Goods', amount: 89.5, currency: 'GBP', uetr: '47474747-7b6f-4491-a06f-b548d5a70047', endToEndId: 'E2E-OB-4701' },
  controls: [{ id: 'consentFlow', label: 'Consent Flow', type: 'select', defaultValue: 'BIOMETRIC_APPROVED', options: [{ value: 'BIOMETRIC_APPROVED', label: 'BIOMETRIC_APPROVED', effectHint: 'Instant ISO 20022 settlement + 200 webhook.' }, { value: 'USER_ABANDONED_CONSENT', label: 'USER_ABANDONED_CONSENT', effectHint: 'OAuth 403 webhook; zero ISO messages.' }] }],
  buildActors: (i) => [
    { id: 'tpp', name: 'Merchant / TPP', role: 'REST JSON', identifier: 'TPPAPI01', track: 'MAIN' },
    { id: 'bank', name: 'Payer Bank', role: 'ISO Translator', identifier: i.senderBic, initialBalance: 500, currency: 'GBP', track: 'MAIN' },
    { id: 'storeBank', name: 'Merchant Bank', role: 'Creditor FI', identifier: i.receiverBic, initialBalance: 1000, currency: 'GBP', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const abandoned = o.consentFlow === 'USER_ABANDONED_CONSENT';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'ob-post', fromActorId: 'tpp', toActorId: 'bank', elapsedTime: 't + 0 s', formatId: 'api.openbanking.pisp.v3', badgeText: 'POST JSON', headline: 'Open Banking Payment Order', plainStory: 'TPP sends JSON payload requesting Pay-by-Bank checkout.', fieldOverrides: [{ fieldId: 'amount', value: amt, lineage: 'BORN' }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'BORN' }] },
    ];
    if (abandoned) {
      hops.push({ hopNumber: 2, id: 'ob-403', fromActorId: 'bank', toActorId: 'tpp', elapsedTime: 't + 18 s', formatId: 'api.webhook.payment.settled', badgeText: 'Webhook 403', headline: 'User Abandoned Consent (403)', plainStory: 'Zero ISO 20022 messages fired; order cancelled.', isException: true, fieldOverrides: [{ fieldId: 'eventType', value: 'payment.abandoned', lineage: 'BORN' }, { fieldId: 'status', value: 'CONSENT_REJECTED', lineage: 'BORN' }, { fieldId: 'httpCode', value: '403', forceActive: true, lineage: 'BORN' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 2, id: 'ob-p001', fromActorId: 'bank', toActorId: 'bank', elapsedTime: 't + 2.5 s', formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'JSON Translated to pain.001 XML', plainStory: 'OAuth approval converts JSON InstructedAmount into internal pain.001.', fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: 'GBP', lineage: 'TRANSFORMED', fromLabel: `JSON Data.Initiation.InstructedAmount (${amt})` }, { fieldId: 'endToEndId', value: i.endToEndId, lineage: 'TRANSFORMED', fromLabel: 'JSON EndToEndIdentification' }] },
      { hopNumber: 3, id: 'ob-p008', fromActorId: 'bank', toActorId: 'storeBank', elapsedTime: 't + 3.0 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Interbank Clearing Wire', plainStory: 'Instant settlement between payer and merchant banks.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'bank', settledDelta: -i.amount, badgeNote: `-£${amt}` }, { actorId: 'storeBank', settledDelta: i.amount, badgeNote: `+£${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'GBP', lineage: 'CARRIED' }, { fieldId: 'uetr', value: i.uetr, lineage: 'BORN' }] },
      { hopNumber: 4, id: 'ob-c054', fromActorId: 'storeBank', toActorId: 'storeBank', elapsedTime: 't + 3.4 s', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Merchant Credit Booked', plainStory: 'Account credited irrevocably.', fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: 'GBP', lineage: 'CARRIED' }] },
      { hopNumber: 5, id: 'ob-hook', fromActorId: 'bank', toActorId: 'tpp', elapsedTime: 't + 3.6 s', formatId: 'api.webhook.payment.settled', badgeText: 'Webhook 200', headline: 'Store Webhook: Ship Order!', plainStory: 'ISO 20022 XML status translated back into developer webhook JSON.', fieldOverrides: [{ fieldId: 'amount', value: amt, lineage: 'TRANSFORMED', fromLabel: `camt.054 Amt (${amt} GBP)` }, { fieldId: 'uetr', value: i.uetr, forceActive: true, lineage: 'TRANSFORMED', fromLabel: 'pacs.008 UETR' }] },
    );
    return hops;
  },
};

export const s48ChequeTruncation: ScenarioDefinition = {
  number: 48, slug: '48-cheque-image-truncation-a2a', pillar: 'III',
  title: 'Mobile / ATM Paper Cheque Deposit -> Image Truncation -> ISO 20022 Settlement',
  shortStory: 'Scan a paper cheque at an ATM (catp.010) to turn it into digital camt.107 image metadata cleared via pacs.009 -> camt.053 (or bounced NSF return).',
  ahaConcept: 'Paper cheques stop traveling physically at the first scanner, turning into image metadata settled over ISO 20022 rails.',
  protocolsUsed: ['catp.010', 'camt.107', 'pacs.009', 'camt.053', 'pacs.004'],
  defaultInputs: { senderName: 'Drawer Co', receiverName: 'Maya Patel', amount: 1200, currency: 'USD', uetr: '48-chq', endToEndId: 'CHQ-IMG-4801' },
  controls: [{ id: 'chequeValidity', label: 'Cheque Validity', type: 'select', defaultValue: 'CLEARED_T_PLUS_1', options: [{ value: 'CLEARED_T_PLUS_1', label: 'CLEARED_T_PLUS_1', effectHint: 'Hold flips to settled funds.' }, { value: 'BOUNCED_NSF_RETURN', label: 'BOUNCED_NSF_RETURN', effectHint: 'Drawee dishonors cheque; reverses credit.' }] }],
  buildActors: (i) => [
    { id: 'atm', name: 'Scanner / ATM', role: 'Image Capture', identifier: 'ATM00480', track: 'MAIN' },
    { id: 'depBank', name: 'Depositary Bank', role: 'Holder FI', identifier: i.receiverBic, initialBalance: 400, currency: 'USD', track: 'MAIN' },
    { id: 'drawee', name: 'Drawee Bank', role: 'Issuer FI', identifier: i.senderBic, initialBalance: 2000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const bounced = o.chequeValidity === 'BOUNCED_NSF_RETURN';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'ct-catp', fromActorId: 'atm', toActorId: 'depBank', elapsedTime: 't + 0 s', formatId: 'catp.010.001.03', badgeText: 'catp.010 Scan', headline: 'Paper Cheque Truncated at Scanner', plainStory: 'Front/back image captured; paper never leaves machine.', ledgerDeltas: [{ actorId: 'depBank', holdDelta: i.amount, badgeNote: `Provisional +$${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'ct-107', fromActorId: 'depBank', toActorId: 'drawee', elapsedTime: 't + 2 hrs', formatId: 'camt.107.001.01', badgeText: 'camt.107', headline: 'Digital Cheque Presentment', plainStory: 'MICR line and image hash sent as ISO 20022 XML.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'chqAmt', value: amt, attrValue: 'USD', lineage: 'TRANSFORMED', fromLabel: 'catp.010 ATM Deposit Amount' }] },
    ];
    if (bounced) {
      hops.push({ hopNumber: 3, id: 'ct-bnc', fromActorId: 'drawee', toActorId: 'depBank', elapsedTime: 't + 24 hrs', formatId: 'pacs.004.001.09', badgeText: 'pacs.004 NSF', headline: 'Bounced Cheque — Provisional Hold Removed', plainStory: 'Insufficient funds at drawee bank; credit reversed.', isException: true, fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'depBank', holdDelta: -i.amount, badgeNote: 'Hold Removed' }], fieldOverrides: [{ fieldId: 'rtrRsnCd', value: 'AM04', lineage: 'BORN' }, { fieldId: 'rtrdIntrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 3, id: 'ct-p009', fromActorId: 'drawee', toActorId: 'depBank', elapsedTime: 't + 20 hrs', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 Clear', headline: 'Interbank Clearing Settled', plainStory: 'Drawee bank honors cheque and settles funds.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'drawee', settledDelta: -i.amount, badgeNote: `-$${amt}` }, { actorId: 'depBank', holdDelta: -i.amount, settledDelta: i.amount, badgeNote: `Settled +$${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'CARRIED' }] },
      { hopNumber: 4, id: 'ct-c053', fromActorId: 'depBank', toActorId: 'depBank', elapsedTime: 't + 24 hrs', formatId: 'camt.053.001.08', badgeText: 'camt.053', headline: 'Funds Available in Statement', plainStory: 'Provisional hold becomes finalized cash.', fieldOverrides: [{ fieldId: 'balAmt', value: (400 + i.amount).toFixed(2), attrValue: 'USD', lineage: 'TRANSFORMED' }] },
    );
    return hops;
  },
};
