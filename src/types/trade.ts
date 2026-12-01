export type ConfluenceKey =
  | 'dailyBias'
  | 'liqSweep'
  | 'cisd'
  | 'bbFvg'
  | 'volImbalance';

export type SetupGrade = 'A+' | 'B' | 'C';

export type TradeOutcome = 'WIN' | 'LOSS' | 'BE';

export type MindsetState =
  | 'Calm & Patient'
  | 'High Confidence'
  | 'Hesitant'
  | 'FOMO / Rushed'
  | 'Revenge Mindset';

export type RuleAdherence =
  | '100% Followed Plan'
  | 'Partial Rule Break'
  | 'Broke Rules';

export interface ConfluenceStep {
  key: ConfluenceKey;
  index: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface TradeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  pair: string;
  confluences: Record<ConfluenceKey, boolean>;
  grade: SetupGrade;
  confluenceCount: number;
  outcome: TradeOutcome;
  rMultiple: number;
  mindset: MindsetState;
  ruleAdherence: RuleAdherence;
  notes: string;
  createdAt: number;
}

export const CONFLUENCE_STEPS: ConfluenceStep[] = [
  {
    key: 'dailyBias',
    index: '01',
    label: 'Daily Bias',
    shortLabel: 'Bias',
    description: 'HTF narrative & draw on liquidity aligned',
  },
  {
    key: 'liqSweep',
    index: '02',
    label: 'Liq Sweep',
    shortLabel: 'Sweep',
    description: 'Key session/swing high or low swept',
  },
  {
    key: 'cisd',
    index: '03',
    label: 'CISD',
    shortLabel: 'CISD',
    description: 'Change in State of Delivery confirmed',
  },
  {
    key: 'bbFvg',
    index: '04',
    label: 'BB & FVG',
    shortLabel: 'BB+FVG',
    description: 'Breaker Block + Fair Value Gap overlap',
  },
  {
    key: 'volImbalance',
    index: '05',
    label: 'Volume Imbalance',
    shortLabel: 'Vol Imb',
    description: 'Prior bullish/bearish move volume overpowered by CISD candle',
  },
];

export const MINDSET_OPTIONS: MindsetState[] = [
  'Calm & Patient',
  'High Confidence',
  'Hesitant',
  'FOMO / Rushed',
  'Revenge Mindset',
];

export const RULE_ADHERENCE_OPTIONS: RuleAdherence[] = [
  '100% Followed Plan',
  'Partial Rule Break',
  'Broke Rules',
];

export const QUICK_PAIRS = ['XAUUSD', 'NQ', 'EURUSD', 'ES', 'GBPUSD', 'BTCUSD'];

export function createEmptyConfluences(): Record<ConfluenceKey, boolean> {
  return {
    dailyBias: false,
    liqSweep: false,
    cisd: false,
    bbFvg: false,
    volImbalance: false,
  };
}

export function countConfluences(
  confluences: Record<ConfluenceKey, boolean>
): number {
  return CONFLUENCE_STEPS.reduce(
    (sum, step) => sum + (confluences[step.key] ? 1 : 0),
    0
  );
}

export function calculateGrade(
  confluences: Record<ConfluenceKey, boolean>
): SetupGrade {
  const count = countConfluences(confluences);
  if (count === 5) return 'A+';
  if (count >= 3) return 'B';
  return 'C';
}

export function formatR(value: number): string {
  const normalized = Math.abs(value) < 0.005 ? 0 : value;
  const fixed = Math.abs(normalized).toFixed(1);
  if (normalized > 0) return `+${fixed}R`;
  if (normalized < 0) return `-${fixed}R`;
  return '0.0R';
}

export function formatRSignedExact(value: number): string {
  const normalized = Math.abs(value) < 0.005 ? 0 : value;
  const fixed = Math.abs(normalized).toFixed(2);
  if (normalized > 0) return `+${fixed}R`;
  if (normalized < 0) return `-${fixed}R`;
  return '0.00R';
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
