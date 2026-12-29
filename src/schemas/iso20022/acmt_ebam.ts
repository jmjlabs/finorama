import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkEbam(formatId: string, shortCode: string, root: string, title: string, purpose: string, extra: SchemaFieldDef[] = []): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: 'ISO 20022 eBAM', syntax: 'XML',
    family: 'acmt', rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah: true, title, purpose,
    fields: [
      { id: 'msgId', path: `${root}/Refs/MsgId/Id`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique identifier for this eBAM message.', laymanAnalogy: 'Corporate account form ID.' },
      { id: 'acctId', path: `${root}/Acct/Id/IBAN`, label: 'Corporate Account IBAN', cardinality: '1..1', defaultActive: true, sampleValue: 'GB29NWBK60161331926819', plainMeaning: 'Target treasury account.', laymanAnalogy: 'Account number.' },
      { id: 'sts', path: `${root}/Sts`, label: 'Workflow Status', cardinality: '1..1', defaultActive: true, sampleValue: 'ACTC', plainMeaning: 'Opening/maintenance/closure status.', laymanAnalogy: 'Folder stamp.' },
      ...extra,
      { id: 'orgId', path: `${root}/Org/FullLglNm`, label: 'Legal Entity Name', cardinality: '0..1', defaultActive: false, sampleValue: 'Northwind Holdings Ltd', plainMeaning: 'Corporate entity owning the account.', laymanAnalogy: 'Company name.' },
      { id: 'limitAmt', path: `${root}/Mndt/TxLimit`, label: 'Dual-Signatory Threshold', cardinality: '0..1', defaultActive: false, sampleValue: '100000.00', plainMeaning: 'Wires above this require 2 corporate signatures.', laymanAnalogy: 'Two-key vault threshold.' },
      { id: 'twnNm', path: `${root}/Org/PstlAdr/TwnNm`, label: 'Entity Town (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'London', plainMeaning: 'Structured city name.', laymanAnalogy: 'HQ city.' },
      { id: 'ctry', path: `${root}/Org/PstlAdr/Ctry`, label: 'Entity Country (SR2026)', cardinality: '0..1', defaultActive: false, sampleValue: 'GB', plainMeaning: 'ISO 3166 country code.', laymanAnalogy: 'HQ country.' },
    ],
  };
}

export const ACMT_EBAM_SCHEMAS: MessageSchemaDef[] = [
  mkEbam('acmt.001.001.07', 'acmt.001', 'AcctOpngInstr', 'Account Opening Instruction', 'Consumer/corporate opening instruction.'),
  mkEbam('acmt.002.001.07', 'acmt.002', 'AcctDtlsConf', 'Account Details Confirmation', 'Confirms opened account details.'),
  mkEbam('acmt.003.001.07', 'acmt.003', 'AcctModInstr', 'Account Modification Instruction', 'Modifies account profile.'),
  mkEbam('acmt.005.001.03', 'acmt.005', 'ReqForAcctMgmtStsRpt', 'Account Mgmt Status Request', 'Queries corporate account directory status.'),
  mkEbam('acmt.006.001.03', 'acmt.006', 'AcctMgmtStsRpt', 'Account Mgmt Status Report', 'Confirms signatory/mandate update.'),
  mkEbam('acmt.007.001.03', 'acmt.007', 'AcctOpngReq', 'eBAM Account Opening Request', 'ERP opens a corporate bank account digitally.'),
  mkEbam('acmt.008.001.03', 'acmt.008', 'AcctOpngAmdmntReq', 'eBAM Opening Amendment / KYC Docs', 'Submits requested UBO/KYC documentation.'),
  mkEbam('acmt.009.001.03', 'acmt.009', 'AcctOpngAddtlInfReq', 'Opening Info Request', 'Bank requests supplemental filing.'),
  mkEbam('acmt.010.001.03', 'acmt.010', 'AcctReqAck', 'eBAM KYC Additional Info Request', 'Bank requests missing UBO/KYC documents.'),
  mkEbam('acmt.011.001.03', 'acmt.011', 'AcctReqRjctn', 'eBAM Account Request Rejection', 'Rejects opening when UBO KYC is missing.'),
  mkEbam('acmt.012.001.03', 'acmt.012', 'AcctAddtlInfReq', 'Additional Account Info Request', 'Requests clarification on corporate entity.'),
  mkEbam('acmt.013.001.03', 'acmt.013', 'AcctRptReq', 'Account Report Request', 'Requests active subsidiary accounts.'),
  mkEbam('acmt.014.001.03', 'acmt.014', 'AcctRpt', 'Account Assigned & Active Report', 'Issues live IBAN and active signatory rules.'),
  mkEbam('acmt.015.001.03', 'acmt.015', 'AcctExcldMndtMntncReq', 'Signatory Mandate Maintenance', 'Updates dual-approval limits or revokes CFO key.'),
  mkEbam('acmt.016.001.03', 'acmt.016', 'AcctExcldMndtMntncAmdmntReq', 'Mandate Maintenance Amendment', 'Revises signatory maintenance submission.'),
  mkEbam('acmt.017.001.03', 'acmt.017', 'AcctMndtMntncReq', 'Mandate Maintenance Request', 'Updates corporate mandate parameters.'),
  mkEbam('acmt.018.001.03', 'acmt.018', 'AcctMndtMntncAmdmntReq', 'Mandate Maintenance Amendment', 'Adjusts mandate amendment.'),
  mkEbam('acmt.019.001.03', 'acmt.019', 'AcctClsgReq', 'Account Closing Request', 'Closes dormant project account & sweeps residual cash.'),
  mkEbam('acmt.020.001.03', 'acmt.020', 'AcctClsgAmdmntReq', 'Account Closing Amendment', 'Supplies sweep target account for closure.'),
  mkEbam('acmt.021.001.03', 'acmt.021', 'AcctClsgAddtlInfReq', 'Closure Confirmed / Info', 'Confirms account closed or lists pending debits.'),
  mkEbam('acmt.025.001.03', 'acmt.025', 'AcctInfReq', 'Active Account Directory Request', 'Polls open accounts across subsidiaries.'),
  mkEbam('acmt.026.001.03', 'acmt.026', 'AcctInfRpt', 'Active Account Directory Report', 'Lists all open accounts and statuses.'),
];
