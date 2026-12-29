import type { RailDefinition } from '../../types/rails';
import type { TransactionHop } from '../../types/simulator';

export const IN_NPCI_UPI_AUTOPAY: RailDefinition = {
  railId: 'IN_NPCI_UPI_AUTOPAY',
  name: 'NPCI UPI AutoPay (24h Pre-Debit Notice & E-Mandate)',
  shortLabel: 'UPI AutoPay',
  scope: 'DOMESTIC',
  countries: ['IN'],
  operator: 'NPCI (RBI E-Mandate Framework 2026)',
  settlementModel: 'UPI PIN Mandate (UMN) → ≥24h PDN → No-PIN Execution (≤₹15k / ₹1L)',
  rulebookVersion: 'NPCI UPI AutoPay v2.0 (RBI E-Mandate 2026)',
  speedBadge: 'T-24h PDN → Instant',
  syntaxBadge: 'UPI Mandate XML',
  supportedArchetypes: ['DIRECT_DEBIT', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [6, 7, 14, 15, 16],
  scenarioTitleOverrides: {
    6: 'UPI AutoPay Subscription (UMN Creation → 24h Pre-Debit Notice → Auto-Debit)',
    7: 'UPI AutoPay Debit Failure / Exceeds No-PIN AFA Ceiling',
    14: 'UPI AutoPay Mandate Pause, Unpause, Cap Modify & Revoke',
    15: 'UPI AutoPay Chargeback / Double-Debit Reversal',
    16: 'Customer Opt-Out / Skip After 24h Pre-Debit Notification',
  },
  defaultCurrency: 'INR',
  accountIdLabel: '32-Char UMN + VPA (@okhdfc)',
  csmActorOverride: { name: 'NPCI UPI AutoPay', role: 'E-Mandate Switch', identifier: 'NPCIINBB' },
  includeBahOverride: false,
  featuresBrought: [
    { badge: 'T-24h PDN Rule', title: 'Mandatory Advance Alert', explanation: 'RBI mandates ≥24-hour Pre-Debit Notification with one-tap opt-out token.' },
    { badge: 'No-PIN ≤ ₹15k / ₹1L', title: 'RBI AFA Ceiling', explanation: '₹15,000 general cap (₹1,00,000 MF/Insurance/CC) runs frictionlessly without PIN.' },
    { badge: 'UMN Lifecycle', title: 'Pause / Revoke Anytime', explanation: '32-char UMN supports instant app-level pause, cap edit, or revoke.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.003 → ReqMandate + PDN + ReqPay', detail: 'Replaces generic pull with UPI AutoPay XML + 24h notice gate.' },
    { changeType: 'FIELD_LOCKED', target: 'initiationMode = 11 / 13', detail: '11 creates the UMN mandate; 13 fires recurring auto-debit.' },
  ],
  transformFlow: ({ scenario, inputs, options, actors, hops }) => {
    const localizedActors = actors.map((a) =>
      a.id === 'debtor'
        ? { ...a, identifier: 'aarav@okhdfc', currency: 'INR' }
        : a.id === 'creditor'
        ? { ...a, identifier: 'billing@streamplus', currency: 'INR' }
        : a
    );
    if (scenario.number !== 6) return { actors: localizedActors, hops };

    const isHighCapCat = options.purpose === '14' || /mutual|insur|credit/i.test(inputs.remittanceNote);
    const noPinCap = isHighCapCat ? 100000 : 15000;
    const needsAfa = inputs.amount > noPinCap;
    const amt = inputs.amount.toFixed(2);
    const hasActor = (id: string) => localizedActors.some((a) => a.id === id);
    const payerA = hasActor('dbtrAgt') ? 'dbtrAgt' : localizedActors[0]?.id ?? 'debtor';
    const npci = hasActor('clearing') ? 'clearing' : hasActor('cdtrAgt') ? 'cdtrAgt' : localizedActors[localizedActors.length - 1]?.id ?? payerA;
    const payeeA = hasActor('cdtrAgt') ? 'cdtrAgt' : localizedActors[localizedActors.length - 1]?.id ?? payerA;

    const autoHops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'upi-ap-reqmndt', fromActorId: payerA, toActorId: npci, elapsedTime: 'T - 30d',
        formatId: 'upi.reqmandate.1.0', badgeText: 'upi:ReqMandate', headline: 'Create e-Mandate with UPI PIN (CREATE)',
        plainStory: `Payer authorizes recurring mandate up to INR ${amt} using one-time UPI PIN AFA consent.`,
        fieldOverrides: [{ fieldId: 'amt', value: amt, lineage: 'BORN' }, { fieldId: 'purpose', value: isHighCapCat ? '14' : '00', lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'upi-ap-respmndt', fromActorId: npci, toActorId: payeeA, elapsedTime: 'T - 30d + 2s',
        formatId: 'upi.respmandate.1.0', badgeText: 'upi:RespMandate', headline: 'Active 32-Char UMN Issued',
        plainStory: 'Issuer bank activates mandate and returns the 32-character UMN handle to the merchant.',
        fieldOverrides: [{ fieldId: 'result', value: 'SUCCESS', lineage: 'BORN' }],
      },
      {
        hopNumber: 3, id: 'upi-ap-pdn', fromActorId: payeeA, toActorId: payerA, elapsedTime: 'T - 24h',
        formatId: 'upi.autopay.pdn.1.0', badgeText: '24h PDN Alert', headline: 'Mandatory 24-Hour Pre-Debit Notification',
        plainStory: `RBI-mandated PDN alerts payer ≥24h ahead of INR ${amt} debit with a one-tap skip/pause token.`,
        fieldOverrides: [
          { fieldId: 'amt', value: amt, attrValue: 'INR', lineage: 'CARRIED' },
          { fieldId: 'afaReq', value: needsAfa ? 'Y' : 'N', forceActive: true, lineage: 'BORN' },
        ],
      },
      {
        hopNumber: 4, id: 'upi-ap-reqpay', fromActorId: payeeA, toActorId: npci, elapsedTime: 'Due Date T',
        formatId: 'upi.reqpay.autopay.1.0', badgeText: needsAfa ? 'ReqPay + AFA PIN' : 'ReqPay (No PIN)',
        headline: needsAfa
          ? `Recurring Debit > ₹${noPinCap.toLocaleString('en-IN')} — AFA PIN Required`
          : `Frictionless No-PIN Execution (≤ ₹${noPinCap.toLocaleString('en-IN')})`,
        plainStory: needsAfa
          ? `INR ${amt} exceeds the ₹${noPinCap.toLocaleString('en-IN')} RBI no-AFA ceiling, so <Creds> UPI PIN approval is injected.`
          : `INR ${amt} is within the ₹${noPinCap.toLocaleString('en-IN')} RBI no-AFA ceiling — <Creds> PIN block is omitted.`,
        fieldOverrides: [
          { fieldId: 'amt', value: amt, attrValue: 'INR', lineage: 'CARRIED' },
          ...(needsAfa
            ? [{ fieldId: 'mpinCred', value: 'ENC_MPIN_AFA_ABOVE_CAP', forceActive: true, lineage: 'BORN' as const, transformationNote: `Injected because INR ${amt} > ₹${noPinCap.toLocaleString('en-IN')} cap.` }]
            : []),
        ],
      },
      {
        hopNumber: 5, id: 'upi-ap-resppay', fromActorId: npci, toActorId: payeeA, elapsedTime: 'T + 2s',
        formatId: 'upi.resppay.1.0', badgeText: 'upi:RespPay', headline: 'Instant AutoPay Settlement Confirmed',
        plainStory: `INR ${amt} debited instantaneously against UMN; both payer and merchant receive confirmation.`,
        fieldOverrides: [{ fieldId: 'result', value: 'SUCCESS', lineage: 'BORN' }, { fieldId: 'amt', value: amt, attrValue: 'INR', lineage: 'CARRIED' }],
      },
    ];

    return { actors: localizedActors, hops: autoHops };
  },
};
