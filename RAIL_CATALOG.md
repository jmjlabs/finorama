# FINORAMA — Master Country, Rail & Message Format Catalog

Referenced by `AGENTS.md`. Governs automatic `Country -> Rail -> Message Format` resolution, scheme feature callouts, and wire deltas.
- **Status Legend:** `[ ]` Pending · `[x]` Implemented in `src/rails/index.ts` & `src/schemas/`

---

## 1. Global Baselines (`country: 'GLOBAL'`)
- [x] **`GLOBAL_ISO20022`** | **Generic ISO 20022 Baseline**
  - *Archetypes:* All A2A, RTGS, eBAM, Lending, Regulatory (`I`, `III`, `IV`)
  - *Formats:* Base `pain.*`, `pacs.*`, `camt.*`, `acmt.*`, `remt.*`, `admi.*`
  - *Purpose:* Unconstrained global XSD view for learning raw ISO 20022 without regional locks.
- [x] **`GLOBAL_SWIFT_CBPR`** | **SWIFT CBPR+ (FINplus Cross-Border)**
  - *Archetypes:* `CROSS_BORDER_WIRE`, `HIGH_VALUE_RTGS`, `POST_PAYMENT_EXCEPTION`
  - *Formats:* `pacs.008.001.08`, `pacs.009.001.08`, `pacs.004.001.09`, `camt.053`/`054`/`056` + mandatory `head.001` BAH; includes alternate historical `swift.mt103` view.
  - *Features & Message Deltas:* Mandatory `UETR` UUIDv4; `ChrgBr` (`SHAR`/`DEBT`/`CRED`); hybrid postal addresses supported while unstructured address removal & `camt.110` mandate remain deferred to 2027.
- [x] **`GLOBAL_CARD_8583`** | **Global Card & ATM Network Switch (Visa / MC / EMV)**
  - *Archetypes:* `CARD_POS_ATM`, `CROSS_RAIL_BRIDGE`
  - *Formats:* `ISO 8583` (`0100`–`0810`) + alternate `ISO 20022 Card/ATM` (`casp`, `caaa`, `cain`, `catp`, `casr`)

## 2. Eurozone / SEPA (`country: 'EU'`)
- [x] **`EU_SEPA_SCT_INST`** | **SEPA Instant Credit Transfer (SCT Inst)**
  - *Archetypes:* `INSTANT_PUSH`, `REQUEST_TO_PAY`
  - *Operator & CSM:* EPC / ECB TIPS & EBA RT1 (24/7/365, seconds SLA)
  - *Formats:* EPC `pain.001.001.09`, `pacs.008.001.08`, `pacs.002.001.10`
  - *Features & Message Deltas:* Locks `EUR` & `ChrgBr=SLEV`; promotes `SvcLvl/Cd=SEPA` & `LclInstrm/Cd=INST`; integrates EPC Verification of Payee (`VoP` Match / Close Match / No Match).
- [x] **`EU_SEPA_SCT`** | **SEPA Credit Transfer (Standard Batch / Same-Day)**
  - *Archetypes:* `BATCH_ACH`
  - *Operator & CSM:* EPC / EBA CLEARING STEP2
  - *Formats:* EPC `pain.001.001.09`, `pacs.008.001.08`, `camt.053`
  - *Features & Message Deltas:* Locks `EUR` & `ChrgBr=SLEV`, `SvcLvl/Cd=SEPA` (omits `INST`), IBAN-only account identification.
- [x] **`EU_SEPA_DD_CORE`** & **`EU_SEPA_DD_B2B`** | **SEPA Direct Debit (Core Consumer vs. B2B)**
  - *Archetypes:* `DIRECT_DEBIT`
  - *Operator & CSM:* EPC / EBA STEP2 SDD
  - *Formats:* EPC `pain.008.001.08`, `pacs.003.001.08`, `pacs.007`
  - *Features & Message Deltas:* Promotes `LclInstrm/Cd` (`CORE` vs `B2B`), `SeqTp` (`OOFF`/`RCUR`), `MndtRltdInf`, and `AT-C002` Creditor Scheme ID; `CORE` enables 8-week `MD06` refund while `B2B` enforces pre-debit mandate verification and blocks unconditional refunds.
- [x] **`EU_TARGET_T2`** | **Eurosystem T2 (RTGS High-Value & CLM)**
  - *Archetypes:* `HIGH_VALUE_RTGS`, `TREASURY_EBAM_REG`
  - *Formats:* T2 `pacs.008`, `pacs.009`, `camt.050`/`051`, `camt.053`/`054` + `head.001`

