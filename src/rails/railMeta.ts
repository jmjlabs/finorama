export interface RailPresentationMeta {
  pillBadge: string;
  speed: string;
  settlement: string;
  wireFormat: string;
}

const RAIL_META_MAP: Record<string, RailPresentationMeta> = {
  GLOBAL_ISO20022: { pillBadge: 'ISO · Base', speed: 'Configurable', settlement: 'Baseline XSD', wireFormat: 'ISO 20022 XML' },
  GLOBAL_SWIFT_CBPR: { pillBadge: 'CBPR+ · gpi', speed: 'Seconds – Days', settlement: 'Correspondent', wireFormat: 'pacs.008 / MT103' },
  GLOBAL_CARD_8583: { pillBadge: 'Card · Auth', speed: '< 500 ms Auth', settlement: 'Auth + EOD Batch', wireFormat: 'ISO 8583 / cain' },
  EU_SEPA_SCT_INST: { pillBadge: 'SEPA · <10s', speed: '< 10 sec (24×7)', settlement: 'Instant RTGS', wireFormat: 'EPC ISO 20022' },
  EU_SEPA_SCT: { pillBadge: 'SCT · T+1', speed: 'Same-Day / T+1', settlement: 'Net Batch (STEP2)', wireFormat: 'EPC ISO 20022' },
  EU_SEPA_DD_CORE: { pillBadge: 'SDD · 8w Ref', speed: 'Scheduled', settlement: 'Batch Pull (Core)', wireFormat: 'EPC pacs.003' },
  EU_SEPA_DD_B2B: { pillBadge: 'SDD · Final', speed: 'Scheduled', settlement: 'Pre-Verified B2B', wireFormat: 'EPC pacs.003' },
  EU_TARGET_T2: { pillBadge: 'T2 · Gross', speed: 'Seconds', settlement: 'ECB RTGS / CLM', wireFormat: 'T2 ISO 20022' },
  US_FEDNOW: { pillBadge: 'FedNow · 20s', speed: '< 20 sec (24×7)', settlement: 'Instant RTGS', wireFormat: 'FedNow ISO 20022' },
  US_TCH_RTP: { pillBadge: 'RTP · $10M', speed: 'Seconds (24×7)', settlement: 'Prefunded Joint', wireFormat: 'TCH ISO 20022' },
  US_FEDWIRE: { pillBadge: 'Wire · Gross', speed: 'Seconds (22h)', settlement: 'Central-Bank RTGS', wireFormat: 'Fedwire ISO 20022' },
  US_NACHA_ACH: { pillBadge: 'ACH · Batch', speed: 'Same-Day / T+1', settlement: 'Deferred Net', wireFormat: '94-Char ASCII' },
  IN_NPCI_UPI: { pillBadge: 'UPI · 2s', speed: '< 2 sec (24×7)', settlement: 'Instant DNS', wireFormat: 'NPCI upi:ReqPay' },
  IN_NPCI_UPI_AUTOPAY: { pillBadge: 'AutoPay · T-24h', speed: 'T-24h PDN → Instant', settlement: 'UMN E-Mandate', wireFormat: 'UPI Mandate XML' },
  IN_NPCI_IMPS: { pillBadge: 'IMPS · Instant', speed: 'Seconds (24×7)', settlement: 'Instant + RBI Net', wireFormat: 'IMPS XML / 8583' },
  IN_RBI_NEFT: { pillBadge: 'NEFT · 30m Batch', speed: '≤ 30 min (48/day)', settlement: 'Half-Hourly DNS', wireFormat: 'SFMS IFN 298' },
  IN_RBI_RTGS: { pillBadge: 'RTGS · ₹2L+ Gross', speed: 'Real-Time (24×7)', settlement: 'Central-Bank RTGS', wireFormat: 'RBI ISO 20022' },
  IN_NPCI_NACH: { pillBadge: 'NACH · UMRN', speed: 'Scheduled Batch', settlement: 'Automated Clearing', wireFormat: 'NACH ISO 20022' },
  IN_NPCI_RUPAY_NFS: { pillBadge: 'RuPay · INR', speed: '< 500 ms Switch', settlement: 'Auth + Net Cycle', wireFormat: 'ISO 8583 qSPARC' },
  GB_BOE_CHAPS: { pillBadge: 'CHAPS · Gross', speed: 'Real-Time', settlement: 'BoE RTGS (GBP)', wireFormat: 'CHAPS ISO 20022' },
  GB_FASTER_PAYMENTS: { pillBadge: 'FPS · Instant', speed: 'Seconds (24×7)', settlement: 'Prefunded Net', wireFormat: 'UK FPS + CoP' },
  GB_PAYUK_BACS: { pillBadge: 'Bacs · 3-Day', speed: '3 Working Days', settlement: 'Day 3 09:30 BoE', wireFormat: 'STD18 100/106-Char' },
  BR_BCB_PIX: { pillBadge: 'Pix · <5s', speed: '< 5 sec (24×7)', settlement: 'No-Overdraft RTGS', wireFormat: 'BCB SPI ISO 20022' },
  BR_BCB_PIX_AUTOMATICO: { pillBadge: 'Pix Auto · Push', speed: 'Scheduled → ~3s', settlement: 'SPI Push Recurrence', wireFormat: 'BCB ISO 20022' },
};

export function getRailMeta(railId: string, fallbackLabel: string): RailPresentationMeta {
  return (
    RAIL_META_MAP[railId] ?? {
      pillBadge: fallbackLabel,
      speed: 'Standard',
      settlement: 'Clearing / RTGS',
      wireFormat: 'ISO 20022',
    }
  );
}
