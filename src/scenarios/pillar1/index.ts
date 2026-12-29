import type { ScenarioDefinition } from '../../types/simulator';
import { s01InstantDomestic } from './s01_instant_domestic';
import { s02BatchPayroll } from './s02_corporate_batch_payroll';
import { s03SerialCrossBorder } from './s03_serial_cross_border_wire';
import { s04CoverCrossBorder } from './s04_cover_cross_border_wire';
import { s05RequestToPay } from './s05_request_to_pay';
import { s06RecurringDirectDebit } from './s06_recurring_direct_debit';
import { s07PreSettlementRejection } from './s07_pre_settlement_rejection';
import { s08PostSettlementReturn } from './s08_post_settlement_return';
import { s09FatFingerRecall } from './s09_fat_finger_recall';
import { s10ComplianceHoldTrace } from './s10_compliance_hold_trace';
import { s11ConfirmationOfPayee, s12TreasuryPreAdvice, s13StandaloneRemittance, s14EmandateLifecycle } from './s11_s14';
import { s15DirectDebitReversal, s16RtpExpiryCancel, s17BankOwnAccount, s18FiDirectDebit } from './s15_s18';
import { s19MultilateralNet, s20LiquiditySweep, s21PaymentAmendment, s22UnableToApply } from './s19_s22';
import { s23CorrespondentFeeBilling, s24BankDraftStopCheque, s25AccountSwitching, s26TechnicalGatewayReject } from './s23_s26';

export const PILLAR1_SCENARIOS: ScenarioDefinition[] = [
  s01InstantDomestic, s02BatchPayroll, s03SerialCrossBorder, s04CoverCrossBorder,
  s05RequestToPay, s06RecurringDirectDebit, s07PreSettlementRejection, s08PostSettlementReturn,
  s09FatFingerRecall, s10ComplianceHoldTrace, s11ConfirmationOfPayee, s12TreasuryPreAdvice,
  s13StandaloneRemittance, s14EmandateLifecycle, s15DirectDebitReversal, s16RtpExpiryCancel,
  s17BankOwnAccount, s18FiDirectDebit, s19MultilateralNet, s20LiquiditySweep,
  s21PaymentAmendment, s22UnableToApply, s23CorrespondentFeeBilling, s24BankDraftStopCheque,
  s25AccountSwitching, s26TechnicalGatewayReject,
];
