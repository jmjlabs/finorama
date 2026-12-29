import type { MessageSchemaDef } from '../../types/simulator';

export const upiReqMandateSchema: MessageSchemaDef = {
  formatId: 'upi.reqmandate.1.0',
  shortCode: 'upi:ReqMandate',
  versionLabel: 'NPCI UPI AutoPay XML v2.0',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'upi:ReqMandate',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'NPCI UPI AutoPay ReqMandate (CREATE / UPDATE / PAUSE / REVOKE)',
  purpose: 'Establishes or modifies a recurring UPI e-Mandate (UMN) authorized once with the payer’s UPI PIN.',
  fields: [
    { id: 'headVer', path: 'upi:ReqMandate/Head/ver', label: 'Head Version', cardinality: '1..1', defaultActive: true, sampleValue: '2.0', plainMeaning: 'UPI AutoPay XML schema version.', laymanAnalogy: 'Protocol version tag.' },
    { id: 'txnType', path: 'upi:ReqMandate/Txn/type', label: 'Txn Type (CREATE|UPDATE|REVOKE|PAUSE|UNPAUSE)', cardinality: '1..1', defaultActive: true, sampleValue: 'CREATE', plainMeaning: 'Lifecycle action on the e-Mandate.', laymanAnalogy: 'Start, edit, pause, or cancel auto-pay.' },
    { id: 'initMode', path: 'upi:ReqMandate/Txn/initiationMode', label: 'Initiation Mode', cardinality: '1..1', defaultActive: true, sampleValue: '11', plainMeaning: '11 = Mandate creation / AutoPay setup.', laymanAnalogy: 'Tag marking this as a subscription setup.' },
    { id: 'purpose', path: 'upi:ReqMandate/Txn/purpose', label: 'Purpose Code (00=General, 14=MF/Ins/CC)', cardinality: '0..1', defaultActive: true, sampleValue: '00', plainMeaning: 'RBI ceiling: 00 = ₹15,000 no-PIN cap; 14 = ₹1,00,000 cap (MF/Insurance/CC).', laymanAnalogy: 'Category determining your no-PIN limit.' },
    { id: 'mndtName', path: 'upi:ReqMandate/Mandate/name', label: 'Mandate Name', cardinality: '1..1', defaultActive: true, sampleValue: 'StreamPlus Monthly', plainMeaning: 'Subscription label shown in payer UPI app.', laymanAnalogy: 'Merchant subscription title.' },
    { id: 'umn', path: 'upi:ReqMandate/Mandate/umn', label: 'Unique Mandate Number (UMN)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c0d9e8f7a6b@hdfcbank', plainMeaning: '32-char handle uniquely identifying this AutoPay mandate.', laymanAnalogy: 'Digital subscription ID card.' },
    { id: 'validStart', path: 'upi:ReqMandate/Mandate/Validity/start', label: 'Validity Start (DDMMYYYY)', cardinality: '1..1', defaultActive: true, sampleValue: '29122026', plainMeaning: 'Date mandate becomes active.', laymanAnalogy: 'Start date.' },
    { id: 'validEnd', path: 'upi:ReqMandate/Mandate/Validity/end', label: 'Validity End (DDMMYYYY)', cardinality: '1..1', defaultActive: true, sampleValue: '29122030', plainMeaning: 'Expiry date of recurring permission.', laymanAnalogy: 'End date.' },
    { id: 'amt', path: 'upi:ReqMandate/Mandate/Amount/value', label: 'Mandate Cap Amount (INR)', cardinality: '1..1', defaultActive: true, sampleValue: '999.00', plainMeaning: 'Maximum debit value allowed per cycle.', laymanAnalogy: 'Max auto-debit limit.' },
    { id: 'amtRule', path: 'upi:ReqMandate/Mandate/Amount/rule', label: 'Amount Rule (MAX|EXACT)', cardinality: '1..1', defaultActive: true, sampleValue: 'MAX', plainMeaning: 'MAX allows variable bills up to cap; EXACT locks fixed fee.', laymanAnalogy: 'Up-to limit vs fixed price.' },
    { id: 'recurrence', path: 'upi:ReqMandate/Mandate/Recurrence/pattern', label: 'Recurrence Pattern', cardinality: '1..1', defaultActive: true, sampleValue: 'MONTHLY', plainMeaning: 'MONTHLY, WEEKLY, ASPRESENTED, etc.', laymanAnalogy: 'How often the bill hits.' },
    { id: 'payerAddr', path: 'upi:ReqMandate/Payer/addr', label: 'Payer VPA', cardinality: '1..1', defaultActive: true, sampleValue: 'aarav@okhdfc', plainMeaning: 'Payer Virtual Payment Address.', laymanAnalogy: 'Your UPI handle.' },
    { id: 'mpinCred', path: 'upi:ReqMandate/Payer/Creds/Cred/Data', label: 'UPI PIN AFA Block', cardinality: '1..1', defaultActive: true, sampleValue: 'ENC_MPIN_MANDATE_AFA', plainMeaning: 'Mandatory PIN consent for setup/update/revoke.', laymanAnalogy: 'One-time PIN lock for setup.' },
    { id: 'revokeable', path: 'upi:ReqMandate/Mandate/revokeable', label: 'Revokeable Flag', cardinality: '0..1', defaultActive: false, sampleValue: 'Y', plainMeaning: 'Allows payer to cancel anytime inside UPI app.', laymanAnalogy: 'Cancel-anytime switch.' },
    { id: 'shareToPayee', path: 'upi:ReqMandate/Mandate/shareToPayee', label: 'Share To Payee', cardinality: '0..1', defaultActive: false, sampleValue: 'Y', plainMeaning: 'Sends active UMN back to merchant.', laymanAnalogy: 'Share mandate receipt.' },
    { id: 'blockFund', path: 'upi:ReqMandate/Mandate/BlockFund', label: 'Block Fund (Lien / ASBA)', cardinality: '0..1', defaultActive: false, sampleValue: 'N', plainMeaning: 'Optional funds-lien reservation (IPO/hotel).', laymanAnalogy: 'Optional hold toggle.' },
  ],
};

