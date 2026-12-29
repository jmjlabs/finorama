import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkAcmt(
  formatId: string,
  shortCode: string,
  root: string,
  title: string,
  purpose: string,
  extraFields: SchemaFieldDef[] = []
): MessageSchemaDef {
  return {
    formatId,
    shortCode,
    versionLabel: 'ISO 20022 (V02/V03)',
    syntax: 'XML',
    family: 'acmt',
    rootTagOrMti: root,
    xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`,
    includeBah: true,
    title,
    purpose,
    fields: [
      { id: 'msgId', path: `${root}/MsgId/Id`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique identifier for this account message.', laymanAnalogy: 'Tracking number on the account form.' },
      { id: 'creDtTm', path: `${root}/MsgId/CreDtTm`, label: 'Creation Time', cardinality: '1..1', defaultActive: true, sampleValue: '2026-12-29T10:00:00Z', plainMeaning: 'UTC timestamp when generated.', laymanAnalogy: 'Clock stamp on the form.' },
      { id: 'acctIban', path: `${root}/Acct/Id/IBAN`, label: 'Account IBAN', cardinality: '1..1', defaultActive: true, sampleValue: 'GB29NWBK60161331926819', plainMeaning: 'Target bank account being managed or switched.', laymanAnalogy: 'Account number on the switch packet.' },
      { id: 'stsCd', path: `${root}/Sts`, label: 'Status / Action Code', cardinality: '1..1', defaultActive: true, sampleValue: 'ACTC', plainMeaning: 'Current processing status or switch phase.', laymanAnalogy: 'Folder status sticker.' },
      ...extraFields,
      { id: 'orgBic', path: `${root}/Sndr/BICFI`, label: 'Sender Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'NWBKGB2LXXX', plainMeaning: 'BIC of the originating bank.', laymanAnalogy: 'Old bank branch code.' },
      { id: 'newBic', path: `${root}/Rcvr/BICFI`, label: 'Target Bank BIC', cardinality: '0..1', defaultActive: false, sampleValue: 'BARCGB22XXX', plainMeaning: 'BIC of the destination bank.', laymanAnalogy: 'New bank branch code.' },
      { id: 'twnNm', path: `${root}/Acct/Svcr/PstlAdr/TwnNm`, label: 'Branch Town (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'London', plainMeaning: 'Structured city name.', laymanAnalogy: 'City on file.' },
      { id: 'ctry', path: `${root}/Acct/Svcr/PstlAdr/Ctry`, label: 'Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO 3166 country code.', laymanAnalogy: 'Country code.' },
    ],
  };
}

export const acmt022Schema = mkAcmt('acmt.022.001.03', 'acmt.022', 'IdModAdvc', 'Identification Modification Advice', 'Notifies counterparty of a corrected account name or routing update.', [
  { id: 'updNm', path: 'IdModAdvc/Mod/UpdtdPtyAndAcctId/Pty/Nm', label: 'Corrected Account Name', cardinality: '0..1', defaultActive: true, sampleValue: 'Alex Chen Studio Ltd', plainMeaning: 'Updated legal name returned on close match.', laymanAnalogy: '"Did you mean Alex Chen Studio Ltd?"' },
]);

export const acmt027Schema = mkAcmt('acmt.027.001.03', 'acmt.027', 'AcctSwtchInfReq', 'Account Switch Information Request', 'New bank asks old bank for recurring direct debits and standing orders.');
export const acmt028Schema = mkAcmt('acmt.028.001.03', 'acmt.028', 'AcctSwtchInfRspn', 'Account Switch Information Response', 'Old bank returns full list of direct debits and balance details.', [
  { id: 'ddCount', path: 'AcctSwtchInfRspn/PmtInstr/NbOfItms', label: 'Direct Debit Count', cardinality: '0..1', defaultActive: true, sampleValue: '4', plainMeaning: 'Number of active mandates to move.', laymanAnalogy: 'Count of auto-pays moving over.' },
]);
export const acmt030Schema = mkAcmt('acmt.030.001.03', 'acmt.030', 'AcctSwtchReqRdrctn', 'Account Switch Request Redirection', 'Instructs clearing directory to redirect incoming salaries to the new IBAN.');
export const acmt033Schema = mkAcmt('acmt.033.001.03', 'acmt.033', 'AcctSwtchBalTrfReq', 'Account Switch Balance Transfer', 'Transfers closing balance from the old bank to the new bank.', [
  { id: 'balAmt', path: 'AcctSwtchBalTrfReq/Bal/Amt', xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Closing Balance Amount', cardinality: '0..1', defaultActive: true, sampleValue: '3450.00', plainMeaning: 'Final balance swept to new account.', laymanAnalogy: 'Cash moved during the switch.' },
]);
export const acmt035Schema = mkAcmt('acmt.035.001.03', 'acmt.035', 'AcctSwtchCmplt', 'Account Switch Completed', 'Confirms old account closed and redirection live.');
export const acmt036Schema = mkAcmt('acmt.036.001.03', 'acmt.036', 'AcctSwtchTermntn', 'Account Switch Termination', 'Halts switch when unresolved overdraft or block prevents closure.', [
  { id: 'rsnCd', path: 'AcctSwtchTermntn/Rsn/Cd', label: 'Termination Reason', cardinality: '0..1', defaultActive: true, sampleValue: 'OVRD', plainMeaning: 'Why the automated switch was stopped.', laymanAnalogy: '"Unpaid overdraft blocking switch."' },
]);
export const acmt037Schema = mkAcmt('acmt.037.001.03', 'acmt.037', 'AcctSwtchTechRjct', 'Account Switch Technical Reject', 'Reports validation error on a switch instruction.');

export const ACMT_SWITCH_SCHEMAS: MessageSchemaDef[] = [
  acmt022Schema, acmt027Schema, acmt028Schema, acmt030Schema,
  acmt033Schema, acmt035Schema, acmt036Schema, acmt037Schema,
];
