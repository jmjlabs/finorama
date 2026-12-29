import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkAtm(formatId: string, shortCode: string, root: string, title: string, purpose: string, extra: SchemaFieldDef[] = []): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: 'ISO 20022 ATM', syntax: 'XML',
    family: 'iso20022-card', rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah: true, title, purpose,
    fields: [
      { id: 'msgId', path: `${root}/Hdr/MsgId`, label: 'Message ID', cardinality: '1..1', defaultActive: true, sampleValue: `${shortCode.toUpperCase()}-20261229-01`, plainMeaning: 'Unique ATM message identifier.', laymanAnalogy: 'ATM log ticket ID.' },
      { id: 'atmId', path: `${root}/Body/ATM/Id`, label: 'ATM Terminal ID', cardinality: '1..1', defaultActive: true, sampleValue: 'ATM00104', plainMeaning: 'Physical cash machine ID.', laymanAnalogy: 'Lobby ATM #104.' },
      { id: 'sts', path: `${root}/Body/Sts`, label: 'Operation Status', cardinality: '1..1', defaultActive: true, sampleValue: 'OK', plainMeaning: 'Hardware or financial outcome.', laymanAnalogy: 'Result light.' },
      ...extra,
      { id: 'amt', path: `${root}/Body/Tx/Amt`, xmlAttr: { name: 'Ccy', fromInput: 'currency' }, label: 'Amount', cardinality: '0..1', defaultActive: false, sampleValue: '100.00', plainMeaning: 'Cash amount dispensed/deposited.', laymanAnalogy: 'Cash stack total.' },
      { id: 'cassette', path: `${root}/Body/ATM/CsstId`, label: 'Cassette ID', cardinality: '0..1', defaultActive: false, sampleValue: 'CST-USD-20', plainMeaning: 'Physical bill drawer ID.', laymanAnalogy: '$20 bill tray.' },
      { id: 'note', path: `${root}/Body/AddtlInf`, label: 'Additional Info', cardinality: '0..1', defaultActive: false, sampleValue: 'ATM operational telemetry recorded.', plainMeaning: 'Device context note.', laymanAnalogy: 'Technician memo.' },
      { id: 'ctry', path: `${root}/Body/ATM/Ctry`, label: 'Country', cardinality: '0..1', defaultActive: false, sampleValue: 'US', plainMeaning: 'ATM location country.', laymanAnalogy: 'Country code.' },
    ],
  };
}

export const ISO20022_ATM_SCHEMAS: MessageSchemaDef[] = [
  mkAtm('catp.001.001.03', 'catp.001', 'ATMWdrwlReq', 'ATM Withdrawal Request', 'Requests cash dispense authorization.'),
  mkAtm('catp.002.001.03', 'catp.002', 'ATMWdrwlRspn', 'ATM Withdrawal Response', 'Authorizes rollers to dispense banknotes.'),
  mkAtm('catp.003.001.03', 'catp.003', 'ATMWdrwlCmpltnAdvc', 'ATM Withdrawal Completion', 'Confirms exact banknotes presented to customer.'),
  mkAtm('catp.004.001.03', 'catp.004', 'ATMWdrwlCmpltnAck', 'ATM Completion Ack', 'Host acknowledges final dispense.'),
  mkAtm('catp.005.001.03', 'catp.005', 'ATMRjct', 'ATM Reject / Jam Reversal', 'Reports shutter bill-jam partial reversal.'),
  mkAtm('catp.006.001.03', 'catp.006', 'ATMInqryReq', 'ATM Balance Inquiry Request', 'Polls live account balance.'),
  mkAtm('catp.007.001.03', 'catp.007', 'ATMInqryRspn', 'ATM Balance Inquiry Response', 'Returns live balance to screen.'),
  mkAtm('catp.010.001.03', 'catp.010', 'ATMDPstReq', 'ATM Smart Cash Deposit Req', 'Validates & deposits banknotes/cheques.'),
  mkAtm('catp.011.001.03', 'catp.011', 'ATMDPstRspn', 'ATM Smart Cash Deposit Rspn', 'Confirms instant ledger credit.'),
  mkAtm('catp.012.001.03', 'catp.012', 'ATMPINChngReq', 'ATM PIN Change Request', 'Sends HSM-encrypted new PIN block.'),
  mkAtm('catp.013.001.03', 'catp.013', 'ATMPINChngRspn', 'ATM PIN Change Response', 'Confirms PIN updated.'),
  mkAtm('catp.014.001.03', 'catp.014', 'ATMTrfReq', 'ATM Account Transfer Request', 'Moves cash between linked accounts.'),
  mkAtm('catp.015.001.03', 'catp.015', 'ATMTrfRspn', 'ATM Account Transfer Response', 'Confirms transfer complete.'),
  mkAtm('catp.016.001.03', 'catp.016', 'ATMKeyReq', 'ATM Session Key Request', 'Requests fresh EPP session key.'),
  mkAtm('catp.017.001.03', 'catp.017', 'ATMKeyRspn', 'ATM Session Key Response', 'Returns working key block.'),
  mkAtm('caam.001.001.03', 'caam.001', 'ATMDvcCtrl', 'ATM Out-of-Service Control', 'Marks safe open / out of service.'),
  mkAtm('caam.002.001.03', 'caam.002', 'ATMDvcCtrlRspn', 'ATM Control Response', 'Acknowledges maintenance mode.'),
  mkAtm('caam.003.001.03', 'caam.003', 'ATMKeyDwnldReq', 'ATM Working Key Download Req', 'Downloads fresh encryption keys.'),
  mkAtm('caam.004.001.03', 'caam.004', 'ATMKeyDwnldRspn', 'ATM Working Key Download Rspn', 'Confirms key loaded in EPP.'),
  mkAtm('caam.005.001.03', 'caam.005', 'ATMDgnstcReq', 'ATM Diagnostics Request', 'Runs sensor/printer health check.'),
  mkAtm('caam.006.001.03', 'caam.006', 'ATMDgnstcRspn', 'ATM Diagnostics Response', 'Reports hardware health status.'),
  mkAtm('caam.007.001.03', 'caam.007', 'ATMRcntReq', 'ATM Totals Request', 'Queries cumulative dispense counters.'),
  mkAtm('caam.008.001.03', 'caam.008', 'ATMRcntRspn', 'ATM Totals Response', 'Returns cassette totals.'),
  mkAtm('caam.009.001.03', 'caam.009', 'ATMRcncltnAdvc', 'ATM Cassette Reconciliation', 'Armored crew balances physical bills vs host ledger.'),
  mkAtm('caam.010.001.03', 'caam.010', 'ATMRcncltnAck', 'ATM Reconciliation Ack', 'Confirms balanced cash counts.'),
  mkAtm('caam.011.001.03', 'caam.011', 'ATMXcptnAdvc', 'ATM Cash Over/Short Exception', 'Raises discrepancy alert for missing bill.'),
  mkAtm('caam.012.001.03', 'caam.012', 'ATMXcptnAck', 'ATM Exception Ack', 'Opens audit investigation ticket.'),
];
