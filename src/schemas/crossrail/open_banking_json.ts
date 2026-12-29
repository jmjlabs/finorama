import type { MessageSchemaDef } from '../../types/simulator';

export const openBankingInitSchema: MessageSchemaDef = {
  formatId: 'api.openbanking.pisp.v3',
  shortCode: 'OB POST JSON',
  versionLabel: 'Open Banking v3.1 REST JSON',
  syntax: 'JSON',
  family: 'api-json',
  rootTagOrMti: 'POST /domestic-payments',
  title: 'Open Banking Payment Initiation (REST JSON)',
  purpose: 'Developer-facing JSON API order sent by a TPP after OAuth2 customer consent.',
  fields: [
    { id: 'consentId', path: 'Data.ConsentId', label: 'OAuth Consent ID', cardinality: '1..1', defaultActive: true, sampleValue: 'CONS-OB-99412', plainMeaning: 'Proves the customer authorized this Pay-by-Bank order.', laymanAnalogy: 'Digital permission slip from FaceID approval.' },
    { id: 'endToEndId', path: 'Data.Initiation.EndToEndIdentification', label: 'End-to-End ID', cardinality: '1..1', defaultActive: true, sampleValue: 'E2E-OB-4701', plainMeaning: 'Golden-thread checkout order reference passed into ISO 20022.', laymanAnalogy: 'Shopping cart order ID.' },
    { id: 'amount', path: 'Data.Initiation.InstructedAmount.Amount', label: 'Order Amount', cardinality: '1..1', defaultActive: true, sampleValue: '89.50', plainMeaning: 'Decimal checkout total.', laymanAnalogy: 'Cart total at checkout.' },
    { id: 'currency', path: 'Data.Initiation.InstructedAmount.Currency', label: 'Currency', cardinality: '1..1', defaultActive: true, sampleValue: 'GBP', plainMeaning: 'ISO 4217 currency code.', laymanAnalogy: 'Currency symbol.' },
    { id: 'creditorIban', path: 'Data.Initiation.CreditorAccount.Identification', label: 'Merchant IBAN', cardinality: '1..1', defaultActive: true, sampleValue: 'GB82WEST12345698765432', plainMeaning: 'Store bank account receiving funds.', laymanAnalogy: 'Merchant payout account.' },
    { id: 'creditorName', path: 'Data.Initiation.CreditorAccount.Name', label: 'Merchant Name', cardinality: '0..1', defaultActive: true, sampleValue: 'Nordic Home Goods', plainMeaning: 'Display name shown on consent screen.', laymanAnalogy: 'Storefront name.' },
    { id: 'riskContext', path: 'Risk.PaymentContextCode', label: 'Payment Context', cardinality: '0..1', defaultActive: false, sampleValue: 'EcommerceGoods', plainMeaning: 'Helps bank fraud engine classify risk.', laymanAnalogy: 'Tag: "Online shopping".' },
    { id: 'redirectUri', path: 'Links.Self', label: 'API Self Link', cardinality: '0..1', defaultActive: false, sampleValue: '/open-banking/v3.1/pisp/domestic-payments', plainMeaning: 'REST endpoint URL.', laymanAnalogy: 'Web address of the payment resource.' },
    { id: 'idempotencyKey', path: 'Headers.x-idempotency-key', label: 'Idempotency Key', cardinality: '0..1', defaultActive: false, sampleValue: 'IDEMP-4701-A', plainMeaning: 'Prevents duplicate charges on network retry.', laymanAnalogy: 'Safety stamp preventing double charging.' },
  ],
};

export const merchantWebhookSchema: MessageSchemaDef = {
  formatId: 'api.webhook.payment.settled',
  shortCode: 'Webhook JSON',
  versionLabel: 'Merchant Webhook v1 JSON',
  syntax: 'JSON',
  family: 'api-json',
  rootTagOrMti: 'payment.settled',
  title: 'Merchant Fulfillment Webhook (JSON)',
  purpose: 'Real-time callback alerting the e-commerce store to ship the order (or showing OAuth 403 abort).',
  fields: [
    { id: 'eventType', path: 'event', label: 'Event Type', cardinality: '1..1', defaultActive: true, sampleValue: 'payment.settled', plainMeaning: 'Webhook trigger name.', laymanAnalogy: 'App alert title: "Payment Settled!"' },
    { id: 'status', path: 'data.status', label: 'Payment Status', cardinality: '1..1', defaultActive: true, sampleValue: 'SETTLED', plainMeaning: 'Final outcome returned to the store.', laymanAnalogy: '"Paid — Ship Order" or "Cancelled".' },
    { id: 'endToEndId', path: 'data.endToEndId', label: 'Order Reference', cardinality: '1..1', defaultActive: true, sampleValue: 'E2E-OB-4701', plainMeaning: 'Matches original API order ID.', laymanAnalogy: 'Cart number.' },
    { id: 'amount', path: 'data.amount', label: 'Settled Amount', cardinality: '1..1', defaultActive: true, sampleValue: '89.50', plainMeaning: 'Confirmed credited amount.', laymanAnalogy: 'Final cash received.' },
    { id: 'uetr', path: 'data.uetr', label: 'ISO 20022 UETR', cardinality: '0..1', defaultActive: false, sampleValue: '47474747-7b6f-4491-a06f-b548d5a70047', plainMeaning: 'Interbank tracker echoed out to developer JSON.', laymanAnalogy: 'Bank GPS tracking number.' },
    { id: 'httpCode', path: 'data.httpCode', label: 'HTTP Status Code', cardinality: '0..1', defaultActive: false, sampleValue: '200', plainMeaning: '200 = Settled, 403 = Consent Abandoned.', laymanAnalogy: 'Web response code.' },
    { id: 'signature', path: 'meta.hmacSignature', label: 'Webhook HMAC Signature', cardinality: '0..1', defaultActive: false, sampleValue: 'sha256=9a8b7c6d...', plainMeaning: 'Proves the webhook came from the bank.', laymanAnalogy: 'Tamper-evident seal.' },
    { id: 'timestamp', path: 'meta.deliveredAt', label: 'Delivered Timestamp', cardinality: '0..1', defaultActive: false, sampleValue: '2026-12-29T10:15:02Z', plainMeaning: 'UTC delivery clock.', laymanAnalogy: 'Arrival timestamp.' },
  ],
};

export const OPEN_BANKING_SCHEMAS: MessageSchemaDef[] = [openBankingInitSchema, merchantWebhookSchema];
