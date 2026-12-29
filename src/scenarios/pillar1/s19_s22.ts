import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s19MultilateralNet: ScenarioDefinition = {
  number: 19, slug: '19-clearing-multilateral-net', pillar: 'I',
  title: 'Clearing House Multilateral Net Batch Settlement (pacs.029)',
  shortStory: 'A domestic clearing house nets 10,000 retail payments into 1 atomic pacs.029 batch sent to the central bank.',
  ahaConcept: 'Instead of settling every $10 transfer at the central bank, clearing systems settle net winners vs. net losers at cutoff.',
  protocolsUsed: ['pacs.029', 'pacs.002', 'camt.053'],
  defaultInputs: { senderName: 'Member A (Net Loser)', receiverName: 'Member B (Net Winner)', amount: 4200000, currency: 'GBP', uetr: '19191919-7b6f-4491-a06f-b548d5a70019', endToEndId: 'CYCLE-04-PM' },
  controls: [{
    id: 'memberDefault', label: 'Member Funding', type: 'select', defaultValue: 'ALL_FUNDED',
    options: [
      { value: 'ALL_FUNDED', label: 'ALL_FUNDED (Atomic Settle)', effectHint: 'All net positions settle together.' },
      { value: 'MEMBER_SHORTFALL', label: 'MEMBER_SHORTFALL', effectHint: 'Central bank rejects & recalculates batch.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'clearing', name: 'Clearing House', role: 'Netting Engine', identifier: 'CLRRGB2LXXX', track: 'MAIN' },
    { id: 'cb', name: 'Central Bank', role: 'RTGS Settlement', identifier: 'BKENGB2LXXX', track: 'MAIN' },
    { id: 'winner', name: i.receiverName, role: 'Net Winner', identifier: i.receiverBic, initialBalance: 10000000, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const short = o.memberDefault === 'MEMBER_SHORTFALL';
    const amt = i.amount.toFixed(2);
    return [
      { hopNumber: 1, id: 'net-p029', fromActorId: 'clearing', toActorId: 'cb', elapsedTime: 't + 0 s', formatId: 'pacs.029.001.01', badgeText: 'pacs.029', headline: '10,000 Payments Netted to 1 Request', plainStory: `All-or-none net batch of ${i.currency} ${amt} sent at cutoff.`, fromBic: 'CLRRGB2LXXX', toBic: 'BKENGB2LXXX', fieldOverrides: [{ fieldId: 'netAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'net-p002', fromActorId: 'cb', toActorId: 'clearing', elapsedTime: 't + 320 ms', formatId: 'pacs.002.001.10', badgeText: short ? 'pacs.002 RJCT' : 'pacs.002 ACSC', headline: short ? 'Shortfall — Whole Batch Recalculated' : 'Atomic Net Batch Settled', plainStory: short ? 'One member lacked liquidity; batch unwinds cleanly.' : 'All winners and losers settle atomically.', isException: short, fromBic: 'BKENGB2LXXX', toBic: 'CLRRGB2LXXX', ledgerDeltas: short ? undefined : [{ actorId: 'winner', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'txSts', value: short ? 'RJCT' : 'ACSC', lineage: 'BORN' }, ...(short ? [{ fieldId: 'rsnCd', value: 'AM04', forceActive: true, lineage: 'BORN' as const }] : [])] },
      { hopNumber: 3, id: 'net-c053', fromActorId: 'cb', toActorId: 'winner', elapsedTime: 't + 14 hrs', formatId: 'camt.053.001.08', badgeText: 'camt.053', headline: 'End-of-Day Clearing Statement', plainStory: 'Legal closing statement records the net settlement line.', fieldOverrides: [{ fieldId: 'balAmt', value: (short ? 10000000 : 10000000 + i.amount).toFixed(2), attrValue: i.currency, lineage: 'TRANSFORMED' }] },
    ];
  },
};

export const s20LiquiditySweep: ScenarioDefinition = {
  number: 20, slug: '20-central-bank-liquidity-sweep', pillar: 'I',
  title: 'Central Bank Reserve Top-Up into Instant-Payment Pool',
  shortStory: 'Move reserves between a bank main RTGS account and its 24/7 instant payment sub-account using camt.050 or camt.051.',
  ahaConcept: 'How banks pre-fund dedicated central-bank sub-accounts so instant payments keep clearing at 3 AM on Sunday.',
  protocolsUsed: ['camt.050', 'camt.051', 'camt.054'],
  defaultInputs: { senderName: 'Main RTGS Reserve', receiverName: '24/7 Instant Pool', amount: 5000000, currency: 'EUR', uetr: '20202020-7b6f-4491-a06f-b548d5a70020', endToEndId: 'SWEEP-2001' },
  controls: [{
    id: 'sweepDirection', label: 'Sweep Direction', type: 'select', defaultValue: 'TOP_UP_CAMT050',
    options: [
      { value: 'TOP_UP_CAMT050', label: 'TOP_UP_CAMT050 (Fund Instant)', effectHint: 'Main RTGS -> 24/7 Instant Sub-Account.' },
      { value: 'DRAIN_EXCESS_CAMT051', label: 'DRAIN_EXCESS_CAMT051 (Drain)', effectHint: 'Instant Pool -> Main RTGS Reserve.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'rtgs', name: 'Main RTGS Acct', role: 'Central Bank', identifier: 'RTGS-MAIN', initialBalance: 40000000, currency: i.currency, track: 'MAIN' },
    { id: 'tips', name: 'Instant Sub-Acct', role: '24/7 Pool', identifier: 'RTGS-INSTANT-POOL-01', initialBalance: 2000000, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const drain = o.sweepDirection === 'DRAIN_EXCESS_CAMT051';
    const amt = i.amount.toFixed(2);
    return [
      drain
        ? { hopNumber: 1, id: 'swp-051', fromActorId: 'tips', toActorId: 'rtgs', elapsedTime: 't + 0 s', formatId: 'camt.051.001.05', badgeText: 'camt.051', headline: 'Drain Excess Liquidity Back to RTGS', plainStory: `Returns ${i.currency} ${amt} to earn overnight central-bank interest.`, ledgerDeltas: [{ actorId: 'tips', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'rtgs', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, attrValue: i.currency, lineage: 'BORN' }] }
        : { hopNumber: 1, id: 'swp-050', fromActorId: 'rtgs', toActorId: 'tips', elapsedTime: 't + 0 s', formatId: 'camt.050.001.05', badgeText: 'camt.050', headline: 'Top Up 24/7 Instant Payment Pool', plainStory: `Pre-funds ${i.currency} ${amt} for weekend instant clearing.`, ledgerDeltas: [{ actorId: 'rtgs', settledDelta: -i.amount, badgeNote: `-${amt}` }, { actorId: 'tips', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'amt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'swp-054', fromActorId: 'rtgs', toActorId: 'tips', elapsedTime: 't + 180 ms', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Pool Balance Updated', plainStory: 'Treasury confirms updated instant-pool headroom.', fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] },
    ];
  },
};

export const s21PaymentAmendment: ScenarioDefinition = {
  number: 21, slug: '21-payment-details-amendment', pillar: 'I',
  title: 'In-Flight / Post-Settlement Payment Details Amendment',
  shortStory: 'Fix a typo in an invoice reference without bouncing cash back and forth — compare legacy camt.087 vs SR2026 camt.110/111.',
  ahaConcept: 'Fixing a wrong value date or invoice reference on an existing wire without bouncing the cash back and forth.',
  protocolsUsed: ['pacs.008', 'camt.087', 'camt.029', 'camt.110', 'camt.111'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Alex Chen', amount: 8500, currency: 'USD', uetr: '21212121-7b6f-4491-a06f-b548d5a70021', endToEndId: 'INV-9042-TYPO' },
  controls: [{
    id: 'schemaGeneration', label: 'Schema Generation', type: 'select', defaultValue: 'LEGACY_CAMT087',
    options: [
      { value: 'LEGACY_CAMT087', label: 'LEGACY_CAMT087 (+ camt.029)', effectHint: 'Classic request-to-modify workflow.' },
      { value: 'SR2026_CAMT110_111', label: 'SR2026_CAMT110_111', effectHint: 'Unified CBPR+ SR 2026 investigation suite.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Creditor Agent', identifier: i.receiverBic, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const sr26 = o.schemaGeneration === 'SR2026_CAMT110_111';
    const amt = i.amount.toFixed(2);
    return [
      { hopNumber: 1, id: 'amd-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 0 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Wire Sent With Typo in Ref', plainStory: 'Cash landed safely, but invoice reference has a typo.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
      sr26
        ? { hopNumber: 2, id: 'amd-110', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 1 hr', formatId: 'camt.110.001.01', badgeText: 'camt.110', headline: 'Unified SR2026 Modify Request', plainStory: 'Requests reference correction using camt.110.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'invTp', value: 'MODI', lineage: 'BORN' }] }
        : { hopNumber: 2, id: 'amd-087', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 1 hr', formatId: 'camt.087.001.06', badgeText: 'camt.087', headline: 'Request to Modify Payment', plainStory: 'Supplies corrected invoice reference without returning funds.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'modVal', value: 'INV-9042-FIXED', lineage: 'BORN' }] },
      sr26
        ? { hopNumber: 3, id: 'amd-111', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 2 hrs', formatId: 'camt.111.001.01', badgeText: 'camt.111', headline: 'Modification Accepted (SR2026)', plainStory: 'Creditor bank applies fix and closes case.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'invSts', value: 'ACPT', lineage: 'BORN' }] }
        : { hopNumber: 3, id: 'amd-029', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 2 hrs', formatId: 'camt.029.001.09', badgeText: 'camt.029', headline: 'Modification Accepted', plainStory: 'Creditor bank updates reference in-place.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'conf', value: 'MODI', lineage: 'BORN' }] },
    ];
  },
};

export const s22UnableToApply: ScenarioDefinition = {
  number: 22, slug: '22-unable-to-apply-investigation', pillar: 'I',
  title: '"Unable to Apply" & Missing Beneficiary Info Investigation',
  shortStory: 'A wire reaches Creditor Bank with incomplete beneficiary info and sits in suspense until clarified (classic camt.026/028 vs SR2026 camt.110/111).',
  ahaConcept: 'What happens when cash reaches a bank with an incomplete account name and sits in suspense until clarified.',
  protocolsUsed: ['pacs.008', 'camt.026', 'camt.028', 'camt.029', 'camt.110', 'camt.111', 'camt.054'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Incomplete Name', amount: 3200, currency: 'GBP', uetr: '22222222-7b6f-4491-a06f-b548d5a70022', endToEndId: 'E2E-UTA-2201' },
  controls: [{
    id: 'workflowVersion', label: 'Workflow Version', type: 'select', defaultValue: 'CLASSIC_CAMT026_028',
    options: [
      { value: 'CLASSIC_CAMT026_028', label: 'CLASSIC_CAMT026_028', effectHint: 'Uses camt.026 -> camt.028 -> camt.029.' },
      { value: 'CBPR_SR2026_CAMT110_111', label: 'CBPR_SR2026_CAMT110_111', effectHint: 'Uses unified camt.110 / camt.111.' },
    ],
  }],
  buildActors: (i) => [
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: i.senderBic, track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Suspense Account', identifier: i.receiverBic, initialBalance: 0, currency: i.currency, track: 'MAIN' },
    { id: 'creditor', name: 'Studio Chen LLP', role: 'Beneficiary', identifier: i.receiverAccount, initialBalance: 500, currency: i.currency, track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const sr26 = o.workflowVersion === 'CBPR_SR2026_CAMT110_111';
    const amt = i.amount.toFixed(2);
    const hops: TransactionHop[] = [
      { hopNumber: 1, id: 'uta-p008', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 0 s', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 SUSPENSE', headline: 'Funds Parked in Suspense Account', plainStory: 'Beneficiary name incomplete; cash held pending clarification.', isException: true, fromBic: i.senderBic, toBic: i.receiverBic, ledgerDeltas: [{ actorId: 'cdtrAgt', holdDelta: i.amount, badgeNote: `Suspense +${amt}` }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: amt, attrValue: i.currency, lineage: 'BORN' }] },
    ];
    if (sr26) {
      hops.push(
        { hopNumber: 2, id: 'uta-110', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 2 hrs', formatId: 'camt.110.001.01', badgeText: 'camt.110 UTAP', headline: 'SR2026 Unable-to-Apply Request', plainStory: 'Asks origin bank for missing beneficiary details.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'invTp', value: 'UTAP', lineage: 'BORN' }] },
        { hopNumber: 3, id: 'uta-111', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 5 hrs', formatId: 'camt.111.001.01', badgeText: 'camt.111', headline: 'Clarification Supplied', plainStory: 'Full beneficiary name verified and returned.', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'invSts', value: 'ACPT', lineage: 'BORN' }] },
      );
    } else {
      hops.push(
        { hopNumber: 2, id: 'uta-026', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 2 hrs', formatId: 'camt.026.001.07', badgeText: 'camt.026', headline: 'Unable to Apply Notice', plainStory: 'Flags missing field code MM21.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'justfn', value: 'MM21', lineage: 'BORN' }] },
        { hopNumber: 3, id: 'uta-028', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 5 hrs', formatId: 'camt.028.001.09', badgeText: 'camt.028', headline: 'Additional Payment Info Sent', plainStory: 'Provides full legal name "Studio Chen LLP".', fromBic: i.senderBic, toBic: i.receiverBic, fieldOverrides: [{ fieldId: 'cdtrNm', value: 'Studio Chen LLP', lineage: 'BORN' }] },
        { hopNumber: 4, id: 'uta-029', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 5.5 hrs', formatId: 'camt.029.001.09', badgeText: 'camt.029', headline: 'Investigation Closed', plainStory: 'Suspense cleared cleanly.', fromBic: i.receiverBic, toBic: i.senderBic, fieldOverrides: [{ fieldId: 'conf', value: 'APPL', lineage: 'BORN' }] },
      );
    }
    hops.push({ hopNumber: hops.length + 1, id: 'uta-054', fromActorId: 'cdtrAgt', toActorId: 'creditor', elapsedTime: 't + 6 hrs', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Beneficiary Credited', plainStory: 'Funds move out of suspense into final beneficiary account.', ledgerDeltas: [{ actorId: 'cdtrAgt', holdDelta: -i.amount, badgeNote: 'Cleared' }, { actorId: 'creditor', settledDelta: i.amount, badgeNote: `+${amt}` }], fieldOverrides: [{ fieldId: 'ntryAmt', value: amt, attrValue: i.currency, lineage: 'CARRIED' }] });
    return hops;
  },
};
