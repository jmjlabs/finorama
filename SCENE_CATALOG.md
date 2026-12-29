# FINORAMA — Master Scene Catalog

This file is the authoritative scenario registry referenced by `AGENTS.md`.
- **Status Legend:** `[ ]` Pending implementation · `[x]` Implemented & verified in `src/scenarios/index.ts`
- **Scope Filter:** Covers Account-to-Account (A2A), Card & ATM, Cross-Rail Bridges, Corporate eBAM, Central-Bank RTGS Liquidity, Commercial Lending, and Payment/AML Regulatory flows. Excludes securities/FX/derivatives trading, corporate actions, and trade finance.

---

## Pillar I: Core & Extended Account-to-Account (A2A) Payments (`pillar: 'I'`)

### Package 1 Anchor (01)
- [x] **01** | `01-instant-domestic-push` | **Instant Domestic Payment (Happy Path & Live Faults)**
  - *Default Chain:* `pain.001` -> `pain.002 (ACCP)` -> `pacs.008` -> `pacs.002 (ACCC)` -> `camt.054`
  - *Mutators:* `copCheck` toggle (prepends `acmt.023` -> `acmt.024`); `faultMode` select (`NONE`, `AM04` Debtor Bank `pain.002 RJCT`, `AC01` Clearing `pacs.002 RJCT`, `AC04` Post-Settlement `pacs.004` return)
  - *Aha Concept:* One payment crosses three trust boundaries (`pain` -> `pacs` -> `camt`) while holding vs. settling balances.

### Package 2 Core Everyday & Cross-Border A2A (02–10)
- [x] **02** | `02-corporate-batch-payroll` | **Scheduled Corporate Batch Payroll / Supplier Run**
  - *Default Chain:* `pain.001` (batched 3 payees, future `ReqdExctnDt`) -> `pain.002` -> 3x `pacs.008` -> `camt.052` (intraday) -> `camt.053` (EOD statement)
  - *Mutators:* `batchBooking` (`true` single debit lump vs `false` itemized ledger entries); `itemFault` (`NONE` vs `1_REJECTED` partial batch execution)
  - *Aha Concept:* One corporate customer file unbundles into separate interbank wires and reconciles on an EOD statement.
- [x] **03** | `03-serial-cross-border-wire` | **Cross-Border Serial Wire (Correspondent Hops, FX & Fee Slicing)**
  - *Default Chain:* `pain.001` -> `pacs.008` (Origin Bank -> US Correspondent -> Beneficiary Bank) -> `camt.054`
  - *Mutators:* `chargeBearer` (`SHAR` $25 shaved from `IntrBkSttlmAmt`, `DEBT`/`OUR` full principal delivered, `CRED`/`BEN` sender deducts); `fxEnabled` (`true` EUR->USD `XchgRate` vs `false` USD->USD)
  - *Aha Concept:* Why `$10,000` sent often lands as `$9,975` as Nostro/Vostro hops deduct handling fees along a serial chain.
- [x] **04** | `04-cover-cross-border-wire` | **Cross-Border Cover Wire (Direct Info Flight, Connecting Money Flight)**
  - *Default Chain:* `pain.001` -> Parallel `MAIN` direct `pacs.008` + `COVER` NY Correspondents `pacs.009 COV` (matched by `UETR`) -> `camt.054`
  - *Mutators:* `coverTiming` (`SYNC` immediate match vs `DELAYED_COVER` beneficiary bank holds credit awaiting NY USD liquidity arrival)
  - *Aha Concept:* Customer invoice details (`pacs.008`) and actual bank liquidity (`pacs.009 COV`) can travel across separate bank paths.
- [x] **05** | `05-request-to-pay` | **Request-to-Pay (Digital Bill Prompt -> Customer Instant Push)**
  - *Default Chain:* `pain.013` (Payee Bank -> Payer Bank) -> `pain.014 (ACCP)` -> `pacs.008` -> `pacs.002` -> `camt.054`
  - *Mutators:* `payerDecision` (`APPROVE`, `APPROVE_PARTIAL` edited bill amount, `DECLINE` `pain.014 RJCT` with zero money moved)
  - *Aha Concept:* A payment request travels backward with pre-filled invoice data before a standard push payment moves forward.
- [x] **06** | `06-recurring-direct-debit` | **Recurring Subscription / Utility Auto-Pay (Direct Debit)**
  - *Default Chain:* `pain.009` (E-Mandate) -> `pain.012` -> `pain.008` (Creditor pull init) -> `pacs.003` (Interbank pull) -> `camt.054`
  - *Mutators:* `mandateState` (`VALID`, `MD01_MISSING` rejected via `pacs.002`, `CUSTOMER_REFUND` triggers no-questions `pacs.007` reversal)
  - *Aha Concept:* Initiator and Debtor roles flip—the biller starts the message chain to pull funds from the payer's bank.
- [x] **07** | `07-pre-settlement-rejection` | **Pre-Settlement Gatekeeper Rejection (Hard Stop Before Money Moves)**
  - *Default Chain:* `pain.001` -> `pacs.008` -> `pacs.002 (RJCT)` -> `pain.002 (RJCT)`
  - *Mutators:* `rejectStage` (`DEBTOR_BANK_AM04` insufficient funds, `CLEARING_AC01` bad IBAN checksum, `SANCTIONS_RR04` regulatory block)
  - *Aha Concept:* When validation fails before settlement, only negative status messages fire backward—no reverse money transfer is needed.
