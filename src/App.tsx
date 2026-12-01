import {useEffect, useMemo, useState} from 'react';
import {
  Activity,
  Calendar,
  Download,
  Plus,
  WifiOff,
} from 'lucide-react';
import {
  TradeEntry,
  calculateGrade,
  countConfluences,
  createEmptyConfluences,
  getLocalDateString,
} from './types/trade';
import {computeMetrics} from './utils/analytics';
import {generateSampleEntries} from './utils/demoData';
import {downloadStandaloneHtml} from './utils/standaloneExport';
import {useOnlineStatus, usePWAInstall} from './hooks/usePWAInstall';
import {OverviewTab} from './components/OverviewTab';
import {BacktestedDataTab} from './components/BacktestedDataTab';
import {LogSetupModal} from './components/LogSetupModal';
import {InstallGuideModal} from './components/InstallGuideModal';

const STORAGE_KEY = 'aplus_edge_entries_v1';

type ActiveTab = 'overview' | 'calendar';

function loadStoredEntries(): TradeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TradeEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.date === 'string' &&
        typeof item.pair === 'string' &&
        typeof item.rMultiple === 'number'
    );
  } catch {
    return [];
  }
}

export default function App() {
  // Initialize cleanly with 0 trades by default unless persisted in localStorage
  const [entries, setEntries] = useState<TradeEntry[]>(loadStoredEntries);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateString);

  // Modals
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logDefaultDate, setLogDefaultDate] = useState<string>(
    getLocalDateString
  );
  const [editingEntry, setEditingEntry] = useState<TradeEntry | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  // Transient confirmation toast
  const [toast, setToast] = useState<string | null>(null);

  const {isInstallable, isInstalled, install} = usePWAInstall();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [entries]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const metrics = useMemo(() => computeMetrics(entries), [entries]);

  const showToast = (message: string) => setToast(message);

  const handleOpenNewSetup = (dateOverride?: string) => {
    setEditingEntry(null);
    setLogDefaultDate(dateOverride || getLocalDateString());
    setLogModalOpen(true);
  };

  const handleEditEntry = (entry: TradeEntry) => {
    setEditingEntry(entry);
    setLogDefaultDate(entry.date);
    setLogModalOpen(true);
  };

  const handleSaveEntry = (saved: TradeEntry) => {
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [...prev, saved];
    });
    setSelectedDate(saved.date);
    showToast(
      editingEntry
        ? `Updated ${saved.pair} (${saved.grade})`
        : `Logged ${saved.pair} · Grade ${saved.grade}`
    );
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    showToast('Setup entry removed');
  };

  const handleLoadDemoData = () => {
    const sample = generateSampleEntries();
    setEntries(sample);
    if (sample.length > 0) {
      setSelectedDate(sample[sample.length - 1].date);
    }
    showToast(`Loaded ${sample.length} sample backtest entries`);
  };

  const handleClearAll = () => {
    setEntries([]);
    showToast('Cleared all entries — clean slate restored');
  };

  const handleExportJson = () => {
    const payload = {
      app: 'A+ EDGE',
      exportedAt: new Date().toISOString(),
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `a-plus-edge-backup-${getLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: unknown[] | null = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.entries)
          ? parsed.entries
          : null;

      if (!list) {
        showToast('Invalid JSON backup structure');
        return;
      }

      const sanitized: TradeEntry[] = list
        .filter(
          (item: unknown): item is Record<string, unknown> =>
            !!item && typeof item === 'object'
        )
        .map((raw: Record<string, unknown>, idx: number) => {
          const baseConf = createEmptyConfluences();
          const rawConf =
            raw.confluences && typeof raw.confluences === 'object'
              ? (raw.confluences as Record<string, unknown>)
              : {};
          const confluences = {
            dailyBias: Boolean(rawConf.dailyBias),
            liqSweep: Boolean(rawConf.liqSweep),
            cisd: Boolean(rawConf.cisd),
            bbFvg: Boolean(rawConf.bbFvg),
            volImbalance: Boolean(rawConf.volImbalance),
          };
          const mergedConf = {...baseConf, ...confluences};
          const outcome =
            raw.outcome === 'WIN' || raw.outcome === 'LOSS' || raw.outcome === 'BE'
              ? raw.outcome
              : 'WIN';
          const rVal = Number(raw.rMultiple);
          return {
            id:
              typeof raw.id === 'string'
                ? raw.id
                : `imp-${Date.now()}-${idx}`,
            date:
              typeof raw.date === 'string' ? raw.date : getLocalDateString(),
            pair:
              typeof raw.pair === 'string'
                ? raw.pair.toUpperCase()
                : 'UNKNOWN',
            confluences: mergedConf,
            grade: calculateGrade(mergedConf),
            confluenceCount: countConfluences(mergedConf),
            outcome,
            rMultiple: Number.isNaN(rVal) ? 0 : Number(rVal.toFixed(2)),
            mindset:
              typeof raw.mindset === 'string'
                ? (raw.mindset as TradeEntry['mindset'])
                : 'Calm & Patient',
            ruleAdherence:
              typeof raw.ruleAdherence === 'string'
                ? (raw.ruleAdherence as TradeEntry['ruleAdherence'])
                : '100% Followed Plan',
            notes: typeof raw.notes === 'string' ? raw.notes : '',
            createdAt:
              typeof raw.createdAt === 'number'
                ? raw.createdAt
                : Date.now() + idx,
          };
        });

      setEntries(sanitized);
      showToast(`Imported ${sanitized.length} backtest entries`);
    } catch {
      showToast('Could not read JSON backup file');
    }
  };

  return (
    <div className="obsidian-canvas min-h-screen text-zinc-100">
      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Header */}
      <header className="glass-nav sticky top-0 z-40 border-b border-white/[0.08]">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
          >
            <span className="num-mono flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold tracking-tight text-black">
              A+
            </span>
            <span className="text-sm font-semibold tracking-tight text-white sm:text-base">
              A+ EDGE
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`relative py-1 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === 'overview'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Overview
              {activeTab === 'overview' && (
                <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              className={`relative py-1 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === 'calendar'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Backtested Data
              {activeTab === 'calendar' && (
                <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="py-1 text-sm font-medium whitespace-nowrap text-zinc-400 transition-colors hover:text-white"
            >
              {isInstalled ? 'Guide & Data' : 'Install App'}
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              aria-label="Install App and Guide"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium whitespace-nowrap text-zinc-200 transition-colors hover:border-white/25 md:hidden"
            >
              <Download className="h-3.5 w-3.5" />
              {isInstalled ? 'Guide' : 'Install'}
            </button>

            <button
              type="button"
              onClick={() => handleOpenNewSetup()}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-black transition-colors hover:bg-zinc-200 md:inline-flex"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              Log Setup
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pt-8 md:pb-14">
        {activeTab === 'overview' ? (
          <OverviewTab
            entries={entries}
            metrics={metrics}
            onLogSetup={() => handleOpenNewSetup()}
            onEditEntry={handleEditEntry}
            onDeleteEntry={handleDeleteEntry}
            onOpenGuide={() => setGuideOpen(true)}
          />
        ) : (
          <BacktestedDataTab
            entries={entries}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onAddEntryForDate={(d) => handleOpenNewSetup(d)}
            onEditEntry={handleEditEntry}
            onDeleteEntry={handleDeleteEntry}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onClearAll={handleClearAll}
          />
        )}
      </main>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="glass-nav fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.09] pb-safe md:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
              activeTab === 'overview' ? 'text-white' : 'text-zinc-500'
            }`}
          >
            <Activity className="h-5 w-5" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
              activeTab === 'calendar' ? 'text-white' : 'text-zinc-500'
            }`}
          >
            <Calendar className="h-5 w-5" />
            <span>Backtested</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleOpenNewSetup(
                activeTab === 'calendar' ? selectedDate : undefined
              )
            }
            className="flex h-full flex-col items-center justify-center gap-1 text-[10px] font-semibold text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-black">
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </span>
            <span>Log Setup</span>
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <Download className="h-5 w-5" />
            <span>{isInstalled ? 'Guide' : 'Install'}</span>
          </button>
        </div>
      </nav>

      {/* Daily Setup Logger Modal */}
      <LogSetupModal
        isOpen={logModalOpen}
        defaultDate={logDefaultDate}
        editingEntry={editingEntry}
        onClose={() => setLogModalOpen(false)}
        onSave={handleSaveEntry}
      />

      {/* Install App & Guide Modal */}
      <InstallGuideModal
        isOpen={guideOpen}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        entryCount={entries.length}
        onClose={() => setGuideOpen(false)}
        onNativeInstall={install}
        onLoadDemoData={handleLoadDemoData}
        onClearAllData={handleClearAll}
        onDownloadStandalone={() => {
          downloadStandaloneHtml(entries);
          showToast('Downloaded standalone a-plus-edge.html');
        }}
      />

      {/* Offline Mode Indicator */}
      {!isOnline && (
        <div
          role="status"
          className="glass-panel-strong fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-200 md:bottom-5"
        >
          <WifiOff className="h-3.5 w-3.5 text-zinc-400" />
          Offline Mode — Local data active
        </div>
      )}

      {/* Subtle Action Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-panel-strong fixed right-4 bottom-20 z-50 rounded-xl px-4 py-2.5 text-xs font-medium text-white md:bottom-5"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
