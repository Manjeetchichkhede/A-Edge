import React, {useMemo, useState} from 'react';
import {
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  SetupGrade,
  TradeEntry,
  formatR,
  formatRSignedExact,
} from '../types/trade';
import {
  OverviewMetrics,
  sortEntriesNewestFirst,
} from '../utils/analytics';
import {RoadmapChart} from './RoadmapChart';

interface OverviewTabProps {
  entries: TradeEntry[];
  metrics: OverviewMetrics;
  onLogSetup: () => void;
  onEditEntry: (entry: TradeEntry) => void;
  onDeleteEntry: (id: string) => void;
  onOpenGuide: () => void;
}

const MINDSET_ANCHORS = [
  {
    index: '01',
    title: 'Patience Over Frequency',
    body: 'Sitting flat when 1 of 5 confluences is missing is an active winning position.',
  },
  {
    index: '02',
    title: 'Pure R-Multiple Detachment',
    body: 'Measure every session strictly in risk units (R) and rule adherence — never monetary swings.',
  },
  {
    index: '03',
    title: 'Protect Mental Capital',
    body: 'A planned -1.0R A+ loss is a successful execution; a lucky C-grade win weakens discipline.',
  },
];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  entries,
  metrics,
  onLogSetup,
  onEditEntry,
  onDeleteEntry,
  onOpenGuide,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | SetupGrade>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEntries = useMemo(() => {
    const newest = sortEntriesNewestFirst(entries);
    return newest.filter((item) => {
      if (gradeFilter !== 'ALL' && item.grade !== gradeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay =
          `${item.pair} ${item.date} ${item.mindset} ${item.outcome} ${item.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, gradeFilter, searchQuery]);

  const edgeRatioDisplay =
    metrics.edgeRatio === null
      ? '—'
      : !Number.isFinite(metrics.edgeRatio)
        ? '∞'
        : metrics.edgeRatio.toFixed(2);

  return (
    <div className="space-y-6">
      {/* 1. A+ Confidence & Edge Banner */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-zinc-400">
              A+ Confidence &amp; Edge Engine
            </p>
            <h1 className="mt-2 max-w-2xl text-xl font-semibold tracking-tight text-white [text-wrap:balance] sm:text-2xl">
              {metrics.feedback.headline}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
              {metrics.feedback.detail}
            </p>
            {metrics.totalTrades === 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onLogSetup}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log First Setup
                </button>
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                >
                  Load Demo Data / Install Guide
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
            <div>
              <p className="text-xs text-zinc-400">Discipline Score</p>
              <p className="num-mono mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {metrics.disciplineScore !== null
                  ? `${metrics.disciplineScore.toFixed(0)}%`
                  : '—'}
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{width: `${metrics.disciplineScore ?? 0}%`}}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                Plan adherence across all setups
              </p>
            </div>

            <div>
              <p className="text-xs text-zinc-400">A+ Setups Taken</p>
              <div className="num-mono mt-1.5 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {metrics.aPlusCount}
                </span>
                <span className="text-base text-zinc-500">
                  / {metrics.totalTrades}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-zinc-200 transition-all duration-300"
                  style={{width: `${metrics.aPlusShare}%`}}
                />
              </div>
              <p className="num-mono mt-2 text-xs text-zinc-500">
                {metrics.totalTrades > 0
                  ? `${metrics.aPlusShare.toFixed(0)}% five-confluence ratio`
                  : '0% · 5/5 confluence target'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 KPI Cards */}
      <section
        aria-label="Key Performance Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {/* Net Edge Return */}
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-zinc-400">Net Edge Return</p>
          <p
            className={`num-mono mt-2.5 text-3xl font-semibold tracking-tight ${
              metrics.netR > 0
                ? 'text-white'
                : metrics.netR < 0
                  ? 'text-zinc-400'
                  : 'text-zinc-300'
            }`}
          >
            {formatR(metrics.netR)}
          </p>
          <p className="num-mono mt-2 text-xs text-zinc-500">
            {metrics.totalTrades}{' '}
            {metrics.totalTrades === 1 ? 'setup logged' : 'setups logged'}
          </p>
        </div>

        {/* Win Rate */}
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-zinc-400">Win Rate</p>
          <p className="num-mono mt-2.5 text-3xl font-semibold tracking-tight text-white">
            {metrics.totalTrades > 0 ? `${metrics.winRate.toFixed(1)}%` : '0.0%'}
          </p>
          <p className="num-mono mt-2 text-xs text-zinc-500">
            {metrics.winCount}W – {metrics.lossCount}L – {metrics.beCount}BE
          </p>
        </div>

        {/* Edge Ratio */}
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-zinc-400">Edge Ratio</p>
          <p className="num-mono mt-2.5 text-3xl font-semibold tracking-tight text-white">
            {edgeRatioDisplay}
          </p>
          <p className="num-mono mt-2 text-xs text-zinc-500">
            +{metrics.grossRWon.toFixed(1)}R won / -{metrics.grossRLost.toFixed(1)}R lost
          </p>
        </div>

        {/* Avg R Expectancy */}
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-zinc-400">Avg R Expectancy</p>
          <p className="num-mono mt-2.5 text-3xl font-semibold tracking-tight text-white">
            {formatRSignedExact(metrics.avgExpectancyR)}
          </p>
          <p className="num-mono mt-2 text-xs text-zinc-500">
            Max Win Streak: {metrics.maxWinStreak}W
          </p>
        </div>
      </section>

      {/* 3. Process Roadmap Curve */}
      <RoadmapChart
        allPoints={metrics.equityCurve}
        aPlusPoints={metrics.aPlusEquityCurve}
        onLogFirst={onLogSetup}
      />

      {/* 4. Psychology & Setup Matrix */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Setup Quality Matrix */}
        <div className="glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Setup Quality Matrix
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Win rate and cumulative R-multiple efficiency across confluence grades
            </p>

            <div className="mt-6 space-y-6">
              {metrics.gradeStats.map((stat) => {
                const barOpacity =
                  stat.grade === 'A+'
                    ? 'bg-white'
                    : stat.grade === 'B'
                      ? 'bg-zinc-400'
                      : 'bg-zinc-600';

                return (
                  <div
                    key={stat.grade}
                    className="border-b border-white/[0.06] pb-5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`num-mono text-base font-semibold ${
                            stat.grade === 'A+'
                              ? 'text-white'
                              : stat.grade === 'B'
                                ? 'text-zinc-300'
                                : 'text-zinc-500'
                          }`}
                        >
                          {stat.grade}
                        </span>
                        <span className="text-sm font-medium text-zinc-200">
                          {stat.label}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {stat.criteria}
                        </span>
                      </div>

                      <div className="num-mono flex items-center gap-3 text-xs">
                        <span className="text-zinc-400">
                          {stat.count} {stat.count === 1 ? 'trade' : 'trades'}
                        </span>
                        <span aria-hidden="true" className="text-zinc-700">
                          /
                        </span>
                        <span className="font-medium text-zinc-200">
                          {stat.count > 0 ? `${stat.winRate.toFixed(0)}% WR` : '0% WR'}
                        </span>
                        <span aria-hidden="true" className="text-zinc-700">
                          /
                        </span>
                        <span
                          className={`font-semibold ${
                            stat.netR > 0
                              ? 'text-white'
                              : stat.netR < 0
                                ? 'text-zinc-500'
                                : 'text-zinc-400'
                          }`}
                        >
                          {formatR(stat.netR)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barOpacity}`}
                        style={{
                          width: `${stat.count > 0 ? Math.max(4, stat.winRate) : 0}%`,
                        }}
                      />
                    </div>

                    <div className="num-mono mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                      <span>
                        {stat.wins}W · {stat.losses}L · {stat.be}BE
                      </span>
                      <span>Avg {formatRSignedExact(stat.avgR)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Trader Mindset Anchor Card */}
        <div className="glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Trader Mindset Anchor
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {metrics.mindsetStats.length > 0
                ? 'Execution results grouped by emotional state'
                : 'Core psychological principles for high-selectivity execution'}
            </p>

            {metrics.mindsetStats.length > 0 && (
              <div className="mt-5 divide-y divide-white/[0.06] border-b border-white/[0.08] pb-4">
                {metrics.mindsetStats.slice(0, 4).map((m) => (
                  <div
                    key={m.mindset}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-medium text-zinc-200">
                        {m.mindset}
                      </p>
                      <p className="num-mono text-[11px] text-zinc-500">
                        {m.count} {m.count === 1 ? 'setup' : 'setups'} ·{' '}
                        {m.winRate.toFixed(0)}% WR
                      </p>
                    </div>
                    <span
                      className={`num-mono font-semibold ${
                        m.netR > 0
                          ? 'text-white'
                          : m.netR < 0
                            ? 'text-zinc-500'
                            : 'text-zinc-400'
                      }`}
                    >
                      {formatR(m.netR)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-4">
              {MINDSET_ANCHORS.map((anchor) => (
                <div key={anchor.index} className="flex gap-3">
                  <span className="num-mono pt-0.5 text-xs text-zinc-500">
                    {anchor.index}.
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-100">
                      {anchor.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      {anchor.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Recent Backtest Entries Table */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Recent Backtest Entries
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Complete log of setup grades, mindset states, and R-multiple outcomes
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-48 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter pair or notes..."
                aria-label="Filter backtest entries"
                className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.03] pr-3 pl-8 text-xs text-white placeholder-zinc-500 transition-colors focus:border-white/30 focus:outline-none"
              />
            </div>

            <div
              className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5"
              role="group"
              aria-label="Filter by grade"
            >
              {(['ALL', 'A+', 'B', 'C'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    gradeFilter === g
                      ? 'bg-white text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {g === 'ALL' ? 'All' : g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              {entries.length === 0
                ? 'No backtest entries logged yet'
                : 'No entries match your active filter'}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {entries.length === 0
                ? 'Click "+ Log Setup" to record your first 5-step confluence trade.'
                : 'Try clearing the search query or switching back to All grades.'}
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-zinc-500">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">Pair / Asset</th>
                  <th className="px-3 py-3 font-medium">Setup Grade</th>
                  <th className="px-3 py-3 font-medium">Mindset</th>
                  <th className="px-3 py-3 font-medium">Outcome</th>
                  <th className="px-3 py-3 text-right font-medium">R-Multiple</th>
                  <th className="py-3 pl-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="group transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="num-mono py-3.5 pr-4 text-xs whitespace-nowrap text-zinc-300">
                      {entry.date}
                    </td>
                    <td className="px-3 py-3.5 font-medium whitespace-nowrap text-white">
                      {entry.pair}
                    </td>
                    <td className="num-mono px-3 py-3.5 text-xs whitespace-nowrap">
                      <span
                        className={
                          entry.grade === 'A+'
                            ? 'font-semibold text-white'
                            : entry.grade === 'B'
                              ? 'text-zinc-300'
                              : 'text-zinc-500'
                        }
                      >
                        {entry.grade}
                      </span>
                      <span className="ml-2 text-zinc-500">
                        {entry.confluenceCount}/5
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-zinc-300">
                      <div className="whitespace-nowrap">{entry.mindset}</div>
                      <div className="text-[11px] text-zinc-500">
                        {entry.ruleAdherence}
                      </div>
                    </td>
                    <td className="num-mono px-3 py-3.5 text-xs whitespace-nowrap">
                      <span
                        className={
                          entry.outcome === 'WIN'
                            ? 'font-medium text-white'
                            : entry.outcome === 'LOSS'
                              ? 'text-zinc-500'
                              : 'text-zinc-400'
                        }
                      >
                        {entry.outcome}
                      </span>
                    </td>
                    <td
                      className={`num-mono px-3 py-3.5 text-right text-sm font-semibold whitespace-nowrap ${
                        entry.rMultiple > 0
                          ? 'text-white'
                          : entry.rMultiple < 0
                            ? 'text-zinc-500'
                            : 'text-zinc-400'
                      }`}
                    >
                      {formatR(entry.rMultiple)}
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditEntry(entry)}
                          aria-label={`Edit ${entry.pair} setup from ${entry.date}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label={`Delete ${entry.pair} setup from ${entry.date}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
