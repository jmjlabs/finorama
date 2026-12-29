import type { ScenarioDefinition, TransactionHop } from '../../types/simulator';

export const s01InstantDomestic: ScenarioDefinition = {
  number: 1,
  slug: '01-instant-domestic-push',
  pillar: 'I',
  title: 'Instant Domestic Payment (Happy Path & Live Faults)',
  shortStory: 'Watch a real-time domestic payment move through initiation, acceptance, clearing, settlement, and instant credit alert.',
  ahaConcept: 'One payment crosses three trust boundaries (pain -> pacs -> camt) while holding vs. settling balances.',
  protocolsUsed: ['acmt.023', 'acmt.024', 'pain.001', 'pain.002', 'pacs.008', 'pacs.002', 'pacs.004', 'camt.054'],
  defaultInputs: {
    senderName: 'Maya Patel', senderAccount: 'GB29NWBK60161331926819', senderBic: 'NWBKGB2LXXX',
    receiverName: 'Alex Chen', receiverAccount: 'GB82WEST12345698765432', receiverBic: 'BARCGB22XXX',
    amount: 250, currency: 'GBP', targetCurrency: 'GBP', fxRate: 1,
    remittanceNote: 'Invoice #9042 — Design Sprint', executionDate: '2026-12-29',
    uetr: '97ed4827-7b6f-4491-a06f-b548d5a7512d', endToEndId: 'E2E-INV-9042',
  },
  controls: [
    { id: 'copCheck', label: 'CoP Check (acmt.023/024)', type: 'toggle', defaultValue: 'false' },
    {
      id: 'faultMode', label: 'Fault Mode', type: 'select', defaultValue: 'NONE',
      options: [
        { value: 'NONE', label: 'Happy Path', effectHint: 'Settles cleanly in under 2 seconds.' },
        { value: 'AM04', label: 'AM04 Debtor Bank Reject', effectHint: 'pain.002 RJCT for insufficient funds.' },
        { value: 'AC01', label: 'AC01 Clearing Reject', effectHint: 'pacs.002 RJCT for invalid account.' },
        { value: 'AC04', label: 'AC04 Post-Settlement Return', effectHint: 'pacs.004 returns funds after settlement.' },
      ],
    },
  ],
  buildActors: (inputs) => [
    { id: 'debtor', name: inputs.senderName, role: 'Debtor', identifier: inputs.senderAccount, initialBalance: 1200, currency: inputs.currency, track: 'MAIN' },
    { id: 'dbtrAgt', name: 'Debtor Bank', role: 'Debtor Agent', identifier: inputs.senderBic, initialBalance: 50000, currency: inputs.currency, track: 'MAIN' },
    { id: 'clearing', name: 'FPS / IPS', role: 'Clearing House', identifier: 'CLRRGB2LXXX', track: 'MAIN' },
    { id: 'cdtrAgt', name: 'Creditor Bank', role: 'Creditor Agent', identifier: inputs.receiverBic, initialBalance: 35000, currency: inputs.currency, track: 'MAIN' },
    { id: 'creditor', name: inputs.receiverName, role: 'Creditor', identifier: inputs.receiverAccount, initialBalance: 400, currency: inputs.currency, track: 'MAIN' },
  ],
  buildHops: (inputs, options) => {
    const hops: TransactionHop[] = [];
    const amt = inputs.amount.toFixed(2);
    const fault = options.faultMode ?? 'NONE';
    const copOn = options.copCheck === 'true';
    let hopNum = 1;

    if (copOn) {
      hops.push(
        {
          hopNumber: hopNum++, id: 'cop-req', fromActorId: 'dbtrAgt', toActorId: 'cdtrAgt', elapsedTime: 't + 40 ms',
          formatId: 'acmt.023.001.03', badgeText: 'acmt.023', headline: 'Confirmation of Payee Request',
          plainStory: `Debtor Bank checks if "${inputs.receiverName}" owns ${inputs.receiverAccount}.`,
          fromBic: inputs.senderBic, toBic: inputs.receiverBic,
          fieldOverrides: [
            { fieldId: 'ptyNm', value: inputs.receiverName, lineage: 'BORN' },
            { fieldId: 'acctIban', value: inputs.receiverAccount, lineage: 'BORN' },
          ],
        },
        {
          hopNumber: hopNum++, id: 'cop-rsp', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 110 ms',
          formatId: 'acmt.024.001.03', badgeText: 'acmt.024', headline: 'Confirmation of Payee Match',
          plainStory: 'Creditor Bank confirms an exact name match (MTCH).',
          fromBic: inputs.receiverBic, toBic: inputs.senderBic,
          fieldOverrides: [{ fieldId: 'vrfctn', value: 'true', lineage: 'BORN' }, { fieldId: 'rsnCd', value: 'MTCH', forceActive: true, lineage: 'BORN' }],
        }
      );
    }

    hops.push({
      hopNumber: hopNum++, id: 'pain001', fromActorId: 'debtor', toActorId: 'dbtrAgt', elapsedTime: 't + 180 ms',
      formatId: 'pain.001.001.09', badgeText: 'pain.001', headline: 'Customer Initiates Transfer',
      plainStory: `${inputs.senderName} submits a ${inputs.currency} ${amt} instruction with note "${inputs.remittanceNote}".`,
      fieldOverrides: [
        { fieldId: 'dbtrNm', value: inputs.senderName, lineage: 'BORN' },
        { fieldId: 'dbtrAcctIban', value: inputs.senderAccount, lineage: 'BORN' },
        { fieldId: 'dbtrAgtBic', value: inputs.senderBic, lineage: 'BORN' },
        { fieldId: 'instdAmt', value: amt, attrValue: inputs.currency, lineage: 'BORN' },
        { fieldId: 'cdtrNm', value: inputs.receiverName, lineage: 'BORN' },
        { fieldId: 'cdtrAcctIban', value: inputs.receiverAccount, lineage: 'BORN' },
        { fieldId: 'endToEndId', value: inputs.endToEndId, lineage: 'BORN' },
        { fieldId: 'reqdExctnDt', value: inputs.executionDate, lineage: 'BORN' },
        { fieldId: 'rmtInfUstrd', value: inputs.remittanceNote, lineage: 'BORN' },
      ],
    });

    if (fault === 'AM04') {
      hops.push({
        hopNumber: hopNum++, id: 'pain002-am04', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 260 ms',
        formatId: 'pain.002.001.10', badgeText: 'pain.002 RJCT', headline: 'Rejected: Insufficient Funds (AM04)',
        plainStory: 'Debtor Bank rejects before clearing because available balance is too low.',
        isException: true,
        fieldOverrides: [
          { fieldId: 'orgnlEndToEndId', value: inputs.endToEndId, lineage: 'CARRIED' },
          { fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: 'AM04', forceActive: true, lineage: 'BORN' },
        ],
      });
      return hops;
    }

    hops.push({
      hopNumber: hopNum++, id: 'pain002-accp', fromActorId: 'dbtrAgt', toActorId: 'debtor', elapsedTime: 't + 240 ms',
      formatId: 'pain.002.001.10', badgeText: 'pain.002 ACCP', headline: 'Accepted by Debtor Bank',
      plainStory: `Profile and balance checks passed; Debtor Bank places a hold of ${inputs.currency} ${amt}.`,
      ledgerDeltas: [{ actorId: 'debtor', holdDelta: -inputs.amount, badgeNote: `Hold -${amt}` }],
      fieldOverrides: [
        { fieldId: 'orgnlEndToEndId', value: inputs.endToEndId, lineage: 'CARRIED' },
        { fieldId: 'txSts', value: 'ACCP', lineage: 'BORN' },
      ],
    });

    hops.push({
      hopNumber: hopNum++, id: 'pacs008', fromActorId: 'dbtrAgt', toActorId: 'clearing', elapsedTime: 't + 380 ms',
      formatId: 'pacs.008.001.08', badgeText: 'pacs.008', headline: 'Interbank Clearing Instruction',
      plainStory: 'Debtor Bank translates pain.001 into an interbank pacs.008 carrying a global UETR.',
      fromBic: inputs.senderBic, toBic: 'CLRRGB2LXXX',
      strippedFromPrevious: [{ fieldLabel: 'PmtInfId', previousPath: 'CstmrCdtTrfInitn/PmtInf/PmtInfId', reason: 'Customer batch grouping does not cross the interbank trust boundary.' }],
      fieldOverrides: [
        { fieldId: 'endToEndId', value: inputs.endToEndId, lineage: 'CARRIED', fromLabel: 'pain.001 EndToEndId' },
        { fieldId: 'uetr', value: inputs.uetr, lineage: 'BORN' },
        { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'TRANSFORMED', fromLabel: 'pain.001 InstdAmt' },
        { fieldId: 'intrBkSttlmDt', value: inputs.executionDate, lineage: 'TRANSFORMED' },
        { fieldId: 'dbtrNm', value: inputs.senderName, lineage: 'CARRIED' },
        { fieldId: 'cdtrNm', value: inputs.receiverName, lineage: 'CARRIED' },
        { fieldId: 'dbtrAgtBic', value: inputs.senderBic, lineage: 'CARRIED' },
        { fieldId: 'cdtrAgtBic', value: inputs.receiverBic, lineage: 'BORN' },
        { fieldId: 'rmtInfUstrd', value: inputs.remittanceNote, lineage: 'CARRIED' },
      ],
    });

    if (fault === 'AC01') {
      hops.push({
        hopNumber: hopNum++, id: 'pacs002-ac01', fromActorId: 'clearing', toActorId: 'dbtrAgt', elapsedTime: 't + 540 ms',
        formatId: 'pacs.002.001.10', badgeText: 'pacs.002 RJCT', headline: 'Clearing Reject: Invalid Account (AC01)',
        plainStory: 'Clearing rejects the pacs.008 and releases the balance hold.',
        isException: true, fromBic: 'CLRRGB2LXXX', toBic: inputs.senderBic,
        ledgerDeltas: [{ actorId: 'debtor', holdDelta: inputs.amount, badgeNote: `Hold Released +${amt}` }],
        fieldOverrides: [
          { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' },
          { fieldId: 'txSts', value: 'RJCT', lineage: 'BORN' },
          { fieldId: 'rsnCd', value: 'AC01', forceActive: true, lineage: 'BORN' },
        ],
      });
      return hops;
    }

    hops.push({
      hopNumber: hopNum++, id: 'pacs002-accc', fromActorId: 'clearing', toActorId: 'cdtrAgt', elapsedTime: 't + 680 ms',
      formatId: 'pacs.002.001.10', badgeText: 'pacs.002 ACCC', headline: 'Settlement Completed (ACCC)',
      plainStory: 'Clearing settles positions between both banks with irrevocable finality.',
      fromBic: 'CLRRGB2LXXX', toBic: inputs.receiverBic,
      ledgerDeltas: [
        { actorId: 'debtor', holdDelta: inputs.amount, settledDelta: -inputs.amount, badgeNote: `Settled -${amt}` },
        { actorId: 'cdtrAgt', settledDelta: inputs.amount, badgeNote: `+${amt}` },
      ],
      fieldOverrides: [{ fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' }, { fieldId: 'txSts', value: 'ACCC', lineage: 'BORN' }],
    });

    if (fault === 'AC04') {
      hops.push({
        hopNumber: hopNum++, id: 'pacs004-ac04', fromActorId: 'cdtrAgt', toActorId: 'dbtrAgt', elapsedTime: 't + 2.4 s',
        formatId: 'pacs.004.001.09', badgeText: 'pacs.004 AC04', headline: 'Payment Returned: Account Closed',
        plainStory: 'Creditor Bank sends a reverse pacs.004 because the beneficiary account is closed.',
        isException: true, fromBic: inputs.receiverBic, toBic: inputs.senderBic,
        ledgerDeltas: [
          { actorId: 'cdtrAgt', settledDelta: -inputs.amount, badgeNote: `Returned -${amt}` },
          { actorId: 'debtor', settledDelta: inputs.amount, badgeNote: `Refunded +${amt}` },
        ],
        fieldOverrides: [
          { fieldId: 'orgnlUetr', value: inputs.uetr, lineage: 'CARRIED' },
          { fieldId: 'rtrdIntrBkSttlmAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' },
          { fieldId: 'rtrRsnCd', value: 'AC04', lineage: 'BORN' },
        ],
      });
      return hops;
    }

    hops.push({
      hopNumber: hopNum++, id: 'camt054', fromActorId: 'cdtrAgt', toActorId: 'creditor', elapsedTime: 't + 1.1 s',
      formatId: 'camt.054.001.08', badgeText: 'camt.054', headline: 'Real-Time Credit Notification',
      plainStory: `${inputs.receiverName} receives an instant alert confirming ${inputs.currency} ${amt} is booked.`,
      ledgerDeltas: [{ actorId: 'creditor', settledDelta: inputs.amount, badgeNote: `Credited +${amt}` }],
      fieldOverrides: [
        { fieldId: 'acctIban', value: inputs.receiverAccount, lineage: 'CARRIED' },
        { fieldId: 'ntryAmt', value: amt, attrValue: inputs.currency, lineage: 'CARRIED' },
        { fieldId: 'cdtDbtInd', value: 'CRDT', lineage: 'BORN' },
        { fieldId: 'stsCd', value: 'BOOK', lineage: 'BORN' },
        { fieldId: 'endToEndId', value: inputs.endToEndId, lineage: 'CARRIED' },
      ],
    });
    return hops;
  },
};
