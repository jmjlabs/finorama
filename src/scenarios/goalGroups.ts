export interface GoalGroupDef {
  id: string;
  label: string;
  defaultExpanded: boolean;
  numbers: number[];
}

export const START_HERE_ITEMS: Array<{ number: number; label: string; hint: string }> = [
  { number: 1, label: 'Send Money', hint: 'Instant domestic transfer' },
  { number: 2, label: 'Batch / Payroll', hint: '1 file → many payouts' },
  { number: 3, label: 'Cross-Border Wire', hint: 'FX & $25 fee slicing' },
  { number: 6, label: 'Recurring Auto-Pay', hint: 'Direct debit mandate' },
  { number: 27, label: 'Card Tap', hint: 'Hold now, settle later' },
];

export const GOAL_GROUPS: GoalGroupDef[] = [
  {
    id: 'send',
    label: 'Send Money (Domestic Transfers)',
    defaultExpanded: true,
    numbers: [1, 11, 2, 13, 25],
  },
  {
    id: 'bills',
    label: 'Bills, Requests & Auto-Pay Mandates',
    defaultExpanded: true,
    numbers: [5, 6, 14, 15, 16],
  },
  {
    id: 'cards',
    label: 'Cards, POS & ATMs',
    defaultExpanded: false,
    numbers: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  },
  {
    id: 'crossborder',
    label: 'Cross-Border & Multi-Rail Bridges',
    defaultExpanded: false,
    numbers: [3, 4, 23, 41, 42, 43, 44, 45, 46, 47, 48],
  },
  {
    id: 'exceptions',
    label: 'When Payments Fail (Rejects, Bounces & Recalls)',
    defaultExpanded: false,
    numbers: [7, 8, 9, 10, 21, 22, 24, 26],
  },
  {
    id: 'advanced',
    label: 'Advanced: Bank Treasury, RTGS Queues & eBAM',
    defaultExpanded: false,
    numbers: [12, 17, 18, 19, 20, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
  },
];