## 3. United States (`country: 'US'`)
- [x] **`US_FEDNOW`** | **Federal Reserve FedNow Service**
  - *Archetypes:* `INSTANT_PUSH`, `REQUEST_TO_PAY`
  - *Formats:* FedNow ISO 20022 `pacs.008.001.08`, `pacs.002.001.10`, `pain.013.001.07`, `pacs.004` + `head.001`
  - *Features & Message Deltas:* Locks `USD`, 24/7/365 gross settlement via Federal Reserve master accounts, ABA 9-digit routing numbers (`USABA`), `SvcLvl/Cd=SDVA` / `INST` rules, 20-second round-trip timeout SLA.
- [x] **`US_TCH_RTP`** | **The Clearing House RTP Network**
  - *Archetypes:* `INSTANT_PUSH`, `REQUEST_TO_PAY`
  - *Formats:* TCH RTP ISO 20022 `pacs.008.001.08`, `pacs.002.001.10`, `pain.013.001.07` + `head.001`
  - *Features & Message Deltas:* Locks `USD` & `ChrgBr=SLEV`; private 24/7/365 joint-account instant network with $10M limit and native Request-for-Payment (`pain.013`).
- [x] **`US_FEDWIRE`** | **Fedwire Funds Service (High-Value RTGS)**
  - *Archetypes:* `HIGH_VALUE_RTGS`, `CROSS_BORDER_WIRE` (domestic USD leg)
  - *Formats:* Fedwire ISO 20022 `pacs.008.001.08`, `pacs.009.001.08`, `pacs.004` + `head.001`
  - *Features & Message Deltas:* Replaced legacy proprietary FAIM tags with ISO 20022 in July 2025; gross final settlement across 22-hour business day; `IMAD`/`OMAD` tracking references; hybrid address release scheduled Nov 2027.
- [x] **`US_NACHA_ACH`** | **US NACHA ACH (Batch & Same-Day ACH)**
  - *Archetypes:* `BATCH_ACH`, `DIRECT_DEBIT`
  - *Formats:* **`nacha.ach.file`** (`FIXED_TEXT` 94-character ASCII records: `1` File Header, `5` Batch Header with SEC `PPD`/`CCD`, `6` Entry Detail, `7` Addenda, `8` Batch Control, `9` File Control)
  - *Features & Message Deltas:* Complete syntax switch from XML to positional 94-byte ASCII lines; transaction codes (`22` checking credit, `27` checking debit), Entry Hash checksum, and 15-digit ODFI Trace Number.

## 4. India (`country: 'IN'`)
- [x] **`IN_NPCI_UPI`** | **NPCI Unified Payments Interface (UPI)**
  - *Archetypes:* `INSTANT_PUSH`, `REQUEST_TO_PAY`, `CROSS_RAIL_BRIDGE` (Credit-on-UPI & QR ATM)
  - *Formats:* **`upi.reqpay.1.0`**, **`upi.resppay.1.0`**, **`upi.ack.1.0`** (NPCI Custom XML over HTTPS)
  - *Features & Message Deltas:* Complete format switch from ISO 20022 to `<upi:ReqPay>` / `<upi:RespPay>`; introduces Virtual Payment Address (`addr="alice@okhdfc"`), 11-char `IFSC` + Account resolution, `<Device>` fingerprint tags, `<Creds>` encrypted MPIN block, and `<Txn type="PAY|COLLECT">`.
- [x] **`IN_NPCI_IMPS`** | **NPCI Immediate Payment Service (IMPS)**
  - *Archetypes:* `INSTANT_PUSH`, `POST_PAYMENT_EXCEPTION`
  - *Operator & Settlement:* NPCI · 24x7x365 instant P2A (IFSC + Account) / P2P (Mobile + MMID) transfer with scheduled RBI net settlement
  - *Formats:* **`imps.reqpay.1.0`**, **`imps.resppay.1.0`**, **`imps.reqchktxn.1.0`** (NPCI Common-Code XML) + alternate toggle **`Legacy IMPS ISO 8583 (Pre-July 2023 Sunset)`** (`iso8583.0200`/`0210`)
  - *Features & Message Deltas:* Supports `MMID`/`NBIN`/`RRN` routing and `VR` Verification Request auto-retry on 30s timeout; omits ISO 20022 `head.001` BAH.