- [x] **08** | `08-post-settlement-return` | **Post-Settlement Return / Bounce (Closed Account After Clearing)**
  - *Default Chain:* `pain.001` -> `pacs.008` -> `pacs.002 (ACSC)` -> `pacs.004` (Payment Return `AC04` Closed Account) -> `camt.054 (CRDT)`
  - *Mutators:* `returnReason` (`AC04` Closed Account, `MD07` Deceased Customer, `AG01` Transaction Forbidden); `deductReturnFee` toggle
  - *Aha Concept:* Once real money settles between banks, rejecting isn't enough—the receiving bank originates a reverse `pacs.004` transfer.
- [x] **09** | `09-fat-finger-recall` | **The "Fat-Finger" Duplicate Recall (Post-Settlement Cancellation)**
  - *Default Chain:* `pacs.008` (settled) -> `camt.055` (Customer cancel) -> `camt.056` (Interbank recall) -> `pacs.004` (Return) -> `camt.054`
  - *Mutators:* `beneficiaryConsent` (`APPROVED` returns funds via `pacs.004` vs `REFUSED` vendor keeps cash and bank replies `camt.029` negative resolution)
  - *Aha Concept:* Settled push payments are final—banks must ask the recipient's permission to claw money back.
- [x] **10** | `10-compliance-hold-trace` | **"Where Is My Wire?" Watchlist Hold & Payment Trace**
  - *Default Chain:* `pacs.008` (paused at Intermediary) -> `pacs.028` (Status inquiry) -> `camt.027` (Non-receipt claim) -> `pacs.008` (released) -> `camt.054`
  - *Mutators:* `screeningOutcome` (`FALSE_POSITIVE_RELEASED` after 18h vs `CONFIRMED_MATCH_FROZEN` `camt.029` compliance hold report)
  - *Aha Concept:* How banks trace an in-flight cross-border wire paused in an AML/sanctions screening queue.

### Package 3 Extended A2A Lifecycle (11–26)
- [x] **11** | `11-confirmation-of-payee` | **Pre-Payment Confirmation of Payee (Account Name Verification)**
  - *Default Chain:* `acmt.023` (Verification Request) -> `acmt.024` (Verification Report) -> `pain.001` -> `pacs.008`
  - *Mutators:* `matchResult` (`EXACT_MATCH` proceeds, `CLOSE_MATCH` shows corrected name + `acmt.022` routing update, `NO_MATCH` user aborts scam)
  - *Aha Concept:* Real-time pre-checks stop authorized push payment fraud before `pain.001` is ever submitted.
- [x] **12** | `12-treasury-pre-advice` | **Expected Incoming Wire Pre-Advice (Treasury Heads-Up)**
  - *Default Chain:* `camt.057` (Notification to Receive) -> `pacs.009` / `pacs.008` incoming wire -> `camt.054` matched receipt
  - *Mutators:* `dealStatus` (`WIRE_ARRIVES` matched cleanly vs `DEAL_CANCELLED` treasurer sends `camt.058` Notification to Receive Cancellation)
  - *Aha Concept:* Large corporate treasuries warn their receiving bank ahead of $50M inflows to manage intraday liquidity.
- [x] **13** | `13-standalone-b2b-remittance` | **200-Invoice B2B Payment (Detached Standalone Remittance)**
  - *Default Chain:* Parallel `pacs.008` (payment rail) + `remt.001` (200-invoice remittance payload) matched by `UETR` -> `camt.054`
  - *Mutators:* `remittanceDelivery` (`REMT_001_DIRECT` full structured XML vs `REMT_002_LOCATION` secure portal URI/email pointer)
  - *Aha Concept:* Massive B2B credit-note tables travel separately from narrow clearing rails and rejoin at the supplier's ERP via `UETR`.
- [x] **14** | `14-emandate-lifecycle` | **E-Mandate Amendment, Suspension, Copy & Cancellation**
  - *Default Chain:* `pain.010` (Mandate Amendment, new debtor IBAN) -> `pain.012` (Acceptance Report)
  - *Mutators:* `mandateAction` (`AMEND_PAIN010`, `SUSPEND_PAIN018`, `COPY_PAIN017`, `CANCEL_PAIN011`)
  - *Aha Concept:* How recurring billing authorizations update bank accounts or pause seasonally without breaking subscriptions.
- [x] **15** | `15-direct-debit-reversal` | **Direct Debit Reversal (Biller Double-Charge Correction)**
  - *Default Chain:* `pacs.003` (settled pull) -> `pain.007` (Customer Payment Reversal) -> `pacs.007` (FI-to-FI Reversal) -> `camt.054`
  - *Mutators:* `initiatedBy` (`BILLER_ERROR_PAIN007` utility pushes back accidental double-charge vs `PAYER_DISPUTE_PACS007` debtor bank claws back)
  - *Aha Concept:* Pull payments carry dedicated reversal schemas (`pain.007` / `pacs.007`) distinct from push-payment returns (`pacs.004`).
- [x] **16** | `16-rtp-expiry-cancellation` | **Request-to-Pay Merchant Cancellation & Expiry**
  - *Default Chain:* `pain.013` -> `camt.055` (Merchant cancels expired checkout) -> `camt.056` -> `camt.029` (Cancellation confirmed)
  - *Mutators:* `cancelOutcome` (`CANCELLED_IN_TIME` before customer pays vs `TOO_LATE_ALREADY_PAID` customer pushed `pacs.008`, replies `camt.029` rejected)
  - *Aha Concept:* Race conditions when an e-commerce cart expires just as a customer approves a payment prompt.
