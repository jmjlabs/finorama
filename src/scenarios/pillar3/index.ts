import type { ScenarioDefinition } from '../../types/simulator';
import { s41WalletOctCashout, s42CardFundedAft, s43MerchantCardPayout, s44CreditOnQr } from './s41_s44';
import { s45CardlessQrAtm, s46InstantFxHub, s47OpenBankingPayByBank, s48ChequeTruncation } from './s45_s48';

export const PILLAR3_SCENARIOS: ScenarioDefinition[] = [
  s41WalletOctCashout,
  s42CardFundedAft,
  s43MerchantCardPayout,
  s44CreditOnQr,
  s45CardlessQrAtm,
  s46InstantFxHub,
  s47OpenBankingPayByBank,
  s48ChequeTruncation,
];
