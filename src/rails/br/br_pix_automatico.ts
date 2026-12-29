import type { RailDefinition } from '../../types/rails';
import type { TransactionHop } from '../../types/simulator';

export const BR_BCB_PIX_AUTOMATICO: RailDefinition = {
  railId: 'BR_BCB_PIX_AUTOMATICO',
  name: 'Brazil Pix Automático (Recurring Scheduled Push)',
  shortLabel: 'Pix Automático',
  scope: 'DOMESTIC',
  countries: ['BR'],
  operator: 'Banco Central do Brasil (BACEN SPI)',
  settlementModel: 'Push-Based Recurrence (pain.009/012 → pain.013 → Due-Date SPI pacs.008)',
  rulebookVersion: 'BCB Pix Automático ISO 20022 (2025/2026)',
  speedBadge: 'Scheduled → ~3s SPI',
  syntaxBadge: 'BCB ISO 20022',
  supportedArchetypes: ['DIRECT_DEBIT', 'REQUEST_TO_PAY', 'POST_PAYMENT_EXCEPTION'],
  supportedScenarioNumbers: [6, 7, 14, 15, 16],
  scenarioTitleOverrides: {
    6: 'Pix Automático Subscription (Recurrence Auth → Scheduled SPI Push)',
    7: 'Pix Automático Rejected Execution (Insufficient Balance / Payer Cap Exceeded)',
    14: 'Pix Automático Recurrence Cap Modification & Cancellation',
    15: 'Pix Automático Devolução / MED Refund (pacs.004)',
    16: 'Merchant Cancellation of Scheduled Pix Automático Billing',
  },
  defaultCurrency: 'BRL',
  accountIdLabel: '8-Digit ISPB + IdRecorrencia (RR...)',
  csmActorOverride: { name: 'BACEN SPI', role: 'Central Bank Instant', identifier: '00038166' },
  includeBahOverride: true,
  featuresBrought: [
    { badge: 'Push-Based Recurrence', title: 'No Pull Mandate Risk', explanation: 'Payer bank originates pacs.008 push automatically on due date.' },
    { badge: 'Double Handshake', title: 'pain.009 → pain.012', explanation: 'Locks IdRecorrencia + payer-configured BRL max spending cap.' },
    { badge: 'Locked E2EID', title: 'pain.013 → pacs.008', explanation: '32-char E2EID issued ahead of due date carries verbatim into SPI settlement.' },
  ],
  messageChanges: [
    { changeType: 'FORMAT_SWAP', target: 'pacs.003 pull → pain.013 + pacs.008 push', detail: 'Replaces bank debit pulls with payer-scheduled SPI instant pushes.' },
    { changeType: 'FIELD_LOCKED', target: 'Ccy = BRL / 8-digit ISPB', detail: 'Domestic Pix Automático uses ISPB IDs in Brazilian Real.' },
  ],
  transformFlow: ({ scenario, inputs, actors, hops }) => {
    const localizedActors = actors.map((a) =>
      a.id === 'dbtrAgt'
        ? { ...a, name: 'PSP Pagador', identifier: '00000000', role: 'ISPB Payer PSP' }
        : a.id === 'cdtrAgt'
        ? { ...a, name: 'PSP Recebedor', identifier: '60701190', role: 'ISPB Biller PSP' }
        : a
    );
    if (scenario.number !== 6) return { actors: localizedActors, hops };

    const hasActor = (id: string) => localizedActors.some((a) => a.id === id);
    const pagador = hasActor('dbtrAgt') ? 'dbtrAgt' : localizedActors[0]?.id ?? 'debtor';
    const recebedor = hasActor('cdtrAgt') ? 'cdtrAgt' : localizedActors[localizedActors.length - 1]?.id ?? pagador;
    const spi = hasActor('clearing') ? 'clearing' : recebedor;
    const e2eid = 'E60701190202612291000A1B2C3D4E5F';
    const amt = inputs.amount.toFixed(2);

    const pixHops: TransactionHop[] = [
      {
        hopNumber: 1, id: 'pix-auto-pain009', fromActorId: recebedor, toActorId: pagador, elapsedTime: 'T - 30d',
        formatId: 'pix.auto.pain009', badgeText: 'pain.009', headline: 'Recurrence Authorization Request (pain.009)',
        plainStory: `PSP Recebedor (60701190) asks PSP Pagador (00000000) to enroll BRL ${amt} monthly Pix Automático.`,
        fromBic: '60701190', toBic: '00000000',
        fieldOverrides: [{ fieldId: 'maxAmt', value: amt, attrValue: 'BRL', lineage: 'BORN' }],
      },
      {
        hopNumber: 2, id: 'pix-auto-pain012', fromActorId: pagador, toActorId: recebedor, elapsedTime: 'T - 30d + 2s',
        formatId: 'pix.auto.pain012', badgeText: 'pain.012', headline: 'Payer Consent & Cap Confirmed (pain.012)',
        plainStory: 'Payer approves inside bank app; pain.012 locks IdRecorrencia and payer-defined BRL spending cap.',
        fromBic: '00000000', toBic: '60701190',
        fieldOverrides: [{ fieldId: 'payerCap', value: Math.max(inputs.amount, 500).toFixed(2), attrValue: 'BRL', lineage: 'BORN' }],
      },
      {
        hopNumber: 3, id: 'pix-auto-pain013', fromActorId: recebedor, toActorId: pagador, elapsedTime: 'T - 5d (Pre-Due)',
        formatId: 'pix.auto.pain013', badgeText: 'pain.013', headline: 'Scheduled Billing Instruction (pain.013)',
        plainStory: `PSP Recebedor schedules BRL ${amt} ahead of due date, locking 32-char E2EID (acknowledged by pain.014).`,
        fromBic: '60701190', toBic: '00000000',
        fieldOverrides: [{ fieldId: 'e2eid', value: e2eid, lineage: 'BORN' }, { fieldId: 'amt', value: amt, attrValue: 'BRL', lineage: 'CARRIED' }],
      },
      {
        hopNumber: 4, id: 'pix-auto-pain014', fromActorId: pagador, toActorId: recebedor, elapsedTime: 'T - 5d + 1s',
        formatId: 'pix.auto.pain014', badgeText: 'pain.014', headline: 'Queue Confirmed at Payer PSP (pain.014)',
        plainStory: 'PSP Pagador confirms ACCP — ready to auto-push on due date with zero manual customer action.',
        fromBic: '00000000', toBic: '60701190',
        fieldOverrides: [{ fieldId: 'e2eid', value: e2eid, lineage: 'CARRIED' }],
      },
      {
        hopNumber: 5, id: 'pix-auto-pacs008', fromActorId: pagador, toActorId: spi, elapsedTime: 'Due Date T (~3s)',
        formatId: 'pacs.008.001.08', badgeText: 'SPI pacs.008', headline: 'Automated Due-Date SPI Push (pacs.008)',
        plainStory: 'PSP Pagador automatically pushes BRL funds through BACEN SPI carrying the exact E2EID from pain.013.',
        fromBic: '00000000', toBic: '00038166',
        fieldOverrides: [
          { fieldId: 'endToEndId', value: e2eid, lineage: 'CARRIED', fromLabel: 'pix.auto.pain013 E2EID' },
          { fieldId: 'intrBkSttlmAmt', value: amt, attrValue: 'BRL', lineage: 'CARRIED' },
        ],
      },
    ];

    return { actors: localizedActors, hops: pixHops };
  },
};