export const upiRespMandateSchema: MessageSchemaDef = {
  formatId: 'upi.respmandate.1.0',
  shortCode: 'upi:RespMandate',
  versionLabel: 'NPCI UPI AutoPay XML v2.0',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'upi:RespMandate',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'NPCI UPI AutoPay RespMandate (UMN Issued)',
  purpose: 'Confirms mandate activation and returns the live 32-character UMN handle.',
  fields: [
    { id: 'result', path: 'upi:RespMandate/Resp/result', label: 'Result (SUCCESS|FAILURE)', cardinality: '1..1', defaultActive: true, sampleValue: 'SUCCESS', plainMeaning: 'Mandate activation status.', laymanAnalogy: 'Green check confirming setup.' },
    { id: 'umn', path: 'upi:RespMandate/Mandate/umn', label: 'Issued UMN', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c0d9e8f7a6b@hdfcbank', plainMeaning: 'Active Unique Mandate Number stored by merchant.', laymanAnalogy: 'Active auto-pay pass.' },
    { id: 'errCode', path: 'upi:RespMandate/Resp/errCode', label: 'Response Code', cardinality: '0..1', defaultActive: true, sampleValue: '00', plainMeaning: '00 = Mandate live.', laymanAnalogy: 'Status code.' },
    { id: 'ts', path: 'upi:RespMandate/Head/ts', label: 'Timestamp', cardinality: '0..1', defaultActive: false, sampleValue: '2026-11-29T10:00:02+05:30', plainMeaning: 'Activation time.', laymanAnalogy: 'Setup clock stamp.' },
    { id: 'status', path: 'upi:RespMandate/Mandate/status', label: 'Mandate Status', cardinality: '0..1', defaultActive: false, sampleValue: 'ACTIVE', plainMeaning: 'ACTIVE / PAUSED / REVOKED.', laymanAnalogy: 'Live switch status.' },
    { id: 'validityEnd', path: 'upi:RespMandate/Mandate/Validity/end', label: 'Confirmed End Date', cardinality: '0..1', defaultActive: false, sampleValue: '29122030', plainMeaning: 'Mandate expiry.', laymanAnalogy: 'Valid-until date.' },
  ],
};

export const upiAutoPayPdnSchema: MessageSchemaDef = {
  formatId: 'upi.autopay.pdn.1.0',
  shortCode: 'UPI PDN (T-24h)',
  versionLabel: 'RBI E-Mandate 24h Pre-Debit Notice',
  syntax: 'XML',
  family: 'camt',
  rootTagOrMti: 'upi:PreDebitNotify',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'UPI AutoPay 24-Hour Pre-Debit Notification (PDN)',
  purpose: 'Mandatory RBI alert sent at least 24 hours before auto-debit with amount, date, UMN, and opt-out token.',
  fields: [
    { id: 'umn', path: 'upi:PreDebitNotify/Mandate/umn', label: 'Unique Mandate Number (UMN)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c0d9e8f7a6b@hdfcbank', plainMeaning: 'Links notice to the active AutoPay mandate.', laymanAnalogy: 'Which subscription is about to charge.' },
    { id: 'merchant', path: 'upi:PreDebitNotify/Payee/name', label: 'Merchant Name', cardinality: '1..1', defaultActive: true, sampleValue: 'StreamPlus Media', plainMeaning: 'Biller scheduled to pull funds.', laymanAnalogy: 'Who will charge you.' },
    { id: 'amt', path: 'upi:PreDebitNotify/Amount/value', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Scheduled Amount (INR)', cardinality: '1..1', defaultActive: true, sampleValue: '999.00', plainMeaning: 'Exact rupee amount to be debited.', laymanAnalogy: 'How much will leave tomorrow.' },
    { id: 'schedDt', path: 'upi:PreDebitNotify/ScheduledDebitTime', label: 'Scheduled Debit (>= T+24h)', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:00:00+05:30', plainMeaning: 'Must be at least 24 hours after PDN delivery.', laymanAnalogy: 'Exact time of tomorrow’s charge.' },
    { id: 'optOutToken', path: 'upi:PreDebitNotify/OptOutToken', label: 'Customer Opt-Out / Pause Token', cardinality: '1..1', defaultActive: true, sampleValue: 'SKIP-PDN-98412-HDFC', plainMeaning: 'One-tap token letting payer pause/skip before due time.', laymanAnalogy: 'One-tap "Skip this month" button.' },
    { id: 'seqNo', path: 'upi:PreDebitNotify/Mandate/seqNo', label: 'Cycle Sequence #', cardinality: '0..1', defaultActive: false, sampleValue: '12', plainMeaning: 'Billing installment count.', laymanAnalogy: 'Month #12.' },
    { id: 'afaReq', path: 'upi:PreDebitNotify/AfaRequired', label: 'AFA PIN Needed (> Cap)', cardinality: '0..1', defaultActive: false, sampleValue: 'N', plainMeaning: 'Y when amount exceeds ₹15,000 (or ₹1,00,000 MF/Ins/CC).', laymanAnalogy: 'Heads-up if PIN approval is needed.' },
    { id: 'channel', path: 'upi:PreDebitNotify/Channel', label: 'Delivery Channel', cardinality: '0..1', defaultActive: false, sampleValue: 'PUSH_AND_SMS', plainMeaning: 'Sent via app push & SMS per RBI norms.', laymanAnalogy: 'Where you get warned.' },
  ],
};

export const upiReqPayAutoPaySchema: MessageSchemaDef = {
  formatId: 'upi.reqpay.autopay.1.0',
  shortCode: 'upi:ReqPay (Auto)',
  versionLabel: 'NPCI UPI AutoPay Recurring Debit',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'upi:ReqPay',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'UPI AutoPay Recurring Execution (initiationMode="13")',
  purpose: 'Executes scheduled debit without UPI PIN when <= ₹15k general (<= ₹1L MF/Ins/CC), else demands AFA PIN block.',
  fields: [
    { id: 'initMode', path: 'upi:ReqPay/Txn/initiationMode', label: 'Initiation Mode (13=AutoPay)', cardinality: '1..1', defaultActive: true, sampleValue: '13', plainMeaning: 'Marks recurring merchant-initiated execution.', laymanAnalogy: 'Auto-debit lane tag.' },
    { id: 'umn', path: 'upi:ReqPay/Mandate/umn', label: 'Mandate UMN', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c0d9e8f7a6b@hdfcbank', plainMeaning: 'Proof of prior UPI PIN consent.', laymanAnalogy: 'Stored permission pass.' },
    { id: 'amt', path: 'upi:ReqPay/Payer/Amount/value', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Debit Amount (INR)', cardinality: '1..1', defaultActive: true, sampleValue: '999.00', plainMeaning: 'Amount debited; drives RBI no-AFA PIN threshold.', laymanAnalogy: 'Rupee amount charged.' },
    { id: 'payerAddr', path: 'upi:ReqPay/Payer/addr', label: 'Payer VPA', cardinality: '1..1', defaultActive: true, sampleValue: 'aarav@okhdfc', plainMeaning: 'Account debited.', laymanAnalogy: 'Your UPI handle.' },
    { id: 'payeeAddr', path: 'upi:ReqPay/Payees/Payee/addr', label: 'Merchant VPA', cardinality: '1..1', defaultActive: true, sampleValue: 'billing@streamplus', plainMeaning: 'Receiving merchant.', laymanAnalogy: 'Biller handle.' },
    { id: 'mpinCred', path: 'upi:ReqPay/Payer/Creds/Cred/Data', label: 'AFA UPI PIN Block (> ₹15k / ₹1L)', cardinality: '0..1', defaultActive: false, sampleValue: 'ENC_MPIN_AFA_ABOVE_CAP', plainMeaning: 'Omitted for no-PIN <= ₹15k (₹1L MF/Ins/CC); mandatory above ceiling.', laymanAnalogy: 'PIN popup required on big bills.' },
    { id: 'pdnRef', path: 'upi:ReqPay/Mandate/pdnRef', label: 'Linked PDN Reference', cardinality: '0..1', defaultActive: false, sampleValue: 'SKIP-PDN-98412-HDFC', plainMeaning: 'Proves T-24h notice was sent first.', laymanAnalogy: 'Receipt of yesterday’s warning.' },
    { id: 'seqNo', path: 'upi:ReqPay/Mandate/seqNo', label: 'Sequence Number', cardinality: '0..1', defaultActive: false, sampleValue: '12', plainMeaning: 'Cycle counter.', laymanAnalogy: 'Installment #12.' },
    { id: 'purpose', path: 'upi:ReqPay/Txn/purpose', label: 'Purpose Code (00|14)', cardinality: '0..1', defaultActive: false, sampleValue: '00', plainMeaning: '14 = Mutual Fund / Insurance / Credit Card (₹1L cap).', laymanAnalogy: 'Higher limit category tag.' },
  ],
};

export const NPCI_UPI_AUTOPAY_SCHEMAS: MessageSchemaDef[] = [
  upiReqMandateSchema, upiRespMandateSchema, upiAutoPayPdnSchema, upiReqPayAutoPaySchema,
];
