import type { MessageSchemaDef } from '../../types/simulator';

export const pixAutoPain009Schema: MessageSchemaDef = {
  formatId: 'pix.auto.pain009',
  shortCode: 'Pix pain.009',
  versionLabel: 'BCB SPI Pix Automático (pain.009)',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'MndtInitnReq',
  xmlns: 'urn:bcb:spi:pix:automatico:pain.009.001.07',
  includeBah: true,
  title: 'Pix Automático Recurrence Authorization Request (pain.009)',
  purpose: 'Sent by PSP Recebedor (8-digit ISPB) to PSP Pagador requesting recurring payer consent.',
  fields: [
    { id: 'idRec', path: 'MndtInitnReq/Mndt/MndtId', label: 'IdRecorrencia (RR...)', cardinality: '1..1', defaultActive: true, sampleValue: 'RR0003816620261229ABC12345678', plainMeaning: 'Unique BCB recurrence agreement ID.', laymanAnalogy: 'Subscription contract number.' },
    { id: 'ispbRec', path: 'MndtInitnReq/Mndt/CdtrAgt/FinInstnId/ClrSysMmbId/MmbId', label: 'PSP Recebedor ISPB', cardinality: '1..1', defaultActive: true, sampleValue: '60701190', plainMeaning: '8-digit Brazilian institution code for biller PSP.', laymanAnalogy: 'Biller bank ID.' },
    { id: 'ispbPag', path: 'MndtInitnReq/Mndt/DbtrAgt/FinInstnId/ClrSysMmbId/MmbId', label: 'PSP Pagador ISPB', cardinality: '1..1', defaultActive: true, sampleValue: '00000000', plainMeaning: '8-digit Brazilian institution code for payer PSP.', laymanAnalogy: 'Your bank ID.' },
    { id: 'cpfCnpj', path: 'MndtInitnReq/Mndt/Dbtr/Id/PrvtId/Othr/Id', label: 'Payer Tax ID (CPF/CNPJ)', cardinality: '1..1', defaultActive: true, sampleValue: '12345678909', plainMeaning: 'Brazilian taxpayer ID binding the recurrence.', laymanAnalogy: 'National tax ID.' },
    { id: 'freq', path: 'MndtInitnReq/Mndt/Ocrncs/Frqcy/Tp', label: 'Frequency', cardinality: '1..1', defaultActive: true, sampleValue: 'MNTH', plainMeaning: 'Monthly/quarterly/annual schedule.', laymanAnalogy: 'Billing cadence.' },
    { id: 'maxAmt', path: 'MndtInitnReq/Mndt/Ocrncs/MaxAmt', xmlAttr: { name: 'Ccy', fixed: 'BRL' }, label: 'Suggested Max Value (BRL)', cardinality: '0..1', defaultActive: true, sampleValue: '450.00', plainMeaning: 'Upper limit per recurring push.', laymanAnalogy: 'Spending cap.' },
    { id: 'retry', path: 'MndtInitnReq/Mndt/RtryPolicy', label: 'Retry Policy', cardinality: '0..1', defaultActive: false, sampleValue: '3_DAYS_AFTER_DUE', plainMeaning: 'Optional BACEN retry window on insufficient funds.', laymanAnalogy: 'Auto-retry rule.' },
    { id: 'cnpjRec', path: 'MndtInitnReq/Mndt/Cdtr/Id/OrgId/Othr/Id', label: 'Merchant CNPJ', cardinality: '0..1', defaultActive: false, sampleValue: '12345678000199', plainMeaning: 'Company tax ID.', laymanAnalogy: 'Business ID.' },
    { id: 'desc', path: 'MndtInitnReq/Mndt/Rsn/Prtry', label: 'Object Description', cardinality: '0..1', defaultActive: false, sampleValue: 'Assinatura Mensal', plainMeaning: 'Shown in payer banking app.', laymanAnalogy: 'Subscription memo.' },
  ],
};

