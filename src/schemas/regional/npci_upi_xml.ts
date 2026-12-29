import type { MessageSchemaDef } from '../../types/simulator';

export const upiReqPaySchema: MessageSchemaDef = {
  formatId: 'upi.reqpay.1.0',
  shortCode: 'upi:ReqPay',
  versionLabel: 'NPCI UPI Custom XML v2.0',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'upi:ReqPay',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'NPCI UPI ReqPay (Instant Push / Collect)',
  purpose: 'Non-ISO 20022 custom XML over HTTPS carrying VPA aliases, device fingerprint, and encrypted MPIN.',
  fields: [
    { id: 'headVer', path: 'upi:ReqPay/Head/ver', label: 'Head Version', cardinality: '1..1', defaultActive: true, sampleValue: '2.0', plainMeaning: 'UPI API schema version.', laymanAnalogy: 'App protocol version sticker.' },
    { id: 'headOrgId', path: 'upi:ReqPay/Head/orgId', label: 'Originating PSP OrgId', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC001', plainMeaning: 'TPAP/PSP organization identifier.', laymanAnalogy: 'Which UPI app sent this tap.' },
    { id: 'txnId', path: 'upi:ReqPay/Txn/id', label: 'UPI Transaction ID', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c', plainMeaning: '35-char unique UPI transaction reference.', laymanAnalogy: 'Order tracking ID in GPay/PhonePe.' },
    { id: 'txnType', path: 'upi:ReqPay/Txn/type', label: 'Txn Type (PAY | COLLECT)', cardinality: '1..1', defaultActive: true, sampleValue: 'PAY', plainMeaning: 'PAY = instant push, COLLECT = pull request.', laymanAnalogy: 'Sending cash vs requesting cash.' },
    { id: 'txnNote', path: 'upi:ReqPay/Txn/note', label: 'Payment Note', cardinality: '0..1', defaultActive: true, sampleValue: 'Coffee & Snacks', plainMeaning: 'Memo displayed inside both UPI apps.', laymanAnalogy: 'Message shown below the rupee amount.' },
    { id: 'payerAddr', path: 'upi:ReqPay/Payer/addr', label: 'Payer VPA Alias', cardinality: '1..1', defaultActive: true, sampleValue: 'aarav@okhdfc', plainMeaning: 'Virtual Payment Address replacing raw account number.', laymanAnalogy: 'Email-like handle for your bank account.' },
    { id: 'deviceId', path: 'upi:ReqPay/Payer/Device/Tag/DEVICE_ID', label: 'Device Fingerprint ID', cardinality: '1..1', defaultActive: true, sampleValue: 'IMEI-SIM-98412031', plainMeaning: 'Hardware + SIM binding proving trusted mobile device.', laymanAnalogy: 'Phone lock-key proof.' },
    { id: 'payerIfsc', path: 'upi:ReqPay/Payer/Ac/Detail/IFSC', label: 'Payer Bank IFSC (11-ch)', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC0000123', plainMeaning: '11-character Indian bank branch code.', laymanAnalogy: 'Indian bank routing code.' },
    { id: 'payerAcnum', path: 'upi:ReqPay/Payer/Ac/Detail/ACNUM', label: 'Payer Account Number', cardinality: '1..1', defaultActive: true, sampleValue: '50100239481201', plainMeaning: 'Underlying linked savings/current account.', laymanAnalogy: 'Actual wallet account behind the VPA.' },
    { id: 'mpinCred', path: 'upi:ReqPay/Payer/Creds/Cred/Data', label: 'Encrypted MPIN Block', cardinality: '1..1', defaultActive: true, sampleValue: 'ENC_MPIN_CL_BLOCK_9F2A', plainMeaning: 'Common Library encrypted 4/6-digit UPI PIN.', laymanAnalogy: 'Locked safe holding your UPI PIN.' },
    { id: 'amt', path: 'upi:ReqPay/Payer/Amount/value', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Amount (INR)', cardinality: '1..1', defaultActive: true, sampleValue: '250.00', plainMeaning: 'Decimal rupee amount.', laymanAnalogy: 'Rupee amount paid.' },
    { id: 'payeeAddr', path: 'upi:ReqPay/Payees/Payee/addr', label: 'Payee VPA Alias', cardinality: '1..1', defaultActive: true, sampleValue: 'priya@okicici', plainMeaning: 'Recipient virtual address.', laymanAnalogy: 'Recipient handle.' },
    { id: 'riskScore', path: 'upi:ReqPay/RiskScores/Score/value', label: 'Risk Score', cardinality: '0..1', defaultActive: false, sampleValue: '00001', plainMeaning: 'Real-time PSP fraud score.', laymanAnalogy: 'Low-risk thumbs-up score.' },
    { id: 'refUrl', path: 'upi:ReqPay/Txn/refUrl', label: 'Merchant Ref URL', cardinality: '0..1', defaultActive: false, sampleValue: 'https://npci.org.in/inv/9042', plainMeaning: 'Optional invoice deep-link.', laymanAnalogy: 'Receipt link.' },
    { id: 'orgTxnId', path: 'upi:ReqPay/Txn/orgTxnId', label: 'Original Txn ID', cardinality: '0..1', defaultActive: false, sampleValue: 'HDFC000000000000001', plainMeaning: 'Links reversals/collects to prior UPI txn.', laymanAnalogy: 'Previous order number.' },
  ],
};

export const upiRespPaySchema: MessageSchemaDef = {
  formatId: 'upi.resppay.1.0',
  shortCode: 'upi:RespPay',
  versionLabel: 'NPCI UPI Custom XML v2.0',
  syntax: 'XML',
  family: 'pacs',
  rootTagOrMti: 'upi:RespPay',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'NPCI UPI RespPay (Settlement Outcome)',
  purpose: 'Confirms SUCCESS/FAILURE and final INR account debit/credit across NPCI UPI Switch.',
  fields: [
    { id: 'headVer', path: 'upi:RespPay/Head/ver', label: 'Head Version', cardinality: '1..1', defaultActive: true, sampleValue: '2.0', plainMeaning: 'UPI API version.', laymanAnalogy: 'Version tag.' },
    { id: 'txnId', path: 'upi:RespPay/Txn/id', label: 'UPI Transaction ID', cardinality: '1..1', defaultActive: true, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c', plainMeaning: 'Echoes ReqPay Txn/id.', laymanAnalogy: 'Matching tracking ID.' },
    { id: 'result', path: 'upi:RespPay/Resp/result', label: 'Result (SUCCESS | FAILURE)', cardinality: '1..1', defaultActive: true, sampleValue: 'SUCCESS', plainMeaning: 'Final outcome returned to both apps.', laymanAnalogy: 'Blue tick success chime.' },
    { id: 'errCode', path: 'upi:RespPay/Resp/errCode', label: 'Error Code', cardinality: '0..1', defaultActive: true, sampleValue: '00', plainMeaning: '00=Success, U30=Debit Fail, ZM=Wrong MPIN.', laymanAnalogy: 'Short result code.' },
    { id: 'amt', path: 'upi:RespPay/Resp/Ref/settAmount', xmlAttr: { name: 'curr', fixed: 'INR' }, label: 'Settled Amount (INR)', cardinality: '0..1', defaultActive: true, sampleValue: '250.00', plainMeaning: 'Confirmed INR settled amount.', laymanAnalogy: 'Money confirmed credited.' },
    { id: 'riskScore', path: 'upi:RespPay/RiskScores/Score/value', label: 'Risk Score', cardinality: '0..1', defaultActive: false, sampleValue: '00001', plainMeaning: 'Post-auth risk score.', laymanAnalogy: 'Safety rating.' },
    { id: 'orgTxnId', path: 'upi:RespPay/Txn/orgTxnId', label: 'Original Txn ID', cardinality: '0..1', defaultActive: false, sampleValue: 'HDFC9a8b7c6d5e4f3a2b1c', plainMeaning: 'Reference for reconciliation.', laymanAnalogy: 'Original order number.' },
    { id: 'refUrl', path: 'upi:RespPay/Txn/refUrl', label: 'Receipt Ref URL', cardinality: '0..1', defaultActive: false, sampleValue: 'https://npci.org.in/rcpt/9042', plainMeaning: 'Digital receipt URL.', laymanAnalogy: 'Receipt link.' },
  ],
};

export const upiAckSchema: MessageSchemaDef = {
  formatId: 'upi.ack.1.0',
  shortCode: 'upi:Ack',
  versionLabel: 'NPCI UPI Custom XML v2.0',
  syntax: 'XML',
  family: 'admi',
  rootTagOrMti: 'upi:Ack',
  xmlns: 'http://npci.org/upi/schema/',
  includeBah: false,
  title: 'NPCI UPI Synchronous Ack',
  purpose: 'Immediate technical acknowledgement confirming NPCI accepted the ReqPay XML.',
  fields: [
    { id: 'api', path: 'upi:Ack/api', label: 'API Name', cardinality: '1..1', defaultActive: true, sampleValue: 'ReqPay', plainMeaning: 'Which UPI endpoint was acknowledged.', laymanAnalogy: 'Confirming which form arrived.' },
    { id: 'reqMsgId', path: 'upi:Ack/reqMsgId', label: 'Request Message ID', cardinality: '1..1', defaultActive: true, sampleValue: 'MSG-UPI-9042', plainMeaning: 'Echoes Head/msgId.', laymanAnalogy: 'Ticket stamp.' },
    { id: 'ts', path: 'upi:Ack/ts', label: 'Timestamp', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:15:00+05:30', plainMeaning: 'IST acknowledgement time.', laymanAnalogy: 'Clock time.' },
    { id: 'err', path: 'upi:Ack/err', label: 'Error Code (optional)', cardinality: '0..1', defaultActive: false, sampleValue: '', plainMeaning: 'Technical schema rejection code if present.', laymanAnalogy: 'Blank when healthy.' },
    { id: 'riskScore', path: 'upi:Ack/RiskScores/Score/value', label: 'Gateway Score', cardinality: '0..1', defaultActive: false, sampleValue: '00001', plainMeaning: 'Optional gateway health metric.', laymanAnalogy: 'Health flag.' },
  ],
};

export const NPCI_UPI_SCHEMAS: MessageSchemaDef[] = [upiReqPaySchema, upiRespPaySchema, upiAckSchema];
