import type { ScenarioDefinition } from '../../types/simulator';

export const s36AtmInquiryDeposit: ScenarioDefinition = {
  number: 36, slug: '36-atm-inquiry-pin-smart-deposit', pillar: 'II',
  title: 'ATM Live Balance Inquiry, PIN Change & Smart Banknote Deposit',
  shortStory: 'Switch between envelope-free smart cash deposit (catp.010/011 + 0200 DE 3=210000), balance inquiry (catp.006/007), and HSM PIN change (catp.012/013).',
  ahaConcept: 'How envelope-free ATMs validate banknotes and post immediate account credits or HSM-encrypted PIN updates.',
  protocolsUsed: ['catp.006', 'catp.007', 'catp.010', 'catp.011', 'catp.012', 'catp.013', 'MTI 0200'],
  defaultInputs: { senderName: 'Maya Patel', receiverName: 'Smart ATM #108', amount: 200, currency: 'USD', uetr: '36-atm', endToEndId: '636410003601' },
  controls: [{ id: 'atmService', label: 'ATM Service', type: 'select', defaultValue: 'SMART_CASH_DEPOSIT', options: [{ value: 'SMART_CASH_DEPOSIT', label: 'SMART_CASH_DEPOSIT (+$200)', effectHint: 'Immediate credit via catp.010/011.' }, { value: 'BALANCE_INQUIRY_CATP006', label: 'BALANCE_INQUIRY_CATP006', effectHint: 'Polls live balance.' }, { value: 'PIN_CHANGE_HSM', label: 'PIN_CHANGE_HSM (catp.012/013)', effectHint: 'Updates PIN block at HSM.' }] }],
  buildActors: (i) => [
    { id: 'atm', name: 'Smart ATM', role: 'Cash Acceptor', identifier: 'ATM00108', track: 'MAIN' },
    { id: 'host', name: 'Bank Host / HSM', role: 'Core Ledger', identifier: i.senderBic, initialBalance: 500, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const svc = o.atmService ?? 'SMART_CASH_DEPOSIT';
    if (svc === 'BALANCE_INQUIRY_CATP006') return [
      { hopNumber: 1, id: 'inq-req', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 0 s', formatId: 'catp.006.001.03', badgeText: 'catp.006', headline: 'Balance Inquiry Sent', plainStory: 'Requests live spendable balance.', fieldOverrides: [] },
      { hopNumber: 2, id: 'inq-rsp', fromActorId: 'host', toActorId: 'atm', elapsedTime: 't + 190 ms', formatId: 'catp.007.001.03', badgeText: 'catp.007', headline: 'Balance Displayed ($500)', plainStory: 'Zero balance change.', fieldOverrides: [{ fieldId: 'amt', value: '500.00', forceActive: true, lineage: 'BORN' }] },
    ];
    if (svc === 'PIN_CHANGE_HSM') return [
      { hopNumber: 1, id: 'pin-req', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 0 s', formatId: 'catp.012.001.03', badgeText: 'catp.012 PIN', headline: 'Encrypted New PIN Block', plainStory: 'New PIN encrypted inside EPP hardware.', fieldOverrides: [] },
      { hopNumber: 2, id: 'pin-rsp', fromActorId: 'host', toActorId: 'atm', elapsedTime: 't + 280 ms', formatId: 'catp.013.001.03', badgeText: 'catp.013 OK', headline: 'PIN Updated in HSM', plainStory: 'Instant confirmation on ATM screen.', fieldOverrides: [] },
    ];
    return [
      { hopNumber: 1, id: 'dep-req', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 0 s', formatId: 'catp.010.001.03', badgeText: 'catp.010', headline: 'Smart Cash Deposit Validated', plainStory: 'Optical scanners verify genuine banknotes.', fieldOverrides: [{ fieldId: 'amt', value: i.amount.toFixed(2), forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'dep-0200', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 220 ms', formatId: 'iso8583.0200', badgeText: '0200 DE3=210000', headline: 'Deposit Financial Credit', plainStory: 'DE 3 = 210000 posts instant credit.', ledgerDeltas: [{ actorId: 'host', settledDelta: i.amount, badgeNote: `+$${i.amount}` }], fieldOverrides: [{ fieldId: 'de3', value: '210000', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'dep-rsp', fromActorId: 'host', toActorId: 'atm', elapsedTime: 't + 400 ms', formatId: 'catp.011.001.03', badgeText: 'catp.011 OK', headline: 'Receipt Printed — Instant Credit', plainStory: 'Customer funds are immediately spendable.', fieldOverrides: [] },
    ];
  },
};

export const s37AtmCassetteDiag: ScenarioDefinition = {
  number: 37, slug: '37-atm-cassette-balancing-diag', pillar: 'II',
  title: 'Armored-Car ATM Cassette Replenishment, Balancing & Out-of-Service Alert',
  shortStory: 'Armored crew opens the safe (caam.001), reconciles cassettes (caam.009/010 or caam.011 discrepancy), and downloads working keys (caam.003).',
  ahaConcept: 'ATMs run their own ISO 20022 operational nervous system (caam) for physical cash audits, keys, and hardware health.',
  protocolsUsed: ['caam.001', 'caam.002', 'caam.009', 'caam.010', 'caam.011', 'caam.003', 'caam.004'],
  defaultInputs: { senderName: 'Armored Crew', receiverName: 'ATM Host', amount: 40000, currency: 'USD', uetr: '37-caam', endToEndId: 'ATM-BAL-3701' },
  controls: [{ id: 'diagnosticState', label: 'Diagnostic State', type: 'select', defaultValue: 'CLEAN_REPLENISHMENT', options: [{ value: 'CLEAN_REPLENISHMENT', label: 'CLEAN_REPLENISHMENT', effectHint: 'Physical count matches host ledger.' }, { value: 'CASH_OVER_SHORT_CAAM011', label: 'CASH_OVER_SHORT_CAAM011', effectHint: 'Raises cash discrepancy alert.' }] }],
  buildActors: () => [
    { id: 'atm', name: 'ATM Safe #104', role: 'Field Hardware', identifier: 'ATM00104', track: 'MAIN' },
    { id: 'host', name: 'ATM Monitoring', role: 'Switch Ops', identifier: 'ATMOPS01', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const disc = o.diagnosticState === 'CASH_OVER_SHORT_CAAM011';
    return [
      { hopNumber: 1, id: 'cm-001', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 0 s', formatId: 'caam.001.001.03', badgeText: 'caam.001 OOS', headline: 'Safe Open — Out of Service', plainStory: 'ATM pauses customer withdrawals while armored crew swaps drawers.', fieldOverrides: [] },
      { hopNumber: 2, id: 'cm-009', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 8 min', formatId: 'caam.009.001.03', badgeText: 'caam.009', headline: 'Cassette Reconciliation', plainStory: 'Compares physical bills returned against host dispense counters.', fieldOverrides: [{ fieldId: 'cassette', value: 'CST-USD-20', forceActive: true, lineage: 'BORN' }] },
      disc
        ? { hopNumber: 3, id: 'cm-011', fromActorId: 'atm', toActorId: 'host', elapsedTime: 't + 9 min', formatId: 'caam.011.001.03', badgeText: 'caam.011 ALERT', headline: 'Cash Over/Short Exception!', plainStory: '1 bill discrepancy triggers automated audit ticket.', isException: true, fieldOverrides: [] }
        : { hopNumber: 3, id: 'cm-010', fromActorId: 'host', toActorId: 'atm', elapsedTime: 't + 9 min', formatId: 'caam.010.001.03', badgeText: 'caam.010 OK', headline: 'Counts Balanced Cleanly', plainStory: 'Cash drawer totals match ledger to the penny.', fieldOverrides: [] },
      { hopNumber: 4, id: 'cm-003', fromActorId: 'host', toActorId: 'atm', elapsedTime: 't + 10 min', formatId: 'caam.003.001.03', badgeText: 'caam.003 Key', headline: 'Working Key Reloaded — Back Online', plainStory: 'Fresh EPP keys installed; ATM resumes service.', fieldOverrides: [] },
    ];
  },
};

export const s38PosConfigSync: ScenarioDefinition = {
  number: 38, slug: '38-pos-terminal-config-cert-sync', pillar: 'II',
  title: '2:00 AM POS Terminal Fleet Onboarding, EMV Table & Certificate Sync',
  shortStory: 'Overnight fleet heartbeat downloads EMV floor limits (catm.002) and renews TLS/PKI certificates (catm.007/008).',
  ahaConcept: 'How millions of countertop card readers update contactless floor limits and cryptographic keys overnight.',
  protocolsUsed: ['catm.001', 'catm.003', 'catm.002', 'catm.007', 'catm.008'],
  defaultInputs: { senderName: 'POS Fleet', receiverName: 'TMS Server', amount: 0, currency: 'USD', uetr: '38-tms', endToEndId: 'TMS-3801' },
  controls: [{ id: 'certStatus', label: 'Cert Status', type: 'select', defaultValue: 'RENEWED_CLEAN', options: [{ value: 'RENEWED_CLEAN', label: 'RENEWED_CLEAN', effectHint: 'TLS cert renewed; ready for morning taps.' }, { value: 'EXPIRED_QUARANTINE', label: 'EXPIRED_QUARANTINE', effectHint: 'Terminal locked until re-provisioned.' }] }],
  buildActors: () => [
    { id: 'pos', name: 'POS Terminal', role: 'Store Reader', identifier: 'POS00412', track: 'MAIN' },
    { id: 'tms', name: 'TMS Server', role: 'Terminal Mgmt', identifier: 'TMSHOST01', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const exp = o.certStatus === 'EXPIRED_QUARANTINE';
    return [
      { hopNumber: 1, id: 'tm-001', fromActorId: 'pos', toActorId: 'tms', elapsedTime: '02:00:00', formatId: 'catm.001.001.10', badgeText: 'catm.001', headline: 'Nightly Status Check-In', plainStory: 'Reports firmware version & EMV checksum.', fieldOverrides: [] },
      { hopNumber: 2, id: 'tm-003', fromActorId: 'tms', toActorId: 'pos', elapsedTime: '02:00:02', formatId: 'catm.003.001.10', badgeText: 'catm.003', headline: 'Update Plan Assigned', plainStory: 'Schedules EMV table + PKI cert renewal.', fieldOverrides: [] },
      { hopNumber: 3, id: 'tm-002', fromActorId: 'tms', toActorId: 'pos', elapsedTime: '02:00:05', formatId: 'catm.002.001.10', badgeText: 'catm.002 EMV', headline: 'Contactless Floor Limits Synced', plainStory: 'Updates tap limits across card schemes.', fieldOverrides: [] },
      { hopNumber: 4, id: 'tm-008', fromActorId: 'tms', toActorId: 'pos', elapsedTime: '02:00:08', formatId: 'catm.008.001.10', badgeText: exp ? 'catm.008 LOCK' : 'catm.008 TLS', headline: exp ? 'Cert Expired — Terminal Quarantined' : 'TLS Certificate Renewed', plainStory: exp ? 'Blocked from accepting taps until re-keyed.' : 'Secure morning operation ready.', isException: exp, fieldOverrides: [] },
    ];
  },
};

export const s39SwitchHeartbeat: ScenarioDefinition = {
  number: 39, slug: '39-switch-heartbeat-key-rotation', pillar: 'II',
  title: 'Card Switch 30-Second Echo Heartbeat, Sign-On & PIN-Key Exchange',
  shortStory: 'See ISO 8583 0800/0810 keep payment switches alive (DE 70 = 001/301/161) alongside modern canm.001/002 and 0500/0510 cutover recon.',
  ahaConcept: 'Before any customer swipe can travel, bank switches maintain persistent 0800 heartbeats and rotate cryptographic PIN keys.',
  protocolsUsed: ['MTI 0800', 'MTI 0810', 'canm.001', 'canm.002', 'MTI 0500', 'MTI 0510'],
  defaultInputs: { senderName: 'Bank Switch', receiverName: 'Card Scheme', amount: 0, currency: 'USD', uetr: '39-hb', endToEndId: 'HB-3901' },
  controls: [{ id: 'networkEvent', label: 'Network Event', type: 'select', defaultValue: 'KEY_ROTATION_ZPK', options: [{ value: 'KEY_ROTATION_ZPK', label: 'KEY_ROTATION_ZPK (DE70=161)', effectHint: 'Swaps PIN encryption key live.' }, { value: 'ECHO_TIMEOUT_FAILOVER', label: 'ECHO_TIMEOUT_FAILOVER', effectHint: 'Routes to backup Stand-In line.' }] }],
  buildActors: () => [
    { id: 'bank', name: 'Bank Switch', role: 'Acquirer / Issuer', identifier: 'SWCH01', track: 'MAIN' },
    { id: 'scheme', name: 'Network Hub', role: 'Visa / MC', identifier: 'NETHUB01', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const failover = o.networkEvent === 'ECHO_TIMEOUT_FAILOVER';
    return [
      { hopNumber: 1, id: 'hb-signon', fromActorId: 'bank', toActorId: 'scheme', elapsedTime: 't + 0 s', formatId: 'iso8583.0800', badgeText: '0800 DE70=001', headline: 'Sign-On Handshake', plainStory: 'Opens live TCP switch session.', fieldOverrides: [{ fieldId: 'de70', value: '001', lineage: 'BORN' }] },
      { hopNumber: 2, id: 'hb-echo', fromActorId: 'bank', toActorId: 'scheme', elapsedTime: 't + 30 s', formatId: 'iso8583.0810', badgeText: failover ? '0810 TIMEOUT' : '0810 DE70=301', headline: failover ? 'Echo Timeout — Backup Failover' : '30s Echo Heartbeat Healthy', plainStory: failover ? 'Traffic reroutes to backup Stand-In trunk.' : 'Line confirmed healthy.', isException: failover, fieldOverrides: [{ fieldId: 'de70', value: '301', lineage: 'BORN' }, { fieldId: 'de39', value: failover ? '91' : '00', lineage: 'BORN' }] },
      { hopNumber: 3, id: 'hb-zpk', fromActorId: 'scheme', toActorId: 'bank', elapsedTime: 't + 1 hr', formatId: 'canm.001.001.02', badgeText: 'canm.001 ZPK', headline: 'Working ZPK Key Rotation', plainStory: 'Rotates PIN encryption key without downtime.', fieldOverrides: [] },
      { hopNumber: 4, id: 'hb-recon', fromActorId: 'bank', toActorId: 'scheme', elapsedTime: 't + 24 hrs', formatId: 'iso8583.0500', badgeText: '0500 Recon', headline: 'Cutover Totals Reconciled', plainStory: 'Verifies debit/credit counts match scheme.', fieldOverrides: [] },
    ];
  },
};

export const s40InterchangeReport: ScenarioDefinition = {
  number: 40, slug: '40-scheme-interchange-net-report', pillar: 'II',
  title: 'Card Network End-of-Day Interchange & Net Settlement Report',
  shortStory: 'Break down a $100 swipe into $98.10 acquirer payout, $1.75 issuer interchange, and $0.15 scheme fee via casr.001/002.',
  ahaConcept: 'Breaking down where a $100 swipe actually goes (e.g., $98.10 merchant acquirer, $1.75 issuer interchange, $0.15 scheme fee).',
  protocolsUsed: ['casr.001', 'casr.002'],
  defaultInputs: { senderName: 'Card Network', receiverName: 'Member Bank', amount: 100, currency: 'USD', uetr: '40-casr', endToEndId: 'CASR-4001' },
  controls: [{ id: 'bankRole', label: 'Bank Role', type: 'select', defaultValue: 'NET_RECEIVER_ACQUIRER', options: [{ value: 'NET_RECEIVER_ACQUIRER', label: 'NET_RECEIVER_ACQUIRER (+$98.10)', effectHint: 'Merchant bank owed net funds.' }, { value: 'NET_PAYER_ISSUER', label: 'NET_PAYER_ISSUER (-$98.25)', effectHint: 'Issuer owes net spend minus $1.75 interchange.' }] }],
  buildActors: (_i, o) => [
    { id: 'scheme', name: 'Card Network', role: 'Clearing Scheme', identifier: 'VISASETTLE', track: 'MAIN' },
    { id: 'bank', name: o.bankRole === 'NET_PAYER_ISSUER' ? 'Issuer Bank' : 'Acquirer Bank', role: 'Member FI', identifier: 'MEMBERFI', initialBalance: 1000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const isIssuer = o.bankRole === 'NET_PAYER_ISSUER';
    return [
      { hopNumber: 1, id: 'ic-001', fromActorId: 'scheme', toActorId: 'bank', elapsedTime: 't + 0 s', formatId: 'casr.001.001.02', badgeText: 'casr.001 Net', headline: isIssuer ? 'Issuer Net Obligation (-$98.25)' : 'Acquirer Net Payout (+$98.10)', plainStory: isIssuer ? 'Pays $100 spend minus $1.75 interchange earned.' : 'Receives $100 minus $1.75 interchange & $0.15 scheme fee.', ledgerDeltas: [{ actorId: 'bank', settledDelta: isIssuer ? -98.25 : 98.1, badgeNote: isIssuer ? '-$98.25' : '+$98.10' }], fieldOverrides: [{ fieldId: 'interchange', value: '1.75', lineage: 'BORN' }, { fieldId: 'schemeFee', value: '0.15', lineage: 'BORN' }] },
      { hopNumber: 2, id: 'ic-002', fromActorId: 'bank', toActorId: 'scheme', elapsedTime: 't + 5 min', formatId: 'casr.002.001.02', badgeText: 'casr.002 Ack', headline: 'Net Position Agreed for RTGS', plainStory: 'Ready for central-bank net settlement.', fieldOverrides: [] },
    ];
  },
};