- [x] **`IN_RBI_NEFT`** | **RBI National Electronic Funds Transfer (NEFT)**
  - *Archetypes:* `INSTANT_PUSH`, `BATCH_ACH`, `POST_PAYMENT_EXCEPTION`, `HIGH_VALUE_RTGS`
  - *Operator & Settlement:* Reserve Bank of India (SFMS) · 24x7x365 half-hourly Deferred Net Settlement (48 batches/day, no minimum amount, ₹0 online retail fee)
  - *Formats:* **`sfms.ifn298.n06`**, **`sfms.ifn298.n02`**, **`sfms.ifn298.n04`**, **`sfms.ifn298.n07`**, **`sfms.ifn298.n10`** (`SWIFT_MT` / SFMS `{A:...}{4:... -}` block tags)
  - *Features & Message Deltas:* `transformFlow` remaps transfers to `N06` outward -> `N02` inward credit list -> `N04` 30-min DNS settlement -> `N10` positive confirmation (or `N07` return within B+2 hours).
- [x] **`IN_NPCI_NACH`** | **NPCI NACH (Bulk Credit & E-Mandate Debit)**
  - *Archetypes:* `BATCH_ACH`, `DIRECT_DEBIT`
  - *Operator & Settlement:* NPCI · Scheduled bulk corporate salary/dividend credits & recurring EMI/SIP/utility pull debits
  - *Formats:* `pacs.008`, `pain.009`/`010`/`012`, `pacs.003` (`INR`)
  - *Features & Message Deltas:* Promotes 20-char `UMRN` (Unique Mandate Reference Number) & `SeqTp` on `pacs.003.001.08`.
- [x] **`IN_NPCI_RUPAY_NFS`** | **NPCI RuPay Card & National Financial Switch (NFS ATM)**
  - *Archetypes:* `CARD_POS_ATM`
  - *Operator & Settlement:* NPCI RuPay / NFS · Domestic `ISO 8583` POS/e-comm & interbank ATM switching
  - *Formats:* `iso8583.0100`, `iso8583.0200` (`INR`, `DE 49 = 356`, `DE 55` `qSPARC` EMV)
  - *Features & Message Deltas:* Locks `DE 49 = 356` (INR) and promotes `DE 55` `qSPARC` EMV/NCMC wallet tags.
- [x] **`IN_RBI_RTGS`** | **RBI Real Time Gross Settlement (India RTGS)**
  - *Archetypes:* `HIGH_VALUE_RTGS`, `INSTANT_PUSH`
  - *Formats:* RBI ISO 20022 `pacs.008`, `pacs.009`, `pacs.002`, `camt.054` (`INR`, `IFSC` member IDs, minimum ₹2,00,000 high-value floor note)

## 5. United Kingdom (`country: 'GB'`)
- [x] **`GB_BOE_CHAPS`** | **Bank of England CHAPS (High-Value RTGS)**
  - *Archetypes:* `HIGH_VALUE_RTGS`
  - *Formats:* BoE CHAPS ISO 20022 `pacs.008.001.08`, `pacs.009.001.08`, `pacs.004` + `head.001`
  - *Features & Message Deltas:* Locks `GBP` & 6-digit UK Sort Codes; promotes Enhanced Data `Purp/Cd` (Purpose Code) and `LEI` tags (mandatory on FI/property payments, expanding Purpose Codes in Nov 2027).
- [x] **`GB_FASTER_PAYMENTS`** | **Pay.UK Faster Payments Service (FPS)**
  - *Archetypes:* `INSTANT_PUSH`
  - *Formats:* UK `pacs.008` / FPS Clearing Profile + UK Confirmation of Payee (`acmt.023`/`024`)

## 6. Brazil (`country: 'BR'`)
- [x] **`BR_BCB_PIX`** | **Banco Central do Brasil Pix (SPI)**
  - *Archetypes:* `INSTANT_PUSH`, `REQUEST_TO_PAY`, `CROSS_RAIL_BRIDGE`
  - *Formats:* BCB SPI ISO 20022 `pacs.008`, `pacs.002`, `pacs.004` (`BRL`)
  - *Features & Message Deltas:* Locks `BRL`; uses 8-digit `ISPB` institution IDs instead of BICs in domestic clearing; settles in dedicated BCB specific-purpose accounts with no overdraft; includes Pix Key (`CPF`/`CNPJ`/phone/EVP) `DICT` lookup metadata.

---

## Adding a New Country, Rail, or Message Format — Template
```markdown
- [ ] **`XX_RAIL_ID`** | **Human Rail Name (`country: 'XX'`)**
  - *Archetypes:* `INSTANT_PUSH` | `BATCH_ACH` | `HIGH_VALUE_RTGS` | `DIRECT_DEBIT` ...
  - *Formats:* `format.id.1`, `format.id.2` (ISO 20022 overlay OR custom XML / FIXED_TEXT / JSON schema)
  - *Features & Message Deltas:* Currency/ID rules, operator CSM swap, promoted/forbidden fields, and special flow hops.
```