- [x] **17** | `17-bank-own-account-transfer` | **Bank-to-Bank Own-Account Treasury Transfer (`pacs.009 CORE`)**
  - *Default Chain:* `pacs.009 CORE` (Bank A -> RTGS / Correspondent -> Bank B) -> `pacs.002` -> `camt.054`
  - *Mutators:* `settlementSystem` (`CENTRAL_BANK_RTGS` vs `CORRESPONDENT_NOSTRO` funding sweep)
  - *Aha Concept:* Moving pure bank treasury money with zero retail debtor or creditor tags involved.
- [x] **18** | `18-interbank-fi-direct-debit` | **Interbank Margin or Settlement Pull (`pacs.010` FI Direct Debit)**
  - *Default Chain:* `pacs.010` (Clearing/Creditor FI -> Debtor FI Nostro Bank) -> `pacs.002` -> `camt.054`
  - *Mutators:* `nostroLiquidity` (`SUFFICIENT` instant debit vs `QUEUED_INSUFFICIENT` rejected `pacs.002 AM04`)
  - *Aha Concept:* How financial institutions pull authorized bilateral margin calls directly from another bank's Nostro account.
- [x] **19** | `19-clearing-multilateral-net` | **Clearing House Multilateral Net Batch Settlement (`pacs.029`)**
  - *Default Chain:* Domestic Clearing House nets 10,000 retail payments -> `pacs.029` (Multilateral Settlement Request to Central Bank) -> `pacs.002` -> `camt.053`
  - *Mutators:* `memberDefault` (`ALL_FUNDED` atomic batch settles vs `MEMBER_SHORTFALL` central bank rejects/recalculates batch)
  - *Aha Concept:* Instead of settling every $10 transfer at the central bank, clearing systems settle net winners vs. net losers at cutoff.
- [x] **20** | `20-central-bank-liquidity-sweep` | **Central Bank Reserve Top-Up into Instant-Payment Pool**
  - *Default Chain:* `camt.050` (Liquidity Credit Transfer: Main RTGS Account -> 24/7 Instant Sub-Account) -> `camt.054`
  - *Mutators:* `sweepDirection` (`TOP_UP_CAMT050` fund weekend instant pool vs `DRAIN_EXCESS_CAMT051` sweep excess reserves back to main RTGS)
  - *Aha Concept:* How banks pre-fund dedicated central-bank sub-accounts so instant payments keep clearing at 3 AM on Sunday.
- [x] **21** | `21-payment-details-amendment` | **In-Flight / Post-Settlement Payment Details Amendment**
  - *Default Chain:* `pacs.008` (typo in invoice ref) -> `camt.087` (Request to Modify Payment) -> `camt.029` (Modification Accepted)
  - *Mutators:* `schemaGeneration` (`LEGACY_CAMT087` vs `SR2026_CAMT110_111` unified CBPR+ investigation request/response)
  - *Aha Concept:* Fixing a wrong value date or invoice reference on an existing wire without bouncing the cash back and forth.
- [x] **22** | `22-unable-to-apply-investigation` | **"Unable to Apply" & Missing Beneficiary Info Investigation**
  - *Default Chain:* `pacs.008` (lands in suspense account) -> `camt.026` (Unable to Apply) -> `camt.028` (Additional Payment Info) -> `camt.029` -> `camt.054`
  - *Mutators:* `workflowVersion` (`CLASSIC_CAMT026_028` vs `CBPR_SR2026_CAMT110_111` unified framework)
  - *Aha Concept:* What happens when cash reaches a bank with an incomplete account name and sits in suspense until clarified.
- [x] **23** | `23-correspondent-fee-billing` | **Out-of-Band Correspondent `OUR` Fee Billing**
  - *Default Chain:* `pacs.008` (`ChrgBr=DEBT`, full $10,000 delivered) -> `camt.106` (Charges Payment Request) / `camt.105` -> `pacs.009` fee settlement
  - *Mutators:* `billingCycle` (`PER_WIRE_CAMT106` immediate correspondent fee claim vs `MONTHLY_STATEMENT_CAMT086` corporate bank services billing)
  - *Aha Concept:* Under `OUR` charges, the recipient gets 100% of the principal while banks settle the $25 handling fee behind the curtain.
- [x] **24** | `24-bank-draft-stop-cheque` | **Cross-Border Bank Draft Presentment & Urgent Stop-Cheque**
  - *Default Chain:* `camt.107` (Cheque Presentment Notification) -> `pacs.009` interbank cover settlement -> `camt.054`
  - *Mutators:* `chequeEvent` (`NORMAL_PRESENTMENT` clears cleanly vs `LOST_STOP_PAYMENT` fires `camt.108` Stop Request -> `camt.109` Stop Report)
  - *Aha Concept:* Even legacy paper bank drafts rely on modern ISO 20022 notifications for fraud verification and stop-payments.
