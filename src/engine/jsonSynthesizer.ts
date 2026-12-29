import type {
  MessageSchemaDef,
  SynthesizedWireResult,
  TransactionHop,
} from '../types/simulator';

interface JsonLeaf {
  value: string;
  fieldId: string;
}

type JsonNode = { [key: string]: JsonNode | JsonLeaf };

function isLeaf(node: JsonNode | JsonLeaf): node is JsonLeaf {
  return typeof (node as JsonLeaf).fieldId === 'string' && typeof (node as JsonLeaf).value === 'string';
}

function insertJsonPath(root: JsonNode, path: string, value: string, fieldId: string): void {
  const parts = path.split(/[./]/).filter(Boolean);
  let cursor = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    const existing = cursor[key];
    if (!existing || isLeaf(existing)) {
      cursor[key] = {};
    }
    cursor = cursor[key] as JsonNode;
  }
  const leafKey = parts[parts.length - 1];
  if (leafKey) {
    cursor[leafKey] = { value, fieldId };
  }
}

function serializeJsonObject(
  obj: JsonNode,
  depth: number,
  lines: Array<{ lineNumber: number; text: string; fieldId?: string }>
): void {
  const indent = '  '.repeat(depth);
  const childIndent = '  '.repeat(depth + 1);
  const keys = Object.keys(obj);

  lines.push({ lineNumber: lines.length + 1, text: `${indent}{` });
  keys.forEach((key, index) => {
    const comma = index < keys.length - 1 ? ',' : '';
    const value = obj[key];
    if (isLeaf(value)) {
      lines.push({
        lineNumber: lines.length + 1,
        text: `${childIndent}"${key}": ${JSON.stringify(value.value)}${comma}`,
        fieldId: value.fieldId,
      });
    } else {
      lines.push({ lineNumber: lines.length + 1, text: `${childIndent}"${key}": {` });
      const nestedKeys = Object.keys(value);
      nestedKeys.forEach((nk, ni) => {
        const nComma = ni < nestedKeys.length - 1 ? ',' : '';
        const nVal = value[nk];
        if (isLeaf(nVal)) {
          lines.push({
            lineNumber: lines.length + 1,
            text: `${childIndent}  "${nk}": ${JSON.stringify(nVal.value)}${nComma}`,
            fieldId: nVal.fieldId,
          });
        } else {
          serializeJsonObject({ [nk]: nVal }, depth + 2, lines);
        }
      });
      lines.push({ lineNumber: lines.length + 1, text: `${childIndent}}${comma}` });
    }
  });
  lines.push({ lineNumber: lines.length + 1, text: `${indent}}` });
}

export function synthesizeJsonPayload(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  userToggledOptionalIds: Set<string> = new Set(),
  disabledOptionalIds: Set<string> = new Set()
): SynthesizedWireResult {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const root: JsonNode = {};

  for (const field of schema.fields) {
    const override = overrideMap.get(field.id);
    const isMandatory = field.cardinality === '1..1' || field.cardinality === '1..n';

    if (!isMandatory && disabledOptionalIds.has(field.id)) continue;

    const isActive =
      field.defaultActive ||
      override?.forceActive === true ||
      userToggledOptionalIds.has(field.id);

    if (!isActive) continue;

    insertJsonPath(root, field.path, override?.value ?? field.sampleValue, field.id);
  }

  const lines: Array<{ lineNumber: number; text: string; fieldId?: string }> = [];
  serializeJsonObject(root, 0, lines);

  return {
    rawText: lines.map((l) => l.text).join('\n'),
    lines,
  };
}
