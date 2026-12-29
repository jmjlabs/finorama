import type { ScenarioDefinition } from '../../types/simulator';

export const s57BackofficeCase: ScenarioDefinition = {
  number: 57, slug: '57-backoffice-case-dup-debit-auth', pillar: 'IV',
  title: 'Back-Office Case Assignment, Lost Message Duplicate & Debit Authorization',
  shortStory: 'Correspondent ops route tickets (camt.030), pull archival message duplicates (camt.033/034), and obtain formal debit consent (camt.037/036).',
  ahaConcept: 'The operational plumbing correspondent back-offices use to route investigation tickets and retrieve archival wire duplicates.',
  protocolsUsed: ['camt.030', 'camt.033', 'camt.034', 'camt.037', 'camt.036'],
  defaultInputs: { senderName: 'Correspondent Ops', receiverName: 'Receiving Ops', amount: 18500, currency: 'USD', uetr: '57-bo', endToEndId: 'CASE-5701' },
  controls: [{ id: 'opsAction', label: 'Ops Action', type: 'select', defaultValue: 'DEBIT_AUTH_APPROVED_CAMT036', options: [{ value: 'DEBIT_AUTH_APPROVED_CAMT036', label: 'DEBIT_AUTH_APPROVED_CAMT036', effectHint: 'Formal consent to reverse credit.' }, { value: 'REQUEST_LOST_DUPLICATE_CAMT033', label: 'REQUEST_LOST_DUPLICATE_CAMT033', effectHint: 'Retrieves archival copy.' }] }],
  buildActors: () => [
    { id: 'opsA', name: 'Bank A Ops', role: 'Assigner', identifier: 'OPSA01', track: 'MAIN' },
    { id: 'opsB', name: 'Bank B Ops', role: 'Assignee', identifier: 'OPSB01', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const dupOnly = o.opsAction === 'REQUEST_LOST_DUPLICATE_CAMT033';
    if (dupOnly) return [
      { hopNumber: 1, id: 'bo-030', fromActorId: 'opsA', toActorId: 'opsB', elapsedTime: 't + 0 s', formatId: 'camt.030.001.05', badgeText: 'camt.030', headline: 'Case Assigned to Archive Desk', plainStory: 'Tickets routed cleanly across ops queues.', fieldOverrides: [] },
      { hopNumber: 2, id: 'bo-033', fromActorId: 'opsA', toActorId: 'opsB', elapsedTime: 't + 10 min', formatId: 'camt.033.001.05', badgeText: 'camt.033', headline: 'Request Archival Duplicate', plainStory: 'Asks for original lost wire XML.', fieldOverrides: [] },
      { hopNumber: 3, id: 'bo-034', fromActorId: 'opsB', toActorId: 'opsA', elapsedTime: 't + 25 min', formatId: 'camt.034.001.05', badgeText: 'camt.034', headline: 'Archival Duplicate Delivered', plainStory: 'Audit copy restored cleanly.', fieldOverrides: [] },
    ];
    return [
      { hopNumber: 1, id: 'bo-030b', fromActorId: 'opsA', toActorId: 'opsB', elapsedTime: 't + 0 s', formatId: 'camt.030.001.05', badgeText: 'camt.030', headline: 'Misdirected Credit Ticket Assigned', plainStory: 'Routes debit authorization request.', fieldOverrides: [] },
      { hopNumber: 2, id: 'bo-037', fromActorId: 'opsA', toActorId: 'opsB', elapsedTime: 't + 1 hr', formatId: 'camt.037.001.07', badgeText: 'camt.037', headline: 'Debit Authorization Request', plainStory: 'Asks permission to debit back mistaken credit.', fieldOverrides: [] },
      { hopNumber: 3, id: 'bo-036', fromActorId: 'opsB', toActorId: 'opsA', elapsedTime: 't + 4 hrs', formatId: 'camt.036.001.05', badgeText: 'camt.036 OK', headline: 'Debit Consent Approved', plainStory: 'Formal authorization clears accounting reversal.', fieldOverrides: [] },
    ];
  },
};

export const s58DirectoryCutoff: ScenarioDefinition = {
  number: 58, slug: '58-bic-directory-holiday-cutoff', pillar: 'IV',
  title: 'Participant BIC Routing Directory & Holiday/Cutoff Calendar Sync',
  shortStory: 'Keep thousands of banks synchronized on reachable BICs (camt.013/014, reda.014/066) and settlement closing bells (camt.018/019).',
  ahaConcept: 'How banks keep routing tables, reachable BICs, and central-bank closing bells synchronized across thousands of members.',
  protocolsUsed: ['camt.013', 'camt.014', 'reda.014', 'reda.066', 'camt.018', 'camt.019', 'camt.104'],
  defaultInputs: { senderName: 'Directory Hub', receiverName: 'Member Banks', amount: 0, currency: 'EUR', uetr: '58-dir', endToEndId: 'DIR-5801' },
  controls: [{ id: 'calendarEvent', label: 'Calendar Event', type: 'select', defaultValue: 'NEW_BANK_ONBOARDED', options: [{ value: 'NEW_BANK_ONBOARDED', label: 'NEW_BANK_ONBOARDED', effectHint: 'Adds live BIC to global routing table.' }, { value: 'TARGET_HOLIDAY_EXTENSION', label: 'TARGET_HOLIDAY_EXTENSION', effectHint: 'Pushes cutoff 90 min due to incident.' }] }],
  buildActors: () => [
    { id: 'hub', name: 'SWIFT / Central Hub', role: 'Directory Master', identifier: 'DIRHUB01', track: 'MAIN' },
    { id: 'bank', name: 'Member Bank', role: 'Routing Node', identifier: 'MEMBER01', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const ext = o.calendarEvent === 'TARGET_HOLIDAY_EXTENSION';
    return ext
      ? [
          { hopNumber: 1, id: 'dc-018', fromActorId: 'bank', toActorId: 'hub', elapsedTime: '17:30', formatId: 'camt.018.001.05', badgeText: 'camt.018', headline: 'Check Settlement Cutoff', plainStory: 'Member verifies evening closing bell.', fieldOverrides: [] },
          { hopNumber: 2, id: 'dc-019', fromActorId: 'hub', toActorId: 'bank', elapsedTime: '17:31', formatId: 'camt.019.001.07', badgeText: 'camt.019 +90m', headline: 'Cutoff Extended 90 Minutes', plainStory: 'All banks automatically hold payment windows open.', isException: true, fieldOverrides: [] },
        ]
      : [
          { hopNumber: 1, id: 'dc-r14', fromActorId: 'hub', toActorId: 'bank', elapsedTime: '06:00', formatId: 'reda.014.001.01', badgeText: 'reda.014', headline: 'New Bank BIC Published', plainStory: 'Adds newly licensed bank to reachable table.', fieldOverrides: [] },
          { hopNumber: 2, id: 'dc-013', fromActorId: 'bank', toActorId: 'hub', elapsedTime: '06:05', formatId: 'camt.013.001.04', badgeText: 'camt.013', headline: 'Verify Member Reachability', plainStory: 'Confirms settlement agent mapping.', fieldOverrides: [] },
          { hopNumber: 3, id: 'dc-014', fromActorId: 'hub', toActorId: 'bank', elapsedTime: '06:06', formatId: 'camt.014.001.04', badgeText: 'camt.014', headline: 'Routing Table Synced', plainStory: 'Live payments can route to the new BIC.', fieldOverrides: [] },
        ];
  },
};

export const s59CommercialLoan: ScenarioDefinition = {
  number: 59, slug: '59-commercial-loan-drawdown-roll', pillar: 'IV',
  title: 'Commercial Revolving Loan Drawdown, Interest Servicing & Rollover (blmt)',
  shortStory: 'Coordinate commercial loan contract messages (blmt) with real interbank cash movements (pacs.009 -> camt.054) and 90-day rollovers.',
  ahaConcept: 'Coordinating structured commercial loan contracts (blmt) with the underlying cash movements (pacs/camt).',
  protocolsUsed: ['blmt.001', 'blmt.002', 'blmt.003', 'pacs.009', 'pain.001', 'camt.054'],
  defaultInputs: { senderName: 'Syndicate Agent', receiverName: 'Borrower Corp', amount: 5000000, currency: 'USD', uetr: '59-loan', endToEndId: 'LOAN-5901' },
  controls: [{ id: 'loanLifecycleEvent', label: 'Loan Event', type: 'select', defaultValue: 'INITIAL_DRAWDOWN', options: [{ value: 'INITIAL_DRAWDOWN', label: 'INITIAL_DRAWDOWN ($5M)', effectHint: 'Principal disbursed to borrower.' }, { value: 'MATURITY_ROLLOVER_INTEREST', label: 'MATURITY_ROLLOVER_INTEREST', effectHint: 'Pays $75K interest; rolls $5M 90 days.' }] }],
  buildActors: () => [
    { id: 'borrower', name: 'Borrower Corp', role: 'Corporate', identifier: 'BORR01', initialBalance: 1000000, currency: 'USD', track: 'MAIN' },
    { id: 'agent', name: 'Agent Bank', role: 'Loan Syndicate', identifier: 'SYND01', initialBalance: 20000000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (i, o) => {
    const roll = o.loanLifecycleEvent === 'MATURITY_ROLLOVER_INTEREST';
    if (roll) return [
      { hopNumber: 1, id: 'ln-int', fromActorId: 'borrower', toActorId: 'agent', elapsedTime: 'Day 90', formatId: 'pain.001.001.09', badgeText: 'pain.001 $75K', headline: 'Borrower Pays Quarterly Interest', plainStory: 'Services $75,000 interest without repaying principal.', ledgerDeltas: [{ actorId: 'borrower', settledDelta: -75000, badgeNote: '-$75K' }, { actorId: 'agent', settledDelta: 75000, badgeNote: '+$75K' }], fieldOverrides: [{ fieldId: 'instdAmt', value: '75000.00', attrValue: 'USD', lineage: 'BORN' }] },
      { hopNumber: 2, id: 'ln-003', fromActorId: 'agent', toActorId: 'borrower', elapsedTime: 'Day 90 +1h', formatId: 'blmt.003.001.01', badgeText: 'blmt.003 Roll', headline: '$5M Principal Rolled 90 Days', plainStory: 'Extends maturity cleanly.', fieldOverrides: [{ fieldId: 'amt', value: '5000000.00', forceActive: true, lineage: 'BORN' }] },
    ];
    return [
      { hopNumber: 1, id: 'ln-001', fromActorId: 'borrower', toActorId: 'agent', elapsedTime: 'Day 1', formatId: 'blmt.001.001.01', badgeText: 'blmt.001', headline: 'Revolving Drawdown Request ($5M)', plainStory: 'Requests facility drawdown.', fieldOverrides: [{ fieldId: 'amt', value: '5000000.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'ln-002', fromActorId: 'agent', toActorId: 'borrower', elapsedTime: 'Day 1 +2h', formatId: 'blmt.002.001.01', badgeText: 'blmt.002 OK', headline: 'Drawdown Approved', plainStory: 'Confirms interest rate & maturity.', fieldOverrides: [] },
      { hopNumber: 3, id: 'ln-p009', fromActorId: 'agent', toActorId: 'borrower', elapsedTime: 'Day 1 +3h', formatId: 'pacs.009.001.08', badgeText: 'pacs.009 $5M', headline: 'Principal Disbursed', plainStory: 'Transfers $5M cash to borrower.', fromBic: 'SYND01', toBic: 'BORR01', ledgerDeltas: [{ actorId: 'agent', settledDelta: -i.amount, badgeNote: '-$5M' }, { actorId: 'borrower', settledDelta: i.amount, badgeNote: '+$5M' }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: '5000000.00', attrValue: 'USD', lineage: 'CARRIED' }] },
      { hopNumber: 4, id: 'ln-054', fromActorId: 'agent', toActorId: 'borrower', elapsedTime: 'Day 1 +3.1h', formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Proceeds Booked', plainStory: 'Borrower confirms $5M available.', fieldOverrides: [{ fieldId: 'ntryAmt', value: '5000000.00', attrValue: 'USD', lineage: 'CARRIED' }] },
    ];
  },
};

export const s60AmlFxControl: ScenarioDefinition = {
  number: 60, slug: '60-aml-inquiry-fx-currency-ctrl', pillar: 'IV',
  title: 'AML / Law-Enforcement Account Inquiry & Cross-Border FX Currency Control',
  shortStory: 'Respond to an FIU subpoena (auth.001–003) or register an importer FX contract (auth.018/027) to unlock outbound pacs.008.',
  ahaConcept: 'How regulators audit suspicious payment trails (auth.001–003) and enforce cross-border currency-control certificates (auth.018–027).',
  protocolsUsed: ['auth.001', 'auth.002', 'auth.003', 'auth.018', 'auth.027', 'pacs.008'],
  defaultInputs: { senderName: 'Regulator / FX Control', receiverName: 'Commercial Bank', amount: 120000, currency: 'USD', uetr: '60-auth', endToEndId: 'AUTH-6001' },
  controls: [{ id: 'regulatoryDomain', label: 'Regulatory Domain', type: 'select', defaultValue: 'FIU_AML_INQUIRY_AUTH001_002', options: [{ value: 'FIU_AML_INQUIRY_AUTH001_002', label: 'FIU_AML_INQUIRY_AUTH001_002', effectHint: 'Financial intelligence subpoena & report.' }, { value: 'FX_CONTRACT_CONTROL_AUTH018_027', label: 'FX_CONTRACT_CONTROL_AUTH018_027', effectHint: 'FX certificate unlocks outbound wire.' }] }],
  buildActors: () => [
    { id: 'reg', name: 'Regulator / FIU', role: 'Authority', identifier: 'FIUAUTH01', track: 'MAIN' },
    { id: 'bank', name: 'Commercial Bank', role: 'Reporting FI', identifier: 'COMBANK01', initialBalance: 500000, currency: 'USD', track: 'MAIN' },
  ],
  buildHops: (_i, o) => {
    const fx = o.regulatoryDomain === 'FX_CONTRACT_CONTROL_AUTH018_027';
    if (fx) return [
      { hopNumber: 1, id: 'au-018', fromActorId: 'bank', toActorId: 'reg', elapsedTime: 't + 0 s', formatId: 'auth.018.001.01', badgeText: 'auth.018 FX Reg', headline: 'Importer Registers FX Contract', plainStory: 'Submits customs invoice certificate.', fieldOverrides: [{ fieldId: 'amt', value: '120000.00', forceActive: true, lineage: 'BORN' }] },
      { hopNumber: 2, id: 'au-027', fromActorId: 'reg', toActorId: 'bank', elapsedTime: 't + 2 hrs', formatId: 'auth.027.001.01', badgeText: 'auth.027 OK', headline: 'Currency Control Cleared', plainStory: 'Unlocks outbound cross-border wire.', fieldOverrides: [] },
      { hopNumber: 3, id: 'au-p008', fromActorId: 'bank', toActorId: 'reg', elapsedTime: 't + 2.1 hrs', formatId: 'pacs.008.001.08', badgeText: 'pacs.008 Sent', headline: 'Outbound Wire Released', plainStory: 'Cleared invoice funds depart.', fromBic: 'COMBANK01', toBic: 'FIUAUTH01', ledgerDeltas: [{ actorId: 'bank', settledDelta: -120000, badgeNote: '-$120K' }], fieldOverrides: [{ fieldId: 'intrBkSttlmAmt', value: '120000.00', attrValue: 'USD', lineage: 'CARRIED' }] },
    ];
    return [
      { hopNumber: 1, id: 'au-001', fromActorId: 'reg', toActorId: 'bank', elapsedTime: 't + 0 s', formatId: 'auth.001.001.01', badgeText: 'auth.001 Subpoena', headline: 'FIU Account Activity Inquiry', plainStory: 'Requests 12-month wire trail for audit.', isException: true, fieldOverrides: [] },
      { hopNumber: 2, id: 'au-002', fromActorId: 'bank', toActorId: 'reg', elapsedTime: 't + 4 hrs', formatId: 'auth.002.001.01', badgeText: 'auth.002 Report', headline: 'Audited Trail Exported', plainStory: 'Delivers structured account ledger export.', fieldOverrides: [] },
      { hopNumber: 3, id: 'au-003', fromActorId: 'reg', toActorId: 'bank', elapsedTime: 't + 4.1 hrs', formatId: 'auth.003.001.01', badgeText: 'auth.003 Ack', headline: 'Regulatory Filing Accepted', plainStory: 'Compliance obligation fulfilled.', fieldOverrides: [] },
    ];
  },
};
