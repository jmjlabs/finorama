import { describe, expect, it } from 'bun:test';
import { SCHEMA_REGISTRY } from '../schemas';
import { synthesizeIso8583Payload } from './iso8583Synthesizer';
import { synthesizeFixedTextPayload, synthesizeSwiftMtPayload } from './textFormatSynthesizer';
import { validateCatalog } from './validateCatalog';

describe('Finorama Catalog & Multi-Syntax Integrity', () => {
  it('validates all 60 scenarios, schemas, branches, and 360 country×scenario pairs', () => {
    const report = validateCatalog(60);
    expect(report.totalScenarios).toBe(60);
    expect(report.railPairsChecked).toBe(360);
    expect(report.errors).toEqual([]);
  });

  it('synthesizes exact 94-character NACHA ACH positional records', () => {
    const schema = SCHEMA_REGISTRY['nacha.ach.file'];
    expect(schema).toBeDefined();
    const out = synthesizeFixedTextPayload(schema, {
      hopNumber: 1,
      id: 'ach-test',
      fromActorId: 'a',
      toActorId: 'b',
      elapsedTime: 't + 0 s',
      formatId: 'nacha.ach.file',
      badgeText: 'NACHA',
      headline: 'Test',
      plainStory: 'Test',
      fieldOverrides: [],
    });
    const recordLines = out.lines.filter((l) => l.text.startsWith('REC '));
    expect(recordLines.length).toBe(5);
    for (const line of recordLines) {
      expect(line.text.length - 7).toBe(94);
    }
  });

  it('synthesizes SWIFT MT103 FIN blocks with per-tag fieldId tracking', () => {
    const schema = SCHEMA_REGISTRY['swift.mt103'];
    expect(schema).toBeDefined();
    const out = synthesizeSwiftMtPayload(
      schema,
      {
        hopNumber: 1,
        id: 'mt-test',
        fromActorId: 'a',
        toActorId: 'b',
        elapsedTime: 't + 0 s',
        formatId: 'swift.mt103',
        badgeText: 'MT103',
        headline: 'Test',
        plainStory: 'Test',
        fieldOverrides: [],
      },
      {
        senderName: 'Lukas Weber',
        senderAccount: 'DE89370400440532013000',
        senderBic: 'DEUTDEFFXXX',
        receiverName: 'Acme Imports',
        receiverAccount: 'US123456789012',
        receiverBic: 'BOFAUS3NXXX',
        amount: 10000,
        currency: 'EUR',
        targetCurrency: 'USD',
        fxRate: 1.08,
        remittanceNote: 'Equipment',
        executionDate: '2026-12-29',
        uetr: '97ed4827-7b6f-4491-a06f-b548d5a7512d',
        endToEndId: 'E2E-MT-1',
      }
    );
    expect(out.lines[0]?.text).toStartWith('{1:F01DEUTDEFFXXX');
    expect(out.lines.some((l) => l.fieldId === 'f71a')).toBe(true);
  });

  it('auto-expands ISO 8583 bitmap to 128-bit when DE > 64 is active', () => {
    const schema = SCHEMA_REGISTRY['iso8583.0400'];
    expect(schema).toBeDefined();
    const out = synthesizeIso8583Payload(schema, {
      hopNumber: 1,
      id: 'iso-test',
      fromActorId: 'a',
      toActorId: 'b',
      elapsedTime: 't + 0 s',
      formatId: 'iso8583.0400',
      badgeText: '0400',
      headline: 'Test',
      plainStory: 'Test',
      fieldOverrides: [{ fieldId: 'de90', value: '01000048211229101500400123', forceActive: true, lineage: 'BORN' }],
    });
    expect(out.iso8583Bitmap?.isExtended128).toBe(true);
    expect(out.iso8583Bitmap?.hex.length).toBe(32);
    expect(out.iso8583Bitmap?.bits[0]).toBe(true);
  });
});
