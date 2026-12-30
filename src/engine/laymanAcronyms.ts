export interface AcronymEntry {
  key: string;
  syllables: Array<{ text: string; highlight?: boolean }>;
  plainTitle: string;
  oneLineHook: string;
  whoTalksToWhom: string;
  category: 'ISO Family' | 'Regional / Card' | 'Role / Settlement';
}

export const ACRONYM_DECODER_MAP: Record<string, AcronymEntry> = {
  pain: { key: 'pain', syllables: [{ text: 'PA', highlight: true }, { text: 'yments ' }, { text: 'IN', highlight: true }, { text: 'itiation' }], plainTitle: 'Customer Initiation', oneLineHook: 'Customer talking to their bank (not an error!)', whoTalksToWhom: 'Customer / ERP / App → Bank', category: 'ISO Family' },
  pacs: { key: 'pacs', syllables: [{ text: 'PA', highlight: true }, { text: 'yments ' }, { text: 'C', highlight: true }, { text: 'learing & ' }, { text: 'S', highlight: true }, { text: 'ettlement' }], plainTitle: 'Interbank Clearing & Settlement', oneLineHook: 'Bank moving money to another bank', whoTalksToWhom: 'Bank ↔ Clearing / Bank', category: 'ISO Family' },
  camt: { key: 'camt', syllables: [{ text: 'CA', highlight: true }, { text: 'sh ' }, { text: 'M', highlight: true }, { text: 'anagemen' }, { text: 'T', highlight: true }], plainTitle: 'Cash Management & Reporting', oneLineHook: 'Statements, balance alerts, liquidity & investigations', whoTalksToWhom: 'Bank ↔ Customer / Bank', category: 'ISO Family' },
  acmt: { key: 'acmt', syllables: [{ text: 'AC', highlight: true }, { text: 'count ' }, { text: 'M', highlight: true }, { text: 'anagemen' }, { text: 'T', highlight: true }], plainTitle: 'Account Management', oneLineHook: 'Checking payee names, switching & opening accounts', whoTalksToWhom: 'Bank ↔ Bank / Corporate', category: 'ISO Family' },
  remt: { key: 'remt', syllables: [{ text: 'REM', highlight: true }, { text: 'i' }, { text: 'T', highlight: true }, { text: 'tance' }], plainTitle: 'Standalone Remittance', oneLineHook: 'Detached stack of itemized B2B invoices', whoTalksToWhom: 'Payer → Payee (linked by ref)', category: 'ISO Family' },
  admi: { key: 'admi', syllables: [{ text: 'ADMI', highlight: true }, { text: 'nistration' }], plainTitle: 'Network Administration', oneLineHook: 'Technical network envelope, routing & syntax checks', whoTalksToWhom: 'CSM / Hub ↔ Participant Bank', category: 'ISO Family' },
  head: { key: 'head', syllables: [{ text: 'HEAD', highlight: true }, { text: 'er (BAH)' }], plainTitle: 'Business Application Header', oneLineHook: 'Routing cover sheet wrapping interbank ISO 20022 XML', whoTalksToWhom: 'Sending FI → Receiving FI', category: 'ISO Family' },
  casp: { key: 'casp', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'S', highlight: true }, { text: 'ale-to-' }, { text: 'P', highlight: true }, { text: 'OI' }], plainTitle: 'POS Cash Register ↔ Terminal', oneLineHook: 'Checkout till sending total to the card reader', whoTalksToWhom: 'Cash Register ↔ Card Terminal', category: 'ISO Family' },
  caaa: { key: 'caaa', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'A', highlight: true }, { text: 'cceptor-to-' }, { text: 'A', highlight: true }, { text: 'cquirer' }], plainTitle: 'Terminal ↔ Acquirer Auth', oneLineHook: 'Card terminal requesting merchant bank approval', whoTalksToWhom: 'POI Terminal ↔ Acquirer', category: 'ISO Family' },
  cain: { key: 'cain', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'IN', highlight: true }, { text: 'itiation' }], plainTitle: 'Issuer Card Initiation', oneLineHook: 'Modern ISO 20022 XML replacement for card ISO 8583', whoTalksToWhom: 'Acquirer ↔ Network ↔ Issuer', category: 'ISO Family' },
  catp: { key: 'catp', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'AT', highlight: true }, { text: 'M ' }, { text: 'P', highlight: true }, { text: 'ayment' }], plainTitle: 'ATM Transaction Protocol', oneLineHook: 'Cash withdrawal, deposit, and PIN change at ATM', whoTalksToWhom: 'ATM ↔ Switch / Host', category: 'ISO Family' },
  caam: { key: 'caam', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'A', highlight: true }, { text: 'TM ' }, { text: 'M', highlight: true }, { text: 'gmt' }], plainTitle: 'ATM Device Management', oneLineHook: 'Cassette cash counts, key load & ATM diagnostics', whoTalksToWhom: 'ATM ↔ Bank Operations', category: 'ISO Family' },
  catm: { key: 'catm', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'T', highlight: true }, { text: 'erminal ' }, { text: 'M', highlight: true }, { text: 'gmt' }], plainTitle: 'Terminal Management', oneLineHook: 'Remote config and software updates for POS readers', whoTalksToWhom: 'TMS ↔ Card Terminal', category: 'ISO Family' },
  casr: { key: 'casr', syllables: [{ text: 'CA', highlight: true }, { text: 'rd ' }, { text: 'S', highlight: true }, { text: 'ettlement ' }, { text: 'R', highlight: true }, { text: 'eport' }], plainTitle: 'Card Settlement Report', oneLineHook: 'Net scheme payout totals minus interchange & fees', whoTalksToWhom: 'Card Network → Acquirer', category: 'ISO Family' },
  blmt: { key: 'blmt', syllables: [{ text: 'B', highlight: true }, { text: 'ank ' }, { text: 'L', highlight: true }, { text: 'oan ' }, { text: 'M', highlight: true }, { text: 'gm' }, { text: 'T', highlight: true }], plainTitle: 'Commercial Bank Loans', oneLineHook: 'Syndicated loan drawdown, interest & rollover', whoTalksToWhom: 'Agent Bank ↔ Syndicate', category: 'ISO Family' },
  auth: { key: 'auth', syllables: [{ text: 'AUTH', highlight: true }, { text: 'orities' }], plainTitle: 'Regulatory & AML Reporting', oneLineHook: 'Central bank / regulator FX & AML account checks', whoTalksToWhom: 'Regulator ↔ Bank', category: 'ISO Family' },
  reda: { key: 'reda', syllables: [{ text: 'RE', highlight: true }, { text: 'ference ' }, { text: 'DA', highlight: true }, { text: 'ta' }], plainTitle: 'Routing Reference Directory', oneLineHook: 'Shared BIC, IBAN, and reachability phonebook sync', whoTalksToWhom: 'Directory Hub → Banks', category: 'ISO Family' },
  iso8583: { key: 'iso8583', syllables: [{ text: 'ISO 8583', highlight: true }, { text: ' (MTI + Bitmap)' }], plainTitle: 'Card & ATM Switch Bitmap', oneLineHook: 'Message Type Indicator + 64/128-bit field map for ultra-fast cards', whoTalksToWhom: 'POS / ATM ↔ Switch ↔ Issuer', category: 'Regional / Card' },
  sfms: { key: 'sfms', syllables: [{ text: 'IFN 298', highlight: true }, { text: ' (SFMS)' }], plainTitle: 'Indian SFMS NEFT Block Tags', oneLineHook: 'RBI Structured Financial Messaging System half-hourly NEFT tags', whoTalksToWhom: 'Origin Bank ↔ RBI NEFT ↔ Dest Bank', category: 'Regional / Card' },
  upi: { key: 'upi', syllables: [{ text: 'U', highlight: true }, { text: 'nified ' }, { text: 'P', highlight: true }, { text: 'ayments ' }, { text: 'I', highlight: true }, { text: 'nterface' }], plainTitle: 'NPCI UPI & UMN AutoPay', oneLineHook: 'India 24×7 custom XML using VPA aliases & 32-char UMN mandates', whoTalksToWhom: 'PSP App ↔ NPCI ↔ Issuer Bank', category: 'Regional / Card' },
  imps: { key: 'imps', syllables: [{ text: 'IMPS', highlight: true }, { text: ' / MMID' }], plainTitle: 'Immediate Payment Service', oneLineHook: 'India instant P2A (IFSC+Acct) & P2P (Mobile+7-digit MMID)', whoTalksToWhom: 'Remitter Bank ↔ NPCI ↔ Bene Bank', category: 'Regional / Card' },
  nach: { key: 'nach', syllables: [{ text: 'NACH', highlight: true }, { text: ' / UMRN' }], plainTitle: 'National Automated Clearing House', oneLineHook: 'Bulk salary/DBT credits & 20-char UMRN recurring EMI/SIP debits', whoTalksToWhom: 'Sponsor Bank ↔ NPCI ↔ Dest Bank', category: 'Regional / Card' },
  nacha: { key: 'nacha', syllables: [{ text: 'NACHA ACH', highlight: true }, { text: ' (94-char)' }], plainTitle: 'US NACHA Batch Record', oneLineHook: 'Positional 94-character ASCII file powering US payroll & debits', whoTalksToWhom: 'ODFI → FedACH/EPN → RDFI', category: 'Regional / Card' },
  bacs: { key: 'bacs', syllables: [{ text: 'STD18', highlight: true }, { text: ' / AUDDIS / ARUDD' }], plainTitle: 'UK Bacs 3-Day File Suite', oneLineHook: '100/106-char UK records: Day 1 Input → Day 2 Sort → Day 3 09:30', whoTalksToWhom: 'Service User → Bacs → Paying Bank', category: 'Regional / Card' },
  mt103: { key: 'mt103', syllables: [{ text: 'MT103', highlight: true }, { text: ' (FIN)' }], plainTitle: 'Legacy SWIFT Wire Format', oneLineHook: 'Classic colon-tag text format (:20:, :32A:, :71A:) retiring to CBPR+', whoTalksToWhom: 'Sending Bank → Correspondent → Bene Bank', category: 'Regional / Card' },
  dbtr: { key: 'dbtr', syllables: [{ text: 'Dbtr', highlight: true }, { text: ' (Debtor)' }], plainTitle: 'Payer / Sender', oneLineHook: 'Person or company whose account loses money', whoTalksToWhom: 'Originating Customer', category: 'Role / Settlement' },
  cdtr: { key: 'cdtr', syllables: [{ text: 'Cdtr', highlight: true }, { text: ' (Creditor)' }], plainTitle: 'Recipient / Payee', oneLineHook: 'Person or company receiving the money', whoTalksToWhom: 'Beneficiary Customer', category: 'Role / Settlement' },
  dbtragt: { key: 'dbtragt', syllables: [{ text: 'DbtrAgt', highlight: true }, { text: ' (Debtor Agent)' }], plainTitle: "Sender's Account-Holding Bank / PSP", oneLineHook: 'Licensed bank or EMI holding the debited balance (sponsor bank for BaaS)', whoTalksToWhom: 'Debits Dbtr & sends pacs.008', category: 'Role / Settlement' },
  cdtragt: { key: 'cdtragt', syllables: [{ text: 'CdtrAgt', highlight: true }, { text: ' (Creditor Agent)' }], plainTitle: "Receiver's Account-Holding Bank / PSP", oneLineHook: 'Bank or licensed PSP crediting the final beneficiary account', whoTalksToWhom: 'Credits Cdtr & fires camt.054', category: 'Role / Settlement' },
  instgagt: { key: 'instgagt', syllables: [{ text: 'InstgAgt', highlight: true }, { text: ' vs InstdAgt' }], plainTitle: 'Hop-by-Hop Relay Baton', oneLineHook: 'Changes at every correspondent hop, unlike frozen DbtrAgt origin', whoTalksToWhom: 'Previous Hop FI → Next Hop FI', category: 'Role / Settlement' },
  initgpty: { key: 'initgpty', syllables: [{ text: 'InitgPty', highlight: true }, { text: ' (Initiating Party)' }], plainTitle: 'The Button-Pusher', oneLineHook: 'Customer, ERP, UPI TPAP app, or Open Banking PISP sending instructions', whoTalksToWhom: 'App / ERP → DbtrAgt', category: 'Role / Settlement' },
  uetr: { key: 'uetr', syllables: [{ text: 'UETR', highlight: true }, { text: ' (UUID v4)' }], plainTitle: 'Universal End-to-End Ref', oneLineHook: 'FedEx-style tracking UUID immutable across every SWIFT hop', whoTalksToWhom: 'Origin → Intermediaries → Beneficiary', category: 'Role / Settlement' },
  sttlm: { key: 'sttlm', syllables: [{ text: 'CLRG / INDA / INGA / COVE', highlight: true }], plainTitle: 'Settlement Method GPS', oneLineHook: 'CLRG = central bank, INDA = debit Vostro, INGA = credit Nostro, COVE = pacs.009 COV', whoTalksToWhom: 'Interbank Settlement Leg', category: 'Role / Settlement' },
  nostro: { key: 'nostro', syllables: [{ text: 'Nostro', highlight: true }, { text: ' / Vostro / Loro' }], plainTitle: 'Same Account, Three Chairs', oneLineHook: 'Nostro = "ours" at foreign bank; Vostro = "yours" on their books; Loro = "theirs" to a 3rd bank', whoTalksToWhom: 'Origin Bank ↔ Correspondent ↔ 3rd Bank', category: 'Role / Settlement' },
};

