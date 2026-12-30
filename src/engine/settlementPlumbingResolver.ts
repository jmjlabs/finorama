import type { RailDefinition } from '../types/rails';
import type { ActorNode, MessageSchemaDef, ScenarioDefinition, TransactionHop, TransactionInputs } from '../types/simulator';

export interface HopPlumbingDetails {
  operationalDetail: string;
  settlementAccountWhere: string;
  howBanksActuallySettle: string;
  customerLedgerStatus: string;
  centralBankMoneyStatus: string;
  feeAndSchemeRuleLabel: string;
}

interface RailPlumbingProfile {
  settlementAccountWhere: string;
  howBanksActuallySettle: string;
  feeAndSchemeRuleLabel: string;
}

const PROFILES: Record<string, RailPlumbingProfile> = {
  IN_NPCI_UPI: {
    settlementAccountWhere: 'Each member bank holds an RTGS Settlement / Current Account at RBI (e-Kuber) with a Letter of Authority for NPCI net batches; sub-members settle via a Sponsor Bank’s RBI account.',
    howBanksActuallySettle: 'Instant customer credit with Deferred Net Settlement: NPCI nets obligations into Multilateral Net Settlement Batch (MNSB) files posted across 10 daily AUTH RTGS cycles (+ DC1/DC2 dispute cycles), guarded by collateralized Net Debit Caps (NDC).',
    feeAndSchemeRuleLabel: '₹0 Statutory P2P/P2M Fee · Deferred Net MNSB in RBI RTGS Accounts (10 cycles/day)',
  },
  IN_NPCI_UPI_AUTOPAY: {
    settlementAccountWhere: 'Each member bank holds an RTGS Settlement / Current Account at RBI (e-Kuber) with a Letter of Authority for NPCI net batches; sub-members settle via a Sponsor Bank’s RBI account.',
    howBanksActuallySettle: 'After one-time UMN consent and mandatory T-24h PDN alert, recurring debits post instantly to CBS and settle net via NPCI MNSB across 10 daily AUTH RTGS cycles backed by NDC collateral.',
    feeAndSchemeRuleLabel: '₹0 Retail Mandate Fee · T-24h PDN · RBI e-Kuber MNSB (≤₹15k / ₹1L No-PIN)',
  },
  IN_NPCI_IMPS: {
    settlementAccountWhere: 'Member banks’ RTGS Settlement / Current Accounts on RBI e-Kuber with Letter of Authority for NPCI net settlement; sub-members use a Sponsor Bank.',
    howBanksActuallySettle: 'Immediate P2A (IFSC+Acct) / P2P (MMID) beneficiary CBS credit backed by NPCI Net Debit Caps (NDC), settled later via NPCI MNSB files across scheduled RBI RTGS cycles.',
    feeAndSchemeRuleLabel: 'Instant 24×7 IMPS (up to ₹5L) · Deferred Net MNSB in RBI RTGS Accounts',
  },
  IN_RBI_NEFT: {
    settlementAccountWhere: 'Direct member reserve current accounts held at Reserve Bank of India (e-Kuber), coordinated by RBI’s NEFT Clearing Center over SFMS.',
    howBanksActuallySettle: '48 half-hourly Deferred Net Settlement (DNS) batches/day (00:30–24:00). Unlike UPI, NEFT settles banks at RBI FIRST (N04 MNSB batch) before the destination bank credits the recipient.',
    feeAndSchemeRuleLabel: '₹0 Online Retail Fee · 48 Half-Hourly DNS Batches (RBI e-Kuber)',
  },
  IN_RBI_RTGS: {
    settlementAccountWhere: 'Sending & receiving banks’ primary RTGS Reserve Accounts on RBI e-Kuber (backed by collateralized G-Sec Intraday Liquidity, IDL).',
    howBanksActuallySettle: 'Real-Time Gross Settlement (1-by-1, zero netting, ₹2L+ customer floor): RBI atomically debits Sender Bank’s reserve account and credits Receiver Bank’s reserve account before final release.',
    feeAndSchemeRuleLabel: 'Gross Final RTGS (₹2L+ Floor) · Atomic Debit/Credit on RBI e-Kuber',
  },
  IN_NPCI_NACH: {
    settlementAccountWhere: 'Member banks’ RBI RTGS Settlement Accounts (e-Kuber), cleared centrally by NPCI’s National Automated Clearing House.',
    howBanksActuallySettle: 'Bulk corporate credits and 20-char UMRN recurring debit pulls are netted per cycle and posted via NPCI MNSB files directly into banks’ RBI RTGS accounts.',
    feeAndSchemeRuleLabel: 'Scheduled Bulk / UMRN Clearing · NPCI MNSB in RBI RTGS Accounts',
  },
  IN_NPCI_RUPAY_NFS: {
    settlementAccountWhere: 'Issuer and Acquirer RTGS Settlement Accounts at RBI (e-Kuber), linked to NPCI’s RuPay & NFS switch.',
    howBanksActuallySettle: 'Card taps place an instant 0100 memo hold (₹0 RBI movement); completed POS captures and ATM withdrawals net out via NPCI MNSB cycles in RBI RTGS accounts.',
    feeAndSchemeRuleLabel: 'Domestic RuPay/NFS (INR) · Hold First → NPCI MNSB Net Settlement',
  },
  US_FEDNOW: {
    settlementAccountWhere: 'Participating banks’ Master Accounts directly at the Federal Reserve Banks.',
    howBanksActuallySettle: '24/7/365 real-time gross settlement (1-by-1, zero netting): Federal Reserve atomically debits Sender Bank and credits Receiver Bank master accounts within the 20s SLA.',
    feeAndSchemeRuleLabel: 'FedNow 24/7 Gross · SLEV (No Fee Slicing) · Fed Master Accounts',
  },
  US_FEDWIRE: {
    settlementAccountWhere: 'Banks’ wholesale Reserve Master Accounts at the Federal Reserve Bank of New York / Regional Feds.',
    howBanksActuallySettle: 'Irrevocable 1-by-1 Real-Time Gross Settlement across the 22-hour Fedwire business day with IMAD/OMAD accountability stamps.',
    feeAndSchemeRuleLabel: 'Wholesale Fedwire RTGS · Irrevocable Fed Master Account Finality',
  },
  US_TCH_RTP: {
    settlementAccountWhere: 'A single joint Prefunded Settlement Account held collectively by participating banks at the Federal Reserve Bank of New York.',
    howBanksActuallySettle: '24/7 instant balance shift between banks’ internal slices inside the prefunded NY Fed joint account — zero interbank credit lag.',
    feeAndSchemeRuleLabel: 'TCH RTP 24/7 ($10M Cap) · Prefunded NY Fed Joint Account',
  },
  US_NACHA_ACH: {
    settlementAccountWhere: 'ODFI & RDFI Master Accounts at the Federal Reserve Banks, cleared via FedACH or EPN.',
    howBanksActuallySettle: '94-char positional ASCII batch files are netted into scheduled Same-Day or T+1 multilateral settlement windows across Fed Master Accounts.',
    feeAndSchemeRuleLabel: 'Deferred Net ACH Batch (Same-Day / T+1) · FedACH / EPN Settlement',
  },
  EU_SEPA_SCT_INST: {
    settlementAccountWhere: 'ECB TIPS Dedicated Cash Accounts (DCA) in central-bank money, or EBA RT1 prefunded liquidity backed in Eurosystem T2.',
    howBanksActuallySettle: '24/7/365 instant gross settlement in under 10 seconds with mandatory EPC Verification of Payee (VoP) and SLEV full-EUR delivery.',
    feeAndSchemeRuleLabel: 'EUR SLEV (Full Amount) · ECB TIPS / RT1 Instant (<10s)',
  },
  EU_SEPA_SCT: {
    settlementAccountWhere: 'Eurosystem T2 central-bank accounts, cleared via EBA CLEARING STEP2.',
    howBanksActuallySettle: 'Deferred multilateral net settlement across scheduled Same-Day / T+1 STEP2 clearing cycles posted to Eurosystem T2.',
    feeAndSchemeRuleLabel: 'EUR SLEV · EBA STEP2 Deferred Net → Eurosystem T2',
  },
  EU_SEPA_DD_CORE: {
    settlementAccountWhere: 'Eurosystem T2 central-bank accounts, cleared via EBA STEP2 SDD.',
    howBanksActuallySettle: 'Scheduled batch direct debit pull settled net at T2; Core mandates grant consumers an unconditional 8-week MD06 refund right.',
    feeAndSchemeRuleLabel: 'SEPA DD Core · 8-Week MD06 Refund Right · STEP2 → T2 Net',
  },
  EU_SEPA_DD_B2B: {
    settlementAccountWhere: 'Eurosystem T2 central-bank accounts, cleared via EBA STEP2 SDD.',
    howBanksActuallySettle: 'Debtor bank pre-verifies lodged B2B mandate BEFORE debit; settled net at T2 with no unconditional 8-week refund.',
    feeAndSchemeRuleLabel: 'SEPA DD B2B · Pre-Verified Mandate (No Refund) · STEP2 → T2',
  },
  EU_TARGET_T2: {
    settlementAccountWhere: 'Eurosystem T2 RTGS Dedicated Cash Accounts (DCA) & CLM accounts at the European Central Bank.',
    howBanksActuallySettle: 'Real-time gross settlement directly in sovereign Euro central-bank reserves with zero credit risk.',
    feeAndSchemeRuleLabel: 'Eurosystem T2 RTGS · Gross Sovereign EUR Finality',
  },
  GB_FASTER_PAYMENTS: {
    settlementAccountWhere: 'Bank of England RTGS Settlement Accounts backed by segregated BoE RTGS Prefunding Accounts equal to each bank’s net debit cap.',
    howBanksActuallySettle: 'Instant customer credit backed by BoE prefunding; interbank obligations settle net across 3 multilateral cycles every business day.',
    feeAndSchemeRuleLabel: 'UK FPS (3 Net Cycles/Day) · Segregated BoE RTGS Prefunding',
  },
  GB_PAYUK_BACS: {
    settlementAccountWhere: 'Bank of England RTGS Settlement Accounts backed by segregated BoE RTGS Prefunding Accounts.',
    howBanksActuallySettle: '3-Working-Day cycle (Day 1 Input 22:30 → Day 2 Sorting → Day 3 09:30 once-daily BoE multilateral net settlement).',
    feeAndSchemeRuleLabel: 'UK Bacs STD18 (3-Day Cycle) · Day 3 09:30 BoE Net Settlement',
  },
  GB_BOE_CHAPS: {
    settlementAccountWhere: 'Direct Participants’ primary Bank of England RTGS Reserve / Settlement Accounts.',
    howBanksActuallySettle: 'Real-time gross settlement individually in central-bank GBP with Enhanced Data (Purp/Cd & LEI) rules.',
    feeAndSchemeRuleLabel: 'BoE CHAPS RTGS · Gross Sovereign GBP + Enhanced Data',
  },
  BR_BCB_PIX: {
    settlementAccountWhere: 'Each PSP’s dedicated Conta PI (Instant Payments Account) inside Banco Central do Brasil’s SPI ledger.',
    howBanksActuallySettle: '24/7/365 real-time gross settlement (~2–3s) in central-bank BRL with zero central-bank overdraft allowed.',
    feeAndSchemeRuleLabel: 'BCB Pix SPI (24/7 Gross) · Prefunded Conta PI (No Overdraft)',
  },
  BR_BCB_PIX_AUTOMATICO: {
    settlementAccountWhere: 'Each PSP’s dedicated Conta PI inside Banco Central do Brasil’s SPI ledger.',
    howBanksActuallySettle: 'Push-based recurrence: payer PSP locks pain.009/012 mandate + pain.013 E2EID schedule, then auto-pushes gross pacs.008 at due date (~3s).',
    feeAndSchemeRuleLabel: 'Pix Automático Push · Conta PI Gross Finality (pain.013 → pacs.008)',
  },
  GLOBAL_SWIFT_CBPR: {
    settlementAccountWhere: 'Commercial Correspondent Nostro / Vostro accounts held in the currency’s home country (e.g. USD books in New York bridged via Fedwire/CHIPS).',
    howBanksActuallySettle: 'SWIFT transmits signed ISO 20022/MT messages — NOT cash. Value settles by debiting/crediting Nostro/Vostro ledger balances (INDA/INGA) or via a separate pacs.009 COV leg (COVE).',
    feeAndSchemeRuleLabel: 'SWIFT CBPR+ Messaging · Commercial Nostro/Vostro Settlement',
  },
  GLOBAL_CARD_8583: {
    settlementAccountWhere: 'Card network settlement bank accounts & Acquirer/Issuer central-bank RTGS reserve accounts.',
    howBanksActuallySettle: '0100 auth places only a memo hold ($0 interbank cash moved). End-of-day 0220 / casr nets purchases minus Interchange & Scheme fees and settles via RTGS.',
    feeAndSchemeRuleLabel: 'Card Auth Hold → Net Scheme Settlement (Minus Interchange/Fees)',
  },
};

