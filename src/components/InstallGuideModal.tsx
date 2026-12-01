import React, {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileCode2,
  Monitor,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';

interface InstallGuideModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  entryCount: number;
  onClose: () => void;
  onNativeInstall: () => Promise<boolean>;
  onLoadDemoData: () => void;
  onClearAllData: () => void;
  onDownloadStandalone: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  isInstallable,
  isInstalled,
  entryCount,
  onClose,
  onNativeInstall,
  onLoadDemoData,
  onClearAllData,
  onDownloadStandalone,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel-strong flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-w-xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="install-guide-title"
              className="text-base font-semibold tracking-tight text-white"
            >
              Install A+ EDGE &amp; Workspace Guide
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Cross-platform PWA installation, offline storage, and demo controls
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Native PWA Install Action */}
          <div className="rounded-xl border border-white/12 bg-white/[0.03] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  {isInstalled
                    ? 'Installed in Standalone App Mode'
                    : 'Install as a Native App'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {isInstalled
                    ? 'A+ EDGE is running natively with offline caching and localStorage persistence.'
                    : 'Run A+ EDGE full-screen without browser toolbars on Desktop or Smartphone.'}
                </p>
              </div>
              {isInstalled ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-white">
                  <CheckCircle2 className="h-4 w-4" />
                  Active PWA
                </span>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    await onNativeInstall();
                  }}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-black transition-colors hover:bg-zinc-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install App Now
                </button>
              ) : null}
            </div>
          </div>

          {/* Platform Instructions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Windows / macOS Desktop */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-white">
                <Monitor className="h-4 w-4 text-zinc-300" />
                <h3 className="text-xs font-semibold">
                  Windows / macOS (Chrome &amp; Edge)
                </h3>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                <li>
                  1. Open A+ EDGE in <strong className="text-zinc-200">Chrome</strong> or{' '}
                  <strong className="text-zinc-200">Edge</strong>.
                </li>
                <li>
                  2. Click the <strong className="text-zinc-200">Install</strong> icon on
                  the right side of the address bar (or Menu → Save and share →
                  Install page as app).
                </li>
                <li>
                  3. Confirm <strong className="text-zinc-200">Install</strong> to pin A+
                  EDGE to your Taskbar or Applications folder.
                </li>
              </ol>
            </div>

            {/* Android & iOS */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-white">
                <Smartphone className="h-4 w-4 text-zinc-300" />
                <h3 className="text-xs font-semibold">
                  Android (Chrome) &amp; iOS (Safari)
                </h3>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                <li>
                  <strong className="text-zinc-200">Android Chrome:</strong> Tap the{' '}
                  <strong className="text-zinc-200">⋮ Menu</strong> icon in the top-right
                  and tap <strong className="text-zinc-200">Add to Home screen</strong> →{' '}
                  <strong className="text-zinc-200">Install</strong>.
                </li>
                <li>
                  <strong className="text-zinc-200">iOS Safari:</strong> Tap the{' '}
                  <strong className="text-zinc-200">Share</strong> button at the bottom
                  bar, scroll down, and tap{' '}
                  <strong className="text-zinc-200">Add to Home Screen</strong>.
                </li>
              </ol>
            </div>
          </div>

          {/* Standalone Zero-Build HTML Export */}
          <div className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
              <div>
                <p className="text-xs font-semibold text-white">
                  Single-File HTML Portable Copy
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-400">
                  Download a self-contained <span className="num-mono">a-plus-edge.html</span>{' '}
                  file using Tailwind &amp; Lucide via CDN with zero build step.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDownloadStandalone}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white transition-colors hover:border-white/30 hover:bg-white/[0.1]"
            >
              <Download className="h-3.5 w-3.5" />
              Download HTML
            </button>
          </div>

          {/* Data Management (Demo Data / Clear Slate) */}
          <div className="border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">
                Workspace Data &amp; Clean Slate Controls
              </h3>
              <span className="num-mono text-xs text-zinc-500">
                {entryCount} {entryCount === 1 ? 'entry' : 'entries'} stored locally
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              A+ EDGE starts with an empty clean slate (0 trades) and saves all
              entries automatically to browser <span className="num-mono">localStorage</span>.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onLoadDemoData();
                  onClose();
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-black transition-colors hover:bg-zinc-200"
              >
                <Database className="h-3.5 w-3.5" />
                Load Sample Demo Data
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={entryCount === 0}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium whitespace-nowrap text-zinc-300 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All Data
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-zinc-950 px-3 py-1.5">
                  <span className="text-xs text-zinc-300">Reset to 0 trades?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmClear(false);
                      onClose();
                    }}
                    className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-black hover:bg-zinc-200"
                  >
                    Yes, Clear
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

        {/* Footer */}
        <div className="flex justify-end border-t border-white/10 bg-[#09090b]/95 px-5 py-3.5 pb-safe sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-white/15 px-5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
