import { Check, Copy } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MessageSchemaDef, SynthesizedWireResult } from '../types/simulator';
import type { ReadingDepth } from './ControlDeck';

interface WirePayloadPaneProps {
  schema: MessageSchemaDef;
  result: SynthesizedWireResult;
  readingDepth: ReadingDepth;
  highlightedFieldId?: string;
  onSelectField: (fieldId?: string) => void;
  onSwitchToTechnical: () => void;
}

const SYNTAX_BADGE_STYLE: Record<MessageSchemaDef['syntax'], string> = {
  XML: 'text-emerald-400',
  ISO8583: 'text-fuchsia-400',
  JSON: 'text-violet-400',
  FIXED_TEXT: 'text-amber-400',
  SWIFT_MT: 'text-sky-400',
};

export function WirePayloadPane({
  schema,
  result,
  readingDepth,
  highlightedFieldId,
  onSelectField,
  onSwitchToTechnical,
}: WirePayloadPaneProps) {
  const [copied, setCopied] = useState(false);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const isSimple = readingDepth === 'simple';

  const { visibleLines, bahHidden } = useMemo(() => {
    if (!isSimple || schema.syntax !== 'XML') {
      return { visibleLines: result.lines, bahHidden: false };
    }
    let inAppHdr = false;
    let hidden = false;
    const filtered = result.lines.filter((line) => {
      const trimmed = line.text.trim();
      if (trimmed.startsWith('<AppHdr')) { inAppHdr = true; hidden = true; return false; }
      if (inAppHdr) {
        if (trimmed === '</AppHdr>') inAppHdr = false;
        return false;
      }
      if (trimmed === '<BusMsgEnvlp>' || trimmed === '</BusMsgEnvlp>') return false;
      return true;
    });
    return { visibleLines: filtered, bahHidden: hidden };
  }, [result.lines, isSimple, schema.syntax]);

  useEffect(() => {
    if (!highlightedFieldId) return;
    const match = visibleLines.find((line) => line.fieldId === highlightedFieldId);
    if (match) {
      lineRefs.current[match.lineNumber]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [highlightedFieldId, visibleLines]);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(result.rawText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[var(--fin-code-bg)]">
      <div className="flex items-center justify-between border-b border-[var(--fin-border)] bg-[var(--fin-surface)] px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--fin-text)]">{schema.formatId}</span>
          <span className={`rounded bg-[var(--fin-surface-2)] px-1.5 py-0.5 font-mono text-[10px] font-semibold ${SYNTAX_BADGE_STYLE[schema.syntax]}`}>
            {schema.syntax}
          </span>
          {bahHidden && (
            <button type="button" onClick={onSwitchToTechnical} className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-sky-400 hover:bg-sky-500/25">
              BAH hidden · Show
            </button>
          )}
        </div>
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1 rounded border border-[var(--fin-border)] bg-[var(--fin-surface-2)] px-2 py-0.5 text-[11px] text-[var(--fin-text)]">
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {!isSimple && result.iso8583Bitmap && (
        <div className="border-b border-[var(--fin-border)] bg-[var(--fin-surface)]/80 p-3">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
            <span className="text-fuchsia-400">{result.iso8583Bitmap.isExtended128 ? '128-bit Extended Bitmap' : '64-bit Primary Bitmap'}</span>
            <span className="text-[var(--fin-text)]">{result.iso8583Bitmap.hex}</span>
          </div>
          <div className="grid grid-cols-16 gap-0.5">
            {result.iso8583Bitmap.bits.map((on, idx) => (
              <div key={idx} title={`DE ${idx + 1}: ${on ? 'ON' : 'OFF'}`} className={`flex h-4 items-center justify-center rounded-sm font-mono text-[8px] font-semibold ${on ? (idx === 0 ? 'bg-amber-400 text-slate-950' : 'bg-fuchsia-500 text-white') : 'bg-[var(--fin-surface-2)] text-[var(--fin-text-muted)]'}`}>
                {idx + 1}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-3 font-mono text-[11.5px] leading-5">
        {visibleLines.map((line) => {
          const isHighlighted = Boolean(highlightedFieldId && line.fieldId === highlightedFieldId);
          const isRuler = schema.syntax === 'FIXED_TEXT' && (line.text.startsWith('TENS :') || line.text.startsWith('POS  :') || line.text.startsWith('---'));
          const isMtBlock = schema.syntax === 'SWIFT_MT' && (line.text.startsWith('{') || line.text === '-}');

          return (
            <div
              key={line.lineNumber}
              ref={(el) => { lineRefs.current[line.lineNumber] = el; }}
              onClick={() => line.fieldId && onSelectField(line.fieldId)}
              className={`flex gap-3 rounded px-1.5 transition ${line.fieldId ? 'cursor-pointer' : ''} ${
                isHighlighted ? 'bg-[var(--fin-highlight)] font-semibold text-indigo-400 ring-1 ring-indigo-500/40'
                  : isRuler ? 'text-amber-400/80'
                  : isMtBlock ? 'text-sky-400'
                  : 'text-[var(--fin-text)] hover:bg-indigo-500/5'
              }`}
            >
              <span className="w-6 shrink-0 select-none text-right text-[var(--fin-text-muted)]">{line.lineNumber}</span>
              <span className="whitespace-pre">{line.text}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
