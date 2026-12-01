import React, {useMemo, useRef, useState} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CONFLUENCE_STEPS,
  TradeEntry,
  formatDisplayDate,
  formatR,
  getLocalDateString,
} from '../types/trade';

interface BacktestedDataTabProps {
  entries: TradeEntry[];
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  onAddEntryForDate: (isoDate: string) => void;
  onEditEntry: (entry: TradeEntry) => void;
  onDeleteEntry: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAll: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DaySummary {
  entries: TradeEntry[];
  netR: number;
  allAligned: boolean;
}

export const BacktestedDataTab: React.FC<BacktestedDataTabProps> = ({
  entries,
  selectedDate,
  onSelectDate,
  onAddEntryForDate,
  onEditEntry,
  onDeleteEntry,
  onExportJson,
  onImportJson,
  onClearAll,
}) => {
  const initialDate = useMemo(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return {
      year: y || new Date().getFullYear(),
      month: (m || new Date().getMonth() + 1) - 1,
    };
  }, [selectedDate]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayIso = getLocalDateString();

  // Group all entries by YYYY-MM-DD
  const entriesByDate = useMemo(() => {
    const map = new Map<string, DaySummary>();
    for (const entry of entries) {
      const existing = map.get(entry.date);
      if (existing) {
        existing.entries.push(entry);
        existing.netR = Number((existing.netR + entry.rMultiple).toFixed(2));
        if (entry.ruleAdherence !== '100% Followed Plan') {
          existing.allAligned = false;
        }
      } else {
        map.set(entry.date, {
          entries: [entry],
          netR: entry.rMultiple,
          allAligned: entry.ruleAdherence === '100% Followed Plan',
        });
      }
    }
    return map;
  }, [entries]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const monthStats = useMemo(() => {
    let monthlyNetR = 0;
    let alignedDays = 0;
    let tradingDays = 0;
    let totalSetups = 0;

    entriesByDate.forEach((summary, dateKey) => {
      if (dateKey.startsWith(monthPrefix)) {
        tradingDays += 1;
        totalSetups += summary.entries.length;
        monthlyNetR += summary.netR;
        if (summary.allAligned) {
          alignedDays += 1;
        }
      }
    });

    return {
      monthlyNetR: Number(monthlyNetR.toFixed(2)),
      alignedDays,
      tradingDays,
      totalSetups,
    };
  }, [entriesByDate, monthPrefix]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{iso: string | null; dayNumber: number | null}> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({iso: null, dayNumber: null});
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({iso, dayNumber: d});
    }
    while (cells.length % 7 !== 0) {
      cells.push({iso: null, dayNumber: null});
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    'en-US',
    {
      month: 'long',
      year: 'numeric',
    }
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const jumpToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(getLocalDateString(now));
  };

  const selectedSummary = entriesByDate.get(selectedDate);
  const selectedDayEntries = selectedSummary?.entries ?? [];

  return (
    <div className="space-y-6">
      {/* Top Calendar Controls Bar */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Month Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="min-w-[160px] px-2 text-center">
              <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                {monthLabel}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={jumpToToday}
              className="ml-1 inline-flex h-10 items-center rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-medium whitespace-nowrap text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              Today
            </button>
          </div>

          {/* Monthly Metrics + Backup/Clear Actions */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-5">
              <div>
                <p className="text-[11px] text-zinc-500">Monthly Net R</p>
                <p
                  className={`num-mono text-lg font-semibold ${
                    monthStats.monthlyNetR > 0
                      ? 'text-white'
                      : monthStats.monthlyNetR < 0
                        ? 'text-zinc-400'
                        : 'text-zinc-300'
                  }`}
                >
                  {formatR(monthStats.monthlyNetR)}
                </p>
              </div>
              <div className="h-7 w-px bg-white/10" aria-hidden="true" />
              <div>
                <p className="text-[11px] text-zinc-500">Aligned Days</p>
                <p className="num-mono text-lg font-semibold text-white">
                  {monthStats.alignedDays}
                  <span className="text-xs font-normal text-zinc-500">
                    {' '}
                    / {monthStats.tradingDays}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
              >
                <Download className="h-3.5 w-3.5" />
                JSON Backup
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    onImportJson(f);
                    e.target.value = '';
                  }
                }}
              />

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={entries.length === 0}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-zinc-400 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All Data
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-zinc-950 px-2.5 py-1">
                  <span className="text-xs text-zinc-300">Erase all?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-black hover:bg-zinc-200"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Calendar Grid (Left 8 cols) + Day Inspector & Permanent Checklist (Right 4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Calendar Grid */}
        <section className="glass-panel rounded-2xl p-4 sm:p-6 lg:col-span-8">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-2 text-center text-[11px] font-medium tracking-wide text-zinc-500"
              >
                {day}
              </div>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell.iso || cell.dayNumber === null) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[68px] rounded-xl border border-transparent bg-white/[0.008] sm:min-h-[92px]"
                  />
                );
              }

              const summary = entriesByDate.get(cell.iso);
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayIso;
              const hasEntries = !!summary && summary.entries.length > 0;

              let cellTone =
                'bg-white/[0.018] border-white/[0.06] text-zinc-400 hover:border-white/15 hover:bg-white/[0.04]';
              if (hasEntries && summary.netR > 0) {
                cellTone = 'cal-win text-white hover:border-white/50';
              } else if (hasEntries && summary.netR < 0) {
                cellTone = 'cal-loss text-zinc-400 hover:border-zinc-600';
              } else if (hasEntries && summary.netR === 0) {
                cellTone = 'cal-be text-zinc-200 hover:border-white/25';
              }

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => onSelectDate(cell.iso!)}
                  className={`relative flex min-h-[68px] flex-col justify-between rounded-xl border p-2 text-left transition-all duration-150 sm:min-h-[92px] sm:p-2.5 ${cellTone} ${
                    isSelected
                      ? 'ring-2 ring-white ring-offset-1 ring-offset-[#050505]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`num-mono text-xs font-medium ${
                        isToday
                          ? 'underline decoration-white underline-offset-4 text-white'
                          : hasEntries && summary.netR > 0
                            ? 'text-white'
                            : 'text-zinc-400'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {hasEntries && (
                      <span className="num-mono text-[10px] text-zinc-300/80">
                        {summary.entries.length}×
                      </span>
                    )}
                  </div>

                  {hasEntries ? (
                    <div className="mt-auto pt-1">
                      <p
                        className={`num-mono truncate text-xs font-semibold sm:text-sm ${
                          summary.netR > 0
                            ? 'text-white'
                            : summary.netR < 0
                              ? 'text-zinc-400'
                              : 'text-zinc-300'
                        }`}
                      >
                        {formatR(summary.netR)}
                      </p>
                      <p className="hidden truncate text-[10px] text-zinc-300/75 sm:block">
                        {summary.entries.length}{' '}
                        {summary.entries.length === 1 ? 'setup' : 'setups'}
                      </p>
                    </div>
                  ) : (
                    <span className="sr-only">No setups logged</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Minimal Calendar Legend */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-xs text-zinc-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2">
                <span className="cal-win h-3 w-3 rounded-sm border" />
                Profitable (+R)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="cal-loss h-3 w-3 rounded-sm border" />
                Loss Day (-R)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="cal-be h-3 w-3 rounded-sm border" />
                Breakeven (0.0R)
              </span>
            </div>
            <span className="num-mono text-zinc-500">
              {monthStats.totalSetups} setups in {monthLabel.split(' ')[0]}
            </span>
          </div>
        </section>

        {/* Right Rail: Selected Day Inspector + Permanent A+ Checklist */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Selected Day Inspector */}
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-zinc-400">Selected Day Inspector</p>
                <h2 className="num-mono mt-1 text-sm font-semibold text-white">
                  {formatDisplayDate(selectedDate)}
                </h2>
                <p className="num-mono mt-1 text-xs text-zinc-400">
                  Day Net:{' '}
                  <span className="font-semibold text-white">
                    {formatR(selectedSummary?.netR ?? 0)}
                  </span>{' '}
                  · {selectedDayEntries.length}{' '}
                  {selectedDayEntries.length === 1 ? 'entry' : 'entries'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAddEntryForDate(selectedDate)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-black transition-colors hover:bg-zinc-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Entry
              </button>
            </div>

            {selectedDayEntries.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-7 text-center">
                <p className="text-xs font-medium text-zinc-300">
                  No setups logged for this date
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  Select another day or log a new backtest entry for{' '}
                  <span className="num-mono text-zinc-400">{selectedDate}</span>.
                </p>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-white/[0.08]">
                {selectedDayEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {entry.pair}
                          </h3>
                          <span className="num-mono text-xs text-zinc-400">
                            Grade {entry.grade} ({entry.confluenceCount}/5)
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">
                          {entry.mindset} · {entry.ruleAdherence}
                        </p>
                      </div>

                      <div className="text-right">
                        <p
                          className={`num-mono text-sm font-semibold ${
                            entry.rMultiple > 0
                              ? 'text-white'
                              : entry.rMultiple < 0
                                ? 'text-zinc-500'
                                : 'text-zinc-400'
                          }`}
                        >
                          {formatR(entry.rMultiple)}
                        </p>
                        <p className="num-mono text-[11px] text-zinc-500">
                          {entry.outcome}
                        </p>
                      </div>
                    </div>

                    {/* Confluences met readout */}
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px]">
                      {CONFLUENCE_STEPS.map((step) => {
                        const checked = entry.confluences[step.key];
                        return (
                          <span
                            key={step.key}
                            className={`inline-flex items-center gap-1 ${
                              checked ? 'text-zinc-200' : 'text-zinc-600 line-through'
                            }`}
                          >
                            <Check
                              className={`h-3 w-3 ${
                                checked ? 'text-white' : 'opacity-25'
                              }`}
                            />
                            {step.shortLabel}
                          </span>
                        );
                      })}
                    </div>

                    {entry.notes && (
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                        {entry.notes}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEditEntry(entry)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-white/[0.08] hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Permanent A+ Signature Setup Checklist Reference Card */}
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-white">
                A+ Signature Setup Checklist
              </h2>
              <span className="num-mono text-[11px] text-zinc-400">
                5 / 5 = A+
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              3–4/5 = Grade B · &lt;3/5 = Grade C
            </p>

            <ol className="mt-4 space-y-3 border-t border-white/[0.07] pt-4">
              {CONFLUENCE_STEPS.map((step) => (
                <li key={step.key} className="flex gap-3">
                  <span className="num-mono pt-0.5 text-xs font-medium text-zinc-400">
                    {step.index}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-zinc-100">
                      {step.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
};
