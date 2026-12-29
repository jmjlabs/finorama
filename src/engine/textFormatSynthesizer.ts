import type {
  MessageSchemaDef,
  SchemaFieldDef,
  SynthesizedWireResult,
  TransactionHop,
  TransactionInputs,
} from '../types/simulator';

function isFieldActive(
  field: SchemaFieldDef,
  overrideMap: Map<string, TransactionHop['fieldOverrides'][number]>,
  userToggledOptionalIds: Set<string>,
  disabledOptionalIds: Set<string>
): boolean {
  const isMandatory = field.cardinality === '1..1' || field.cardinality === '1..n';
  if (!isMandatory && disabledOptionalIds.has(field.id)) return false;
  const ov = overrideMap.get(field.id);
  return field.defaultActive || ov?.forceActive === true || userToggledOptionalIds.has(field.id);
}

function fitPositional(value: string, len: number, numeric: boolean): string {
  const trimmed = value.slice(0, len);
  return numeric ? trimmed.padStart(len, '0') : trimmed.padEnd(len, ' ');
}

function buildRulerLines(width = 94): string[] {
  let tens = '';
  let ones = '';
  for (let i = 1; i <= width; i += 1) {
    tens += i % 10 === 0 ? String((i / 10) % 10) : ' ';
    ones += String(i % 10);
  }
  return [`TENS : ${tens}`, `POS  : ${ones}`];
}

export function synthesizeFixedTextPayload(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  userToggledOptionalIds: Set<string> = new Set(),
  disabledOptionalIds: Set<string> = new Set()
): SynthesizedWireResult {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const active = schema.fields.filter((f) =>
    isFieldActive(f, overrideMap, userToggledOptionalIds, disabledOptionalIds)
  );

  const byRecord = new Map<string, SchemaFieldDef[]>();
  for (const field of active) {
    const rec = field.recordType ?? '6';
    const list = byRecord.get(rec) ?? [];
    list.push(field);
    byRecord.set(rec, list);
  }

  const lines: Array<{ lineNumber: number; text: string; fieldId?: string }> = [];
  const push = (text: string, fieldId?: string) => {
    lines.push({ lineNumber: lines.length + 1, text, ...(fieldId ? { fieldId } : {}) });
  };

  for (const rulerLine of buildRulerLines(94)) {
    push(rulerLine);
  }
  push(`-------${'-'.repeat(94)}`);

  const orderedRecords = [...byRecord.keys()].sort((a, b) => a.localeCompare(b));
  for (const recType of orderedRecords) {
    const chars = new Array<string>(94).fill(' ');
    chars[0] = recType;
    const fields = byRecord.get(recType) ?? [];
    let primaryFieldId: string | undefined;

    for (const field of fields) {
      const val = overrideMap.get(field.id)?.value ?? field.sampleValue;
      if (field.posRange) {
        const [start, end] = field.posRange;
        const len = Math.max(1, end - start + 1);
        const numeric = /^\d+$/.test(val);
        const formatted = fitPositional(val, len, numeric);
        for (let i = 0; i < len && start - 1 + i < 94; i += 1) {
          chars[start - 1 + i] = formatted[i];
        }
        if (!primaryFieldId) primaryFieldId = field.id;
      }
    }
    push(`REC ${recType}: ${chars.join('')}`, primaryFieldId);
  }

  push(`-------${'-'.repeat(94)}`);
  for (const field of active) {
    const val = overrideMap.get(field.id)?.value ?? field.sampleValue;
    const range = field.posRange
      ? `Pos ${String(field.posRange[0]).padStart(2, '0')}-${String(field.posRange[1]).padStart(2, '0')}`
      : field.path;
    const recTag = field.recordType ? `R${field.recordType}` : 'RX';
    push(`${recTag} ${range} | ${field.label.padEnd(28, ' ').slice(0, 28)} | ${val}`, field.id);
  }

  return { rawText: lines.map((l) => l.text).join('\n'), lines };
}

export function synthesizeSwiftMtPayload(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  inputs: TransactionInputs,
  userToggledOptionalIds: Set<string> = new Set(),
  disabledOptionalIds: Set<string> = new Set()
): SynthesizedWireResult {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const active = schema.fields.filter((f) =>
    isFieldActive(f, overrideMap, userToggledOptionalIds, disabledOptionalIds)
  );

  const fromBic = (hop.fromBic || inputs.senderBic || 'NWBKGB2LXXX').padEnd(11, 'X').slice(0, 11);
  const toBic = (hop.toBic || inputs.receiverBic || 'CITIUS33XXX').padEnd(11, 'X').slice(0, 11);
  const isSfms = schema.formatId.startsWith('sfms.');
  const mtCode = schema.rootTagOrMti.replace(/^MT/i, '').slice(0, 3) || '103';

  const lines: Array<{ lineNumber: number; text: string; fieldId?: string }> = [];
  const push = (text: string, fieldId?: string) => {
    lines.push({ lineNumber: lines.length + 1, text, ...(fieldId ? { fieldId } : {}) });
  };

  if (isSfms) {
    push(`{A:F01${fromBic}298${mtCode}${toBic}}`);
    push('{4:');
  } else {
    push(`{1:F01${fromBic}AXXX0000000000}`);
    push(`{2:I${mtCode}${toBic}XXXXN}`);
    push(`{3:{121:${inputs.uetr || '97ed4827-7b6f-4491-a06f-b548d5a7512d'}}}`);
    push('{4:');
  }

  for (const field of active) {
    const tag = field.path.replace(/^:/, '').replace(/:$/, '');
    const val = overrideMap.get(field.id)?.value ?? field.sampleValue;
    push(`:${tag}:${val}`, field.id);
  }

  push('-}');

  return { rawText: lines.map((l) => l.text).join('\n'), lines };
}
