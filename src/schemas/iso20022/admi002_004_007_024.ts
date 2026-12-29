import type { MessageSchemaDef, SchemaFieldDef } from '../../types/simulator';

function mkAdmi(
  formatId: string,
  shortCode: string,
  root: string,
  title: string,
  purpose: string,
  extra: SchemaFieldDef[]
): MessageSchemaDef {
  return {
    formatId, shortCode, versionLabel: 'ISO 20022 Admin', syntax: 'XML',
    family: 'admi', rootTagOrMti: root, xmlns: `urn:iso:std:iso:20022:tech:xsd:${formatId}`, includeBah: true, title, purpose,
    fields: [
      { id: 'refId', path: `${root}/RltdRef/Ref`, label: 'Related Message Ref', cardinality: '1..1', defaultActive: true, sampleValue: 'PACS008-BAD-XML-01', plainMeaning: 'Points to the gateway message involved.', laymanAnalogy: 'Envelope that triggered the technical notice.' },
      ...extra,
      { id: 'ts', path: `${root}/CreDtTm`, label: 'Event Timestamp', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29T10:00:00.012Z', plainMeaning: 'Gateway clock timestamp.', laymanAnalogy: 'Exact millisecond logged.' },
      { id: 'node', path: `${root}/Sndr/BICFI`, label: 'Gateway Node ID', cardinality: '0..1', defaultActive: false, sampleValue: 'SWIFTGW01XXX', plainMeaning: 'Network node emitting the alert.', laymanAnalogy: 'Which post office server answered.' },
      { id: 'sev', path: `${root}/Evnt/Svty`, label: 'Severity Level', cardinality: '0..1', defaultActive: false, sampleValue: 'HIGH', plainMeaning: 'Operational priority.', laymanAnalogy: 'Warning level badge.' },
      { id: 'ctry', path: `${root}/Evnt/Ctry`, label: 'Jurisdiction', cardinality: '0..1', defaultActive: false, sampleValue: 'EU', plainMeaning: 'Affected network region.', laymanAnalogy: 'Affected region.' },
    ],
  };
}

export const admi002Schema = mkAdmi('admi.002.001.01', 'admi.002', 'MsgRjct', 'Message Reject (Technical)', 'Drops malformed XML or broken head.001 signatures at the front gate.', [
  { id: 'rsnCd', path: 'MsgRjct/Rsn/RjctgPtyRsn', label: 'Syntax Error Code', cardinality: '1..1', defaultActive: true, sampleValue: 'XSD_ERR_042', plainMeaning: 'Technical schema validation failure code.', laymanAnalogy: '"Form unreadable — fix line 14 and resend."' },
  { id: 'desc', path: 'MsgRjct/Rsn/RsnDesc', label: 'Error Description', cardinality: '1..1', defaultActive: true, sampleValue: 'Invalid BICFI format in AppHdr/Fr', plainMeaning: 'Exact XML error reported by the gateway.', laymanAnalogy: 'Red highlighter explaining the typo.' },
]);
export const admi004Schema = mkAdmi('admi.004.001.02', 'admi.004', 'SysEvtNtfctn', 'System Event Notification', 'Broadcasts planned RTGS outages, extensions, or cutoff warnings.', [
  { id: 'evtCd', path: 'SysEvtNtfctn/EvtInf/EvtCd', label: 'Event Code', cardinality: '1..1', defaultActive: true, sampleValue: 'RTGS_MAINT_START', plainMeaning: 'Standard network broadcast code.', laymanAnalogy: 'Status-page banner code.' },
  { id: 'desc', path: 'SysEvtNtfctn/EvtInf/EvtDesc', label: 'Broadcast Message', cardinality: '1..1', defaultActive: true, sampleValue: 'Planned RTGS maintenance window 01:00–03:00 UTC.', plainMeaning: 'Operational bulletin for all members.', laymanAnalogy: 'Announcement over the intercom.' },
]);
export const admi007Schema = mkAdmi('admi.007.001.01', 'admi.007', 'RctAck', 'Receipt Acknowledgement', 'Confirms the gateway syntactically accepted a message.', [
  { id: 'sts', path: 'RctAck/Rpt/ReqHdlg/StsCd', label: 'Receipt Status', cardinality: '1..1', defaultActive: true, sampleValue: 'ACPT', plainMeaning: 'ACPT = Passed XSD and digital signature.', laymanAnalogy: '"Package received cleanly at front desk."' },
]);
export const admi024Schema = mkAdmi('admi.024.001.01', 'admi.024', 'NtfctnOfCrspdc', 'Notification of Correspondence', 'Free-format operational correspondence alert across the network.', [
  { id: 'subj', path: 'NtfctnOfCrspdc/Msg/Subj', label: 'Subject', cardinality: '1..1', defaultActive: true, sampleValue: 'Holiday Cutoff Advisory', plainMeaning: 'Bulletin headline.', laymanAnalogy: 'Email subject line.' },
]);

export const ADMI_SCHEMAS: MessageSchemaDef[] = [admi002Schema, admi004Schema, admi007Schema, admi024Schema];
