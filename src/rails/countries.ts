import type { CountryProfile } from '../types/rails';

export const COUNTRIES: CountryProfile[] = [
  {
    code: 'GLOBAL',
    name: 'Global / Cross-Border',
    flagEmoji: '🌍',
    defaultCurrency: 'USD',
    routingLabel: 'BIC / IBAN',
    sampleSender: { name: 'Maya Patel', account: 'GB29NWBK60161331926819', bic: 'NWBKGB2LXXX' },
    sampleReceiver: { name: 'Alex Chen', account: 'DE89370400440532013000', bic: 'DEUTDEFFXXX' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['GLOBAL_ISO20022'],
      BATCH_ACH: ['GLOBAL_ISO20022'],
      HIGH_VALUE_RTGS: ['GLOBAL_ISO20022'],
      CROSS_BORDER_WIRE: ['GLOBAL_SWIFT_CBPR'],
      REQUEST_TO_PAY: ['GLOBAL_ISO20022'],
      DIRECT_DEBIT: ['GLOBAL_ISO20022'],
      POST_PAYMENT_EXCEPTION: ['GLOBAL_ISO20022'],
      CARD_POS_ATM: ['GLOBAL_CARD_8583'],
      CROSS_RAIL_BRIDGE: ['GLOBAL_ISO20022'],
      TREASURY_EBAM_REG: ['GLOBAL_ISO20022'],
    },
  },
  {
    code: 'EU',
    name: 'Eurozone (SEPA)',
    flagEmoji: '🇪🇺',
    defaultCurrency: 'EUR',
    routingLabel: 'IBAN / BIC',
    sampleSender: { name: 'Lukas Weber', account: 'DE89370400440532013000', bic: 'DEUTDEFFXXX' },
    sampleReceiver: { name: 'Camille Laurent', account: 'FR1420041010050500013M02606', bic: 'BNPAFRPPXXX' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['EU_SEPA_SCT_INST'],
      REQUEST_TO_PAY: ['EU_SEPA_SCT_INST'],
      BATCH_ACH: ['EU_SEPA_SCT'],
      DIRECT_DEBIT: ['EU_SEPA_DD_CORE', 'EU_SEPA_DD_B2B'],
      HIGH_VALUE_RTGS: ['EU_TARGET_T2'],
    },
  },
  {
    code: 'US',
    name: 'United States',
    flagEmoji: '🇺🇸',
    defaultCurrency: 'USD',
    routingLabel: 'ABA Routing / Acct',
    sampleSender: { name: 'Jordan Lee', account: '00048192014', bic: '121000358' },
    sampleReceiver: { name: 'Casey Rivera', account: '00099128344', bic: '021000021' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['US_FEDNOW', 'US_TCH_RTP'],
      REQUEST_TO_PAY: ['US_FEDNOW', 'US_TCH_RTP'],
      BATCH_ACH: ['US_NACHA_ACH'],
      DIRECT_DEBIT: ['US_NACHA_ACH'],
      HIGH_VALUE_RTGS: ['US_FEDWIRE'],
    },
  },
  {
    code: 'IN',
    name: 'India',
    flagEmoji: '🇮🇳',
    defaultCurrency: 'INR',
    routingLabel: 'IFSC / VPA',
    sampleSender: { name: 'Aarav Sharma', account: 'aarav@okhdfc', bic: 'HDFC0000123' },
    sampleReceiver: { name: 'Priya Nair', account: 'priya@okicici', bic: 'ICIC0000456' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['IN_NPCI_UPI', 'IN_NPCI_IMPS', 'IN_RBI_NEFT', 'IN_RBI_RTGS'],
      REQUEST_TO_PAY: ['IN_NPCI_UPI'],
      BATCH_ACH: ['IN_NPCI_NACH', 'IN_RBI_NEFT'],
      DIRECT_DEBIT: ['IN_NPCI_NACH'],
      HIGH_VALUE_RTGS: ['IN_RBI_RTGS', 'IN_RBI_NEFT'],
      CARD_POS_ATM: ['IN_NPCI_RUPAY_NFS', 'GLOBAL_CARD_8583'],
    },
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flagEmoji: '🇬🇧',
    defaultCurrency: 'GBP',
    routingLabel: 'Sort Code / IBAN',
    sampleSender: { name: 'Maya Patel', account: 'GB29NWBK60161331926819', bic: 'NWBKGB2LXXX' },
    sampleReceiver: { name: 'Alex Chen', account: 'GB82WEST12345698765432', bic: 'BARCGB22XXX' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['GB_FASTER_PAYMENTS'],
      HIGH_VALUE_RTGS: ['GB_BOE_CHAPS'],
    },
  },
  {
    code: 'BR',
    name: 'Brazil',
    flagEmoji: '🇧🇷',
    defaultCurrency: 'BRL',
    routingLabel: 'ISPB / Pix Key',
    sampleSender: { name: 'Lucas Silva', account: 'lucas.silva@pix.br', bic: '00000000' },
    sampleReceiver: { name: 'Ana Souza', account: 'ana.souza@pix.br', bic: '60701190' },
    defaultRailByArchetype: {
      INSTANT_PUSH: ['BR_BCB_PIX'],
      REQUEST_TO_PAY: ['BR_BCB_PIX'],
    },
  },
];

export const COUNTRY_BY_CODE: Record<string, CountryProfile> = Object.fromEntries(
  COUNTRIES.map((c) => [c.code, c])
);
