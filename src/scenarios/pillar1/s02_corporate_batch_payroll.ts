import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s02BatchPayroll: ScenarioDefinition = {
  number: 2,
  slug: '02-corporate-batch-payroll',
  pillar: 'I',
  title: 'Scheduled Corporate Batch Payroll / Supplier Run',
  shortStory: 'One batched pain.001 (3 payees) unbundles into 3 separate pacs.008 wires and reconciles on camt.052 intraday and camt.053 EOD statements.',
  ahaConcept: 'One corporate customer file unbundles into separate interbank wires and reconciles on an EOD statement.',
  protocolsUsed: ['pain.001', 'pain.002', 'pacs.008', 'pacs.002', 'camt.052', 'camt.053'],
  defaultInputs: {
    senderName: 'Northwind Corp', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Payroll Pool (3 Staff)', receiverAccount: 'GB82WEST12345698765432', receiverBic: 'BARCGB22XXX',
    amount: 12000, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'December 2026 Payroll', executionDate: '2026-12-30',
    uetr: '22222222-7b6f-4491-a06f-b548d5a70002', endToEndId: 'PAYROLL-DEC-26',
  },
  controls: [
    { id: 'batchBooking', label: 'Batch Booking (BtchBookg)', type: 'toggle', defaultValue: 'true' },
    {
      id: 'itemFault', label: 'Item Fault', type: 'select', defaultValue: 'NONE',
      options: [
        { value: 'NONE', label: 'All 3 Settle', effectHint: 'Every salary settles cleanly.' },
        { value: '1_REJECTED', label: '1 Rejected (Partial)', effectHint: 'Item #3 bounces while #1–#2 settle.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'corp', name: inputs.senderName, role: 'Corporate ERP', identifier: inputs.senderAccount, initialBalance: 85000, currency: inputs.currency, track: 'MAIN' },
    { id: 'bank', name: 'Treasury Bank', role: 'Debtor Agent', identifier: inputs.senderBic, track: 'MAIN' },
    { id: 'clearing', name: 'ACH / Clearing', role: 'Clearing House', identifier: 'CLRRGB2LXXX', track: 'MAIN' },
    { id: 'staff', name: 'Employees (3)', role: 'Creditors', identifier: 'MULTI-IBAN', initialBalance: 2000, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const lump = options.batchBooking !== 'false';
    const partial = options.itemFault === '1_REJECTED';
    const each = inputs.amount / 3;
    const settled = partial ? each * 2 : inputs.amount;
    const hops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'p001-batch', fromActorId: 'corp', toActorId: 'bank', elapsedTime: 't + 0 s',
        formatId: 'pain.001.001.09', badgeText: 'pain.001 (x3)', headline: '1 Batched Payroll File Submitted',
        plainStory: `ERP sends 1 pain.001 with future ReqdExctnDt=${inputs.executionDate} and NbOfTxs=3.`,
        fieldOverrides: [
          { fieldId: 'nbOfTxs', value: '3', lineage: 'BORN' },
          { fieldId: 'reqdExctnDt', value: inputs.executionDate, lineage: 'BORN' },
          { fieldId: 'instdAmt', value: inputs.amount.toFixed(2), attrValue: inputs.currency, lineage: 'BORN' },
          { fieldId: 'purpCd', value: 'SALA', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 2, id: 'p002-batch', fromActorId: 'bank', toActorId: 'corp', elapsedTime: 't + 180 ms',
        formatId: 'pain.002.001.10', badgeText: 'pain.002 ACCP', headline: 'Batch Accepted for Processing',
        plainStory: 'Bank validates the batch envelope and schedules unbundling.',
        fieldOverrides: [{ fieldId: 'txSts', value: 'ACCP', lineage: 'BORN' }],
      },
    ];
    for (let i = 1; i <= 3; i += 1) {
      const rejected = partial && i === 3;
      hops.push({
        hopNumber: hops.length + 1, id: `p008-item${i}`, fromActorId: 'bank', toActorId: 'clearing', elapsedTime: `t + ${350 + i * 70} ms`,
        formatId: 'pacs.008.001.08', badgeText: `pacs.008 #${i}`, headline: `Unbundled Payroll Wire #${i}`,
        plainStory: rejected ? `Item #3 sent with invalid IBAN (${each.toFixed(2)}).` : `Individual salary wire #${i} (${each.toFixed(2)}) clears.`,
        fromBic: inputs.senderBic, toBic: 'CLRRGB2LXXX',
        ledgerDeltas: rejected ? undefined : [{ actorId: 'corp', settledDelta: -each, badgeNote: `-${each.toFixed(2)}` }],
        fieldOverrides: [
          { fieldId: 'endToEndId', value: `${inputs.endToEndId}-${i}`, lineage: 'TRANSFORMED' },
          { fieldId: 'intrBkSttlmAmt', value: each.toFixed(2), attrValue: inputs.currency, lineage: 'TRANSFORMED', fromLabel: 'pain.001 batch split' },
          { fieldId: 'purpCd', value: 'SALA', forceActive: true, lineage: 'CARRIED' },
        ],
      });
    }
    if (partial) {
      hops.push({
        hopNumber: hops.length + 1, id: 'p002-partial', fromActorId: 'clearing', toActorId: 'bank', elapsedTime: 't + 850 ms',
        formatId: 'pacs.002.001.10', badgeText: 'pacs.002 RJCT', headline: 'Item #3 Rejected (AC01) — Items #1–#2 Settled',
        plainStory: 'Partial batch execution: valid items settle while the bad item bounces independently.',
        isException: true, fromBic: 'CLRRGB2LXXX', toBic: inputs.senderBic,
        fieldOverrides: [
          { fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: 'AC01', forceActive: true, lineage: 'BORN' },
          { fieldId: 'addtlInf', value: 'Employee #3 IBAN invalid; items 1-2 settled.', forceActive: true, lineage: 'BORN' },
        ],
      });
    }
    hops.push(
      {
        hopNumber: hops.length + 1, id: 'camt052', fromActorId: 'bank', toActorId: 'corp', elapsedTime: 't + 2 hrs',
        formatId: 'camt.052.001.08', badgeText: 'camt.052', headline: 'Intraday Treasury Report',
        plainStory: lump ? 'Single lump-sum payroll debit (batchBooking=true).' : 'Itemized per-employee debits (batchBooking=false).',
        ledgerDeltas: [{ actorId: 'staff', settledDelta: settled, badgeNote: `+${settled.toFixed(2)}` }],
        fieldOverrides: [
          { fieldId: 'ntryAmt', value: (lump ? settled : each).toFixed(2), attrValue: inputs.currency, lineage: 'TRANSFORMED' },
          { fieldId: 'nbOfTxs', value: lump ? (partial ? '2' : '3') : '1', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: hops.length + 1, id: 'camt053', fromActorId: 'bank', toActorId: 'corp', elapsedTime: 't + 14 hrs',
        formatId: 'camt.053.001.08', badgeText: 'camt.053', headline: 'End-of-Day Official Statement',
        plainStory: 'Official closing statement replacing MT940 confirms final booked cash.',
        fieldOverrides: [
          { fieldId: 'balAmt', value: (85000 - settled).toFixed(2), attrValue: inputs.currency, lineage: 'TRANSFORMED' },
          { fieldId: 'ntryAmt', value: (lump ? settled : each).toFixed(2), attrValue: inputs.currency, lineage: 'CARRIED' },
          { fieldId: 'nbOfTxs', value: lump ? (partial ? '2' : '3') : '1', forceActive: true, lineage: 'CARRIED' },
        ],
      }
    );
    return hops;
  },
};
