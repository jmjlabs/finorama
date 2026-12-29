import type {
  ActorNode,
  FieldCardinality,
  ScenarioDefinition,
  TransactionHop,
  TransactionInputs,
} from './simulator';

export type CountryCode =
  | 'GLOBAL'
  | 'EU'
  | 'US'
  | 'IN'
  | 'GB'
  | 'BR'
  | 'SG'
  | 'AU'
  | (string & {});

export type FlowArchetype =
  | 'INSTANT_PUSH'
  | 'BATCH_ACH'
  | 'HIGH_VALUE_RTGS'
  | 'CROSS_BORDER_WIRE'
  | 'REQUEST_TO_PAY'
  | 'DIRECT_DEBIT'
  | 'POST_PAYMENT_EXCEPTION'
  | 'CARD_POS_ATM'
  | 'CROSS_RAIL_BRIDGE'
  | 'TREASURY_EBAM_REG';

export interface RailFeatureHighlight {
  badge: string;
  title: string;
  explanation: string;
}

export interface RailMessageDeltaSummary {
  changeType: 'FORMAT_SWAP' | 'FIELD_PROMOTED' | 'FIELD_LOCKED' | 'FIELD_FORBIDDEN' | 'ENVELOPE_CHANGE';
  target: string;
  detail: string;
}

export interface RailFieldPatch {
  fieldId: string;
  cardinalityOverride?: FieldCardinality | 'FORBIDDEN_BY_RAIL';
  fixedValue?: string;
  schemeCodeLabel?: string;
  railNote?: string;
}

export interface RailDefinition {
  railId: string;
  name: string;
  shortLabel: string;
  scope: 'GLOBAL' | 'REGIONAL' | 'DOMESTIC';
  countries: CountryCode[];
  operator: string;
  settlementModel: string;
  rulebookVersion: string;
  speedBadge: string;
  syntaxBadge: string;
  supportedArchetypes: FlowArchetype[];
  supportedScenarioNumbers: number[];
  scenarioTitleOverrides?: Record<number, string>;
  defaultCurrency?: string;
  accountIdLabel?: string;
  csmActorOverride?: {
    name: string;
    role: string;
    identifier: string;
  };
  formatRemap?: Record<string, string>;
  alternateFormats?: Array<{ label: string; remap: Record<string, string> }>;
  includeBahOverride?: boolean;
  featuresBrought: RailFeatureHighlight[];
  messageChanges: RailMessageDeltaSummary[];
  schemaPatches?: Record<string, RailFieldPatch[]>;
  transformFlow?: (ctx: {
    scenario: ScenarioDefinition;
    inputs: TransactionInputs;
    options: Record<string, string>;
    actors: ActorNode[];
    hops: TransactionHop[];
  }) => { actors: ActorNode[]; hops: TransactionHop[] };
}

export interface CountryProfile {
  code: CountryCode;
  name: string;
  flagEmoji: string;
  defaultCurrency: string;
  routingLabel: string;
  sampleSender: { name: string; account: string; bic: string };
  sampleReceiver: { name: string; account: string; bic: string };
  defaultRailByArchetype: Partial<Record<FlowArchetype, string[]>>;
}