- [x] **25** | `25-automated-account-switching` | **Automated Consumer Bank Account Switching Suite**
  - *Default Chain:* `acmt.027` (Info Request) -> `acmt.028` (Response with DD/standing orders) -> `acmt.030` (Redirection) -> `acmt.033` (Balance Transfer) -> `acmt.035` (Completed)
  - *Mutators:* `switchCondition` (`CLEAN_BALANCE_SWITCH` completes `acmt.035` vs `UNRESOLVED_OVERDRAFT` halts with `acmt.036` Switch Termination)
  - *Aha Concept:* Moving a customer's balance, direct debits, and incoming salary redirections automatically between rival banks.
- [x] **26** | `26-technical-gateway-reject` | **Technical XML Schema Rejection & Network Outage Alert**
  - *Default Chain:* Malformed `head.001` + `pacs.008` -> Network Gateway `admi.002` (Message Reject)
  - *Mutators:* `adminScenario` (`SCHEMA_REJECT_ADMI002`, `RECEIPT_ACK_ADMI007`, `RTGS_OUTAGE_ADMI004` system event broadcast, `CORRESPONDENCE_ADMI024`)
  - *Aha Concept:* Syntax or signature errors are dropped at the front gate (`admi.002`) before any banking business logic (`pacs.002`) runs.

---

## Pillar II: Card & ATM Lifecycle (`pillar: 'II'`)

### Package 1 Anchor (27)
- [x] **27** | `27-contactless-card-tap-clearing` | **Contactless POS Tap & End-of-Day Batch Clearing (Dual-Message)**
  - *Default Chain:* `casp.001` -> `caaa.001` -> `ISO 8583 0100` -> `0110 (DE39=00)` -> `caaa.002` -> Overnight `caad.001` / `ISO 8583 0220` capture
  - *Mutators:* `wireView` (`ISO8583_BITMAP` vs `ISO20022_CARD_XML` `cain.001/002/003`); `outcome` (`APPROVED_00`, `DECLINED_51` insufficient funds, `CASHIER_VOID_0400`)
  - *Aha Concept:* A card tap only places an instant hold (`0100/0110`); actual money capture happens hours later in clearing (`0220`).

### Package 4 Card, POS, Switch & ATM Operations (28–40)
- [x] **28** | `28-hotel-preauth-incremental` | **Hotel Check-In Pre-Auth, Room-Service Incremental Hold & Folio Capture**
  - *Default Chain:* `ISO 8583 0100` ($300 hold) -> `0100` (+$100 incremental) -> `0220` ($365 final capture) + `cain.025/026` itemized folio addendum
  - *Mutators:* `finalBill` (`UNDER_HOLD_365` releases excess $35 hold vs `NO_SHOW_PENALTY` 1-night capture); `wireView` (`ISO8583` vs `ISO20022`)
  - *Aha Concept:* How hotels and gas pumps adjust card holds mid-stay without swiping your card twice.
- [x] **29** | `29-single-message-pin-debit` | **Single-Message PIN Debit Purchase (`0200/0210`)**
  - *Default Chain:* `caaa.001` (with encrypted PIN block `DE 52`) -> `ISO 8583 0200` / `cain.003` -> `0210` / `cain.004` immediate debit settlement
  - *Mutators:* `pinCheck` (`VALID_PIN_00` immediate ledger debit vs `WRONG_PIN_55` declined at issuer HSM)
  - *Aha Concept:* Unlike dual-message credit cards, single-message PIN debit authorizes and debits your checking account in one shot.
