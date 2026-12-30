import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';
export { ACRONYM_DECODER_MAP, AGENT_VS_APP_CHEATSHEET, decodeTerm, type AcronymEntry } from './laymanAcronyms';

export interface HopLaymanLabel {
  actionTitle: string;
  technicalBadge: string;
  roleCategory: string;
}

function isCustomerEdge(actor?: ActorNode): boolean {
  if (!actor) return false;
  const r = actor.role.toLowerCase();
  return /\b(debtor|creditor|payer|payee|customer|consumer|shopper|employee|merchant)\b/.test(r) && !/agent|bank|psp|acquirer|issuer|switch/.test(r);
}

export function deriveHopLaymanLabel(hop: TransactionHop, schema?: MessageSchemaDef, actors?: ActorNode[]): HopLaymanLabel {
  const fmt = (hop.formatId || '').toLowerCase();
  const badge = hop.badgeText || schema?.shortCode || fmt;
  const fromA = actors?.find((a) => a.id === hop.fromActorId);
  const toA = actors?.find((a) => a.id === hop.toActorId);
  const fromCustomer = isCustomerEdge(fromA);
  const toCustomer = isCustomerEdge(toA);

  if (hop.isException && (fmt.startsWith('pacs.002') || fmt.startsWith('pain.002') || fmt.startsWith('admi.002') || fmt === 'upi.ack.1.0')) {
    return { actionTitle: 'Gatekeeper Rejection', technicalBadge: badge, roleCategory: 'Exception' };
  }
  if (fmt === 'upi.ack.1.0' || (fmt.startsWith('pain.002') && !hop.isException)) {
    return { actionTitle: 'Bank Gateway Acknowledgment', technicalBadge: badge, roleCategory: 'Handshake' };
  }
  if (fmt.startsWith('pacs.004') || fmt.startsWith('pacs.007') || fmt.startsWith('pain.007') || fmt === 'sfms.ifn298.n07' || fmt === 'bacs.arudd.advice') {
    return { actionTitle: 'Settled Money Return', technicalBadge: badge, roleCategory: 'Return' };
  }
  if (fmt.startsWith('camt.055') || fmt.startsWith('camt.056')) {
    return { actionTitle: 'Recall Permission Request', technicalBadge: badge, roleCategory: 'Investigation' };
  }
  if (fmt.startsWith('pacs.028') || fmt.startsWith('camt.027') || fmt.startsWith('camt.028') || fmt.startsWith('camt.026') || fmt.startsWith('camt.029') || fmt.startsWith('camt.110') || fmt.startsWith('camt.111')) {
    return { actionTitle: 'Where-Is-My-Money Trace', technicalBadge: badge, roleCategory: 'Investigation' };
  }
  if (fmt.startsWith('iso8583.0400') || fmt.startsWith('iso8583.0420') || fmt.startsWith('iso8583.0430')) {
    return { actionTitle: 'Instant Hold Reversal', technicalBadge: badge, roleCategory: 'Reversal' };
  }
  if (fmt.includes('1442') || fmt.startsWith('cain.027') || fmt.startsWith('cain.028')) {
    return { actionTitle: 'Card Chargeback Claim', technicalBadge: badge, roleCategory: 'Dispute' };
  }
  if (fmt === 'upi.autopay.pdn.1.0') return { actionTitle: '24h Pre-Debit Alert', technicalBadge: badge, roleCategory: 'Notice' };
  if (fmt === 'upi.reqmandate.1.0' || fmt === 'upi.respmandate.1.0' || fmt.startsWith('pain.009') || fmt.startsWith('pain.010') || fmt.startsWith('pain.011') || fmt === 'pix.auto.pain009' || fmt === 'bacs.auddis.ddi') {
    return { actionTitle: 'Auto-Pay Mandate Setup', technicalBadge: badge, roleCategory: 'Mandate' };
  }
  if (fmt.startsWith('pain.008')) return { actionTitle: 'Merchant Pull Request', technicalBadge: badge, roleCategory: 'Initiation' };
  if (fmt === 'upi.reqpay.1.0' || fmt === 'imps.reqpay.1.0') {
    return { actionTitle: fromCustomer ? 'Payment Order to Bank' : 'Bank-to-Bank Money Move', technicalBadge: badge, roleCategory: fromCustomer ? 'Initiation' : 'Settlement' };
  }
  if (fmt === 'upi.resppay.1.0' || fmt === 'imps.resppay.1.0') {
    return { actionTitle: toCustomer ? 'Customer Credit & Alert' : 'Settlement Confirmation', technicalBadge: badge, roleCategory: toCustomer ? 'Alert' : 'Handshake' };
  }
  if (fmt.startsWith('pain.001') || fmt.startsWith('upi.reqpay') || fmt.includes('pisp') || fmt.includes('open-banking')) {
    return { actionTitle: 'Payment Order to Bank', technicalBadge: badge, roleCategory: 'Initiation' };
  }
  if (fmt.startsWith('pain.013') || fmt === 'pix.auto.pain013') return { actionTitle: 'Bill Prompt Sent', technicalBadge: badge, roleCategory: 'Request-to-Pay' };
  if (fmt.startsWith('pain.014') || fmt === 'pix.auto.pain014') return { actionTitle: 'Customer Prompt Approval', technicalBadge: badge, roleCategory: 'Request-to-Pay' };
  if (fmt.startsWith('acmt.023') || fmt.startsWith('acmt.024')) return { actionTitle: 'Payee Name Check', technicalBadge: badge, roleCategory: 'Verification' };
  if (fmt === 'iso8583.0100' || fmt.startsWith('casp.001') || fmt.startsWith('caaa.001') || fmt.startsWith('cain.001')) {
    return { actionTitle: 'Card Tap Hold Request', technicalBadge: badge, roleCategory: 'Card Auth' };
  }
  if (fmt === 'iso8583.0110' || fmt.startsWith('cain.002')) return { actionTitle: 'Issuer Hold Approved', technicalBadge: badge, roleCategory: 'Card Auth' };
  if (fmt === 'iso8583.0220' || fmt === 'iso8583.0230') return { actionTitle: 'Card Batch Capture', technicalBadge: badge, roleCategory: 'Card Clearing' };
  if (fmt === 'nacha.ach.file' || fmt === 'bacs.std18.file' || fmt === 'sfms.ifn298.n06' || fmt === 'sfms.ifn298.n02') {
    return { actionTitle: 'Batch Clearing File', technicalBadge: badge, roleCategory: 'Batch Move' };
  }
  if (fmt.startsWith('pacs.009') || fmt.startsWith('camt.050') || fmt.startsWith('camt.051')) {
    return { actionTitle: 'Bank Liquidity Cover Move', technicalBadge: badge, roleCategory: 'Settlement' };
  }
  if (fmt.startsWith('pacs.003') || fmt.startsWith('pacs.010')) return { actionTitle: 'Bank-to-Bank Bill Pull', technicalBadge: badge, roleCategory: 'Settlement' };
  if (fmt.startsWith('pacs.008') || fmt === 'swift.mt103' || fmt === 'iso8583.0200' || fmt.startsWith('cain.003') || fmt.startsWith('pacs.029')) {
    return { actionTitle: 'Bank-to-Bank Money Move', technicalBadge: badge, roleCategory: 'Settlement' };
  }
  if (fmt.startsWith('pacs.002') || fmt.startsWith('pain.012') || fmt === 'pix.auto.pain012' || fmt === 'sfms.ifn298.n04' || fmt.startsWith('admi.007') || fmt.startsWith('iso8583.08') || fmt === 'iso8583.0210') {
    return { actionTitle: hop.isException ? 'Gatekeeper Rejection' : toCustomer ? 'Customer Credit & Alert' : 'Settlement Confirmation', technicalBadge: badge, roleCategory: 'Handshake' };
  }
  if (fmt.startsWith('camt.054') || fmt === 'sfms.ifn298.n10' || fmt.includes('webhook')) return { actionTitle: 'Customer Credit & Alert', technicalBadge: badge, roleCategory: 'Alert' };
  if (fmt.startsWith('camt.053') || fmt.startsWith('camt.052')) return { actionTitle: 'End-of-Day Bank Statement', technicalBadge: badge, roleCategory: 'Statement' };
  if (fmt.startsWith('remt.')) return { actionTitle: 'Attached Invoice Breakdown', technicalBadge: badge, roleCategory: 'Remittance' };
  if (fmt.startsWith('acmt.')) return { actionTitle: 'Account Admin Update', technicalBadge: badge, roleCategory: 'eBAM' };
  if (fmt.startsWith('catp.') || fmt.startsWith('caam.')) return { actionTitle: 'ATM Cash & Host Op', technicalBadge: badge, roleCategory: 'ATM' };
  if (fmt.startsWith('blmt')) return { actionTitle: 'Commercial Loan Action', technicalBadge: badge, roleCategory: 'Lending' };
  if (fmt.startsWith('auth.')) return { actionTitle: 'Regulatory AML / FX Check', technicalBadge: badge, roleCategory: 'Regulatory' };
  if (fmt.startsWith('camt.')) return { actionTitle: 'RTGS Liquidity / Queue Op', technicalBadge: badge, roleCategory: 'Treasury' };
  if (fmt.startsWith('admi.')) return { actionTitle: 'Network Status Notice', technicalBadge: badge, roleCategory: 'Admin' };
  return { actionTitle: hop.headline.split('(')[0].trim().slice(0, 32), technicalBadge: badge, roleCategory: schema?.family ?? 'Message' };
}

