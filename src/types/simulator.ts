export type PillarId = 'I' | 'II' | 'III' | 'IV';

export type ProtocolFamily =
  | 'pain'            // Indigo (#6366F1) - Customer Initiation
  | 'pacs'            // Emerald (#10B981) - Clearing & Settlement
  | 'camt'            // Amber (#F59E0B) - Cash Mgmt & Reporting
  | 'remt'            // Amber (#F59E0B) - Standalone Remittance
  | 'acmt'            // Sky (#0EA5E9) - Account Mgmt / Verification
  | 'admi'            // Coral (#F43F5E) - Network / Technical Admin
  | 'iso8583'         // Magenta (#D946EF) - Card & ATM Bitmaps
  | 'iso20022-card'   // Fuchsia (#C026D3) - ISO 20022 Card/ATM (caaa, cain, catp...)
  | 'api-json'        // Violet (#8B5CF6) - Open Banking / Webhook JSON
  | 'blmt'            // Teal (#14B8A6) - Commercial Loans
  | 'auth'            // Slate/Rose (#FB7185) - Regulatory / AML
  | 'reda';           // Cyan (#06B6D4) - Reference Directories

export type WireSyntax = 'XML' | 'ISO8583' | 'JSON' | 'FIXED_TEXT' | 'SWIFT_MT';
export type FieldCardinality = '1..1' | '1..n' | '0..1' | '0..n' | 'CONDITIONAL';
export type LineageStatus = 'BORN' | 'CARRIED' | 'TRANSFORMED' | 'STRIPPED';

export interface AllowedCodeInfo {
  code: string;
  label: string;
  meaning: string;
}

export interface SchemaFieldDef {
  id: string;                     // Stable key, e.g. 'intrBkSttlmAmt' or 'de4'
  path: string;                   // XML slash path e.g. 'FIToFICstmrCdtTrf/CdtTrfTxInf/IntrBkSttlmAmt' or 'DE.004'
  xmlAttr?: { name: string; fromInput?: 'currency' | 'targetCurrency'; fixed?: string };
  label: string;                  // Human name: 'Interbank Settlement Amount'
  cardinality: FieldCardinality;
  defaultActive: boolean;         // true = mandatory/shown in default payload; false = user-toggleable optional field
  sampleValue: string;            // Fallback value when user toggles an optional field ON
  plainMeaning: string;           // Jargon-free operational definition
  laymanAnalogy: string;          // Everyday analogy
  conditionalRule?: string;       // When CONDITIONAL applies
  allowedCodes?: AllowedCodeInfo[];
  iso8583De?: number;             // 1..128 for ISO 8583 fields
  iso8583Format?: string;         // e.g. 'n 12', 'LLVAR ans ..37', 'b 64'
  posRange?: [number, number];    // 1-indexed [start, end] inclusive for FIXED_TEXT formats
  recordType?: string;            // e.g. '1', '5', '6', '8', '9' for NACHA ACH records
}

export interface MessageSchemaDef {
  formatId: string;               // e.g. 'pacs.008.001.08' or 'iso8583.0100'
  shortCode: string;              // e.g. 'pacs.008' or 'MTI 0100'
  versionLabel: string;           // e.g. 'CBPR+ SR2026 (V08)' or 'ISO 8583:1987/1993'
  syntax: WireSyntax;
  family: ProtocolFamily;
  rootTagOrMti: string;           // e.g. 'FIToFICstmrCdtTrf' or '0100'
  xmlns?: string;                 // e.g. 'urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08'
  includeBah?: boolean;           // Wrap with head.001.001.02 Business Application Header
  title: string;
  purpose: string;
  fields: SchemaFieldDef[];
}

export interface ActorNode {
  id: string;
  name: string;
  role: string;                   // e.g. 'Debtor', 'Debtor Agent', 'Clearing House', 'POS Terminal'
  identifier: string;             // BIC, IBAN, MID/TID, or Routing ID
  initialBalance?: number;        // Optional starting ledger balance for live badge
  currency?: string;
  track?: 'MAIN' | 'COVER';       // Allows dual-track rendering (e.g. pacs.008 vs pacs.009 COV)
}

export interface LedgerDelta {
  actorId: string;
  holdDelta?: number;             // Unsettled reservation (Amber pulse)
  settledDelta?: number;          // Finalized balance change (Emerald/Coral solid)
  badgeNote?: string;             // e.g. 'Hold -$250' or 'Settled +$250'
}

export interface HopFieldOverride {
  fieldId: string;
  value: string;
  attrValue?: string;             // Overrides xmlAttr value (e.g. Ccy="EUR")
  forceActive?: boolean;          // Activates conditional/optional field for this scenario branch
  lineage: LineageStatus;
  fromLabel?: string;             // e.g. 'pain.001 ReqdExctnDt' or 'ISO 8583 DE 4'
  transformationNote?: string;    // Explains fee shave, FX conversion, or tag rename
}

export interface StrippedFieldNotice {
  fieldLabel: string;
  previousPath: string;
  reason: string;                 // Why this trust boundary stripped the field
}

export interface TransactionHop {
  hopNumber: number;
  id: string;
  fromActorId: string;
  toActorId: string;
  track?: 'MAIN' | 'COVER';
  elapsedTime: string;            // e.g. 't + 140 ms', 't + 1.8 s', 't + 14 hrs'
  formatId: string;               // Key into SchemaRegistry
  badgeText: string;              // e.g. 'pacs.008' or 'ISO 8583 0100'
  headline: string;
  plainStory: string;
  isException?: boolean;          // Highlights packet/arc in Coral Red (#F43F5E)
  fromBic?: string;               // Used in head.001 BAH
  toBic?: string;
  ledgerDeltas?: LedgerDelta[];
  fieldOverrides: HopFieldOverride[];
  strippedFromPrevious?: StrippedFieldNotice[];
}

export interface TransactionInputs {
  senderName: string;
  senderAccount: string;
  senderBic: string;
  receiverName: string;
  receiverAccount: string;
  receiverBic: string;
  amount: number;
  currency: string;
  targetCurrency: string;
  fxRate: number;
  remittanceNote: string;
  executionDate: string;          // YYYY-MM-DD
  uetr: string;                   // UUID v4 golden thread
  endToEndId: string;             // Customer ref golden thread
}

export interface ScenarioControlOption {
  value: string;
  label: string;
  effectHint: string;
}

export interface ScenarioControl {
  id: string;
  label: string;
  type: 'select' | 'toggle';
  defaultValue: string;           // 'true' | 'false' for toggle, option value for select
  options?: ScenarioControlOption[];
}

export interface ScenarioDefinition {
  number: number;                 // 1..60
  slug: string;                   // e.g. '01-instant-domestic-push'
  pillar: PillarId;
  title: string;
  shortStory: string;
  ahaConcept: string;
  protocolsUsed: string[];        // Searchable badges e.g. ['pain.001', 'pacs.008', 'camt.054']
  defaultInputs: Partial<TransactionInputs>;
  controls: ScenarioControl[];
  buildActors: (inputs: TransactionInputs, options: Record<string, string>) => ActorNode[];
  buildHops: (inputs: TransactionInputs, options: Record<string, string>) => TransactionHop[];
}

export interface SynthesizedWireResult {
  rawText: string;
  lines: Array<{ lineNumber: number; text: string; fieldId?: string }>;
  iso8583Bitmap?: {
    hex: string;
    isExtended128: boolean;
    bits: boolean[];              // Length 64 or 128 (index 0 = Bit 1)
  };
}