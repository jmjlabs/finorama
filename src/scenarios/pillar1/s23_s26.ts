import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s23CorrespondentFeeBilling: ScenarioDefinition = {
  number: 23, slug: '23-correspondent-fee-billing', pillar: 'I',
  title: 'Out-of-Band Correspondent OUR Fee Billing',
  shortStory: 'Deliver 100% principal under ChrgBr=DEBT (OUR), then settle the $25 fee via camt.106/105 or monthly camt.086 billing.',
  ahaConcept: 'Under OUR charges, the recipient gets 100% of the principal while banks settle the $25 handling fee behind the curtain.',
  protocolsUsed: ['pacs.008', 'camt.106', 'camt.105', 'pacs.009', 'camt.086'],
  defaultInputs: { senderName: 'Northwind Corp', receiverName: 'Hans Weber GmbH', amount: 10000, currency: 'USD', uetr: '23232323-7b6f-4491-a06f-b548d5a70023', endToEndId: 'E2E-OUR-2301' },
  controls: [{
    id: 'billingCycle', label: 'Billing Cycle', type: 'select', defaultValue: 'PER_WIRE_CAMT106',
    options: [
      { value: 'PER_WIRE_CAMT106', label: 'PER_WIRE_CAMT106', effectHint: 'Immediate correspondent $25 claim + pacs.009 fee settlement.' },
      { value: 'MONTHLY_STATEMENT_CAMT086', label: 'MONTHLY_STATEMENT_CAMT086', effectHint: 'Aggregated monthly bank services billing statement.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'dbtrAgt', name: 'Origin Bank', role: 'Debtor Agent', identifier: i.senderBic, initialBalance: 50000, currency: 'USD', track: 'MAIN' },
    { id: 'interm', name: 'US Correspondent', role: 'Fee Claimant', identifier: 'CITIUS33XXX', initialBalance: 0, currency: 'USD', track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Beneficiary Bank', role: 'Creditor Agent', identifier: i.receiverBic, initialBalance: 0, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const monthly = o.billingCycle === 'MONTHLY_STATEMENT_CAMT086';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'fee-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 0 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 (DEBT)', headline: 'Full $10,000 Principal Delivered', plainStory: 'Recipient receives 100% with zero deduction.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'dbtrAgt', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'cdtrAgt', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'USD', lineage: 'BORN' }, { fieldId: 'chrgBr', value: 'DEBT', lineage: 'BORN' }] },
    ];
    if (monthly) {
      hops.push({ hopNumber: 2, id: 'fee-086', fromActorId: 'interm', toActorId: 'dbtrAgt', elapsedTime: 't + 30 days', formatId: 'camt.086.001.04', badgeText: 'camt.086', headline: 'Monthly Bank Services Billing', plainStory: 'All OUR fees are rolled into 1 monthly statement.', fieldOverrides: [{ fieldId: 'feeAmt', value: '1450.00', attrValue: 'USD', lineage: 'BORN' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 2, id: 'fee-106', fromActorId: 'interm', toActorId: 'dbtrAgt', elapsedTime: 't + 2 hrs', formatId: 'camt.106.001.02', badgeText: 'camt.106', headline: 'Charges Payment Request ($25)', plainStory: 'Correspondent bills Origin Bank out-of-band for the handling fee.', fromBic: 'CITIUS33XXX', toBic: i.senderBic, fieldOverrides: [{ fieldId: 'chgAmt', value: '25.00', attrValue: 'USD', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'fee-105', fromActorId: 'dbtrAgt', toActorId: 'interm', elapsedTime: 't + 2.5 hrs', formatId: 'camt.105.001.02', badgeText: 'camt.105', headline: 'Charges Payment Advice', plainStory: 'Confirms $25 fee scheduled.', fromBic: i.senderBic, toBic: 'CITIUS33XXX', fieldOverrides: [{ fieldId: 'chgAmt', value: '25.00', attrValue: 'USD', lineage: 'CARRIED' }] },
      { hopNumber: 4, id: 'fee-p009', fromActorId: 'dbtrAgt', toActorId: 'interm', elapsedTime: 't + 3 hrs', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 ($25)', headline: 'Fee Settled Separately', plainStory: 'Correspondent receives $25 fee liquidity.', fromBic: i.senderBic, toBic: 'CITIUS33XXX', ledgerDeltas: [{ actorId: 'dbtrAgt', settledDelta: -25, badgeNote: '-$25' }, { actorId: 'interm', settledDelta: 25, badgeNote: '+$25' }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: '25.00', attrValue: 'USD', lineage: 'CARRIED' }] },
    );
    return hops;
  },
};

export const s24BankDraftStopCheque: ScenarioDefinition = {
  number: 24, slug: '24-bank-draft-stop-cheque', pillar: 'I',
  title: 'Cross-Border Bank Draft Presentment & Urgent Stop-Cheque',
  shortStory: 'Digitally present a paper bank draft (camt.107) and clear via pacs.009 — or trigger an urgent stop-payment (camt.108/109).',
  ahaConcept: 'Even legacy paper bank drafts rely on modern ISO 20022 notifications for fraud verification and stop-payments.',
  protocolsUsed: ['camt.107', 'pacs.009', 'camt.054', 'camt.108', 'camt.109'],
  defaultInputs: { senderName: 'Drawer Corp', receiverName: 'Payee Ltd', amount: 15000, currency: 'GBP', uetr: '24242424-7b6f-4491-a06f-b548d5a70024', endToEndId: 'CHQ-008941' },
  controls: [{
    id: 'chequeEvent', label: 'Cheque Event', type: 'select', defaultValue: 'NORMAL_PRESENTMENT',
    options: [
      { value: 'NORMAL_PRESENTMENT', label: 'NORMAL_PRESENTMENT', effectHint: 'Clears cleanly via pacs.009.' },
      { value: 'LOST_STOP_PAYMENT', label: 'LOST_STOP_PAYMENT (camt.108/109)', effectHint: 'Draft blocked before payout.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'collectBank', name: 'Collecting Bank', role: 'Presenting FI', identifier: i.receiverBic, initialBalance: 0, currency: i.currency, track: 'MAIN' },
    { id: 'draweeBank', name: 'Drawee Bank', role: 'Issuing FI', identifier: i.senderBic, initialBalance: 50000, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const stop = o.chequeEvent === 'LOST_STOP_PAYMENT';
    const amt = i.amount.toFixed(2);
    if (stop) {
      return [
        { hopNumber: 1, id: 'chq-108', fromActorId: 'draweeBank', toActorId: 'collectBank', elapsedTime: 't + 0 s', formatId: 'camt.108.001.01', badgeText: 'camt.108 STOP', headline: 'Urgent Stop-Cheque Request', plainStory: 'Paper draft reported lost; immediate block broadcast.', isException: true, fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'chqNb', value: 'CHQ-008941', lineage: 'BORN' }] },
        { hopNumber: 2, id: 'chq-109', fromActorId: 'collectBank', toActorId: 'draweeBank', elapsedTime: 't + 400 ms', formatId: 'camt.109.001.01', badgeText: 'camt.109 STPP', headline: 'Stop Order Confirmed', plainStory: 'Zero funds paid; draft serial flagged.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'stopSts', value: 'STPP', lineage: 'BORN' }] },
      ];
    }
    return [
      { hopNumber: 1, id: 'chq-107', fromActorId: 'collectBank', toActorId: 'draweeBank', elapsedTime: 't + 0 s', formatId: 'camt.107.001.01', badgeText: 'camt.107', headline: 'Digital Cheque Presentment', plainStory: 'Draft image & serial transmitted for clearing.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'chqAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'chq-p009', fromActorId: 'draweeBank', toActorId: 'collectBank', elapsedTime: 't + 4 hrs', formatId: 'pacs.009.001.08', badgeText: 'pacs.009', headline: 'Interbank Cover Settled', plainStory: 'Issuing bank transfers draft funds.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'draweeBank', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'collectBank', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
      { hopNumber: 3, id: 'chq-054', fromActorId: 'collectBank', toActorId: 'collectBank', elapsedTime: 't + 4.1 hrs', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Draft Proceeds Credited', plainStory: 'Beneficiary funds become available.', fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    ];
  },
};

export const s25AccountSwitching: ScenarioDefinition = {
  number: 25, slug: '25-automated-account-switching', pillar: 'I',
  title: 'Automated Consumer Bank Account Switching Suite',
  shortStory: 'Automatically move direct debits, salary redirections, and closing balance between rival banks using acmt.027–036.',
  ahaConcept: 'Moving a customer balance, direct debits, and incoming salary redirections automatically between rival banks.',
  protocolsUsed: ['acmt.027', 'acmt.028', 'acmt.030', 'acmt.033', 'acmt.035', 'acmt.036'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'New Bank Account', amount: 3450, currency: 'GBP', uetr: '25252525-7b6f-4491-a06f-b548d5a70025', endToEndId: 'SWITCH-2501' },
  controls: [{
    id: 'switchCondition', label: 'Switch Condition', type: 'select', defaultValue: 'CLEAN_BALANCE_SWITCH',
    options: [
      { value: 'CLEAN_BALANCE_SWITCH', label: 'CLEAN_BALANCE_SWITCH (acmt.035)', effectHint: 'Transfers balance and completes switch.' },
      { value: 'UNRESOLVED_OVERDRAFT', label: 'UNRESOLVED_OVERDRAFT (acmt.036)', effectHint: 'Terminates switch cleanly.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'oldBank', name: 'Old Bank', role: 'Closing FI', identifier: i.senderBic, initialBalance: 3450, currency: i.currency, track: 'MAIN' },
    { id: 'newBank', name: 'New Bank', role: 'Opening FI', identifier: i.receiverBic, initialBalance: 0, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const blocked = o.switchCondition === 'UNRESOLVED_OVERDRAFT';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'sw-027', fromActorId: 'newBank', toActorId: 'oldBank', elapsedTime: 'Day 1', formatId: 'acmt.027.001.03', badgeText: 'acmt.027', headline: 'Request Direct Debit List', plainStory: 'New Bank pulls standing orders & mandates.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [] },
      { hopNumber: 2, id: 'sw-028', fromActorId: 'oldBank', toActorId: 'newBank', elapsedTime: 'Day 2', formatId: 'acmt.028.001.03', badgeText: 'acmt.028', headline: '4 Active Mandates Returned', plainStory: 'Old Bank exports recurring payments list.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'ddCount', value: '4', lineage: 'BORN' }] },
    ];
    if (blocked) {
      hops.push({ hopNumber: 3, id: 'sw-036', fromActorId: 'oldBank', toActorId: 'newBank', elapsedTime: 'Day 3', formatId: 'acmt.036.001.03', badgeText: 'acmt.036 TERM', headline: 'Switch Terminated (Overdraft)', plainStory: 'Unpaid overdraft blocks automated closure.', isException: true, fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'rsnCd', value: 'OVRD', lineage: 'BORN' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 3, id: 'sw-030', fromActorId: 'newBank', toActorId: 'oldBank', elapsedTime: 'Day 4', formatId: 'acmt.030.001.03', badgeText: 'acmt.030', headline: 'Enable Salary Redirection', plainStory: 'Future incoming credits reroute automatically.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [] },
      { hopNumber: 4, id: 'sw-033', fromActorId: 'oldBank', toActorId: 'newBank', elapsedTime: 'Day 6', formatId: 'acmt.033.001.03', badgeText: 'acmt.033', headline: 'Closing Balance Swept', plainStory: `Transfers ${i.currency} ${amt} to New Bank.`, fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'oldBank', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'newBank', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'balAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: 5, id: 'sw-035', fromActorId: 'oldBank', toActorId: 'newBank', elapsedTime: 'Day 7', formatId: 'acmt.035.001.03', badgeText: 'acmt.035', headline: 'Account Switch Completed', plainStory: 'Old account closed; redirect active.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'stsCd', value: 'CMPL', lineage: 'BORN' }] },
    );
    return hops;
  },
};

export const s26TechnicalGatewayReject: ScenarioDefinition = {
  number: 26, slug: '26-technical-gateway-reject', pillar: 'I',
  title: 'Technical XML Schema Rejection & Network Outage Alert',
  shortStory: 'See technical admi.* messages handle broken XML schemas (admi.002), clean receipts (admi.007), RTGS outages (admi.004), and advisories (admi.024).',
  ahaConcept: 'Syntax or signature errors are dropped at the front gate (admi.002) before any banking business logic (pacs.002) runs.',
  protocolsUsed: ['admi.002', 'admi.007', 'admi.004', 'admi.024'],
  defaultInputs: { senderName: 'Origin Bank GW', receiverName: 'Network Gateway', amount: 0, currency: 'EUR', uetr: '26262626-7b6f-4491-a06f-b548d5a70026', endToEndId: 'GW-2601' },
  controls: [{
    id: 'adminScenario', label: 'Admin Scenario', type: 'select', defaultValue: 'SCHEMA_REJECT_ADMI002',
    options: [
      { value: 'SCHEMA_REJECT_ADMI002', label: 'SCHEMA_REJECT_ADMI002', effectHint: 'Malformed XML dropped at gate.' },
      { value: 'RECEIPT_ACK_ADMI007', label: 'RECEIPT_ACK_ADMI007', effectHint: 'Clean schema acknowledgement.' },
      { value: 'RTGS_OUTAGE_ADMI004', label: 'RTGS_OUTAGE_ADMI004', effectHint: 'Planned maintenance broadcast.' },
      { value: 'CORRESPONDENCE_ADMI024', label: 'CORRESPONDENCE_ADMI024', effectHint: 'Network advisory bulletin.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'bank', name: i.senderName, role: 'Member Bank', identifier: i.senderBic, track: 'MAIN' },
    { id: 'gw', name: i.receiverName, role: 'Network Gate', identifier: 'SWIFTGW01XXX', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const mode = o.adminScenario ?? 'SCHEMA_REJECT_ADMI002';
    if (mode === 'RECEIPT_ACK_ADMI007') return [{ hopNumber: 1, id: 'adm-007', fromActorId: 'gw', toActorId: 'bank', elapsedTime: 't + 12 ms', formatId: 'admi.007.001.01', badgeText: 'admi.007', headline: 'Technical Receipt Ack', plainStory: 'Message passed XSD and signature validation.', fromBic: 'SWIFTGW01XXX', toBic: i.senderBic, fieldOverrides: [] }];
    if (mode === 'RTGS_OUTAGE_ADMI004') return [{ hopNumber: 1, id: 'adm-004', fromActorId: 'gw', toActorId: 'bank', elapsedTime: 't + 0 ms', formatId: 'admi.004.001.02', badgeText: 'admi.004', headline: 'RTGS Maintenance Broadcast', plainStory: 'All members alerted to scheduled outage window.', isException: true, fromBic: 'SWIFTGW01XXX', toBic: i.senderBic, fieldOverrides: [] }];
    if (mode === 'CORRESPONDENCE_ADMI024') return [{ hopNumber: 1, id: 'adm-024', fromActorId: 'gw', toActorId: 'bank', elapsedTime: 't + 0 ms', formatId: 'admi.024.001.01', badgeText: 'admi.024', headline: 'Operational Advisory Sent', plainStory: 'Free-format holiday cutoff bulletin distributed.', fromBic: 'SWIFTGW01XXX', toBic: i.senderBic, fieldOverrides: [] }];
    return [{ hopNumber: 1, id: 'adm-002', fromActorId: 'gw', toActorId: 'bank', elapsedTime: 't + 15 ms', formatId: 'admi.002.001.01', badgeText: 'admi.002 RJCT', headline: 'Malformed XML Dropped at Gate', plainStory: 'Invalid BICFI in head.001 AppHdr — business logic never ran.', isException: true, fromBic: 'SWIFTGW01XXX', toBic: i.senderBic, fieldOverrides: [] }];
  },
};
