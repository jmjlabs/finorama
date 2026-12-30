import type { MessageSchemaDef, SynthesizedWireResult, TransactionHop, TransactionInputs } from '../types/simulator';
import { synthesizeIso8583Payload } from './iso8583Synthesizer';
import { synthesizeJsonPayload } from './jsonSynthesizer';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from './textFormatSynthesizer';
import { synthesizeXmlPayload } from './xmlSynthesizer';

export function dispatchPayloadSynthesis(
  schema: MessageSchemaDef,
  hop: TransactionHop,
  inputs: TransactionInputs,
  userOptionals: Set<string> = new Set(),
  blocked: Set<string> = new Set()
): SynthesizedWireResult {
  if (schema.syntax === 'ISO8583') return synthesizeIso8583Payload(schema, hop, userOptionals, blocked);
  if (schema.syntax === 'JSON') return synthesizeJsonPayload(schema, hop, userOptionals, blocked);
  if (schema.syntax === 'FIXED_TEXT') return synthesizeFixedTextPayload(schema, hop, userOptionals, blocked);
  if (schema.syntax === 'SWIFT_MT') return synthesizeSwiftMtPayload(schema, hop, inputs, userOptionals, blocked);
  return synthesizeXmlPayload(schema, hop, inputs, userOptionals, blocked);
}
