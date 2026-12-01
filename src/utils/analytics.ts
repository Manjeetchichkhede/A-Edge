import {
  MindsetState,
  RuleAdherence,
  SetupGrade,
  TradeEntry,
  formatR,
} from '../types/trade';

export interface GradeStat {
  grade: SetupGrade;
  label: string;
  criteria: string;
  count: number;
  wins: number;
  losses: number;
  be: number;
  winRate: number;
  netR: number;
  avgR: number;
}

export interface MindsetStat {
  mindset: MindsetState;
  count: number;
  winRate: number;
  netR: number;
}

export interface EquityPoint {
  index: number;
  id: string;
  date: string;
  pair: string;
  grade: SetupGrade;
  outcome: string;
  rMultiple: number;
  cumulativeR: number;
}

export interface PsychologyFeedback {
  headline: string;
  detail: string;
  tone: 'empty' | 'strong' | 'contrast' | 'warning';
}

export interface OverviewMetrics {
  totalTrades: number;
  netR: number;
  winCount: number;
  lossCount: number;
  beCount: number;
  winRate: number;
  grossRWon: number;
  grossRLost: number;
  edgeRatio: number | null; // null = no trades, Infinity = wins with zero loss R
  avgExpectancyR: number;
  maxWinStreak: number;
  disciplineScore: number | null;
  aPlusCount: number;
  aPlusShare: number;
  gradeStats: GradeStat[];
  mindsetStats: MindsetStat[];
  equityCurve: EquityPoint[];
  aPlusEquityCurve: EquityPoint[];
  feedback: PsychologyFeedback;
}

function adherenceToScore(adherence: RuleAdherence): number {
  if (adherence === '100% Followed Plan') return 100;
  if (adherence === 'Partial Rule Break') return 50;
  return 0;
}

export function sortEntriesChronological(entries: TradeEntry[]): TradeEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.createdAt - b.createdAt;
  });
}

export function sortEntriesNewestFirst(entries: TradeEntry[]): TradeEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });
}

function buildCurve(entries: TradeEntry[]): EquityPoint[] {
  let running = 0;
  return entries.map((entry, idx) => {
    running = Number((running + entry.rMultiple).toFixed(2));
    return {
      index: idx + 1,
      id: entry.id,
      date: entry.date,
      pair: entry.pair,
      grade: entry.grade,
      outcome: entry.outcome,
      rMultiple: entry.rMultiple,
      cumulativeR: running,
    };
  });
}

