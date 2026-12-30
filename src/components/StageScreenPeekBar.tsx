import { CreditCard, Landmark, Monitor, ShoppingCart, Smartphone } from 'lucide-react';
import type { ScreenDeviceKind, ScreenPeekCard, ScreenVisualTone } from '../engine/screenPeekResolver';

interface StageScreenPeekBarProps {
  leftScreen: ScreenPeekCard;
  rightScreen: ScreenPeekCard;
}

const DEVICE_ICON: Record<ScreenDeviceKind, typeof Smartphone> = {
  PHONE: Smartphone,
  ERP: Monitor,
  POS: CreditCard,
  ATM: Landmark,
  STORE: ShoppingCart,
  OPS: Monitor,
};

const TONE_STYLE: Record<ScreenVisualTone, { dot: string; toast: string }> = {
  IDLE: { dot: 'bg-slate-400', toast: 'border-[var(--fin-border)] bg-[var(--fin-bg)] text-[var(--fin-text-muted)]' },
  PENDING: { dot: 'bg-sky-400 animate-pulse', toast: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  HOLD: { dot: 'bg-amber-400 animate-pulse', toast: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  SUCCESS: { dot: 'bg-emerald-400', toast: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  WARNING: { dot: 'bg-amber-400 animate-pulse', toast: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  ERROR: { dot: 'bg-rose-500', toast: 'border-rose-500/40 bg-rose-500/10 text-rose-300' },
  REFUND: { dot: 'bg-violet-400', toast: 'border-violet-500/40 bg-violet-500/10 text-violet-300' },
};

function ScreenCard({ card }: { card: ScreenPeekCard }) {
  const Icon = DEVICE_ICON[card.deviceKind];
  const style = TONE_STYLE[card.tone];

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-[var(--fin-border)] bg-[var(--fin-surface)] px-2.5 py-1.5 transition-all">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--fin-surface-2)] text-indigo-400">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[10px]">
          <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
          <span className="truncate font-semibold text-[var(--fin-text)]">{card.ownerLabel}</span>
          <span className="shrink-0 font-mono text-[8.5px] uppercase text-[var(--fin-text-muted)]">
            {card.side === 'SENDER' ? 'Left Screen' : 'Right Screen'}
          </span>
        </div>
        <div title={card.screenToast} className={`mt-0.5 whitespace-normal break-words rounded border px-2 py-0.5 text-[10.5px] font-medium transition-colors md:truncate ${style.toast}`}>
          {card.screenToast}
        </div>
        <div title={card.behindTheScenesHint} className="mt-0.5 whitespace-normal break-words text-[9.5px] text-[var(--fin-text-muted)] md:line-clamp-1">
          {card.behindTheScenesHint}
        </div>
      </div>
    </div>
  );
}

export function StageScreenPeekBar({ leftScreen, rightScreen }: StageScreenPeekBarProps) {
  return (
    <div className="grid h-auto shrink-0 grid-cols-1 items-stretch gap-2 border-t border-[var(--fin-border)] bg-[var(--fin-bg)] px-3 py-1.5 md:h-[82px] md:grid-cols-2">
      <ScreenCard card={leftScreen} />
      <ScreenCard card={rightScreen} />
    </div>
  );
}
