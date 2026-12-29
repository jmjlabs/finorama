// src/types/rails.ts — Additive Country, Rail & Format Extension Contract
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
    | (string & {}); // Extensible for any ISO 3166-1 alpha-2 country code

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
    badge: string;                  // e.g. 'VoP Pre-Check', 'VPA Alias', 'No Overdraft RTGS'
    title: string;
    explanation: string;
}

export interface RailMessageDeltaSummary {
    changeType: 'FORMAT_SWAP' | 'FIELD_PROMOTED' | 'FIELD_LOCKED' | 'FIELD_FORBIDDEN' | 'ENVELOPE_CHANGE';
    target: string;                 // e.g. 'pacs.008 -> upi:ReqPay' or 'SvcLvl/Cd = SEPA'
    detail: string;                 // Layman explanation of why this rail changed the message
}

export interface RailFieldPatch {
    fieldId: string;
    cardinalityOverride?: FieldCardinality | 'FORBIDDEN_BY_RAIL';
    fixedValue?: string;            // Locks value on wire, e.g. 'SEPA', 'SLEV', 'INST'
    schemeCodeLabel?: string;       // e.g. 'EPC AT-T002' or 'BoE CHAPS Enhanced Data'
    railNote?: string;              // Displayed inside FieldExplorerPane card
}

export interface RailDefinition {
    railId: string;                 // e.g. 'EU_SEPA_SCT_INST', 'IN_NPCI_UPI', 'US_NACHA_ACH'
    name: string;                   // e.g. 'SEPA Instant Credit Transfer (SCT Inst)'
    shortLabel: string;             // e.g. 'SEPA Inst'
    scope: 'GLOBAL' | 'REGIONAL' | 'DOMESTIC';
    countries: CountryCode[];       // ['GLOBAL'] or ['EU', 'DE', 'FR'] or ['IN']
    operator: string;               // e.g. 'EPC / ECB TIPS & EBA RT1', 'NPCI', 'Federal Reserve'
    settlementModel: string;        // e.g. '24/7/365 Prefunded Instant RTGS (< 10s SLA)'
    rulebookVersion: string;        // e.g. 'EPC SCT Inst 2025/2026 IG + VoP'
    supportedArchetypes: FlowArchetype[];
    defaultCurrency?: string;       // Locks or defaults currency (e.g. 'EUR', 'INR', 'USD')
    accountIdLabel?: string;        // e.g. 'IBAN', 'ABA + Account', 'IFSC + VPA', 'ISPB + Pix Key'
    csmActorOverride?: {            // Replaces generic 'Clearing House' actor on SVG stage
        name: string;
        role: string;
        identifier: string;
    };
    /**
     * Optional format remapping when a rail uses a non-ISO 20022 format or distinct version:
     * e.g. { 'pain.001.001.09': 'upi.reqpay.1.0', 'pacs.008.001.08': 'upi.reqpay.credit.1.0' }
     * or { 'pain.001.001.09': 'nacha.ach.batch', 'pacs.008.001.08': 'nacha.ach.entry6' }
     */
    formatRemap?: Record<string, string>;
    /** Alternate historical or dual-view formats user can toggle on this rail (e.g. MT103 vs pacs.008) */
    alternateFormats?: Array<{ label: string; remap: Record<string, string> }>;
    includeBahOverride?: boolean;
    featuresBrought: RailFeatureHighlight[];
    messageChanges: RailMessageDeltaSummary[];
    schemaPatches?: Record<string, RailFieldPatch[]>; // Keyed by formatId
    /** Optional hook to localize actor names/BICs/IFSCs or prepend scheme hops (e.g. VoP / DICT) */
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
    name: string;                   // e.g. 'India', 'United States', 'Eurozone (SEPA)', 'Global / Cross-Border'
    flagEmoji: string;
    defaultCurrency: string;
    routingLabel: string;           // e.g. 'IFSC / VPA', 'ABA Routing', 'BIC / IBAN'
    sampleSender: { name: string; account: string; bic: string };
    sampleReceiver: { name: string; account: string; bic: string };
    /** Ordered auto-selection preference per FlowArchetype */
    defaultRailByArchetype: Partial<Record<FlowArchetype, string[]>>;
}