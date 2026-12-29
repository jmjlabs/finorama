import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s11ConfirmationOfPayee: ScenarioDefinition = {
  number: 11, slug: '11-confirmation-of-payee', pillar: 'I',
  title: 'Pre-Payment Confirmation of Payee (Account Name Verification)',
  shortStory: 'Check account ownership with acmt.023/024 before submitting pain.001, preventing authorized push payment fraud.',
  ahaConcept: 'Real-time pre-checks stop authorized push payment fraud before pain.001 is ever submitted.',
  protocolsUsed: ['acmt.023', 'acmt.024', 'acmt.022', 'pain.001', 'pacs.008'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Alex Chen', amount: 1500, currency: 'GBP', uetr: '11111111-7b6f-4491-a06f-b548d5a70011', endToEndId: 'E2E-COP-1101' },
  controls: [{
    id: 'matchResult', label: 'Match Result', type: 'select', defaultValue: 'EXACT_MATCH',
    options: [
      { value: 'EXACT_MATCH', label: 'EXACT_MATCH', effectHint: 'Proceeds immediately to pain.001 -> pacs.008.' },
      { value: 'CLOSE_MATCH', label: 'CLOSE_MATCH (+ acmt.022)', effectHint: 'Shows corrected legal name and routing advice.' },
      { value: 'NO_MATCH', label: 'NO_MATCH (Abort)', effectHint: 'User stops scam payment before money moves.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'debtor', name: i.senderName, role: 'Debtor', identifier: i.senderAccount, initialBalance: 3000, currency: i.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Creditor Agent', identifier: i.receiverBic, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const res = o.matchResult ?? 'EXACT_MATCH';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'cop-req', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 40 ms', formatId: 'acmt.023.001.03', badgeText: 'acmt.023', headline: 'Verify Payee Name', plainStory: `Checks whether "${i.receiverName}" owns ${i.receiverAccount}.`, fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'ptyNm', value: i.receiverName, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'cop-rsp', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 120 ms', formatId: 'acmt.024.001.03', badgeText: res === 'NO_MATCH' ? 'acmt.024 NMTC' : 'acmt.024', headline: `Match Result: ${res}`, plainStory: res === 'NO_MATCH' ? 'Name does NOT match — warning shown, user aborts.' : res === 'CLOSE_MATCH' ? 'Close match found; corrected name returned.' : 'Exact match confirmed.', isException: res === 'NO_MATCH', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'vrfctn', value: res === 'NO_MATCH' ? 'false' : 'true', lineage: 'BORN' }, { fieldId: 'rsnCd', value: res === 'NO_MATCH' ? 'NMTC' : res === 'CLOSE_MATCH' ? 'CMTC' : 'MTCH', forceActive: true, lineage: 'BORN' }] },
    ];
    if (res === 'NO_MATCH') return hops;
    if (res === 'CLOSE_MATCH') hops.push({ hopNumber: 3, id: 'cop-022', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 180 ms', formatId: 'acmt.022.001.03', badgeText: 'acmt.022', headline: 'Corrected Name & Routing Advice', plainStory: 'Returns the exact registered name for confirmation.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'updNm', value: `${i.receiverName} Studio Ltd`, lineage: 'BORN' }] });
    hops.push(
      { hopNumber: hops.length + 1, id: 'cop-p001', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 2.4 s', formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'User Confirms & Submits', plainStory: 'Customer proceeds with confidence.', fieldOverrides: [{ fieldId: 'instdAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: hops.length + 1, id: 'cop-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 2.8 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Interbank Transfer Released', plainStory: 'Funds transfer safely to verified payee.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'debtor', settledDelta: -i.amount, badgeNote: `-${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    );
    return hops;
  },
};

