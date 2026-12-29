import type {
  MessageSchemaDef,
  SchemaFieldDef,
  SynthesizedWireResult,
  TransactionHop,
  TransactionInputs,
} from '../types/simulator';

export interface XmlTreeNode {
  tag: string;
  attrs?: Record<string, string>;
  textValue?: string;
  fieldId?: string;
  children: XmlTreeNode[];
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function formatAttrs(attrs?: Record<string, string>): string {
  if (!attrs) return '';
  const entries = Object.entries(attrs).filter(([, v]) => v !== '');
  if (entries.length === 0) return '';
  return entries.map(([k, v]) => ` ${k}="${escapeXml(v)}"`).join('');
}

function resolveAttrs(
  field: SchemaFieldDef,
  inputs: TransactionInputs,
  overrideAttrValue?: string
): Record<string, string> | undefined {
  if (!field.xmlAttr) return undefined;
  const { name, fromInput, fixed } = field.xmlAttr;
  let attrVal = overrideAttrValue;
  if (attrVal === undefined) {
    if (fixed !== undefined) {
      attrVal = fixed;
    } else if (fromInput === 'currency') {
      attrVal = inputs.currency;
    } else if (fromInput === 'targetCurrency') {
      attrVal = inputs.targetCurrency;
    }
  }
  return attrVal ? { [name]: attrVal } : undefined;
}

function insertPath(
  root: XmlTreeNode,
  segments: string[],
  textValue: string,
  fieldId?: string,
  attrs?: Record<string, string>
): void {
  let cursor = root;
  for (const tag of segments) {
    let next = cursor.children.find((child) => child.tag === tag);
    if (!next) {
      next = { tag, children: [] };
      cursor.children.push(next);
    }
    cursor = next;
  }
  cursor.textValue = textValue;
  if (fieldId) cursor.fieldId = fieldId;
  if (attrs) cursor.attrs = { ...cursor.attrs, ...attrs };
}

function buildAppHdrNode(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  inputs: TransactionInputs
): XmlTreeNode {
  const appHdr: XmlTreeNode = {
    tag: 'AppHdr',
    attrs: { xmlns: 'urn:iso:std:iso:20022:tech:xsd:head.001.001.02' },
    children: [],
  };

  const fromBic = hop.fromBic || inputs.senderBic;
  const toBic = hop.toBic || inputs.receiverBic;
  const bizMsgIdr = `${inputs.endToEndId || 'MSG'}-H${String(hop.hopNumber).padStart(2, '0')}`;
  const creDt = `${inputs.executionDate || '2026-12-29'}T12:00:00Z`;

  insertPath(appHdr, ['Fr', 'FIId', 'FinInstnId', 'BICFI'], fromBic);
  insertPath(appHdr, ['To', 'FIId', 'FinInstnId', 'BICFI'], toBic);
  insertPath(appHdr, ['BizMsgIdr'], bizMsgIdr);
  insertPath(appHdr, ['MsgDefIdr'], schema.formatId);
  insertPath(appHdr, ['CreDt'], creDt);

  return appHdr;
}

function serializeNode(
  node: XmlTreeNode,
  depth: number,
  lines: Array<{ lineNumber: number; text: string; fieldId?: string }>
): void {
  const indent = '  '.repeat(depth);
  const attrStr = formatAttrs(node.attrs);

  const emit = (text: string, fieldId?: string) => {
    lines.push({
      lineNumber: lines.length + 1,
      text,
      ...(fieldId ? { fieldId } : {}),
    });
  };

  if (node.children.length === 0) {
    emit(
      `${indent}<${node.tag}${attrStr}>${escapeXml(node.textValue ?? '')}</${node.tag}>`,
      node.fieldId
    );
    return;
  }

  emit(`${indent}<${node.tag}${attrStr}>`, node.fieldId);
  for (const child of node.children) {
    serializeNode(child, depth + 1, lines);
  }
  emit(`${indent}</${node.tag}>`, node.fieldId);
}

export function synthesizeXmlPayload(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  inputs: TransactionInputs,
  userToggledOptionalIds: Set<string> = new Set(),
  disabledOptionalIds: Set<string> = new Set()
): SynthesizedWireResult {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const documentNode: XmlTreeNode = {
    tag: 'Document',
    attrs: schema.xmlns ? { xmlns: schema.xmlns } : undefined,
    children: [],
  };

  for (const field of schema.fields) {
    const override = overrideMap.get(field.id);
    const isMandatory = field.cardinality === '1..1' || field.cardinality === '1..n';

    if (!isMandatory && disabledOptionalIds.has(field.id)) {
      continue;
    }

    const isActive =
      field.defaultActive ||
      override?.forceActive === true ||
      userToggledOptionalIds.has(field.id);

    if (!isActive) {
      continue;
    }

    const segments = field.path.split('/').filter(Boolean);
    if (segments.length === 0) continue;

    const textValue = override?.value ?? field.sampleValue;
    const attrs = resolveAttrs(field, inputs, override?.attrValue);
    insertPath(documentNode, segments, textValue, field.id, attrs);
  }

  const lines: Array<{ lineNumber: number; text: string; fieldId?: string }> = [
    { lineNumber: 1, text: '<?xml version="1.0" encoding="UTF-8"?>' },
  ];

  if (schema.includeBah) {
    const envelope: XmlTreeNode = {
      tag: 'BusMsgEnvlp',
      children: [buildAppHdrNode(schema, hop, inputs), documentNode],
    };
    serializeNode(envelope, 0, lines);
  } else {
    serializeNode(documentNode, 0, lines);
  }

  return {
    rawText: lines.map((line) => line.text).join('\n'),
    lines,
  };
}
