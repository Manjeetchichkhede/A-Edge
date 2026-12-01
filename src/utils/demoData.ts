import {
  ConfluenceKey,
  MindsetState,
  RuleAdherence,
  TradeEntry,
  TradeOutcome,
  calculateGrade,
  countConfluences,
} from '../types/trade';

interface SeedDraft {
  dayOffset: number; // day of current month (clamped to valid day)
  pair: string;
  confluences: Record<ConfluenceKey, boolean>;
  outcome: TradeOutcome;
  rMultiple: number;
  mindset: MindsetState;
  ruleAdherence: RuleAdherence;
  notes: string;
}

const ALL_FIVE: Record<ConfluenceKey, boolean> = {
  dailyBias: true,
  liqSweep: true,
  cisd: true,
  bbFvg: true,
  volImbalance: true,
};

export function generateSampleEntries(): TradeEntry[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDay = Math.min(now.getDate(), daysInMonth);
  const maxDay = Math.max(todayDay, Math.min(26, daysInMonth));

  const formatDay = (targetDay: number) => {
    const clamped = Math.max(1, Math.min(targetDay, maxDay));
    const m = String(month + 1).padStart(2, '0');
    const d = String(clamped).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const drafts: SeedDraft[] = [
    {
      dayOffset: 2,
      pair: 'XAUUSD',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 3.0,
      mindset: 'Calm & Patient',
      ruleAdherence: '100% Followed Plan',
      notes:
        'London session swept Asian low into HTF demand. Displacement CISD overpowered prior sell volume; clean fill at BB + FVG overlap.',
    },
    {
      dayOffset: 3,
      pair: 'NQ',
      confluences: {
        dailyBias: true,
        liqSweep: true,
        cisd: true,
        bbFvg: false,
        volImbalance: false,
      },
      outcome: 'LOSS',
      rMultiple: -1.0,
      mindset: 'FOMO / Rushed',
      ruleAdherence: 'Partial Rule Break',
      notes:
        'Entered early before BB + FVG overlap formed and skipped Volume Imbalance confirmation. Classic impatience loss.',
    },
    {
      dayOffset: 5,
      pair: 'EURUSD',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 2.5,
      mindset: 'Calm & Patient',
      ruleAdherence: '100% Followed Plan',
      notes:
        'NY Open swept previous day high cleanly. Strong bearish CISD candle with full volume shift; held smoothly to opposing liquidity.',
    },
    {
      dayOffset: 7,
      pair: 'XAUUSD',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 2.8,
      mindset: 'High Confidence',
      ruleAdherence: '100% Followed Plan',
      notes:
        'Textbook 5/5 alignment. Zero hesitation on execution and stayed detached while price consolidated before expansion.',
    },
    {
      dayOffset: 9,
      pair: 'NQ',
      confluences: {
        dailyBias: false,
        liqSweep: true,
        cisd: false,
        bbFvg: false,
        volImbalance: false,
      },
      outcome: 'LOSS',
      rMultiple: -1.0,
      mindset: 'Revenge Mindset',
      ruleAdherence: 'Broke Rules',
      notes:
        'Counter-trend click against HTF bias with no CISD. Logged honestly as a C-grade rule break to reinforce the cost of forcing setups.',
    },
    {
      dayOffset: 11,
      pair: 'GBPUSD',
      confluences: ALL_FIVE,
      outcome: 'BE',
      rMultiple: 0.0,
      mindset: 'Calm & Patient',
      ruleAdherence: '100% Followed Plan',
      notes:
        'All 5 steps aligned; moved stop to breakeven after +1.5R structure shift ahead of high-impact release. Process honored.',
    },
    {
      dayOffset: 13,
      pair: 'XAUUSD',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 3.2,
      mindset: 'High Confidence',
      ruleAdherence: '100% Followed Plan',
      notes:
        'Swept London high then delivered impulsive bearish CISD through breaker and FVG. Cleanest execution of the month.',
    },
    {
      dayOffset: 15,
      pair: 'ES',
      confluences: {
        dailyBias: true,
        liqSweep: true,
        cisd: true,
        bbFvg: true,
        volImbalance: false,
      },
      outcome: 'WIN',
      rMultiple: 1.5,
      mindset: 'Hesitant',
      ruleAdherence: 'Partial Rule Break',
      notes:
        '4/5 B-grade setup without volume dominance. Hesitated and trimmed early at +1.5R instead of full target.',
    },
    {
      dayOffset: 17,
      pair: 'NQ',
      confluences: ALL_FIVE,
      outcome: 'LOSS',
      rMultiple: -1.0,
      mindset: 'Calm & Patient',
      ruleAdherence: '100% Followed Plan',
      notes:
        'Valid 5/5 setup that simply hit stop. Zero emotional tilt — accepted the -1.0R cost of executing a probabilistic edge.',
    },
    {
      dayOffset: 19,
      pair: 'EURUSD',
      confluences: {
        dailyBias: false,
        liqSweep: false,
        cisd: true,
        bbFvg: true,
        volImbalance: false,
      },
      outcome: 'LOSS',
      rMultiple: -1.0,
      mindset: 'FOMO / Rushed',
      ruleAdherence: 'Broke Rules',
      notes:
        'Chased mid-range FVG with no liquidity sweep and unclear Daily Bias. Reminder: no sweep, no trade.',
    },
    {
      dayOffset: 21,
      pair: 'XAUUSD',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 2.6,
      mindset: 'Calm & Patient',
      ruleAdherence: '100% Followed Plan',
      notes:
        'Waited 90 minutes into NY session for liquidity purge and CISD volume shift. Unhurried entry at BB + FVG.',
    },
    {
      dayOffset: 24,
      pair: 'NQ',
      confluences: ALL_FIVE,
      outcome: 'WIN',
      rMultiple: 3.4,
      mindset: 'High Confidence',
      ruleAdherence: '100% Followed Plan',
      notes:
        'Full 5/5 confluence on opening range sweep. Held cleanly to external draw on liquidity without micromanaging.',
    },
  ];

  const baseTimestamp = Date.now() - drafts.length * 60000;
  return drafts.map((draft, idx) => ({
    id: `demo-${idx + 1}-${Math.random().toString(36).slice(2, 7)}`,
    date: formatDay(draft.dayOffset),
    pair: draft.pair,
    confluences: {...draft.confluences},
    grade: calculateGrade(draft.confluences),
    confluenceCount: countConfluences(draft.confluences),
    outcome: draft.outcome,
    rMultiple: draft.rMultiple,
    mindset: draft.mindset,
    ruleAdherence: draft.ruleAdherence,
    notes: draft.notes,
    createdAt: baseTimestamp + idx * 60000,
  }));
}
