import type { ScenarioDefinition } from '../../types/simulator';
import { s49EbamOpen, s50SignatoryMaint, s51AccountClosure, s52IntradayBalancePull } from './s49_s52';
import { s53RtgsQueueReorder, s54BilateralLimit, s55LiquidityEarmark, s56StandingOrders } from './s53_s56';
import { s57BackofficeCase, s58DirectoryCutoff, s59CommercialLoan, s60AmlFxControl } from './s57_s60';

export const PILLAR4_SCENARIOS: ScenarioDefinition[] = [
  s49EbamOpen, s50SignatoryMaint, s51AccountClosure, s52IntradayBalancePull,
  s53RtgsQueueReorder, s54BilateralLimit, s55LiquidityEarmark, s56StandingOrders,
  s57BackofficeCase, s58DirectoryCutoff, s59CommercialLoan, s60AmlFxControl,
];