export function computeMetrics(entries: TradeEntry[]): OverviewMetrics {
  const chrono = sortEntriesChronological(entries);
  const totalTrades = chrono.length;

  let netR = 0;
  let winCount = 0;
  let lossCount = 0;
  let beCount = 0;
  let grossRWon = 0;
  let grossRLost = 0;
  let currentStreak = 0;
  let maxWinStreak = 0;
  let disciplineSum = 0;

  for (const t of chrono) {
    netR += t.rMultiple;
    disciplineSum += adherenceToScore(t.ruleAdherence);

    if (t.outcome === 'WIN') {
      winCount += 1;
      currentStreak += 1;
      if (currentStreak > maxWinStreak) maxWinStreak = currentStreak;
    } else if (t.outcome === 'LOSS') {
      lossCount += 1;
      currentStreak = 0;
    } else {
      beCount += 1;
    }

    if (t.rMultiple > 0) {
      grossRWon += t.rMultiple;
    } else if (t.rMultiple < 0) {
      grossRLost += Math.abs(t.rMultiple);
    }
  }

  netR = Number(netR.toFixed(2));
  grossRWon = Number(grossRWon.toFixed(2));
  grossRLost = Number(grossRLost.toFixed(2));

  const decidedCount = winCount + lossCount;
  const winRate = decidedCount > 0 ? (winCount / decidedCount) * 100 : 0;

  let edgeRatio: number | null = null;
  if (totalTrades > 0) {
    if (grossRLost === 0) {
      edgeRatio = grossRWon > 0 ? Infinity : 0;
    } else {
      edgeRatio = grossRWon / grossRLost;
    }
  }

  const avgExpectancyR = totalTrades > 0 ? netR / totalTrades : 0;
  const disciplineScore = totalTrades > 0 ? disciplineSum / totalTrades : null;

  const gradeDefs: Array<{grade: SetupGrade; label: string; criteria: string}> = [
    {grade: 'A+', label: 'A+ Signature', criteria: '5 / 5 Confluences'},
    {grade: 'B', label: 'B Standard', criteria: '3–4 / 5 Confluences'},
    {grade: 'C', label: 'C Impulsive', criteria: '< 3 / 5 Confluences'},
  ];

  const gradeStats: GradeStat[] = gradeDefs.map(({grade, label, criteria}) => {
    const subset = chrono.filter((e) => e.grade === grade);
    const wins = subset.filter((e) => e.outcome === 'WIN').length;
    const losses = subset.filter((e) => e.outcome === 'LOSS').length;
    const be = subset.filter((e) => e.outcome === 'BE').length;
    const decided = wins + losses;
    const subsetNetR = Number(
      subset.reduce((acc, e) => acc + e.rMultiple, 0).toFixed(2)
    );
    return {
      grade,
      label,
      criteria,
      count: subset.length,
      wins,
      losses,
      be,
      winRate: decided > 0 ? (wins / decided) * 100 : 0,
      netR: subsetNetR,
      avgR: subset.length > 0 ? subsetNetR / subset.length : 0,
    };
  });

  const aPlusStat = gradeStats[0];
  const lowerGrades = chrono.filter((e) => e.grade !== 'A+');
  const lowerWins = lowerGrades.filter((e) => e.outcome === 'WIN').length;
  const lowerLosses = lowerGrades.filter((e) => e.outcome === 'LOSS').length;
  const lowerDecided = lowerWins + lowerLosses;
  const lowerWinRate = lowerDecided > 0 ? (lowerWins / lowerDecided) * 100 : 0;
  const lowerNetR = Number(
    lowerGrades.reduce((acc, e) => acc + e.rMultiple, 0).toFixed(2)
  );

  // Mindset breakdown
  const mindsetMap = new Map<MindsetState, TradeEntry[]>();
  for (const t of chrono) {
    const list = mindsetMap.get(t.mindset) ?? [];
    list.push(t);
    mindsetMap.set(t.mindset, list);
  }
  const mindsetStats: MindsetStat[] = Array.from(mindsetMap.entries())
    .map(([mindset, items]) => {
      const w = items.filter((i) => i.outcome === 'WIN').length;
      const l = items.filter((i) => i.outcome === 'LOSS').length;
      const d = w + l;
      const mNet = Number(
        items.reduce((acc, i) => acc + i.rMultiple, 0).toFixed(2)
      );
      return {
        mindset,
        count: items.length,
        winRate: d > 0 ? (w / d) * 100 : 0,
        netR: mNet,
      };
    })
    .sort((a, b) => b.netR - a.netR);

  // Dynamic psychological feedback engine
  let feedback: PsychologyFeedback;
  if (totalTrades === 0) {
    feedback = {
      headline: 'Clean Slate — Ready for Pure Process Execution',
      detail:
        'Log your first backtested setup using the 5-step A+ Confluence Framework, or open the Install / Guide drawer to load sample data and explore the analytics engine.',
      tone: 'empty',
    };
  } else if (aPlusStat.count > 0 && lowerGrades.length === 0) {
    feedback = {
      headline: 'Pure A+ Selectivity Maintained Across 100% of Executions',
      detail: `Every logged execution met all 5 confluences (${aPlusStat.winRate.toFixed(0)}% win rate, ${formatR(aPlusStat.netR)} net). Protect this standard by refusing to lower your threshold during slow sessions.`,
      tone: 'strong',
    };
  } else if (aPlusStat.count === 0 && lowerGrades.length > 0) {
    feedback = {
      headline: 'Zero 5/5 A+ Setups Logged — Patience Leak Detected',
      detail: `All ${lowerGrades.length} logged setups were B or C grade (${lowerWinRate.toFixed(0)}% win rate, ${formatR(lowerNetR)}). Pause and wait for full HTF Daily Bias, Liq Sweep, CISD, BB+FVG, and Volume Imbalance alignment before pressing execution.`,
      tone: 'warning',
    };
  } else {
    const wrGap = aPlusStat.winRate - lowerWinRate;
    if (wrGap >= 10 || aPlusStat.netR > lowerNetR) {
      feedback = {
        headline: `Your 5/5 A+ Edge Outperforms Impulsive Trades by ${wrGap >= 0 ? '+' : ''}${wrGap.toFixed(0)}% Win Rate`,
        detail: `5/5 A+ setups convert at ${aPlusStat.winRate.toFixed(0)}% (${formatR(aPlusStat.netR)}) versus ${lowerWinRate.toFixed(0)}% (${formatR(lowerNetR)}) on lower-grade B/C setups. Eliminating sub-A+ clicks directly expands your cumulative R curve.`,
        tone: 'contrast',
      };
    } else {
      feedback = {
        headline: 'Review Confluence Rigor & Rule Adherence Across Grades',
        detail: `5/5 A+ setups are at ${aPlusStat.winRate.toFixed(0)}% (${formatR(aPlusStat.netR)}) compared to ${lowerWinRate.toFixed(0)}% (${formatR(lowerNetR)}) on B/C setups. Audit your CISD and Volume Imbalance criteria to ensure 5/5 tags remain strictly objective.`,
        tone: 'contrast',
      };
    }
  }

  return {
    totalTrades,
    netR,
    winCount,
    lossCount,
    beCount,
    winRate,
    grossRWon,
    grossRLost,
    edgeRatio,
    avgExpectancyR,
    maxWinStreak,
    disciplineScore,
    aPlusCount: aPlusStat.count,
    aPlusShare: totalTrades > 0 ? (aPlusStat.count / totalTrades) * 100 : 0,
    gradeStats,
    mindsetStats,
    equityCurve: buildCurve(chrono),
    aPlusEquityCurve: buildCurve(chrono.filter((e) => e.grade === 'A+')),
    feedback,
  };
}