export interface FriendlyActorRole {
  friendlyRole: string;
  isoTag?: string;
  whoCanActNote: string;
}

export function translateActorRole(actor: ActorNode): FriendlyActorRole {
  const r = actor.role.toLowerCase();
  if (r.includes('debtor agent') || r.includes('originating') || r.includes('ispb payer') || r.includes('remitter')) {
    return {
      friendlyRole: "Sender's Bank / PSP",
      isoTag: 'DbtrAgt',
      whoCanActNote: 'Holds the debited account. Can be a commercial bank or a directly connected licensed EMI/PI (in SEPA, UK, Brazil Pix). Front-end apps like UPI TPAPs or Open Banking PISPs act as InitgPty, while unchartered BaaS fintechs rely on a Sponsor Bank FBO account as DbtrAgt.',
    };
  }
  if (r.includes('creditor agent') || r.includes('beneficiary bank') || r.includes('ispb biller') || r.includes('receiving bank')) {
    return { friendlyRole: "Receiver's Bank / PSP", isoTag: 'CdtrAgt', whoCanActNote: 'Holds the credited beneficiary account and emits camt.054 / SMS confirmations once funds settle.' };
  }
  if (r.includes('intermediary') || r.includes('correspondent')) {
    return { friendlyRole: 'Correspondent Bank', isoTag: 'IntrmyAgt', whoCanActNote: 'Holds Vostro/Nostro settlement accounts bridging sender and receiver banks across currencies or borders.' };
  }
  if (r.includes('clearing') || r.includes('csm') || r.includes('rtgs') || r.includes('switch') || r.includes('hub') || r.includes('central bank') || r.includes('reserve')) {
    return { friendlyRole: 'Clearing Hub / Switch', isoTag: 'CLRG', whoCanActNote: 'Central routing & settlement operator (TIPS, FedNow, NPCI, BACEN SPI, Visa/MC) moving net or gross funds between banks.' };
  }
  if (r === 'debtor' || r.includes('payer') || r.includes('sender')) {
    return { friendlyRole: 'Payer / Sender', isoTag: 'Dbtr', whoCanActNote: 'The customer or business initiating payment whose balance decreases.' };
  }
  if (r === 'creditor' || r.includes('payee') || r.includes('merchant') || r.includes('biller')) {
    return { friendlyRole: 'Recipient / Payee', isoTag: 'Cdtr', whoCanActNote: 'The person, merchant, or utility ultimately receiving funds.' };
  }
  if (r.includes('acquirer')) return { friendlyRole: 'Merchant Card Bank', isoTag: 'Acquirer', whoCanActNote: 'Processes POS/online card taps for the merchant and receives net settlement from the card network.' };
  if (r.includes('issuer')) return { friendlyRole: 'Cardholder Bank', isoTag: 'Issuer', whoCanActNote: 'Issued the customer’s debit/credit card; approves or declines 0100 holds in milliseconds.' };
  return { friendlyRole: actor.role, whoCanActNote: `Participant acting as ${actor.role} (${actor.identifier}).` };
}