export const pixAutoPain012Schema: MessageSchemaDef = {
  formatId: 'pix.auto.pain012',
  shortCode: 'Pix pain.012',
  versionLabel: 'BCB SPI Pix Automático (pain.012)',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'MndtAccptncRpt',
  xmlns: 'urn:bcb:spi:pix:automatico:pain.012.001.07',
  includeBah: true,
  title: 'Pix Automático Recurrence Confirmation (pain.012)',
  purpose: 'Double-handshake acceptance sent by PSP Pagador locking IdRecorrencia and payer-defined max cap.',
  fields: [
    { id: 'idRec', path: 'MndtAccptncRpt/UndrlygAccptncDtls/OrgnlMndt/OrgnlMndtId', label: 'IdRecorrencia (Confirmed)', cardinality: '1..1', defaultActive: true, sampleValue: 'RR0003816620261229ABC12345678', plainMeaning: 'Matches pain.009 agreement.', laymanAnalogy: 'Matching contract ID.' },
    { id: 'accepted', path: 'MndtAccptncRpt/UndrlygAccptncDtls/AccptncRslt/Accptd', label: 'Accepted (true|false)', cardinality: '1..1', defaultActive: true, sampleValue: 'true', plainMeaning: 'Payer app approval flag.', laymanAnalogy: 'Approved in bank app.' },
    { id: 'payerCap', path: 'MndtAccptncRpt/UndrlygAccptncDtls/PayerMaxAmt', xmlAttr: { name: 'Ccy', fixed: 'BRL' }, label: 'Payer-Set Max Cap (BRL)', cardinality: '1..1', defaultActive: true, sampleValue: '500.00', plainMeaning: 'Hard ceiling configured by payer.', laymanAnalogy: 'Your personal safety cap.' },
    { id: 'ispbPag', path: 'MndtAccptncRpt/GrpHdr/InitgPty/Id/OrgId/Othr/Id', label: 'PSP Pagador ISPB', cardinality: '1..1', defaultActive: true, sampleValue: '00000000', plainMeaning: 'Confirming bank ID.', laymanAnalogy: 'Your bank code.' },
    { id: 'rjctRsn', path: 'MndtAccptncRpt/UndrlygAccptncDtls/AccptncRslt/RjctRsn/Cd', label: 'Reject Reason', cardinality: '0..1', defaultActive: false, sampleValue: 'USER_DECLINED', plainMeaning: 'Populated if payer denies recurrence.', laymanAnalogy: 'Why request was declined.' },
    { id: 'dtSigned', path: 'MndtAccptncRpt/UndrlygAccptncDtls/AccptncTm', label: 'Consent Timestamp', cardinality: '0..1', defaultActive: false, sampleValue: '2026-11-29T12:00:02Z', plainMeaning: 'Exact authorization moment.', laymanAnalogy: 'When you tapped Approve.' },
    { id: 'acctType', path: 'MndtAccptncRpt/UndrlygAccptncDtls/AcctTp', label: 'Account Type (CACC/SVGS)', cardinality: '0..1', defaultActive: false, sampleValue: 'CACC', plainMeaning: 'Checking vs savings source.', laymanAnalogy: 'Which account pays.' },
  ],
};

