import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s53RtgsQueueReorder: ScenarioDefinition = {
  number: 53, slug: '53-rtgs-queue-reorder-backup', pillar: 'IV',
  title: 'Central-Bank RTGS Queue Reordering, Cancellation & Contingency Payment',
  shortStory: 'Inspect queued RTGS wires (camt.005/006), promote a critical wire to URGENT (camt.007), cancel (camt.008), or inject contingency funds (camt.023).',
  ahaConcept: 'When a bank outgoing wires gridlock waiting for incoming cash, treasurers reach into the central-bank queue to promote critical payments.',
  protocolsUsed: ['camt.005', 'camt.006', 'camt.007', 'camt.008', 'camt.023', 'camt.025'],
  defaultInputs: { senderName: 'Treasury Ops', receiverName: 'RTGS Queue', amount: 12000000, currency: 'EUR', uetr: '53-rtgs', endToEndId: 'Q-5301' },
  controls: [{ id: 'treasurerAction', label: 'Queue Action', type: 'select', defaultValue: 'PROMOTE_PRIORITY_CAMT007', options: [{ value: 'PROMOTE_PRIORITY_CAMT007', label: 'PROMOTE_PRIORITY_CAMT007', effectHint: 'Promotes critical wire to front.' }, { value: 'CANCEL_QUEUED_CAMT008', label: 'CANCEL_QUEUED_CAMT008', effectHint: 'Cancels pending wire.' }, { value: 'CONTINGENCY_BACKUP_CAMT023', label: 'CONTINGENCY_BACKUP_CAMT023', effectHint: 'Emergency liquidity injection.' }] }],
  buildActors: () => [
    { id: 'ops', name: 'Bank Treasurer', role: 'Queue Control', identifier: 'TREAS01', track: 'MAIN' },
    { id: 'rtgs', name: 'Central Bank RTGS', role: 'FIFO Engine', identifier: 'TRGTXE2MXXX', initialBalance: 15000000, currency: 'EUR', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const act = o.treasurerAction ?? 'PROMOTE_PRIORITY_CAMT007';
    const cmd: TransactionHop =
      act === 'CANCEL_QUEUED_CAMT008'
        ? { hopNumber: 3, id: 'q-008', fromActorId: 'ops', toActorId: 'rtgs', elapsedTime: 't + 1.2 s', formatId: 'camt.008.001.08', badgeText: 'camt.008 Cancel', headline: 'Queued Wire Cancelled', plainStory: 'Frees queue slot and relieves gridlock.', isException: true, fieldOverrides: [] }
        : act === 'CONTINGENCY_BACKUP_CAMT023'
        ? { hopNumber: 3, id: 'q-023', fromActorId: 'ops', toActorId: 'rtgs', elapsedTime: 't + 1.2 s', formatId: 'camt.023.001.05', badgeText: 'camt.023 Backup', headline: 'Emergency Contingency Liquidity', plainStory: 'Injects backup reserve to unblock queue.', ledgerDeltas: [{ actorId: 'rtgs', settledDelta: 12000000, badgeNote: '+12M' }], fieldOverrides: [] }
        : { hopNumber: 3, id: 'q-007', fromActorId: 'ops', toActorId: 'rtgs', elapsedTime: 't + 1.2 s', formatId: 'camt.007.001.08', badgeText: 'camt.007 URGENT', headline: 'Promoted to Front of Queue', plainStory: 'Critical CLS wire jumps ahead of routine FIFO items.', fieldOverrides: [{ fieldId: 'sts', value: 'URGENT', lineage: 'BORN' }] };
    return [
      { hopNumber: 1, id: 'q-005', fromActorId: 'ops', toActorId: 'rtgs', elapsedTime: 't + 0 s', formatId: 'camt.005.001.09', badgeText: 'camt.005', headline: 'Query RTGS Outgoing Queue', plainStory: 'Checks wires stalled waiting for liquidity.', fieldOverrides: [] },
      { hopNumber: 2, id: 'q-006', fromActorId: 'rtgs', toActorId: 'ops', elapsedTime: 't + 250 ms', formatId: 'camt.006.001.09', badgeText: 'camt.006', headline: 'Queue Returned (14 Pending)', plainStory: 'Displays FIFO order & priority.', fieldOverrides: [] },
      cmd,
      { hopNumber: 4, id: 'q-025', fromActorId: 'rtgs', toActorId: 'ops', elapsedTime: 't + 1.6 s', formatId: 'camt.025.001.05', badgeText: 'camt.025 Ack', headline: 'Queue Change Confirmed', plainStory: 'RTGS confirms updated execution state.', fieldOverrides: [] },
    ];
  },
};

export const s54BilateralLimit: ScenarioDefinition = {
  number: 54, slug: '54-bilateral-credit-limit-cap', pillar: 'IV',
  title: 'Counterparty Risk & Bilateral Intraday Credit Limit Management',
  shortStory: 'Set a $25M bilateral intraday exposure cap (camt.011/101) and test whether an outgoing wire clears or pauses on breach.',
  ahaConcept: 'How banks set automated circuit-breaker caps on intraday exposure to another institution.',
  protocolsUsed: ['camt.009', 'camt.010', 'camt.011', 'camt.101', 'camt.012', 'camt.025'],
  defaultInputs: { senderName: 'Risk Desk', receiverName: 'Central Bank', amount: 25000000, currency: 'USD', uetr: '54-lmt', endToEndId: 'LMT-5401' },
  controls: [{ id: 'exposureTest', label: 'Exposure Test', type: 'select', defaultValue: 'WITHIN_CAP', options: [{ value: 'WITHIN_CAP', label: 'WITHIN_CAP ($18M Clears)', effectHint: 'Clears instantaneously.' }, { value: 'BREACHES_25M_CAP', label: 'BREACHES_25M_CAP (Auto-Hold)', effectHint: 'Central bank pauses wire.' }] }],
  buildActors: () => [
    { id: 'risk', name: 'Risk Officer', role: 'Limit Setter', identifier: 'RISK01', track: 'MAIN' },
    { id: 'rtgs', name: 'Central Bank', role: 'Circuit Breaker', identifier: 'FEDWIRE01', initialBalance: 25000000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const breach = o.exposureTest === 'BREACHES_25M_CAP';
    return [
      { hopNumber: 1, id: 'lm-009', fromActorId: 'risk', toActorId: 'rtgs', elapsedTime: 't + 0 s', formatId: 'camt.009.001.07', badgeText: 'camt.009', headline: 'Query Bilateral Limit', plainStory: 'Reads current counterparty exposure.', fieldOverrides: [] },
      { hopNumber: 2, id: 'lm-010', fromActorId: 'rtgs', toActorId: 'risk', elapsedTime: 't + 120 ms', formatId: 'camt.010.001.08', badgeText: 'camt.010', headline: 'Current Limit Returned', plainStory: 'Shows $40M existing cap.', fieldOverrides: [{ fieldId: 'amt', value: '40000000.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 3, id: 'lm-011', fromActorId: 'risk', toActorId: 'rtgs', elapsedTime: 't + 500 ms', formatId: 'camt.011.001.07', badgeText: 'camt.011 Cap=$25M', headline: 'Tighten Cap to $25M', plainStory: 'Circuit breaker lowered.', fieldOverrides: [{ fieldId: 'amt', value: '25000000.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 4, id: 'lm-025', fromActorId: 'rtgs', toActorId: 'risk', elapsedTime: 't + 800 ms', formatId: 'camt.025.001.05', badgeText: breach ? 'PAUSED (Breach)' : 'CLEARED (OK)', headline: breach ? 'Wire Breaches $25M Cap — Held!' : 'Within Cap — Wire Cleared', plainStory: breach ? 'Central bank auto-holds $28M wire to cap default risk.' : '$18M exposure clears instantly.', isException: breach, fieldOverrides: [] },
    ];
  },
};

export const s55LiquidityEarmark: ScenarioDefinition = {
  number: 55, slug: '55-intraday-liquidity-earmarking', pillar: 'IV',
  title: 'Intraday Central-Bank Reserve Earmarking / Liquidity Reservation',
  shortStory: 'Ring-fence $50M for 4 PM CLS cutoff (camt.048/103) so routine morning customer wires cannot drain protected reserves.',
  ahaConcept: 'Ring-fencing central-bank cash so routine morning customer wires do not starve mandatory afternoon clearing-house obligations.',
  protocolsUsed: ['camt.048', 'camt.103', 'camt.046', 'camt.047', 'camt.049'],
  defaultInputs: { senderName: 'Treasury', receiverName: 'CLS Cutoff Pool', amount: 50000000, currency: 'USD', uetr: '55-res', endToEndId: 'RES-5501' },
  controls: [{ id: 'routineWireAttempt', label: 'Routine Wire Action', type: 'select', defaultValue: 'RESPECTS_EARMARK', options: [{ value: 'RESPECTS_EARMARK', label: 'RESPECTS_EARMARK (Protected)', effectHint: 'Queues routine wire; $50M safe.' }, { value: 'RELEASE_RESERVATION_CAMT049', label: 'RELEASE_RESERVATION_CAMT049', effectHint: 'Releases earmark back to general pool.' }] }],
  buildActors: () => [
    { id: 'bank', name: 'Bank Treasurer', role: 'Liquidity Mgr', identifier: 'TREAS01', track: 'MAIN' },
    { id: 'cb', name: 'Central Bank', role: 'Reserve Vault', identifier: 'RTGS01', initialBalance: 80000000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const release = o.routineWireAttempt === 'RELEASE_RESERVATION_CAMT049';
    return [
      { hopNumber: 1, id: 'er-048', fromActorId: 'bank', toActorId: 'cb', elapsedTime: '08:00', formatId: 'camt.048.001.05', badgeText: 'camt.048 $50M', headline: 'Earmark $50M for 4 PM CLS Cutoff', plainStory: 'Protected cash cannot be spent by routine wires.', ledgerDeltas: [{ actorId: 'cb', holdDelta: -50000000, badgeNote: 'Earmarked $50M' }], fieldOverrides: [{ fieldId: 'amt', value: '50000000.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'er-046', fromActorId: 'bank', toActorId: 'cb', elapsedTime: '11:00', formatId: 'camt.046.001.05', badgeText: 'camt.046', headline: 'Query Protected Reservation', plainStory: 'Verifies $50M earmark remains intact.', fieldOverrides: [] },
      { hopNumber: 3, id: 'er-047', fromActorId: 'cb', toActorId: 'bank', elapsedTime: '11:00 +1s', formatId: 'camt.047.001.06', badgeText: 'camt.047', headline: '$50M Ring-Fenced & Safe', plainStory: 'Routine morning wires queued instead of draining CLS buffer.', fieldOverrides: [] },
      ...(release ? [{ hopNumber: 4, id: 'er-049', fromActorId: 'bank', toActorId: 'cb', elapsedTime: '16:05', formatId: 'camt.049.001.05', badgeText: 'camt.049 Release', headline: 'Reservation Released Post-Cutoff', plainStory: 'Returns $50M to general liquidity pool.', ledgerDeltas: [{ actorId: 'cb', holdDelta: 50000000, badgeNote: 'Released' }], fieldOverrides: [] }] : []),
    ];
  },
};

export const s56StandingOrders: ScenarioDefinition = {
  number: 56, slug: '56-standing-liquidity-sweep-orders', pillar: 'IV',
  title: 'Automated Morning/Evening Standing Liquidity Sweep Orders',
  shortStory: 'Configure "set-and-forget" standing orders (camt.071/102/024) that auto-fire camt.050 at 07:00 and sweep idle cash back at 18:00.',
  ahaConcept: '"Set-and-forget" central-bank standing instructions that move hundreds of millions on autopilot at market open and close.',
  protocolsUsed: ['camt.071', 'camt.102', 'camt.024', 'camt.069', 'camt.070', 'camt.050'],
  defaultInputs: { senderName: 'RTGS Main', receiverName: 'Instant Pool', amount: 25000000, currency: 'EUR', uetr: '56-so', endToEndId: 'SO-5601' },
  controls: [{ id: 'scheduleWindow', label: 'Schedule Window', type: 'select', defaultValue: 'MORNING_AUTO_FUND', options: [{ value: 'MORNING_AUTO_FUND', label: 'MORNING_AUTO_FUND (07:00)', effectHint: 'RTGS -> Instant Pool.' }, { value: 'EOD_OVERNIGHT_SWEEP', label: 'EOD_OVERNIGHT_SWEEP (18:00)', effectHint: 'Sweeps idle cash back for interest.' }] }],
  buildActors: () => [
    { id: 'rtgs', name: 'Main RTGS', role: 'Central Bank', identifier: 'RTGSMAIN', initialBalance: 60000000, currency: 'EUR', track: 'MAIN' },
    { id: 'tips', name: 'Instant Pool', role: '24/7 Sub-Acct', identifier: 'TIPSPOOL', initialBalance: 5000000, currency: 'EUR', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const eod = o.scheduleWindow === 'EOD_OVERNIGHT_SWEEP';
    return [
      { hopNumber: 1, id: 'so-024', fromActorId: 'rtgs', toActorId: 'tips', elapsedTime: 'Config', formatId: 'camt.024.001.06', badgeText: 'camt.024 Rule', headline: eod ? 'Set 18:00 EOD Sweep Rule' : 'Set 07:00 Auto-Fund Rule', plainStory: 'Automated standing instruction registered.', fieldOverrides: [] },
      { hopNumber: 2, id: 'so-069', fromActorId: 'rtgs', toActorId: 'tips', elapsedTime: 'Audit', formatId: 'camt.069.001.04', badgeText: 'camt.069', headline: 'Verify Standing Order', plainStory: 'Ops checks scheduled trigger.', fieldOverrides: [] },
      { hopNumber: 3, id: 'so-070', fromActorId: 'tips', toActorId: 'rtgs', elapsedTime: 'Audit +1s', formatId: 'camt.070.001.04', badgeText: 'camt.070', headline: 'Schedule Confirmed Active', plainStory: 'Ready for automated market-open trigger.', fieldOverrides: [] },
      { hopNumber: 4, id: 'so-050', fromActorId: eod ? 'tips' : 'rtgs', toActorId: eod ? 'rtgs' : 'tips', elapsedTime: eod ? '18:00' : '07:00', formatId: 'camt.050.001.05', badgeText: 'Auto camt.050', headline: eod ? 'Idle Cash Swept to RTGS' : 'Morning Instant Pool Funded', plainStory: 'Zero manual clicks — liquidity moves on autopilot.', ledgerDeltas: eod ? [{ actorId: 'tips', settledDelta: -25000000, badgeNote: '-25M' }, { actorId: 'rtgs', settledDelta: 25000000, badgeNote: '+25M' }] : [{ actorId: 'rtgs', settledDelta: -25000000, badgeNote: '-25M' }, { actorId: 'tips', settledDelta: 25000000, badgeNote: '+25M' }], fieldOverrides: [{ fieldId: 'amt', value: '25000000.00', attrValue: 'EUR', lineage: 'BORN' }] },
    ];
  },
};
