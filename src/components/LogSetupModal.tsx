import React, {useEffect, useState} from 'react';
import {Check, X} from 'lucide-react';
import {
  CONFLUENCE_STEPS,
  ConfluenceKey,
  MINDSET_OPTIONS,
  MindsetState,
  QUICK_PAIRS,
  RULE_ADHERENCE_OPTIONS,
  RuleAdherence,
  TradeEntry,
  TradeOutcome,
  calculateGrade,
  countConfluences,
  createEmptyConfluences,
  getLocalDateString,
} from '../types/trade';

interface LogSetupModalProps {
  isOpen: boolean;
  defaultDate?: string;
  editingEntry?: TradeEntry | null;
  onClose: () => void;
  onSave: (entry: TradeEntry) => void;
}

export const LogSetupModal: React.FC<LogSetupModalProps> = ({
  isOpen,
  defaultDate,
  editingEntry,
  onClose,
  onSave,
}) => {
  const [date, setDate] = useState(defaultDate || getLocalDateString());
  const [pair, setPair] = useState('');
  const [confluences, setConfluences] = useState<Record<ConfluenceKey, boolean>>(
    createEmptyConfluences
  );
  const [outcome, setOutcome] = useState<TradeOutcome>('WIN');
  const [rMultipleInput, setRMultipleInput] = useState('2.5');
  const [mindset, setMindset] = useState<MindsetState>('Calm & Patient');
  const [ruleAdherence, setRuleAdherence] =
    useState<RuleAdherence>('100% Followed Plan');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingEntry) {
      setDate(editingEntry.date);
      setPair(editingEntry.pair);
      setConfluences({...editingEntry.confluences});
      setOutcome(editingEntry.outcome);
      setRMultipleInput(String(editingEntry.rMultiple));
      setMindset(editingEntry.mindset);
      setRuleAdherence(editingEntry.ruleAdherence);
      setNotes(editingEntry.notes);
      setError('');
    } else {
      setDate(defaultDate || getLocalDateString());
      setPair('');
      setConfluences(createEmptyConfluences());
      setOutcome('WIN');
      setRMultipleInput('2.5');
      setMindset('Calm & Patient');
      setRuleAdherence('100% Followed Plan');
      setNotes('');
      setError('');
    }
  }, [isOpen, defaultDate, editingEntry]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const confluenceCount = countConfluences(confluences);
  const computedGrade = calculateGrade(confluences);

  const toggleConfluence = (key: ConfluenceKey) => {
    setConfluences((prev) => ({...prev, [key]: !prev[key]}));
  };

  const handleOutcomeChange = (next: TradeOutcome) => {
    setOutcome(next);
    if (next === 'LOSS') {
      setRMultipleInput('-1.0');
    } else if (next === 'BE') {
      setRMultipleInput('0.0');
    } else {
      setRMultipleInput('2.5');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPair = pair.trim().toUpperCase();
    if (!cleanedPair) {
      setError('Enter a pair or asset symbol (e.g., XAUUSD, NQ, EURUSD).');
      return;
    }

    const parsedR = Number(rMultipleInput);
    if (Number.isNaN(parsedR)) {
      setError('Enter a valid numeric R-multiple.');
      return;
    }

    // Normalize sign consistency for clean process math
    let finalR = Number(parsedR.toFixed(2));
    if (outcome === 'BE') {
      finalR = 0;
    } else if (outcome === 'LOSS' && finalR > 0) {
      finalR = -Math.abs(finalR);
    } else if (outcome === 'WIN' && finalR < 0) {
      finalR = Math.abs(finalR);
    }

    const entry: TradeEntry = {
      id:
        editingEntry?.id ??
        `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: date || getLocalDateString(),
      pair: cleanedPair,
      confluences: {...confluences},
      grade: computedGrade,
      confluenceCount,
      outcome,
      rMultiple: finalR,
      mindset,
      ruleAdherence,
      notes: notes.trim(),
      createdAt: editingEntry?.createdAt ?? Date.now(),
    };

    onSave(entry);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-setup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel-strong flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-w-xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="log-setup-title"
              className="text-base font-semibold tracking-tight text-white"
            >
              {editingEntry ? 'Edit Logged Setup' : 'Log Daily Setup'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              5-Step A+ Confluence Framework · Pure R-Multiple Record
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="setup-logger-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
        >
          {error && (
            <div className="rounded-xl border border-white/25 bg-white/[0.06] px-3.5 py-2.5 text-xs text-white">
              {error}
            </div>
          )}

          {/* Date & Pair */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trade-date"
                className="block text-xs font-medium text-zinc-300"
              >
                Date
              </label>
              <input
                id="trade-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="num-mono mt-1.5 h-11 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="trade-pair"
                className="block text-xs font-medium text-zinc-300"
              >
                Pair / Asset
              </label>
              <input
                id="trade-pair"
                type="text"
                value={pair}
                onChange={(e) => {
                  setPair(e.target.value.toUpperCase());
                  if (error) setError('');
                }}
                placeholder="e.g., XAUUSD, NQ, EURUSD"
                autoComplete="off"
                required
                className="mt-1.5 h-11 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-sm font-medium text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Asset Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_PAIRS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setPair(sym);
                  if (error) setError('');
                }}
                className={`num-mono rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  pair === sym
                    ? 'border-white bg-white text-black'
                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>

          {/* Interactive 5-Step A+ Confluence Checklist */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-300">
                5-Step A+ Confluence Checklist
              </span>
              <span className="num-mono text-xs font-semibold text-white">
                {confluenceCount}/5 · Grade {computedGrade}
              </span>
            </div>

            <div className="mt-2.5 space-y-2">
              {CONFLUENCE_STEPS.map((step) => {
                const active = confluences[step.key];
                return (
                  <button
                    key={step.key}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggleConfluence(step.key)}
                    className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                      active
                        ? 'border-white/35 bg-white/[0.11]'
                        : 'border-white/[0.08] bg-white/[0.02] hover:border-white/18 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        active
                          ? 'border-white bg-white text-black'
                          : 'border-white/25 bg-transparent text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            active ? 'text-white' : 'text-zinc-200'
                          }`}
                        >
                          {step.label}
                        </span>
                        <span className="num-mono text-[10px] text-zinc-500">
                          {step.index}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                        {step.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Outcome & R-Multiple */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <span className="block text-xs font-medium text-zinc-300">
                Outcome
              </span>
              <div
                className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1"
                role="radiogroup"
                aria-label="Trade outcome"
              >
                {(['WIN', 'LOSS', 'BE'] as TradeOutcome[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={outcome === opt}
                    onClick={() => handleOutcomeChange(opt)}
                    className={`num-mono min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                      outcome === opt
                        ? 'bg-white text-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="trade-rmultiple"
                className="block text-xs font-medium text-zinc-300"
              >
                R-Multiple
              </label>
              <div className="relative mt-1.5">
                <input
                  id="trade-rmultiple"
                  type="number"
                  step="0.1"
                  value={rMultipleInput}
                  onChange={(e) => setRMultipleInput(e.target.value)}
                  disabled={outcome === 'BE'}
                  required
                  className="num-mono h-11 w-full rounded-xl border border-white/12 bg-white/[0.04] pr-9 pl-3.5 text-sm font-semibold text-white focus:border-white/40 focus:outline-none disabled:opacity-60"
                />
                <span className="num-mono pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-zinc-400">
                  R
                </span>
              </div>
            </div>
          </div>

          {/* Psychological State & Rule Adherence */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trade-mindset"
                className="block text-xs font-medium text-zinc-300"
              >
                Psychological State
              </label>
              <select
                id="trade-mindset"
                value={mindset}
                onChange={(e) => setMindset(e.target.value as MindsetState)}
                className="mt-1.5 h-11 w-full rounded-xl border border-white/12 bg-[#111114] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
              >
                {MINDSET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#111114] text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="trade-rule"
                className="block text-xs font-medium text-zinc-300"
              >
                Rule Adherence
              </label>
              <select
                id="trade-rule"
                value={ruleAdherence}
                onChange={(e) =>
                  setRuleAdherence(e.target.value as RuleAdherence)
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-white/12 bg-[#111114] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
              >
                {RULE_ADHERENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#111114] text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Confluence & Psychology Notes */}
          <div>
            <label
              htmlFor="trade-notes"
              className="block text-xs font-medium text-zinc-300"
            >
              Confluence &amp; Psychology Notes
            </label>
            <textarea
              id="trade-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document HTF liquidity draw, CISD displacement quality, and emotional composure..."
              className="mt-1.5 w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none"
            />
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#09090b]/95 px-5 py-4 pb-safe sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="setup-logger-form"
            className="min-h-[42px] flex-1 rounded-xl bg-white px-5 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200 sm:flex-none"
          >
            {editingEntry ? 'Save Changes' : 'Save Setup Entry'}
          </button>
        </div>
      </div>
    </div>
  );
};