export const pixAutoPain013Schema: MessageSchemaDef = {
  formatId: 'pix.auto.pain013',
  shortCode: 'Pix pain.013',
  versionLabel: 'BCB SPI Pix Automático (pain.013)',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'CdtrPmtActvtnReq',
  xmlns: 'urn:bcb:spi:pix:automatico:pain.013.001.07',
  includeBah: true,
  title: 'Pix Automático Scheduled Billing Instruction (pain.013)',
  purpose: 'Sent before due date binding the exact 32-char Pix E2EID carried forward to due-date pacs.008 push.',
  fields: [
    { id: 'idRec', path: 'CdtrPmtActvtnReq/PmtInf/PmtTxInf/MndtRltdInf/MndtId', label: 'IdRecorrencia', cardinality: '1..1', defaultActive: true, sampleValue: 'RR0003816620261229ABC12345678', plainMeaning: 'Links billing cycle to approved recurrence.', laymanAnalogy: 'Active subscription ID.' },
    { id: 'e2eid', path: 'CdtrPmtActvtnReq/PmtInf/PmtTxInf/PmtId/EndToEndId', label: '32-Char Pix E2EID', cardinality: '1..1', defaultActive: true, sampleValue: 'E60701190202612291000A1B2C3D4E5F', plainMeaning: 'Locked E2EID carried verbatim into due-date SPI pacs.008.', laymanAnalogy: 'Unique ticket reused on payday.' },
    { id: 'amt', path: 'CdtrPmtActvtnReq/PmtInf/PmtTxInf/Amt/InstdAmt', xmlAttr: { name: 'Ccy', fixed: 'BRL' }, label: 'Scheduled Amount (BRL)', cardinality: '1..1', defaultActive: true, sampleValue: '250.00', plainMeaning: 'Exact BRL due on scheduled date.', laymanAnalogy: 'This month’s bill.' },
    { id: 'dueDt', path: 'CdtrPmtActvtnReq/PmtInf/ReqdExctnDt/Dt', label: 'Scheduled Settlement Date', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29', plainMeaning: 'When PSP Pagador auto-sends pacs.008.', laymanAnalogy: 'Auto-pay date.' },
    { id: 'dictKey', path: 'CdtrPmtActvtnReq/PmtInf/PmtTxInf/CdtrAcct/Id/Othr/Id', label: 'Pix Key (DICT)', cardinality: '0..1', defaultActive: false, sampleValue: 'cobranca@empresa.br', plainMeaning: 'Payee Pix alias.', laymanAnalogy: 'Merchant Pix handle.' },
    { id: 'fine', path: 'CdtrPmtActvtnReq/PmtInf/PmtTxInf/RgltryRptg/Fine', label: 'Late Fine / Interest', cardinality: '0..1', defaultActive: false, sampleValue: '0.00', plainMeaning: 'Optional late fee metadata.', laymanAnalogy: 'Late fee slot.' },
    { id: 'retryDay', path: 'CdtrPmtActvtnReq/PmtInf/RetryAttempt', label: 'Retry Attempt #', cardinality: '0..1', defaultActive: false, sampleValue: '1', plainMeaning: 'Retry counter if prior push failed.', laymanAnalogy: 'Try #1.' },
  ],
};

export const pixAutoPain014Schema: MessageSchemaDef = {
  formatId: 'pix.auto.pain014',
  shortCode: 'Pix pain.014',
  versionLabel: 'BCB SPI Pix Automático (pain.014)',
  syntax: 'XML',
  family: 'pain',
  rootTagOrMti: 'CdtrPmtActvtnReqStsRpt',
  xmlns: 'urn:bcb:spi:pix:automatico:pain.014.001.07',
  includeBah: true,
  title: 'Pix Automático Billing Ack (pain.014)',
  purpose: 'Confirms PSP Pagador queued the scheduled payment for automatic due-date SPI push.',
  fields: [
    { id: 'e2eid', path: 'CdtrPmtActvtnReqStsRpt/OrgnlPmtInfAndSts/TxInfAndSts/OrgnlEndToEndId', label: 'Queued 32-Char E2EID', cardinality: '1..1', defaultActive: true, sampleValue: 'E60701190202612291000A1B2C3D4E5F', plainMeaning: 'Matches pain.013 E2EID.', laymanAnalogy: 'Matching payday ticket.' },
    { id: 'txSts', path: 'CdtrPmtActvtnReqStsRpt/OrgnlPmtInfAndSts/TxInfAndSts/TxSts', label: 'Status (ACCP|RJCT)', cardinality: '1..1', defaultActive: true, sampleValue: 'ACCP', plainMeaning: 'ACCP = scheduled in payer bank.', laymanAnalogy: 'Queued cleanly.' },
    { id: 'idRec', path: 'CdtrPmtActvtnReqStsRpt/OrgnlPmtInfAndSts/TxInfAndSts/MndtId', label: 'IdRecorrencia', cardinality: '1..1', defaultActive: true, sampleValue: 'RR0003816620261229ABC12345678', plainMeaning: 'Agreement ID.', laymanAnalogy: 'Contract ID.' },
    { id: 'reason', path: 'CdtrPmtActvtnReqStsRpt/OrgnlPmtInfAndSts/TxInfAndSts/StsRsnInf/Rsn/Cd', label: 'Reject Code', cardinality: '0..1', defaultActive: false, sampleValue: 'AM09', plainMeaning: 'Exceeds payer cap or cancelled.', laymanAnalogy: 'Cap exceeded flag.' },
    { id: 'execDt', path: 'CdtrPmtActvtnReqStsRpt/OrgnlPmtInfAndSts/ExecDt', label: 'Confirmed Push Date', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29', plainMeaning: 'Confirmed SPI push date.', laymanAnalogy: 'Payday.' },
  ],
};

export const BCB_PIX_AUTO_SCHEMAS: MessageSchemaDef[] = [
  pixAutoPain009Schema, pixAutoPain012Schema, pixAutoPain013Schema, pixAutoPain014Schema,
];
