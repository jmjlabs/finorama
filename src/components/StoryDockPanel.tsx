import { deriveHopLaymanLabel } from '../engine/laymanDecorator';
import type { HopPlumbingDetails } from '../engine/settlementPlumbingResolver';
import type { StoryEnvelopeSummary } from '../engine/storyEnvelopeExtractor';
import type { ActorNode, MessageSchemaDef, TransactionHop } from '../types/simulator';
import { StoryEnvelopeCard } from './StoryEnvelopeCard';
import { StoryStepPlumbingCard } from './StoryStepPlumbingCard';

interface StoryDockPanelProps {
  actors?: ActorNode[];
  hop: TransactionHop;
  schema: MessageSchemaDef;
  hopIndex: number;
  hopCount: number;
  plumbing: HopPlumbingDetails;
  envelopeSummary: StoryEnvelopeSummary;
  onDecodeTerm: (code: string) => void;
  onInspectWire: () => void;
}

export function StoryDockPanel({
  actors, hop, schema, hopIndex, hopCount, plumbing, envelopeSummary, onDecodeTerm, onInspectWire,
}: StoryDockPanelProps) {
  const label = deriveHopLaymanLabel(hop, schema, actors);

  return (
    <div className="grid h-[256px] shrink-0 grid-cols-1 gap-3 border-t border-[var(--fin-border)] bg-[var(--fin-bg)] p-3 md:grid-cols-2 xl:h-[272px]">
      <StoryStepPlumbingCard
        actors={actors} hop={hop} schema={schema} hopIndex={hopIndex} hopCount={hopCount}
        plumbing={plumbing} onDecodeTerm={onDecodeTerm}
      />
      <StoryEnvelopeCard
        summary={envelopeSummary}
        technicalBadge={label.technicalBadge}
        onInspectWire={onInspectWire}
      />
    </div>
  );
}
