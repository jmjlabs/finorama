import type { ActorNode, MessageSchemaDef, TransactionHop, TransactionInputs } from '../types/simulator';

export interface StoryEnvelopeFact {
  key: string;
  label: string;
  value: string;
  highlight?: boolean;
}

export interface StoryEnvelopeSummary {
  facts: StoryEnvelopeFact[];
  addedHere?: string;
  keptPrivate?: string;
}

const CODE_GLOSSARY: Record<string, string> = {
  SLEV: 'No intermediary fee cut (full amount arrives)',
  SHAR: 'Shared bank fees (sender/receiver pay own)',
  DEBT: 'Sender pays all bank fees (OUR)',
  CRED: 'Receiver pays all fees (BEN)',
  CLRG: 'Settled through central clearing / RTGS',
  INDA: 'Correspondent debits sender Vostro account',
  INGA: 'Sender credits correspondent Nostro account',
  COVE: 'Separate cover liquidity leg (pacs.009 COV)',
  '00': 'Approved cleanly by issuer bank',
  '51': 'Declined — insufficient funds',
  AC04: 'Returned — recipient account closed',
  AC01: 'Rejected — invalid account number',
  AM04: 'Rejected — insufficient funds',
};

function humanizeFieldId(fieldId: string): string {
  const spaced = fieldId
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\bNm\b/g, 'Name')
    .replace(/\bAmt\b/g, 'Amount')
    .replace(/\bAcct\b/g, 'Account')
    .replace(/\bDbtr\b/g, 'Payer')
    .replace(/\bCdtr\b/g, 'Receiver')
    .replace(/\bAgt\b/g, 'Bank')
    .replace(/\bIban\b/gi, 'IBAN')
    .replace(/\bBic\b/gi, 'BIC')
    .replace(/\bUetr\b/gi, 'Tracking ID')
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function extractStoryEnvelopeFacts(ctx: {
  hop: TransactionHop;
  schema?: MessageSchemaDef;
  actors: ActorNode[];
  inputs: TransactionInputs;
  feeAndSchemeRuleLabel?: string;
}): StoryEnvelopeSummary {
  const { hop, schema, actors, inputs, feeAndSchemeRuleLabel } = ctx;
  const ovMap = new Map(hop.fieldOverrides.map((o) => [o.fieldId, o]));
  const fieldById = new Map((schema?.fields ?? []).map((f) => [f.id, f]));
  const actorById = new Map(actors.map((a) => [a.id, a]));
  const fromName = actorById.get(hop.fromActorId)?.name ?? inputs.senderName;
  const toName = actorById.get(hop.toActorId)?.name ?? inputs.receiverName;

  const amtOv =
    ovMap.get('intrBkSttlmAmt') ?? ovMap.get('amt') ?? ovMap.get('instdAmt') ?? ovMap.get('de4') ?? ovMap.get('f4038');
  const rawAmt = amtOv?.value ?? inputs.amount.toFixed(2);
  const ccy = amtOv?.attrValue ?? inputs.currency;
  const amtChanged = Boolean(amtOv?.lineage === 'TRANSFORMED' || amtOv?.transformationNote);
  const amountLabel =
    schema?.family === 'iso8583' && /0100|0110/.test(hop.formatId)
      ? 'Hold Amount'
      : hop.formatId.startsWith('pacs.004') || hop.formatId === 'sfms.ifn298.n07'
      ? 'Returned Amount'
      : 'Money Moving';

  const chrgOv = ovMap.get('chrgBr') ?? ovMap.get('f71a');
  const sttlmOv = ovMap.get('sttlmMtd');
  const de39Ov = ovMap.get('de39') ?? ovMap.get('errCode');
  const ruleCode = chrgOv?.value ?? sttlmOv?.value ?? de39Ov?.value;
  const ruleText = feeAndSchemeRuleLabel
    ? feeAndSchemeRuleLabel
    : ruleCode && CODE_GLOSSARY[ruleCode]
    ? `${CODE_GLOSSARY[ruleCode]} (${ruleCode})`
    : ruleCode
    ? `Rule code: ${ruleCode}`
    : hop.isException
    ? 'Exception path — funds held or returned'
    : 'Deferred/Gross Scheme Rules';

  const trackVal =
    ovMap.get('uetr')?.value ?? ovMap.get('endToEndId')?.value ?? ovMap.get('e2eid')?.value ??
    ovMap.get('umn')?.value ?? ovMap.get('de37')?.value ?? inputs.endToEndId ?? inputs.uetr;
  const shortTrack = trackVal && trackVal.length > 26 ? `${trackVal.slice(0, 22)}…` : trackVal || 'Assigned at clearing';

  const rsnOv = ovMap.get('rsnCd') ?? ovMap.get('returnDesc');
  const noteVal = rsnOv?.value && CODE_GLOSSARY[rsnOv.value]
    ? CODE_GLOSSARY[rsnOv.value]
    : rsnOv?.value || ovMap.get('rmtInf')?.value || inputs.remittanceNote || 'Payment instruction';

  const facts: StoryEnvelopeFact[] = [
    { key: 'route', label: 'From → To', value: `${fromName} → ${toName}` },
    { key: 'amount', label: amountLabel, value: `${ccy} ${rawAmt}${amtChanged ? ' (adjusted / FX)' : ''}`, highlight: amtChanged },
    { key: 'rule', label: 'Fee & Settlement Rule', value: ruleText },
    { key: 'track', label: 'Universal Tracking ID', value: shortTrack },
    { key: 'note', label: rsnOv ? 'Reason / Status' : 'Note / Purpose', value: noteVal.slice(0, 68) },
  ];

  const stamped = hop.fieldOverrides.filter((o) => o.lineage === 'BORN' || o.lineage === 'TRANSFORMED');
  const addedHere = stamped.length > 0
    ? stamped
        .slice(0, 2)
        .map((o) => {
          if (o.transformationNote) return o.transformationNote;
          const humanLabel = fieldById.get(o.fieldId)?.label ?? humanizeFieldId(o.fieldId);
          return `${humanLabel}: ${o.value}`;
        })
        .join(' · ')
        .slice(0, 120)
    : undefined;

  const keptPrivate = hop.strippedFromPrevious && hop.strippedFromPrevious.length > 0
    ? `${hop.strippedFromPrevious[0].fieldLabel} — ${hop.strippedFromPrevious[0].reason}`.slice(0, 120)
    : undefined;

  return { facts, addedHere, keptPrivate };
}
