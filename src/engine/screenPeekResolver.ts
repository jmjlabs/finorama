import type { RailDefinition } from '../types/rails';
import type { ActorNode, ScenarioDefinition, TransactionHop, TransactionInputs } from '../types/simulator';

export type ScreenDeviceKind = 'PHONE' | 'ERP' | 'POS' | 'ATM' | 'STORE' | 'OPS';
export type ScreenVisualTone = 'IDLE' | 'PENDING' | 'HOLD' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'REFUND';

export interface ScreenPeekCard {
  side: 'SENDER' | 'RECEIVER';
  deviceKind: ScreenDeviceKind;
  ownerLabel: string;
  tone: ScreenVisualTone;
  screenToast: string;
  behindTheScenesHint: string;
}

const CORP_OPS = new Set([2, 12, 13, 17, 18, 19, 20, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60]);
const ATM_FLOWS = new Set([35, 36, 37, 45]);
const POS_FLOWS = new Set([27, 28, 29, 30, 31, 32, 33, 34, 43]);

export function resolveScreenPeek(ctx: {
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  actors: ActorNode[];
  hops: TransactionHop[];
  currentHopIndex: number;
  inputs: TransactionInputs;
}): { leftScreen: ScreenPeekCard; rightScreen: ScreenPeekCard } {
  const { scenario, rail, hops, currentHopIndex, inputs } = ctx;
  const idx = Math.min(Math.max(0, currentHopIndex), Math.max(0, hops.length - 1));
  const hop = hops[idx];
  const seen = hops.slice(0, idx + 1);
  const fmt = (hop?.formatId ?? '').toLowerCase();
  const ccy = inputs.currency || rail.defaultCurrency || 'USD';
  const amt = `${ccy} ${inputs.amount.toFixed(2)}`;
  const sender = inputs.senderName || 'Sender';
  const receiver = inputs.receiverName || 'Receiver';
  const isFinal = idx >= hops.length - 1;

  // Device selection
  let leftDev: ScreenDeviceKind = 'PHONE';
  let rightDev: ScreenDeviceKind = 'PHONE';
  let leftOwner = `${sender}'s App`;
  let rightOwner = `${receiver}'s App`;

  if (CORP_OPS.has(scenario.number)) {
    leftDev = 'ERP'; rightDev = 'OPS';
    leftOwner = 'Corporate ERP / Treasury Desk';
    rightOwner = 'Counterparty / Bank Portal';
  } else if (ATM_FLOWS.has(scenario.number)) {
    leftDev = 'ATM'; rightDev = 'PHONE';
    leftOwner = 'ATM Screen & Cash Shutter';
    rightOwner = `${sender}'s Banking App`;
  } else if (POS_FLOWS.has(scenario.number)) {
    leftDev = 'POS'; rightDev = 'PHONE';
    leftOwner = 'Merchant POS / Checkout';
    rightOwner = 'Cardholder Banking App';
  } else if (scenario.number === 47) {
    leftDev = 'STORE'; rightDev = 'PHONE';
    leftOwner = 'Online Store Checkout';
    rightOwner = 'Shopper Bank App';
  }

  const make = (
    lTone: ScreenVisualTone, lToast: string, lHint: string,
    rTone: ScreenVisualTone, rToast: string, rHint: string
  ) => ({
    leftScreen: { side: 'SENDER' as const, deviceKind: leftDev, ownerLabel: leftOwner, tone: lTone, screenToast: lToast.slice(0, 65), behindTheScenesHint: lHint },
    rightScreen: { side: 'RECEIVER' as const, deviceKind: rightDev, ownerLabel: rightOwner, tone: rTone, screenToast: rToast.slice(0, 65), behindTheScenesHint: rHint },
  });

  // 1. Pre-Check CoP / VoP
  if (fmt.startsWith('acmt.023') || fmt.startsWith('acmt.024')) {
    return make(
      'SUCCESS', `✓ Verified Payee: ${receiver} — Ready to confirm`, 'Bank confirmed recipient name match before moving any money.',
      'IDLE', 'Nothing yet (quiet background name check)', 'Recipient is not alerted during pre-payment name verification.'
    );
  }

  // 2. Request-to-Pay
  if (fmt.startsWith('pain.013') || fmt === 'pix.auto.pain013') {
    if (rail.railId === 'BR_BCB_PIX_AUTOMATICO') {
      return make(
        'PENDING', `📅 Upcoming debit scheduled: ${amt}`, 'Pix Automático locks E2EID ahead of due date for automatic push.',
        'PENDING', 'Scheduled bill queued at payer PSP', 'Merchant waits for automated due-date SPI pacs.008 push.'
      );
    }
    return make(
      'WARNING', `🔔 Request: Pay ${amt} to ${receiver}?`, 'Incoming Request-to-Pay awaits payer Approve / Decline tap.',
      'PENDING', '⏳ Waiting for customer approval...', 'Zero funds move until payer signs pain.014 acceptance.'
    );
  }

  // 3. India UPI AutoPay
  if (rail.railId === 'IN_NPCI_UPI_AUTOPAY') {
    if (fmt === 'upi.reqmandate.1.0' || fmt === 'upi.respmandate.1.0') {
      return make(
        'SUCCESS', '✓ Auto-Pay Mandate Active (UMN issued)', 'One-time UPI PIN consent stored inside 32-char UMN.',
        'SUCCESS', 'Mandate linked to merchant billing', 'Merchant can now send T-24h PDN alerts before recurring debits.'
      );
    }
    if (fmt === 'upi.autopay.pdn.1.0') {
      return make(
        'WARNING', `🔔 24h Heads-Up: ${amt} debits tomorrow`, 'RBI E-Mandate PDN lets you Pause / Opt-Out before due time.',
        'PENDING', 'T-24h PDN sent — awaiting debit window', 'Debit cannot fire until ≥24 hours after this notice.'
      );
    }
    if (fmt === 'upi.reqpay.autopay.1.0') {
      const needsPin = inputs.amount > 15000;
      return make(
        needsPin ? 'WARNING' : 'SUCCESS',
        needsPin ? `🔐 Approve ${amt} with UPI PIN (over cap)` : `✓ Auto-Debited ${amt} (No UPI PIN needed)`,
        needsPin ? 'Exceeds RBI no-AFA ceiling so <Creds> PIN prompt fires.' : 'Within RBI no-AFA ceiling — frictionless UMN debit.',
        'PENDING', `Collecting ${amt} via UMN...`, 'NPCI Switch routing debit to issuer bank.'
      );
    }
  }

  // 4. India NEFT
  if (rail.railId === 'IN_RBI_NEFT') {
    if (fmt === 'sfms.ifn298.n06' || fmt === 'sfms.ifn298.n02') {
      return make(
        'PENDING', '⏳ Debited — Queued for next 30-min NEFT batch', 'Waiting for RBI N04 half-hourly DNS settlement slot.',
        'IDLE', 'Nothing yet (awaiting RBI N04 batch)', 'Beneficiary credit stays locked until RBI settles the batch.'
      );
    }
    if (fmt === 'sfms.ifn298.n04' || fmt === 'sfms.ifn298.n10') {
      return make(
        'SUCCESS', '📩 SMS: NEFT credited to beneficiary (N10)', 'Positive confirmation returned from destination bank.',
        'SUCCESS', `🔔 Credited ${amt} via NEFT`, 'RBI N04 settled the batch and unlocked final credit.'
      );
    }
  }

  // 5. UK Bacs 3-day cycle
  if (rail.railId === 'GB_PAYUK_BACS') {
    if (/day 1|day 2/i.test(hop?.elapsedTime ?? '')) {
      return make(
        'PENDING', '⏳ Scheduled in 3-day Bacs cycle (£0 moved)', 'STD18 file is sorting overnight ahead of Day 3 settlement.',
        'IDLE', 'Awaiting Day 3 09:30 BoE entry', 'No cash settles until Day 3 morning.'
      );
    }
    if (!hop?.isException) {
      return make(
        'SUCCESS', '✓ Settled & posted on Day 3 statement', 'Bank of England settled net Bacs totals at 09:30.',
        'SUCCESS', `✓ Settled ${amt} on Day 3 statement`, 'Funds posted cleanly after 3-working-day cycle.'
      );
    }
  }

  // 6. Brazil Pix Automático
  if (rail.railId === 'BR_BCB_PIX_AUTOMATICO') {
    if (fmt === 'pix.auto.pain009' || fmt === 'pix.auto.pain012') {
      return make(
        'SUCCESS', '✓ Recurrence Authorized in App', 'Double handshake locked IdRecorrencia & max BRL cap.',
        'SUCCESS', 'Recurrence active at biller PSP', 'Merchant can now schedule billing instructions via pain.013.'
      );
    }
    if (fmt === 'pacs.008.001.08') {
      return make(
        'SUCCESS', '✓ Paid automatically via Pix (~3s)', 'Payer PSP auto-pushed exact E2EID from pain.013.',
        'SUCCESS', `🔔 +${amt} settled via Pix Automático`, 'Instant BACEN SPI Conta PI finality.'
      );
    }
  }

  // 7. Card Auth vs Capture (#27, #28) & ATM (#35)
  if (scenario.number === 35) {
    if (hop?.isException || fmt.includes('0420') || fmt.includes('catp.005')) {
      return make(
        'ERROR', '⚠️ Shutter Jam: 4 of 5 notes dispensed', 'Partial reversal 0420 sent to restore stuck banknote.',
        'REFUND', '↩️ Adjusted Debit (stuck note credited!)', 'Replacement amount DE 95 auto-refunds undispensed cash.'
      );
    }
    if (fmt.includes('0200') || fmt.includes('0210')) {
      return make(
        'PENDING', '⚙️ Counting banknotes...', 'Issuer approved withdrawal — waiting for shutter dispense.',
        'HOLD', `🔒 Pending withdrawal: -${amt}`, 'Balance reserved while ATM dispenses cash.'
      );
    }
    return make(
      'SUCCESS', '💵 Please take your cash', 'Dispense confirmed via 0220 / catp.003 completion.',
      'SUCCESS', `✓ Withdrawn -${amt}`, 'Final ATM debit posted cleanly.'
    );
  }
  if ((scenario.number === 27 || scenario.number === 28) && (fmt === 'iso8583.0100' || fmt === 'iso8583.0110' || fmt.startsWith('caaa.') || fmt.startsWith('casp.'))) {
    return make(
      'SUCCESS', '✓ APPROVED — Print Receipt (~200 ms)', 'Merchant has $0 settled cash until overnight 0220 batch.',
      'HOLD', `🔒 Pending Hold: -${amt}`, 'Authorization reserves funds without settling cash yet.'
    );
  }
  if ((scenario.number === 27 || scenario.number === 28) && fmt === 'iso8583.0220') {
    return make(
      'SUCCESS', '✓ Finalized & Captured (Batch 0220)', 'End-of-day capture locks merchant settlement payout.',
      'SUCCESS', `✓ Posted -${amt} to statement`, 'Pending card hold converts to settled ledger debit.'
    );
  }

  // 8. Returns, Rejections & Compliance Hold
  if (fmt.startsWith('pacs.004') || fmt === 'sfms.ifn298.n07' || fmt === 'bacs.arudd.advice') {
    return make(
      'REFUND', '↩️ Money Returned to Account (closed/invalid)', 'Return leg reversed settled funds back to originator.',
      'ERROR', 'Account closed / unable to credit', 'Recipient bank rejected posting and emitted return.'
    );
  }
  if (hop?.isException || seen.some((h) => h.isException && (h.formatId.startsWith('pacs.002') || h.formatId.startsWith('pain.002') || h.formatId.startsWith('admi.002')))) {
    return make(
      'ERROR', '❌ Payment Declined (Zero money moved)', 'Blocked before settlement — sender balance stays intact.',
      'IDLE', 'Idle — never notified of blocked attempt', 'Recipient is shielded from failed pre-settlement attempts.'
    );
  }
  if (scenario.number === 10 && !isFinal) {
    return make(
      'WARNING', '⏳ Processing — Under routine compliance review', 'Intermediary bank paused wire for AML / sanctions check.',
      'IDLE', 'No incoming funds visible yet', 'Beneficiary sees nothing until compliance clears the hold.'
    );
  }

  // 9. Happy Settlement vs In-Flight
  if (isFinal || fmt.startsWith('camt.054') || fmt.startsWith('camt.053') || fmt.includes('webhook') || fmt === 'upi.resppay.1.0') {
    return make(
      'SUCCESS', `✓ Sent & Delivered ${amt}`, 'Payment settled and confirmed end-to-end.',
      'SUCCESS', `🔔 +${amt} Received from ${sender}`, 'Recipient account credited and notification delivered.'
    );
  }
  return make(
    'PENDING', `⏳ Sending ${amt}…`, `Step ${idx + 1} of ${hops.length}: ${hop?.headline ?? 'In transit'}.`,
    'IDLE', 'Waiting for clearing & finality…', 'Recipient sees funds once clearing finishes.'
  );
}