export function resolveHopPlumbingDetails(ctx: {
  scenario: ScenarioDefinition;
  rail: RailDefinition;
  actors: ActorNode[];
  hops: TransactionHop[];
  currentHopIndex: number;
  inputs: TransactionInputs;
  schema?: MessageSchemaDef;
}): HopPlumbingDetails {
  const { rail, hops, currentHopIndex, inputs, schema } = ctx;
  const idx = Math.min(Math.max(0, currentHopIndex), Math.max(0, hops.length - 1));
  const hop = hops[idx];
  const fmt = (hop?.formatId ?? '').toLowerCase();
  const ccy = inputs.currency || rail.defaultCurrency || 'USD';
  const amt = `${ccy} ${inputs.amount.toFixed(2)}`;
  const isFinal = idx >= hops.length - 1;

  const base: RailPlumbingProfile = PROFILES[rail.railId] ?? {
    settlementAccountWhere: 'Participating banks’ central-bank reserve accounts (CLRG) or commercial Nostro/Vostro accounts (INDA/INGA/COVE).',
    howBanksActuallySettle: 'ISO 20022 baseline separates customer instructions (pain) from interbank clearing & settlement (pacs) and account reporting (camt).',
    feeAndSchemeRuleLabel: 'ISO 20022 Baseline · CLRG Central Bank or Nostro/Vostro',
  };

  let operationalDetail = 'Banks verify message syntax, routing identifiers, account status, and available balance before forwarding the instruction across the trust boundary.';
  if (fmt.startsWith('pain.001') || (fmt.startsWith('upi.reqpay') && idx === 0)) {
    operationalDetail = 'Origin app authenticates the payer (device binding / PIN / SCA), validates payee details, and hands an authenticated payment order to the Sender’s Bank core banking ledger.';
  } else if (fmt === 'upi.ack.1.0' || fmt.startsWith('pain.002')) {
    operationalDetail = hop?.isException
      ? 'Gatekeeper bank rejects the order before any interbank clearing occurs (e.g. low funds AM04 or malformed instruction) — zero interbank liability created.'
      : 'Origin bank confirms it passed syntax, limit, and balance checks and accepted the order for interbank dispatch.';
  } else if (fmt.startsWith('pacs.008') || fmt === 'upi.reqpay.1.0' || fmt === 'imps.reqpay.1.0' || fmt === 'swift.mt103') {
    operationalDetail = 'Message crosses into the interbank highway with customer session metadata stripped. Routing IDs (BIC/IFSC/ABA/ISPB), fraud rules, and credit/debit caps are validated live.';
  } else if (fmt === 'sfms.ifn298.n06' || fmt === 'sfms.ifn298.n02') {
    operationalDetail = 'SFMS packs outward customer entries (up to 10 per N06 block) and queues them for the next half-hourly RBI NEFT Center net settlement window.';
  } else if (fmt === 'sfms.ifn298.n04') {
    operationalDetail = 'RBI NEFT Center executes the Deferred Net Settlement batch across member banks’ e-Kuber reserve accounts, unlocking beneficiary credit posting.';
  } else if (fmt === 'iso8583.0100' || fmt === 'iso8583.0110') {
    operationalDetail = 'Issuer checks EMV chip cryptogram (DE 55), PAN limits, and fraud score in ~200 ms, placing a memo hold on the cardholder’s balance without settling cash to the merchant.';
  } else if (fmt.startsWith('camt.054') || fmt === 'sfms.ifn298.n10' || fmt === 'upi.resppay.1.0') {
    operationalDetail = 'Crediting bank posts funds into the beneficiary’s commercial deposit account and emits real-time SMS/push confirmation back to customer apps.';
  } else if (fmt.startsWith('pacs.004') || fmt === 'sfms.ifn298.n07' || fmt === 'bacs.arudd.advice') {
    operationalDetail = 'Because the target account was closed/uncreditable after settlement, the receiving bank originates a reverse return message sending funds back to the originator.';
  } else if (schema?.syntax === 'FIXED_TEXT') {
    operationalDetail = 'Positional fixed-width records pass file-header checksums (SUN / Entry Hash / Julian date) and enter scheduled batch sorting ahead of central-bank net settlement.';
  }

  let customerLedgerStatus = `${amt} pending / reserved on Sender ledger`;
  let centralBankMoneyStatus = 'Pending interbank clearing hop';

  if (rail.railId.startsWith('IN_NPCI_')) {
    centralBankMoneyStatus = idx <= 1
      ? '₹0 accrued yet (customer/gateway edge)'
      : '₹0 moved at RBI yet — interbank IOU logged in NPCI Net Debit Cap for next RBI e-Kuber MNSB cycle';
    customerLedgerStatus = hop?.isException
      ? 'Declined / reversed — ₹0 net customer loss'
      : isFinal || fmt === 'upi.resppay.1.0'
      ? `Sender debited & Receiver credited ${amt} (CBS live)`
      : idx === 0
      ? `Sender balance checked / reserved (${amt})`
      : `Debit posted; Receiver crediting ${amt}`;
  } else if (rail.railId === 'IN_RBI_NEFT') {
    const settled = fmt === 'sfms.ifn298.n04' || fmt === 'sfms.ifn298.n10';
    centralBankMoneyStatus = settled
      ? 'Net batch settled irrevocably across RBI e-Kuber reserve accounts (N04)'
      : 'Queued in current 30-min RBI NEFT window (₹0 settled at e-Kuber yet)';
    customerLedgerStatus = settled ? `Receiver credited ${amt} after N04 batch finality` : `Sender debited ${amt}; Receiver waits for N04`;
  } else if (fmt === 'iso8583.0100' || fmt === 'iso8583.0110') {
    centralBankMoneyStatus = '$0 central-bank cash moved (authorization hold only)';
    customerLedgerStatus = `Cardholder memo hold -${amt} · Merchant settled cash: $0`;
  } else if (hop?.isException && (fmt.startsWith('pacs.002') || fmt.startsWith('pain.002') || fmt.startsWith('admi.002'))) {
    centralBankMoneyStatus = 'Zero central-bank reserve movement (rejected pre-settlement)';
    customerLedgerStatus = `Rejected cleanly — ${amt} remains intact at Sender`;
  } else if (fmt.startsWith('pacs.004') || fmt === 'sfms.ifn298.n07' || fmt === 'bacs.arudd.advice') {
    centralBankMoneyStatus = 'Reverse return leg moves reserves back to Sender Bank';
    customerLedgerStatus = `Funds returned (${amt}) to Sender after closed/invalid credit`;
  } else if (['IN_RBI_RTGS', 'US_FEDNOW', 'US_FEDWIRE', 'EU_TARGET_T2', 'GB_BOE_CHAPS', 'BR_BCB_PIX', 'BR_BCB_PIX_AUTOMATICO'].includes(rail.railId)) {
    centralBankMoneyStatus = isFinal || fmt.startsWith('pacs.008') || fmt.startsWith('pacs.002') || fmt.startsWith('camt.054')
      ? `Settled 1-by-1 in sovereign central-bank money (${ccy})`
      : 'Preparing gross central-bank reserve debit';
    customerLedgerStatus = isFinal ? `Irrevocably debited & credited ${amt}` : `Awaiting atomic RTGS finality for ${amt}`;
  } else if (rail.railId === 'GLOBAL_SWIFT_CBPR') {
    centralBankMoneyStatus = 'Moved on commercial Nostro/Vostro books (SWIFT sends messages only)';
    customerLedgerStatus = isFinal ? `Credited ${amt} (subject to FX / fee rule)` : `In-flight across correspondent chain (${amt})`;
  } else if (isFinal) {
    centralBankMoneyStatus = 'Obligation posted to scheduled central-bank settlement cycle';
    customerLedgerStatus = `Sender debited & Receiver credited ${amt}`;
  }

  return {
    operationalDetail,
    settlementAccountWhere: base.settlementAccountWhere,
    howBanksActuallySettle: base.howBanksActuallySettle,
    customerLedgerStatus,
    centralBankMoneyStatus,
    feeAndSchemeRuleLabel: base.feeAndSchemeRuleLabel,
  };
}
