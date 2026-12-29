import { COUNTRY_BY_CODE } from '../rails';
import { SCENARIO_LIST } from '../scenarios';
import type { CountryCode } from '../types/rails';
import type { TransactionInputs } from '../types/simulator';

export function getDefaultInputs(slug: string, countryCode: CountryCode): TransactionInputs {
  const s = SCENARIO_LIST.find((sc) => sc.slug === slug) ?? SCENARIO_LIST[0];
  const profile = COUNTRY_BY_CODE[countryCode];
  const useCountry = countryCode !== 'GLOBAL' && profile;
  return {
    senderName: useCountry ? profile.sampleSender.name : (s.defaultInputs.senderName ?? 'Maya Patel'),
    senderAccount: useCountry ? profile.sampleSender.account : (s.defaultInputs.senderAccount ?? 'GB29NWBK60161331926819'),
    senderBic: useCountry ? profile.sampleSender.bic : (s.defaultInputs.senderBic ?? 'NWBKGB2LXXX'),
    receiverName: useCountry ? profile.sampleReceiver.name : (s.defaultInputs.receiverName ?? 'Alex Chen'),
    receiverAccount: useCountry ? profile.sampleReceiver.account : (s.defaultInputs.receiverAccount ?? 'GB82WEST12345698765432'),
    receiverBic: useCountry ? profile.sampleReceiver.bic : (s.defaultInputs.receiverBic ?? 'BARCGB22XXX'),
    amount: s.defaultInputs.amount ?? 250,
    currency: useCountry ? profile.defaultCurrency : (s.defaultInputs.currency ?? 'GBP'),
    targetCurrency: s.defaultInputs.targetCurrency ?? 'USD',
    fxRate: s.defaultInputs.fxRate ?? 1,
    remittanceNote: s.defaultInputs.remittanceNote ?? 'Invoice #9042',
    executionDate: s.defaultInputs.executionDate ?? '2026-12-29',
    uetr: s.defaultInputs.uetr ?? '97ed4827-7b6f-4491-a06f-b548d5a7512d',
    endToEndId: s.defaultInputs.endToEndId ?? 'E2E-INV-9042',
  };
}

export function getDefaultOptions(slug: string): Record<string, string> {
  const s = SCENARIO_LIST.find((sc) => sc.slug === slug) ?? SCENARIO_LIST[0];
  return Object.fromEntries(s.controls.map((c) => [c.id, c.defaultValue]));
}
