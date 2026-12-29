import type {
  MessageSchemaDef,
  SynthesizedWireResult,
  TransactionHop,
} from '../types/simulator';

export interface Iso8583BitmapResult {
  hex: string;
  isExtended128: boolean;
  bits: boolean[];
}

export function computeIso8583Bitmap(activeDeNumbers: number[]): Iso8583BitmapResult {
  const isExtended128 = activeDeNumbers.some((de) => de > 64);
  const length = isExtended128 ? 128 : 64;
  const bits = new Array<boolean>(length).fill(false);

  if (isExtended128) {
    bits[0] = true;
  }

  for (const de of activeDeNumbers) {
    if (de >= 2 && de <= length) {
      bits[de - 1] = true;
    }
  }

  let hex = '';
  for (let i = 0; i < length; i += 4) {
    let nibble = 0;
    if (bits[i]) nibble |= 8;
    if (bits[i + 1]) nibble |= 4;
    if (bits[i + 2]) nibble |= 2;
    if (bits[i + 3]) nibble |= 1;
    hex += nibble.toString(16).toUpperCase();
  }

  return { hex, isExtended128, bits };
}

export function synthesizeIso8583Payload(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  userToggledOptionalIds: Set<string> = new Set(),
  disabledOptionalIds: Set<string> = new Set()
): SynthesizedWireResult {
  const overrideMap = new Map(hop.fieldOverrides.map((ov) => [ov.fieldId, ov]));
  const activeEntries: Array<{
    de: number;
    fieldId: string;
    label: string;
    format: string;
    value: string;
  }> = [];

  for (const field of schema.fields) {
    const de = field.iso8583De;
    if (!de || de < 2 || de > 128) continue;

    const override = overrideMap.get(field.id);
    const isMandatory = field.cardinality === '1..1' || field.cardinality === '1..n';

    if (!isMandatory && disabledOptionalIds.has(field.id)) continue;

    const isActive =
      field.defaultActive ||
      override?.forceActive === true ||
      userToggledOptionalIds.has(field.id);

    if (!isActive) continue;

    activeEntries.push({
      de,
      fieldId: field.id,
      label: field.label,
      format: field.iso8583Format ?? 'ans',
      value: override?.value ?? field.sampleValue,
    });
  }

  activeEntries.sort((a, b) => a.de - b.de);
  const bitmap = computeIso8583Bitmap(activeEntries.map((e) => e.de));

  const lines: Array<{ lineNumber: number; text: string; fieldId?: string }> = [];
  const pushLine = (text: string, fieldId?: string) => {
    lines.push({ lineNumber: lines.length + 1, text, ...(fieldId ? { fieldId } : {}) });
  };

  pushLine(`MTI      : ${schema.rootTagOrMti} (${schema.title})`);
  if (bitmap.isExtended128) {
    pushLine(`BITMAP-1 : ${bitmap.hex.slice(0, 16)}  [Bit 1 = 1 -> Secondary Active]`);
    pushLine(`BITMAP-2 : ${bitmap.hex.slice(16, 32)}  [DE 065-128]`);
  } else {
    pushLine(`BITMAP-1 : ${bitmap.hex}  [Bit 1 = 0 -> 64-bit Primary Only]`);
  }
  pushLine('------------------------------------------------------------------');

  for (const entry of activeEntries) {
    const deTag = `DE ${String(entry.de).padStart(3, '0')}`;
    const fmt = entry.format.padEnd(13, ' ');
    const label = entry.label.slice(0, 26).padEnd(26, ' ');
    pushLine(`${deTag} | ${fmt} | ${label} | ${entry.value}`, entry.fieldId);
  }

  return {
    rawText: lines.map((l) => l.text).join('\n'),
    lines,
    iso8583Bitmap: bitmap,
  };
}