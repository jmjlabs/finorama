import type { HopFieldOverride, MessageSchemaDef, SynthesizedWireResult } from '../types/simulator';

function truncateNote(text: string, maxLen = 55): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function formatWireSubtitles(
  wireResult: SynthesizedWireResult,
  schema: MessageSchemaDef,
  hopOverrides: HopFieldOverride[]
): Record<number, string> {
  const map: Record<number, string> = {};
  const fieldById = new Map(schema.fields.map((f) => [f.id, f]));
  const overrideById = new Map(hopOverrides.map((o) => [o.fieldId, o]));
  const seenFields = new Set<string>();

  for (const line of wireResult.lines) {
    const trimmed = line.text.trim();
    if (!trimmed) continue;

    if (
      line.lineNumber === 1 ||
      (schema.syntax === 'XML' && trimmed.startsWith(`<${schema.rootTagOrMti}`)) ||
      (schema.syntax === 'SWIFT_MT' && (trimmed.startsWith('{1:') || trimmed.startsWith('{A:'))) ||
      (schema.syntax === 'ISO8583' && trimmed.startsWith('MTI')) ||
      (schema.syntax === 'FIXED_TEXT' && trimmed.startsWith('TENS :'))
    ) {
      if (!map[line.lineNumber]) {
        map[line.lineNumber] = truncateNote(`${schema.title} (${schema.shortCode})`, 55);
      }
      continue;
    }

    if (!line.fieldId || seenFields.has(line.fieldId)) continue;
    const field = fieldById.get(line.fieldId);
    if (!field) continue;
    seenFields.add(field.id);

    const val = overrideById.get(field.id)?.value ?? field.sampleValue;
    const codeMatch = field.allowedCodes?.find((c) => c.code === val);
    const note = codeMatch
      ? `${field.label}: ${codeMatch.label} (${codeMatch.code})`
      : field.label;
    map[line.lineNumber] = truncateNote(note, 55);
  }

  return map;
}