export function decodeTerm(code: string): AcronymEntry {
  const lower = code.toLowerCase().trim();
  const keys = Object.keys(ACRONYM_DECODER_MAP);
  const exact = keys.find((k) => lower === k || lower.startsWith(`${k}.`) || lower.startsWith(`${k}:`) || lower.includes(k));
  if (exact) return ACRONYM_DECODER_MAP[exact];
  if (/\b0[1248]\d\d\b|1442|mti/.test(lower)) return ACRONYM_DECODER_MAP.iso8583;
  if (/std18|auddis|arudd|bacs/.test(lower)) return ACRONYM_DECODER_MAP.bacs;
  if (/ifn\s*298|n0[2467]|n10/.test(lower)) return ACRONYM_DECODER_MAP.sfms;
  if (/clrg|inda|inga|cove/.test(lower)) return ACRONYM_DECODER_MAP.sttlm;
  if (/vostro|loro|nostro/.test(lower)) return ACRONYM_DECODER_MAP.nostro;
  return ACRONYM_DECODER_MAP.pacs;
}

export const AGENT_VS_APP_CHEATSHEET = [
  { tag: 'InitgPty', title: 'Button-Pusher (App / ERP)', desc: 'Sends the order but holds NO customer funds (e.g. GPay TPAP, Open Banking PISP, SAP ERP).' },
  { tag: 'DbtrAgt', title: 'Origin Account Holder', desc: 'Actually debits the sender. Licensed bank, EMI/PI, or Sponsor Bank behind a BaaS fintech.' },
  { tag: 'InstgAgt', title: 'Relay Baton (Per Hop)', desc: 'Updates at every intermediary bank along a wire chain; DbtrAgt stays frozen as the original bank.' },
];
