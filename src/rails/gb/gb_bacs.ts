import type { RailDefinition } from '../../types/rails';
import type { TransactionHop } from '../../types/simulator';

export const GB_PAYUK_BACS: RailDefinition = {
  railId: 'GB_PAYUK_BACS',
  name: 'Pay.UK Bacs (Direct Credit & Direct Debit)',
  shortLabel: 'UK Bacs',
  scope: 'DOMESTIC',
  countries: ['GB'],
  operator: 'Pay.UK (Bacs Payment Schemes)',
  settlementModel: '3-Working-Day Net Cycle (Day 1 Input → Day 2 Processing → Day 3 09:30 BoE Settlement)',
  rulebookVersion: 'Bacs Standard 18 (STD18 100/106-Char) + AUDDIS/ARUDD',
  speedBadge: '3-Working-Day Cycle',
  syntaxBadge: 'STD18 100/106-Char',
  supportedArchetypes: ['BATCH_ACH', 'DIRECT_DEBIT', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [1, 2, 6, 7, 8, 14, 15],
  scenarioTitleOverrides: {
    1: '3-Day Bacs Direct Credit (Code 99)',
    2: 'UK Bacs Direct Credit (3-Day Payroll & Supplier Run — Code 99)',
    6: 'UK Bacs Direct Debit (AUDDIS Mandate & 3-Day Pull — Code 01/17)',
    7: 'Bacs Input Validation & AUDDIS Mandate Lodgement Rejection',
    8: 'ARUDD Unpaid Direct Debit Return (Day 3 Refer to Payer)',
    14: 'AUDDIS Direct Debit Instruction (DDI) Amendment & Cancellation',
    15: 'Direct Debit Guarantee Immediate Indemnity Refund Claim',
  },
  defaultCurrency: 'GBP',
  accountIdLabel: '6-Digit Sort Code + 8-Digit Acct + SUN',
  csmActorOverride: { name: 'Pay.UK Bacs', role: '3-Day Clearing Cycle', identifier: 'SUN-401234' },
  featuresBrought: [
    { badge: 'STD18 100/106-Ch', title: 'Positional ASCII File', explanation: 'VOL1/HDR1/HDR2/UHL1 headers + 100/106-char payment lines (optional bYYDDD).' },
    { badge: '3-Working-Day Cycle', title: 'Input → Process → Entry', explanation: 'Day 1 cutoff 22:30, Day 2 sorting, Day 3 09:30 Bank of England settlement.' },
    { badge: 'DD Guarantee', title: 'AUDDIS & ARUDD', explanation: 'Electronic 0N/0C mandates + immediate indemnity refunds for consumers.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.008/003 → bacs.std18.file', detail: 'Switches XML to 100/106-char positional Bacs Standard 18 records.' },
    { changeType: 'FIELD_LOCKED', target: 'UHL1 Ccy = 00 (GBP)', detail: 'Bacs settles exclusively in Pounds Sterling (pence zero-padded).' },
  ],
  transformFlow: ({ scenario, inputs, actors, hops }) => {
    const pence = String(Math.round(inputs.amount * 100)).padStart(11, '0');
    const isDebit = [6, 8, 14, 15].includes(scenario.number);
    const txCode = isDebit ? '17' : '99';
    const hasActor = (id: string) => actors.some((a) => a.id === id);
    const fromA = hasActor('dbtrAgt') ? 'dbtrAgt' : actors[0]?.id ?? 'debtor';
    const csm = hasActor('clearing') ? 'clearing' : hasActor('cdtrAgt') ? 'cdtrAgt' : actors[actors.length - 1]?.id ?? fromA;
    const toA = hasActor('cdtrAgt') ? 'cdtrAgt' : actors[actors.length - 1]?.id ?? fromA;

    const std18Overrides = (code: string) => [
      { fieldId: 'd_txcd', value: code, lineage: 'TRANSFORMED' as const, fromLabel: isDebit ? 'pacs.003 Direct Debit' : 'pacs.008 Direct Credit' },
      { fieldId: 'd_amt', value: pence, lineage: 'TRANSFORMED' as const, fromLabel: `GBP ${inputs.amount.toFixed(2)} → pence` },
      { fieldId: 'd_name', value: inputs.receiverName.toUpperCase().slice(0, 18).padEnd(18, ' '), lineage: 'CARRIED' as const },
    ];

    const bacsHops: TransactionHop[] =
      scenario.number === 6
        ? [
            { hopNumber: 1, id: 'bacs-auddis', fromActorId: toA, toActorId: fromA, elapsedTime: 'Day 1 (Input Cutoff 22:30)', formatId: 'bacs.auddis.ddi', badgeText: 'AUDDIS 0N', headline: 'Electronic DDI Lodged (Code 0N)', plainStory: 'Originator lodges a paperless AUDDIS Direct Debit Instruction (0N) ahead of the 22:30 Day 1 cutoff.', fieldOverrides: [{ fieldId: 'txCode', value: '0N', lineage: 'BORN' }] },
            { hopNumber: 2, id: 'bacs-day1', fromActorId: toA, toActorId: csm, elapsedTime: 'Day 1 (Input Cutoff 22:30)', formatId: 'bacs.std18.file', badgeText: 'STD18 (01/17)', headline: 'Bacs STD18 Debit File Submitted', plainStory: `Service User uploads 100/106-char STD18 file (Code 01 First / ${txCode} Ongoing DD) for £${inputs.amount.toFixed(2)}.`, fieldOverrides: std18Overrides('01') },
            { hopNumber: 3, id: 'bacs-day2', fromActorId: csm, toActorId: fromA, elapsedTime: 'Day 2 (Bacs Sorting & PSP Output)', formatId: 'bacs.std18.file', badgeText: 'STD18 Output', headline: 'Bacs Sorts & Dispatches Output File', plainStory: 'Bacs validates SUN, Julian YYDDD date, and forwards sorted debit lines to the paying bank.', fieldOverrides: std18Overrides(txCode) },
            { hopNumber: 4, id: 'bacs-day3', fromActorId: csm, toActorId: toA, elapsedTime: 'Day 3 (09:30 Settlement & Account Entry)', formatId: 'bacs.std18.file', badgeText: 'BoE 09:30 Final', headline: 'Day 3 Settlement & Account Entry', plainStory: 'Bank of England settles net Bacs positions at 09:30; customer account is debited.', fieldOverrides: std18Overrides(txCode) },
          ]
        : scenario.number === 8 || scenario.number === 15
        ? [
            { hopNumber: 1, id: 'bacs-orig', fromActorId: toA, toActorId: csm, elapsedTime: 'Day 1 (Input Cutoff 22:30)', formatId: 'bacs.std18.file', badgeText: 'STD18 (17)', headline: 'Original DD Collection Submitted', plainStory: `Originator submits Bacs STD18 Direct Debit for £${inputs.amount.toFixed(2)}.`, fieldOverrides: std18Overrides('17') },
            { hopNumber: 2, id: 'bacs-proc', fromActorId: csm, toActorId: fromA, elapsedTime: 'Day 2 (Bacs Sorting & PSP Output)', formatId: 'bacs.std18.file', badgeText: 'Day 2 Sort', headline: 'Paying Bank Receives DD Batch', plainStory: 'Paying bank checks payer account balance and mandate status overnight.', fieldOverrides: std18Overrides('17') },
            { hopNumber: 3, id: 'bacs-arudd', fromActorId: fromA, toActorId: toA, elapsedTime: 'Day 3 (09:30 Settlement & Account Entry)', formatId: 'bacs.arudd.advice', badgeText: 'ARUDD Unpaid', headline: scenario.number === 15 ? 'Direct Debit Guarantee Indemnity Claim' : 'ARUDD Unpaid Return (Refer to Payer)', plainStory: scenario.number === 15 ? 'Payer claims an immediate DD Guarantee refund via paying bank.' : 'Paying bank returns debit unpaid via ARUDD advice (Reason 0: Refer to Payer).', isException: true, fieldOverrides: [{ fieldId: 'amt', value: inputs.amount.toFixed(2), lineage: 'CARRIED' }, { fieldId: 'returnDesc', value: scenario.number === 15 ? 'DD GUARANTEE INDEMNITY' : 'REFER TO PAYER', lineage: 'BORN' }] },
          ]
        : scenario.number === 14
        ? [
            { hopNumber: 1, id: 'bacs-auddis-mod', fromActorId: toA, toActorId: csm, elapsedTime: 'Day 1 (Input Cutoff 22:30)', formatId: 'bacs.auddis.ddi', badgeText: 'AUDDIS 0C/0S', headline: 'DDI Amendment / Cancellation Lodged', plainStory: 'Biller sends electronic AUDDIS 0C (Cancel) or 0S (Transfer SUN) mandate instruction.', fieldOverrides: [{ fieldId: 'txCode', value: '0C', lineage: 'BORN' }] },
            { hopNumber: 2, id: 'bacs-auddis-out', fromActorId: csm, toActorId: fromA, elapsedTime: 'Day 2 (Bacs Sorting & PSP Output)', formatId: 'bacs.auddis.ddi', badgeText: 'Day 2 Route', headline: 'Paying Bank Updates Mandate Register', plainStory: 'Paying bank applies the cancellation ahead of Day 3 live status.', fieldOverrides: [{ fieldId: 'txCode', value: '0C', lineage: 'CARRIED' }] },
          ]
        : hops.map((h, i) => ({
            ...h,
            elapsedTime: i === 0 ? 'Day 1 (Input Cutoff 22:30)' : i === hops.length - 1 ? 'Day 3 (09:30 Settlement & Account Entry)' : 'Day 2 (Bacs Sorting & PSP Output)',
            formatId: h.isException ? 'bacs.auddis.ddi' : 'bacs.std18.file',
            badgeText: h.isException ? 'AUDDIS Reject' : `STD18 (${txCode})`,
            fieldOverrides: h.isException ? [{ fieldId: 'txCode', value: '0C', lineage: 'BORN' }] : std18Overrides(txCode),
          }));

    return { actors, hops: bacsHops };
  },
};