- [x] **30** | `30-network-stip-stand-in` | **Network Stand-In Processing (STIP) During Issuer Bank Outage**
  - *Default Chain:* `ISO 8583 0100` -> Card Scheme detects Issuer timeout -> Scheme replies `0110` approval -> Queues `0120` Auth Advice -> Issuer `0130` ack
  - *Mutators:* `purchaseSize` (`UNDER_STIP_LIMIT_35` network approves on bank's behalf vs `HIGH_VALUE_2500` exceeds STIP floor, replies `0110` `DE39=91` Issuer Inoperative)
  - *Aha Concept:* Why your $35 coffee tap still approves in 200 ms even when your bank's mainframe briefly reboots.
- [x] **31** | `31-timeout-auto-reversal-void` | **Cellular Timeout Auto-Reversal & Cashier Void (`0400/0420`)**
  - *Default Chain:* `ISO 8583 0100` (Issuer holds $80, response lost over cellular drop) -> POS fires `caaa.005` -> Acquirer fires `ISO 8583 0420` / `cain.005` -> `0430` / `cain.006` releases hold
  - *Mutators:* `reversalTrigger` (`NETWORK_TIMEOUT_0420` automatic terminal recovery vs `CUSTOMER_CHANGE_MIND_0400` interactive cashier void)
  - *Aha Concept:* How card switches automatically undo orphan holds when a wireless terminal drops connection mid-tap.
- [x] **32** | `32-post-settlement-card-refund` | **Post-Settlement Retail Card Refund (Jacket Return 4 Days Later)**
  - *Default Chain:* `casp.001` (Refund) -> `caaa.001` -> `ISO 8583 0200/0220` (`DE 3 = 200000` Credit Refund) / `cain.003` -> Issuer credits cardholder balance
  - *Mutators:* `refundSpeed` (`BATCH_0220_REFUND` 2-day statement credit vs `ONLINE_0200_REFUND` real-time refund authorization)
  - *Aha Concept:* Once a card batch settles, a void (`0400`) is no longer valid—the merchant sends a credit processing code (`20xxxx`) instead.
- [x] **33** | `33-card-dispute-chargeback-fraud` | **Card Dispute, Receipt Retrieval, Chargeback & Fraud Disposition**
  - *Default Chain:* `cain.014/015` (Retrieval Request/Fulfilment) -> `cain.027` / `ISO 8583 1442` (Chargeback) -> `cafc.001/002` (Dispute Fee) -> `cafr.001/002` (Fraud Report)
  - *Mutators:* `merchantDefense` (`NO_EVIDENCE_ACCEPT` issuer wins chargeback vs `COMPELLED_3DS_PROOF_CAIN028` merchant represents and reverses chargeback)
  - *Aha Concept:* The structured multi-week tug-of-war behind clicking "Report Unrecognized Charge" in a card app.
- [x] **34** | `34-stolen-card-hotlist-updater` | **Stolen Card Hotlist & Subscription Token Account Updater**
  - *Default Chain:* Card reported lost -> `ISO 8583 0302/0312` / `cafm.001/002` (File Action) updates network exception list & vault token mapping
  - *Mutators:* `fileActionType` (`VIP_STOP_HOTLIST` blocks physical PAN offline/online vs `ACCOUNT_UPDATER_TOKEN` rotates replacement card to streaming merchants)
  - *Aha Concept:* Blocking a stolen physical card at global switches while seamlessly keeping legitimate tokenized subscriptions alive.
- [x] **35** | `35-atm-cash-withdrawal-jam` | **ATM Cash Withdrawal — Happy Dispense vs. Shutter Bill-Jam Reversal**
  - *Default Chain:* `catp.001` -> `ISO 8583 0200` ($100) -> `0210` (`catp.002`) -> Rollers dispense 5x$20 -> `0220` / `catp.003` completion advice
  - *Mutators:* `dispenserHardware` (`CLEAN_5_NOTES` full $100 debit vs `SHUTTER_JAM_4_NOTES` 1 bill jams, ATM fires `0420` partial reversal with `DE 95 = $80` + `catp.005`, restoring $20 live!)
  - *Aha Concept:* Physical ATM optical sensors talk directly to financial reversal messages (`DE 95`) so a stuck $20 bill isn't stolen from your balance.
- [x] **36** | `36-atm-inquiry-pin-smart-deposit` | **ATM Live Balance Inquiry, PIN Change & Smart Banknote Deposit**
  - *Default Chain:* `catp.006/007` (Balance Inquiry) -> `catp.010/011` + `ISO 8583 0200` (`DE 3 = 21xxxx` Smart Cash Deposit) -> Instant ledger credit
  - *Mutators:* `atmService` (`SMART_CASH_DEPOSIT` optical note validator credit, `BALANCE_INQUIRY_CATP006`, `PIN_CHANGE_HSM` `catp.012/013`)
  - *Aha Concept:* How envelope-free ATMs validate banknotes and post immediate account credits or HSM-encrypted PIN updates.
- [x] **37** | `37-atm-cassette-balancing-diag` | **Armored-Car ATM Cassette Replenishment, Balancing & Out-of-Service Alert**
  - *Default Chain:* Crew opens safe (`caam.001/002` Out-of-Service) -> `caam.009/010` (Cash Cassette Reconciliation) -> `caam.003/004` (Working Key Download) -> Back In-Service
  - *Mutators:* `diagnosticState` (`CLEAN_REPLENISHMENT` counts match vs `CASH_OVER_SHORT_CAAM011` physical bill discrepancy exception alert)
  - *Aha Concept:* ATMs run their own ISO 20022 operational nervous system (`caam`) for physical cash audits, keys, and hardware health.
- [x] **38** | `38-pos-terminal-config-cert-sync` | **2:00 AM POS Terminal Fleet Onboarding, EMV Table & Certificate Sync**
  - *Default Chain:* `catm.001` (Status Report) -> `catm.003` (Management Plan) -> `catm.002` (EMV/Contactless Limit Dataset) -> `catm.007/008` (TLS/PKI Cert Renewal)
  - *Mutators:* `certStatus` (`RENEWED_CLEAN` vs `EXPIRED_QUARANTINE` terminal locked from accepting taps until re-provisioned)
  - *Aha Concept:* How millions of countertop card readers update contactless floor limits and cryptographic keys overnight.
- [x] **39** | `39-switch-heartbeat-key-rotation` | **Card Switch 30-Second Echo Heartbeat, Sign-On & PIN-Key Exchange**
  - *Default Chain:* `ISO 8583 0800` (`DE 70 = 001` Sign-On) -> `0810` -> `0800/0810` (`DE 70 = 301` Echo Test) -> `canm.001/002` (`DE 70 = 161` Working ZPK Key Rotation) -> `0500/0510` Cutover Recon
  - *Mutators:* `networkEvent` (`KEY_ROTATION_ZPK` live PIN encryption key swap vs `ECHO_TIMEOUT_FAILOVER` switch routes to backup Stand-In line)
  - *Aha Concept:* Before any customer swipe can travel, bank switches maintain persistent `0800` heartbeats and rotate cryptographic PIN keys.
- [x] **40** | `40-scheme-interchange-net-report` | **Card Network End-of-Day Interchange & Net Settlement Report**
  - *Default Chain:* Scheme aggregates daily `0220` batches & refunds -> `casr.001/002` (Settlement Reporting with Interchange & Scheme Fees) -> Net position ready for RTGS
  - *Mutators:* `bankRole` (`NET_RECEIVER_ACQUIRER` merchant bank owed net funds minus scheme fee vs `NET_PAYER_ISSUER` cardholder bank owes net spend minus interchange earned)
  - *Aha Concept:* Breaking down where a $100 swipe actually goes (e.g., $98.10 merchant acquirer, $1.75 issuer interchange, $0.15 scheme fee).

---

## Pillar III: Cross-Rail & Multi-Protocol Bridges (`pillar: 'III'`)

### Package 5 Cross-Rail Bridges (41–48)
- [x] **41** | `41-instant-wallet-oct-cashout` | **Instant Gig-Driver Cash-Out (A2A Treasury -> Visa Direct / MC Send Card OCT)**
  - *Default Chain:* Platform `pain.001` -> Acquirer translates to `ISO 8583 0200 OCT` (`DE 3 = 260000`) / `cain.003` -> Driver Issuer credits bank account -> `camt.054`
  - *Mutators:* `payoutRail` (`CARD_OCT_FAST` instant 30-sec debit card push vs `CARD_EXPIRED_54` fallback to standard A2A `pacs.008`)
  - *Aha Concept:* Pushing money *backward* over debit card rails (`OCT`) to land cash in a checking account within seconds.
- [x] **42** | `42-card-funded-aft-bank-push` | **Card-Funded P2P Bank Transfer (Card Pull `AFT` -> Instant A2A `pacs.008` Push)**
  - *Default Chain:* Sender card pulled via `ISO 8583 0200 AFT` (`DE 3 = 560000`) -> PSP Bank originates ISO 20022 `pacs.008` -> Recipient Bank `pacs.002` -> `camt.054`
  - *Mutators:* `failureLeg` (`HAPPY_BRIDGE`, `AFT_DECLINED_51` stops before A2A leg, `A2A_BOUNCE_AC04` triggers `pacs.004` + automatic card `0420/20xxxx` refund)
  - *Aha Concept:* Watching `ISO 8583 DE 4` and `DE 37` translate mid-flight into `pacs.008 IntrBkSttlmAmt` and `EndToEndId`.
- [x] **43** | `43-merchant-card-batch-payout` | **How a Bakery Gets Paid From Card Taps (Card Batch -> RTGS -> Bank Deposit)**
  - *Default Chain:* `ISO 8583 0220` batch -> Scheme `casr.001` -> Central Bank `pacs.009` (Issuer -> Acquirer) -> Acquirer `pain.001` (net of 2.2% MDR) -> `pacs.008` -> Bakery `camt.053`
  - *Mutators:* `pricingModel` (`BLENDED_2_2_PCT` flat merchant discount deduction vs `INTERCHANGE_PLUS` itemized fee breakdown in `camt.053`)
  - *Aha Concept:* Connecting the missing link between a shopper tapping plastic on Tuesday and real cash landing in the shop's bank on Wednesday.
- [x] **44** | `44-credit-on-qr-instant-switch` | **Credit Card Linked to an Instant QR Rail (e.g., Credit-on-UPI / QR-to-Card Switch)**
  - *Default Chain:* Mobile App scans A2A QR (`pain.001`/`pacs.008` wrapper) -> Instant Switch translates to `ISO 8583 0100/0110` credit issuer hold -> Settles Merchant Bank via `pacs.008` -> `camt.054`
  - *Mutators:* `fundingSource` (`LINKED_CREDIT_CARD` bridges through ISO 8583 credit line vs `CHECKING_ACCOUNT` pure A2A `pacs.008`)
  - *Aha Concept:* How modern instant-payment QR switches let shoppers spend from a credit card bitmap engine while merchants receive standard A2A transfers.
- [x] **45** | `45-cardless-qr-atm-withdrawal` | **Cardless QR Cash Withdrawal at an ATM (Instant A2A Push -> Physical Cash)**
  - *Default Chain:* ATM displays dynamic QR -> Phone App `pain.013/014` -> `pacs.008` (Payer Bank -> ATM Operator Bank) -> `pacs.002 (ACCC)` -> Host fires `catp.002` dispense -> `catp.003`
  - *Mutators:* `withdrawalResult` (`DISPENSED_CLEAN` vs `SHUTTER_TIMEOUT_AUTO_RETURN` uncollected cash retracted into purge bin, triggers instant `pacs.004` return!)
  - *Aha Concept:* Using an instant bank-to-bank `pacs.008` settlement confirmation to unlock physical ATM cash rollers with zero plastic card.
- [x] **46** | `46-cross-border-instant-fx-hub` | **Cross-Border Instant Hub (Domestic Instant In -> FX Pool -> Domestic Instant Out)**
  - *Default Chain:* Country A `pacs.008` (EUR) -> Bilateral FX Liquidity Hub (`pacs.009` pool rebalance at live FX rate) -> Country B `pacs.008` (SGD/INR) -> `camt.054` in 6 seconds
  - *Mutators:* `liquidityPool` (`POOL_AVAILABLE` 6-sec cross-border instant delivery vs `FX_SLIPPAGE_EXCEEDED` quote expired, auto-returns via `pacs.004`)
  - *Aha Concept:* Interlinking two domestic instant systems (Nexus / UPI-PayNow model) without slow multi-day serial correspondent chains.
- [x] **47** | `47-open-banking-pay-by-bank` | **Open Banking "Pay-by-Bank" E-Commerce Checkout (REST JSON -> ISO 20022 -> Webhook)**
  - *Default Chain:* TPP `POST /domestic-payments (JSON)` -> OAuth Consent -> Bank `pain.001` -> `pacs.008` -> `pacs.002` -> `camt.054` -> `Merchant Webhook JSON (payment.settled)`
  - *Mutators:* `consentFlow` (`BIOMETRIC_APPROVED` instant ship webhook vs `USER_ABANDONED_CONSENT` OAuth `403` webhook, zero ISO messages fired)
  - *Aha Concept:* Tracing an e-commerce checkout from developer REST JSON down into interbank ISO 20022 XML and back out to a store webhook.
- [x] **48** | `48-cheque-image-truncation-a2a` | **Mobile / ATM Paper Cheque Deposit -> Image Truncation -> ISO 20022 Settlement**
  - *Default Chain:* Camera/ATM capture (`catp.010`) -> `camt.107` (Digital Cheque Image Presentment) -> Central Clearing `pacs.009` -> `camt.053` funds availability release
  - *Mutators:* `chequeValidity` (`CLEARED_T_PLUS_1` hold flips to settled vs `BOUNCED_NSF_RETURN` drawee dishonors cheque, reverses provisional credit)
  - *Aha Concept:* Paper cheques stop traveling physically at the first scanner, turning into image metadata settled over ISO 20022 rails.

---

## Pillar IV: Corporate eBAM, RTGS Plumbing, Lending & Regulatory (`pillar: 'IV'`)

### Package 6 Banking Operations & Regulatory (49–60)
- [x] **49** | `49-corporate-ebam-account-open` | **Digital Corporate Bank Account Opening & KYC Exchange (eBAM)**
  - *Default Chain:* `acmt.007` (Account Opening Request) -> `acmt.010` (Additional Info/KYC Request) -> `acmt.008` (Amendment/Docs) -> `acmt.014` (Account Assigned & Active)
  - *Mutators:* `kycReview` (`DOCS_COMPLETE_APPROVED` issues new IBAN via `acmt.014` vs `UBO_MISSING_REJECTED` `acmt.011` rejection)
  - *Aha Concept:* Multinationals open and configure treasury bank accounts straight from ERP software via `acmt` XML rather than wet-ink PDFs.
- [x] **50** | `50-ebam-signatory-mandate-maint` | **Corporate Signatory & Dual-Approval Wire Limit Maintenance (eBAM)**
  - *Default Chain:* `acmt.015` (Account Excluded/Signatory Mandate Maintenance) -> Bank validates board resolution -> `acmt.014` / `acmt.006` Confirmation
  - *Mutators:* `approvalRule` (`DUAL_SIGNATORY_OVER_100K` requires 2 keys on `pain.001` vs `REVOKE_DEPARTED_CFO` immediate key revocation)
  - *Aha Concept:* Digitally updating which corporate officers are authorized to sign wires above specific currency thresholds.
- [x] **51** | `51-ebam-account-closure-query` | **Corporate Project Account Closure & Active Account Directory Poll**
  - *Default Chain:* `acmt.025/026` / `acmt.005` (Account Report Request) -> `acmt.019` (Account Closing Request, sweep residual cash) -> `acmt.020/021` Closure Confirmed
  - *Mutators:* `residualBalance` (`SWEEP_TO_MASTER` auto-transfers remaining $4,200 and closes vs `PENDING_DIRECT_DEBITS` blocks closure)
  - *Aha Concept:* Auditing all open bank accounts across subsidiaries and cleanly decommissioning dormant accounts.
- [x] **52** | `52-intraday-balance-statement-pull` | **On-Demand Real-Time Balance Poll & Treasury Statement Pull**
  - *Default Chain:* ERP/Treasury `camt.060` (Account Reporting Request) / `camt.003` (Get Account) -> Bank responds `camt.052` / `camt.004` (Return Account live balances)
  - *Mutators:* `queryTarget` (`CORPORATE_BANK_CAMT060` pulls live `camt.052` vs `CENTRAL_BANK_RTGS_CAMT003` polls sovereign reserve position `camt.004`)
  - *Aha Concept:* Pulling live balances on demand rather than waiting for push alerts or midnight statements.
- [x] **53** | `53-rtgs-queue-reorder-backup` | **Central-Bank RTGS Queue Reordering, Cancellation & Contingency Payment**
  - *Default Chain:* Outgoing wires queued for liquidity -> `camt.005/006` (Get/Return Transaction Queue) -> `camt.007` (Modify Priority to URGENT) -> `camt.025` (Receipt) -> Wire settles first
  - *Mutators:* `treasurerAction` (`PROMOTE_PRIORITY_CAMT007`, `CANCEL_QUEUED_CAMT008`, `CONTINGENCY_BACKUP_CAMT023` emergency injection)
  - *Aha Concept:* When a bank's outgoing wires gridlock waiting for incoming cash, treasurers reach into the central-bank queue to promote critical payments.
- [x] **54** | `54-bilateral-credit-limit-cap` | **Counterparty Risk & Bilateral Intraday Credit Limit Management**
  - *Default Chain:* `camt.009/010` (Query Limit) -> `camt.011` / `camt.101` (Modify/Create Limit Cap to $25M) -> `camt.012` / `camt.025` Ack -> Outgoing wire checked against cap
  - *Mutators:* `exposureTest` (`WITHIN_CAP` wire clears instantly vs `BREACHES_25M_CAP` central bank pauses wire to cap bilateral default exposure)
  - *Aha Concept:* How banks set automated circuit-breaker caps on intraday exposure to another institution.
- [x] **55** | `55-intraday-liquidity-earmarking` | **Intraday Central-Bank Reserve Earmarking / Liquidity Reservation**
  - *Default Chain:* `camt.048` / `camt.103` (Create/Modify Reservation: earmark $50M for 4 PM CLS/Clearing cutoff) -> `camt.046/047` (Get/Return Reservation)
  - *Mutators:* `routineWireAttempt` (`RESPECTS_EARMARK` routine customer wire queues instead of spending protected $50M vs `RELEASE_RESERVATION_CAMT049`)
  - *Aha Concept:* Ring-fencing central-bank cash so routine morning customer wires don't starve mandatory afternoon clearing-house obligations.
- [x] **56** | `56-standing-liquidity-sweep-orders` | **Automated Morning/Evening Standing Liquidity Sweep Orders**
  - *Default Chain:* `camt.071` / `camt.102` / `camt.024` (Modify Standing Order) -> `camt.069/070` (Get/Return Standing Order) -> Auto-fires `camt.050` at 07:00 daily
  - *Mutators:* `scheduleWindow` (`MORNING_AUTO_FUND` 07:00 RTGS -> Instant Pool vs `EOD_OVERNIGHT_SWEEP` 18:00 sweeps idle cash back for central-bank interest)
  - *Aha Concept:* "Set-and-forget" central-bank standing instructions that move hundreds of millions on autopilot at market open and close.
- [x] **57** | `57-backoffice-case-dup-debit-auth` | **Back-Office Case Assignment, Lost Message Duplicate & Debit Authorization**
  - *Default Chain:* `camt.030` (Notification of Case Assignment) -> `camt.033/034` (Request/Return Duplicate of original message) -> `camt.037` (Debit Authorization Request) -> `camt.036` (Response)
  - *Mutators:* `opsAction` (`DEBIT_AUTH_APPROVED_CAMT036` formal consent to reverse misdirected credit vs `REQUEST_LOST_DUPLICATE_CAMT033`)
  - *Aha Concept:* The operational plumbing correspondent back-offices use to route investigation tickets and retrieve archival wire duplicates.
- [x] **58** | `58-bic-directory-holiday-cutoff` | **Participant BIC Routing Directory & Holiday/Cutoff Calendar Sync**
  - *Default Chain:* `camt.013/014` (Get/Return Member) + `reda.014/066` (Party/Routing Directory Update) + `camt.018/019` / `camt.104` (Business Day & Settlement Cutoff Window Info)
  - *Mutators:* `calendarEvent` (`NEW_BANK_ONBOARDED` live BIC added to routing table vs `TARGET_HOLIDAY_EXTENSION` cutoff pushed 90 min due to incident)
  - *Aha Concept:* How banks keep routing tables, reachable BICs, and central-bank closing bells synchronized across thousands of members.
- [x] **59** | `59-commercial-loan-drawdown-roll` | **Commercial Revolving Loan Drawdown, Interest Servicing & Rollover (`blmt`)**
  - *Default Chain:* Corporate `blmt` (Loan Drawdown Request) -> Agent Bank `blmt` Confirmation -> `pacs.009` / `pacs.008` cash disbursement -> `camt.054` -> Scheduled `blmt` rollover notice
  - *Mutators:* `loanLifecycleEvent` (`INITIAL_DRAWDOWN` principal disbursed to borrower vs `MATURITY_ROLLOVER_INTEREST` borrower pays interest via `pain.001`, principal rolls 90 days)
  - *Aha Concept:* Coordinating structured commercial loan contracts (`blmt`) with the underlying cash movements (`pacs`/`camt`).
- [x] **60** | `60-aml-inquiry-fx-currency-ctrl` | **AML / Law-Enforcement Account Inquiry & Cross-Border FX Currency Control**
  - *Default Chain:* `auth.001` (Regulatory Information Request) -> Bank queries ledger -> `auth.002` (Account Activity Report) + `auth.003`
  - *Mutators:* `regulatoryDomain` (`FIU_AML_INQUIRY_AUTH001_002` financial intelligence subpoena vs `FX_CONTRACT_CONTROL_AUTH018_027` importer registers invoice contract to unlock outbound `pacs.008`)
  - *Aha Concept:* How regulators audit suspicious payment trails (`auth.001`–`003`) and enforce cross-border currency-control certificates (`auth.018`–`027`).

---

## Adding New Scenarios (61+) — Copy-Paste Template

To add a new scenario in the future, append a row below (or under Pillar I–IV), assign the next integer `number`, and ask the coding agent: *"Read `AGENTS.md` and `SCENE_CATALOG.md`, then implement all pending `[ ]` scenarios."*

```markdown
- [ ] **61** | `61-your-kebab-slug` | **Human-Friendly Scenario Title (`pillar: 'I' | 'II' | 'III' | 'IV'`)**
  - *Default Chain:* `format.A` -> `format.B` -> `format.C`
  - *Mutators:* `controlId1` (`DEFAULT_OPT` description vs `ALT_OPT` branch effect); `controlId2` toggle
  - *Aha Concept:* One-sentence plain-English takeaway explaining why this flow exists in real banking.
```