import type { ScenarioDefinition } from '../../types/simulator';
import { s27ContactlessCard } from './s27_contactless_card';
import { s28HotelPreauth, s29PinDebit, s30NetworkStip, s31TimeoutReversal } from './s28_s31';
import { s32CardRefund, s33CardChargeback, s34HotlistUpdater, s35AtmCashJam } from './s32_s35';
import { s36AtmInquiryDeposit, s37AtmCassetteDiag, s38PosConfigSync, s39SwitchHeartbeat, s40InterchangeReport } from './s36_s40';

export const PILLAR2_SCENARIOS: ScenarioDefinition[] = [
  s27ContactlessCard, s28HotelPreauth, s29PinDebit, s30NetworkStip, s31TimeoutReversal,
  s32CardRefund, s33CardChargeback, s34HotlistUpdater, s35AtmCashJam,
  s36AtmInquiryDeposit, s37AtmCassetteDiag, s38PosConfigSync, s39SwitchHeartbeat, s40InterchangeReport,
];
