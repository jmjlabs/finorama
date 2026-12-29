import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s49EbamOpen: ScenarioDefinition = {
  number: 49, slug: '49-corporate-ebam-account-open', pillar: 'IV',
  title: 'Digital Corporate Bank Account Opening & KYC Exchange (eBAM)',
  shortStory: 'ERP opens a corporate account straight via acmt.007 -> acmt.010 KYC request -> acmt.008 docs -> acmt.014 active IBAN (or acmt.011 rejection).',
  ahaConcept: 'Multinationals open and configure treasury bank accounts straight from ERP software via acmt XML rather than wet-ink PDFs.',
  protocolsUsed: ['acmt.007', 'acmt.010', 'acmt.008', 'acmt.014', 'acmt.011'],
  defaultInputs: { senderName: 'Northwind ERP', receiverName: 'Corporate Bank', amount: 0, currency: 'EUR', uetr: '49-ebam', endToEndId: 'EBAM-4901' },
  controls: [{ id: 'kycReview', label: 'KYC Review', type: 'select', defaultValue: 'DOCS_COMPLETE_APPROVED', options: [{ value: 'DOCS_COMPLETE_APPROVED', label: 'DOCS_COMPLETE_APPROVED', effectHint: 'Issues active IBAN via acmt.014.' }, { value: 'UBO_MISSING_REJECTED', label: 'UBO_MISSING_REJECTED', effectHint: 'Rejects via acmt.011.' }] }],
  buildActors: (i) => [
    { id: 'erp', name: i.senderName, role: 'Corporate ERP', identifier: 'NWCORP01', track: 'MAIN' },
    { id: 'bank', name: i.receiverName, role: 'Onboarding FI', identifier: i.receiverBic, track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const rej = o.kycReview === 'UBO_MISSING_REJECTED';
    return [
      { hopNumber: 1, id: 'eb-007', fromActorId: 'erp', toActorId: 'bank', elapsedTime: 'Day 1', formatId: 'acmt.007.001.03', badgeText: 'acmt.007', headline: 'Account Opening Request', plainStory: 'ERP submits structured entity data & charter.', fieldOverrides: [] },
      { hopNumber: 2, id: 'eb-010', fromActorId: 'bank', toActorId: 'erp', elapsedTime: 'Day 1 +4h', formatId: 'acmt.010.001.03', badgeText: 'acmt.010 KYC', headline: 'Additional KYC / UBO Request', plainStory: 'Compliance requests beneficial ownership proof.', fieldOverrides: [] },
      { hopNumber: 3, id: 'eb-008', fromActorId: 'erp', toActorId: 'bank', elapsedTime: 'Day 2', formatId: 'acmt.008.001.03', badgeText: 'acmt.008', headline: rej ? 'Incomplete UBO Filing' : 'Signed KYC Docs Uploaded', plainStory: rej ? 'Missing majority shareholder ID.' : 'Full UBO & tax packet attached.', fieldOverrides: [] },
      rej
        ? { hopNumber: 4, id: 'eb-011', fromActorId: 'bank', toActorId: 'erp', elapsedTime: 'Day 3', formatId: 'acmt.011.001.03', badgeText: 'acmt.011 RJCT', headline: 'Opening Rejected (Missing UBO)', plainStory: 'Compliance halts onboarding until UBO supplied.', isException: true, fieldOverrides: [] }
        : { hopNumber: 4, id: 'eb-014', fromActorId: 'bank', toActorId: 'erp', elapsedTime: 'Day 3', formatId: 'acmt.014.001.03', badgeText: 'acmt.014 ACTIVE', headline: 'New Corporate IBAN Active!', plainStory: 'ERP receives live IBAN ready for payments.', fieldOverrides: [{ fieldId: 'sts', value: 'ACTIVE', lineage: 'BORN' }] },
    ];
  },
};

export const s50SignatoryMaint: ScenarioDefinition = {
  number: 50, slug: '50-ebam-signatory-mandate-maint', pillar: 'IV',
  title: 'Corporate Signatory & Dual-Approval Wire Limit Maintenance (eBAM)',
  shortStory: 'Digitally enforce dual-signatory wire limits above $100K (acmt.015) or immediately revoke a departed CFO signing key.',
  ahaConcept: 'Digitally updating which corporate officers are authorized to sign wires above specific currency thresholds.',
  protocolsUsed: ['acmt.015', 'acmt.014', 'acmt.006'],
  defaultInputs: { senderName: 'Treasury Admin', receiverName: 'Corporate Bank', amount: 100000, currency: 'USD', uetr: '50-sig', endToEndId: 'SIG-5001' },
  controls: [{ id: 'approvalRule', label: 'Approval Rule', type: 'select', defaultValue: 'DUAL_SIGNATORY_OVER_100K', options: [{ value: 'DUAL_SIGNATORY_OVER_100K', label: 'DUAL_SIGNATORY_OVER_100K', effectHint: 'Requires 2 keys above $100K.' }, { value: 'REVOKE_DEPARTED_CFO', label: 'REVOKE_DEPARTED_CFO', effectHint: 'Immediately invalidates old CFO key.' }] }],
  buildActors: (i) => [
    { id: 'erp', name: i.senderName, role: 'Corporate Admin', identifier: 'NWADMIN', track: 'MAIN' },
    { id: 'bank', name: i.receiverName, role: 'Account Bank', identifier: i.receiverBic, track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const revoke = o.approvalRule === 'REVOKE_DEPARTED_CFO';
    return [
      { hopNumber: 1, id: 'sg-015', fromActorId: 'erp', toActorId: 'bank', elapsedTime: 't + 0 s', formatId: 'acmt.015.001.03', badgeText: 'acmt.015', headline: revoke ? 'Revoke Departed CFO Key' : 'Set Dual-Approval Limit ($100K)', plainStory: revoke ? 'Immediately pulls signing certificate.' : 'Wires > $100K now require 2 corporate signatures.', fieldOverrides: [{ fieldId: 'limitAmt', value: '100000.00', forceActive: !revoke, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'sg-006', fromActorId: 'bank', toActorId: 'erp', elapsedTime: 't + 1.2 s', formatId: 'acmt.006.001.03', badgeText: 'acmt.006 OK', headline: 'Mandate Rules Active', plainStory: 'Board resolution validated; bank enforces rule immediately.', fieldOverrides: [] },
    ];
  },
};

export const s51AccountClosure: ScenarioDefinition = {
  number: 51, slug: '51-ebam-account-closure-query', pillar: 'IV',
  title: 'Corporate Project Account Closure & Active Account Directory Poll',
  shortStory: 'Query open subsidiary accounts (acmt.025/026), sweep $4,200 residual balance to master account, and close cleanly (acmt.019–021).',
  ahaConcept: 'Auditing all open bank accounts across subsidiaries and cleanly decommissioning dormant accounts.',
  protocolsUsed: ['acmt.025', 'acmt.026', 'acmt.019', 'acmt.020', 'acmt.021'],
  defaultInputs: { senderName: 'Project Acct', receiverName: 'Master Treasury', amount: 4200, currency: 'USD', uetr: '51-cls', endToEndId: 'CLS-5101' },
  controls: [{ id: 'residualBalance', label: 'Residual Balance', type: 'select', defaultValue: 'SWEEP_TO_MASTER', options: [{ value: 'SWEEP_TO_MASTER', label: 'SWEEP_TO_MASTER ($4,200)', effectHint: 'Auto-sweeps & closes account.' }, { value: 'PENDING_DIRECT_DEBITS', label: 'PENDING_DIRECT_DEBITS', effectHint: 'Blocks closure until debits cleared.' }] }],
  buildActors: () => [
    { id: 'proj', name: 'Project Acct', role: 'Closing Sub-Acct', identifier: 'PROJ-2024', initialBalance: 4200, currency: 'USD', track: 'MAIN' },
    { id: 'master', name: 'Master Treasury', role: 'Sweep Target', identifier: 'MASTER-01', initialBalance: 50000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const blocked = o.residualBalance === 'PENDING_DIRECT_DEBITS';
    return [
      { hopNumber: 1, id: 'cl-025', fromActorId: 'master', toActorId: 'proj', elapsedTime: 't + 0 s', formatId: 'acmt.025.001.03', badgeText: 'acmt.025', headline: 'Poll Active Subsidiary Accounts', plainStory: 'Treasury audits dormant accounts.', fieldOverrides: [] },
      { hopNumber: 2, id: 'cl-026', fromActorId: 'proj', toActorId: 'master', elapsedTime: 't + 300 ms', formatId: 'acmt.026.001.03', badgeText: 'acmt.026', headline: 'Reports $4,200 Remaining', plainStory: 'Project account ready to decommission.', fieldOverrides: [] },
      { hopNumber: 3, id: 'cl-019', fromActorId: 'master', toActorId: 'proj', elapsedTime: 't + 1 s', formatId: 'acmt.019.001.03', badgeText: 'acmt.019', headline: 'Account Closing Request', plainStory: blocked ? 'Pending direct debits detected!' : 'Requests sweep of $4,200 to Master Treasury.', isException: blocked, ledgerDeltas: blocked ? undefined : [{ actorId: 'proj', settledDelta: -i.amount, badgeNote: '-$4,200' }, { actorId: 'master', settledDelta: i.amount, badgeNote: '+$4,200' }], fieldOverrides: [] },
      { hopNumber: 4, id: 'cl-021', fromActorId: 'proj', toActorId: 'master', elapsedTime: 't + 2 s', formatId: 'acmt.021.001.03', badgeText: blocked ? 'acmt.021 HELD' : 'acmt.021 CLOSED', headline: blocked ? 'Closure Blocked (Active DDs)' : 'Account Closed Cleanly', plainStory: blocked ? 'Cancel open mandates before closing.' : 'Residual balance swept; IBAN deactivated.', isException: blocked, fieldOverrides: [] },
    ];
  },
};

export const s52IntradayBalancePull: ScenarioDefinition = {
  number: 52, slug: '52-intraday-balance-statement-pull', pillar: 'IV',
  title: 'On-Demand Real-Time Balance Poll & Treasury Statement Pull',
  shortStory: 'Pull live balances on demand via camt.060 -> camt.052 (corporate bank) or camt.003 -> camt.004 (central-bank RTGS).',
  ahaConcept: 'Pulling live balances on demand rather than waiting for push alerts or midnight statements.',
  protocolsUsed: ['camt.060', 'camt.052', 'camt.003', 'camt.004'],
  defaultInputs: { senderName: 'Treasury ERP', receiverName: 'Bank / RTGS', amount: 0, currency: 'EUR', uetr: '52-bal', endToEndId: 'BAL-5201' },
  controls: [{ id: 'queryTarget', label: 'Query Target', type: 'select', defaultValue: 'CORPORATE_BANK_CAMT060', options: [{ value: 'CORPORATE_BANK_CAMT060', label: 'CORPORATE_BANK_CAMT060', effectHint: 'Pulls live camt.052.' }, { value: 'CENTRAL_BANK_RTGS_CAMT003', label: 'CENTRAL_BANK_RTGS_CAMT003', effectHint: 'Polls RTGS reserve camt.004.' }] }],
  buildActors: () => [
    { id: 'erp', name: 'Treasury Desk', role: 'Requester', identifier: 'TREAS01', track: 'MAIN' },
    { id: 'target', name: 'Bank / Central Bank', role: 'Ledger Host', identifier: 'LEDGER01', initialBalance: 84250, currency: 'EUR', track: 'MAIN' },
  ],
  buildHops: (_i, o): TransactionHop[] => {
    const rtgs = o.queryTarget === 'CENTRAL_BANK_RTGS_CAMT003';
    return rtgs
      ? [
          { hopNumber: 1, id: 'bp-003', fromActorId: 'erp', toActorId: 'target', elapsedTime: 't + 0 ms', formatId: 'camt.003.001.07', badgeText: 'camt.003 Poll', headline: 'RTGS Reserve Position Query', plainStory: 'Polls sovereign central-bank reserve account.', fieldOverrides: [] },
          { hopNumber: 2, id: 'bp-004', fromActorId: 'target', toActorId: 'erp', elapsedTime: 't + 110 ms', formatId: 'camt.004.001.09', badgeText: 'camt.004 Live', headline: 'Live RTGS Balance Returned', plainStory: 'Displays real-time central-bank headroom.', fieldOverrides: [{ fieldId: 'amt', value: '84250.00', forceActive: true, lineage: 'BORN' }] },
        ]
      : [
          { hopNumber: 1, id: 'bp-060', fromActorId: 'erp', toActorId: 'target', elapsedTime: 't + 0 ms', formatId: 'camt.060.001.05', badgeText: 'camt.060 Poll', headline: 'On-Demand Balance Request', plainStory: 'ERP requests fresh intraday camt.052 snapshot.', fieldOverrides: [] },
          { hopNumber: 2, id: 'bp-052', fromActorId: 'target', toActorId: 'erp', elapsedTime: 't + 140 ms', formatId: 'camt.052.001.08', badgeText: 'camt.052 Live', headline: 'Intraday Statement Returned', plainStory: 'Latest booked & interim balances delivered.', fieldOverrides: [{ fieldId: 'balAmt', value: '84250.00', attrValue: 'EUR', lineage: 'BORN' }] },
        ];
  },
};