export const s12TreasuryPreAdvice: ScenarioDefinition = {
  number: 12, slug: '12-treasury-pre-advice', pillar: 'I',
  title: 'Expected Incoming Wire Pre-Advice (Treasury Heads-Up)',
  shortStory: 'A corporate treasury warns its bank about an expected $50M inflow via camt.057 before matching pacs.009/camt.054 or canceling with camt.058.',
  ahaConcept: 'Large corporate treasuries warn their receiving bank ahead of $50M inflows to manage intraday liquidity.',
  protocolsUsed: ['camt.057', 'camt.058', 'pacs.009', 'camt.054'],
  defaultInputs: { senderName: 'Global Treasury', receiverName: 'Apex Holdings', amount: 50000000, currency: 'USD', uetr: '12121212-7b6f-4491-a06f-b548d5a70012', endToEndId: 'E2E-ADV-1201' },
  controls: [{
    id: 'dealStatus', label: 'Deal Status', type: 'select', defaultValue: 'WIRE_ARRIVES',
    options: [
      { value: 'WIRE_ARRIVES', label: 'WIRE_ARRIVES (Matched)', effectHint: 'pacs.009 arrives and matches camt.057.' },
      { value: 'DEAL_CANCELLED', label: 'DEAL_CANCELLED (camt.058)', effectHint: 'Treasurer cancels expected inflow.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'corp', name: i.receiverName, role: 'Treasury ERP', identifier: i.receiverAccount, initialBalance: 10000000, currency: i.currency, track: 'MAIN' },
    { id: 'bank', name: 'Receiving Bank', role: 'Creditor Agent', identifier: i.receiverBic, track: 'MAIN' },
    { id: 'sender', name: 'Counterparty Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'adv-c057', fromActorId: 'corp', toActorId: 'bank', elapsedTime: 't + 0 s', formatId: 'camt.057.001.06', badgeText: 'camt.057', headline: 'Expected $50M Inflow Pre-Advice', plainStory: `Treasury alerts bank to expect ${i.currency} ${amt} today.`, fieldOverrides: [{ fieldId: 'amt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
    ];
    if (o.dealStatus === 'DEAL_CANCELLED') {
      hops.push({ hopNumber: 2, id: 'adv-c058', fromActorId: 'corp', toActorId: 'bank', elapsedTime: 't + 2 hrs', formatId: 'camt.058.001.06', badgeText: 'camt.058', headline: 'Pre-Advice Cancelled', plainStory: 'Underlying deal fell through; liquidity forecast adjusted.', isException: true, fieldOverrides: [{ fieldId: 'orgnlId', value: 'CAMT057-20261229-01', lineage: 'CARRIED' }] });
      return hops;
    }
    hops.push(
      { hopNumber: 2, id: 'adv-p009', fromActorId: 'sender', toActorId: 'bank', elapsedTime: 't + 3 hrs', formatId: 'pacs.009.001.08', badgeText: 'pacs.009', headline: 'Expected Wire Arrives', plainStory: 'Bank liquidity desk matches the inflow against camt.057.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
      { hopNumber: 3, id: 'adv-c054', fromActorId: 'bank', toActorId: 'corp', elapsedTime: 't + 3 hrs 2s', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Matched Receipt Posted', plainStory: 'Corporate treasury confirms cleared liquidity.', ledgerDeltas: [{ actorId: 'corp', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    );
    return hops;
  },
};

export const s13StandaloneRemittance: ScenarioDefinition = {
  number: 13, slug: '13-standalone-b2b-remittance', pillar: 'I',
  title: '200-Invoice B2B Payment (Detached Standalone Remittance)',
  shortStory: 'Send cash on the payment rail (pacs.008) while 200 structured invoices travel separately via remt.001 XML or remt.002 URI link.',
  ahaConcept: 'Massive B2B credit-note tables travel separately from narrow clearing rails and rejoin at the supplier ERP via UETR.',
  protocolsUsed: ['pacs.008', 'remt.001', 'remt.002', 'camt.054'],
  defaultInputs: { senderName: 'Northwind Corp', receiverName: 'Global Parts Ltd', amount: 84200, currency: 'GBP', uetr: '13131313-7b6f-4491-a06f-b548d5a70013', endToEndId: 'E2E-B2B-1301' },
  controls: [{
    id: 'remittanceDelivery', label: 'Remittance Delivery', type: 'select', defaultValue: 'REMT_001_DIRECT',
    options: [
      { value: 'REMT_001_DIRECT', label: 'REMT_001_DIRECT (XML)', effectHint: 'Sends full structured 200-invoice XML.' },
      { value: 'REMT_002_LOCATION', label: 'REMT_002_LOCATION (URI)', effectHint: 'Sends lightweight HTTPS download pointer.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'buyer', name: i.senderName, role: 'Buyer ERP', identifier: i.senderAccount, initialBalance: 150000, currency: i.currency, track: 'MAIN' },
    { id: 'clearing', name: 'Payment Rail', role: 'Clearing', identifier: 'CLRRGB2LXXX', track: 'MAIN' },
    { id: 'supplier', name: i.receiverName, role: 'Supplier ERP', identifier: i.receiverAccount, initialBalance: 20000, currency: i.currency, track: 'COVER' },
  ],
  buildHops: (i, o) => {
    const isUri = o.remittanceDelivery === 'REMT_002_LOCATION';
    const amt = i.amount.toFixed(2);
    return [
      { hopNumber: 1, id: 'remt-p008', fromActorId: 'buyer', toActorId: 'clearing', track: 'MAIN', elapsedTime: 't + 200 ms', formatId: 'pacs.008.001.08', badgeText: 'MAIN: pacs.008', headline: 'Slim Payment Leg Sent', plainStory: 'Carries only cash + UETR without stuffing 200 invoices into the clearing rail.', fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'buyer', settledDelta: -i.amount, badgeNote: `-${amt}` }], fieldOverrides: [{ fieldId: 'uetr', value: i.uetr, lineage: 'BORN' }, { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      isUri
        ? { hopNumber: 2, id: 'remt-002', fromActorId: 'buyer', toActorId: 'supplier', track: 'COVER', elapsedTime: 't + 350 ms', formatId: 'remt.002.001.02', badgeText: 'COVER: remt.002', headline: 'Detached Portal URI Pointer', plainStory: 'Supplier ERP follows the signed HTTPS URI to fetch all 200 invoices.', fieldOverrides: [{ fieldId: 'uetr', value: i.uetr, lineage: 'CARRIED' }] }
        : { hopNumber: 2, id: 'remt-001', fromActorId: 'buyer', toActorId: 'supplier', track: 'COVER', elapsedTime: 't + 350 ms', formatId: 'remt.001.001.04', badgeText: 'COVER: remt.001', headline: 'Detached 200-Invoice XML', plainStory: 'Structured invoice breakdown travels out-of-band linked by UETR.', fieldOverrides: [{ fieldId: 'uetr', value: i.uetr, lineage: 'CARRIED' }, { fieldId: 'ttlAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
      { hopNumber: 3, id: 'remt-c054', fromActorId: 'clearing', toActorId: 'supplier', track: 'MAIN', elapsedTime: 't + 900 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054 Matched', headline: 'Auto-Reconciled via UETR', plainStory: 'Supplier ERP matches the incoming cash to all 200 invoices automatically.', ledgerDeltas: [{ actorId: 'supplier', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'uetr', value: i.uetr, forceActive: true, lineage: 'CARRIED' }, { fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    ];
  },
};

export const s14EmandateLifecycle: ScenarioDefinition = {
  number: 14, slug: '14-emandate-lifecycle', pillar: 'I',
  title: 'E-Mandate Amendment, Suspension, Copy & Cancellation',
  shortStory: 'Manage an existing recurring billing mandate across pain.010 (Amend), pain.018 (Suspend), pain.017 (Copy), and pain.011 (Cancel).',
  ahaConcept: 'How recurring billing authorizations update bank accounts or pause seasonally without breaking subscriptions.',
  protocolsUsed: ['pain.010', 'pain.018', 'pain.017', 'pain.011', 'pain.012'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Metro Grid Electric', amount: 0, currency: 'GBP', uetr: '14141414-7b6f-4491-a06f-b548d5a70014', endToEndId: 'MNDT-UTIL-8841' },
  controls: [{
    id: 'mandateAction', label: 'Mandate Action', type: 'select', defaultValue: 'AMEND_PAIN010',
    options: [
      { value: 'AMEND_PAIN010', label: 'AMEND_PAIN010 (New IBAN)', effectHint: 'Updates debtor bank account.' },
      { value: 'SUSPEND_PAIN018', label: 'SUSPEND_PAIN018 (Pause)', effectHint: 'Temporarily pauses auto-pay.' },
      { value: 'COPY_PAIN017', label: 'COPY_PAIN017 (Archive)', effectHint: 'Fetches signed copy for audit.' },
      { value: 'CANCEL_PAIN011', label: 'CANCEL_PAIN011 (End)', effectHint: 'Terminates mandate permanently.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'debtor', name: i.senderName, role: 'Debtor', identifier: i.senderAccount, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
    { id: 'biller', name: i.receiverName, role: 'Creditor (Biller)', identifier: i.receiverAccount, track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const act = o.mandateAction ?? 'AMEND_PAIN010';
    const map: Record<string, { fmt: string; badge: string; title: string; note: string }> = {
      AMEND_PAIN010: { fmt: 'pain.010.001.06', badge: 'pain.010', title: 'Mandate Amended (New IBAN)', note: 'Updates recurring debit account seamlessly.' },
      SUSPEND_PAIN018: { fmt: 'pain.018.001.02', badge: 'pain.018', title: 'Mandate Suspended', note: 'Pauses seasonal billing without deleting contract.' },
      COPY_PAIN017: { fmt: 'pain.017.001.02', badge: 'pain.017', title: 'Mandate Copy Requested', note: 'Audits original signed authorization.' },
      CANCEL_PAIN011: { fmt: 'pain.011.001.06', badge: 'pain.011', title: 'Mandate Cancelled', note: 'Permanently stops all future pulls.' },
    };
    const m = map[act] ?? map.AMEND_PAIN010;
    return [
      { hopNumber: 1, id: 'mndt-req', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 0 s', formatId: m.fmt, badgeText: m.badge, headline: m.title, plainStory: m.note, fieldOverrides: act === 'AMEND_PAIN010' ? [{ fieldId: 'newIban', value: 'GB82WEST12345698765432', forceActive: true, lineage: 'BORN' }] : [] },
      { hopNumber: 2, id: 'mndt-ack', fromActorId: 'dbtrAgt', toActorId: 'biller', elapsedTime: 't + 600 ms', formatId: 'pain.012.001.06', badgeText: 'pain.012 OK', headline: 'Mandate Lifecycle Confirmed', plainStory: 'Biller updates its mandate registry.', fieldOverrides: [{ fieldId: 'accptd', value: 'true', lineage: 'BORN' }] },
    ];
  },
};
