import {TradeEntry} from '../types/trade';

/**
 * Generates a self-contained single-file HTML PWA ("A+ EDGE") using Tailwind CSS CDN
 * and Lucide Icons CDN with zero build step required.
 */
export function buildStandaloneHtml(currentEntries: TradeEntry[]): string {
  const initialJson = JSON.stringify(currentEntries).replace(/<\/script/gi, '<\\/script');

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>A+ EDGE — Pure R-Multiple Process &amp; Psychology Journal</title>
  <meta name="description" content="Glassmorphic Monochrome Night PWA for pure R-multiple backtesting, 5-step A+ confluence grading, and trader psychology analytics." />
  <meta name="theme-color" content="#050505" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="A+ EDGE" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          }
        }
      }
    };
  </script>
  <style>
    html, body { background: #050505; color: #f4f4f5; font-family: 'Inter', system-ui, sans-serif; overflow-x: hidden; }
    .obsidian-canvas {
      background-color: #050505;
      background-image:
        radial-gradient(62% 45% at 14% -6%, rgba(255,255,255,0.085) 0%, rgba(5,5,5,0) 75%),
        radial-gradient(48% 40% at 88% 8%, rgba(255,255,255,0.055) 0%, rgba(5,5,5,0) 72%);
      background-attachment: fixed;
    }
    .glass { background: rgba(255,255,255,0.032); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid rgba(255,255,255,0.09); }
    .glass-strong { background: rgba(14,14,16,0.92); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); border: 1px solid rgba(255,255,255,0.12); }
    .num-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
    .cal-win { background: linear-gradient(155deg, rgba(255,255,255,0.17) 0%, rgba(255,255,255,0.075) 100%); border-color: rgba(255,255,255,0.3); }
    .cal-loss { background: rgba(24,24,27,0.85); border-color: rgba(63,63,70,0.48); }
  </style>
</head>
<body class="obsidian-canvas min-h-screen pb-24 md:pb-12">
  <header class="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/80 backdrop-blur-xl">
    <div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
      <div class="flex items-center gap-2.5">
        <span class="num-mono flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white text-xs font-bold text-black">A+</span>
        <span class="text-sm font-semibold tracking-tight text-white">A+ EDGE</span>
      </div>
      <nav class="hidden items-center gap-6 md:flex">
        <button id="nav-overview" onclick="setTab('overview')" class="text-sm font-medium text-white">Overview</button>
        <button id="nav-calendar" onclick="setTab('calendar')" class="text-sm font-medium text-zinc-400 hover:text-white">Backtested Data</button>
      </nav>
      <button onclick="openModal()" class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-black hover:bg-zinc-200">
        <i data-lucide="plus" class="h-3.5 w-3.5"></i> Log Setup
      </button>
    </div>
  </header>

  <main id="app-root" class="mx-auto max-w-7xl px-4 py-6 sm:px-6"></main>

  <nav class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-[#050505]/90 backdrop-blur-xl md:hidden">
    <button onclick="setTab('overview')" class="flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-zinc-300">
      <i data-lucide="activity" class="h-4 w-4"></i> Overview
    </button>
    <button onclick="openModal()" class="flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-white">
      <i data-lucide="plus-circle" class="h-5 w-5"></i> Log Setup
    </button>
    <button onclick="setTab('calendar')" class="flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-zinc-300">
      <i data-lucide="calendar" class="h-4 w-4"></i> Backtested
    </button>
  </nav>

  <div id="modal-backdrop" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
    <form id="entry-form" onsubmit="saveEntry(event)" class="glass-strong max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 space-y-4">
      <div class="flex items-center justify-between border-b border-white/10 pb-3">
        <h2 class="text-base font-semibold text-white">Log Daily Setup</h2>
        <button type="button" onclick="closeModal()" class="text-zinc-400 hover:text-white"><i data-lucide="x" class="h-4 w-4"></i></button>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="text-xs text-zinc-400">Date</label>
          <input id="f-date" type="date" required class="num-mono mt-1 h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white" />
        </div>
        <div>
          <label class="text-xs text-zinc-400">Pair / Asset</label>
          <input id="f-pair" type="text" required placeholder="XAUUSD" class="mt-1 h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white uppercase" />
        </div>
      </div>
      <div>
        <div class="flex items-center justify-between text-xs"><span class="text-zinc-300">5-Step A+ Checklist</span><span id="f-grade" class="num-mono font-semibold text-white">0/5 · Grade C</span></div>
        <div id="f-checks" class="mt-2 space-y-1.5"></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="text-xs text-zinc-400">Outcome</label>
          <select id="f-outcome" onchange="autoR()" class="num-mono mt-1 h-10 w-full rounded-lg border border-white/15 bg-[#111114] px-3 text-sm text-white">
            <option value="WIN">WIN</option><option value="LOSS">LOSS</option><option value="BE">BE</option>
          </select>
        </div>
        <div>
          <label class="text-xs text-zinc-400">R-Multiple</label>
          <input id="f-rmult" type="number" step="0.1" value="2.5" required class="num-mono mt-1 h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="text-xs text-zinc-400">Psychological State</label>
          <select id="f-mindset" class="mt-1 h-10 w-full rounded-lg border border-white/15 bg-[#111114] px-2.5 text-xs text-white">
            <option>Calm &amp; Patient</option><option>High Confidence</option><option>Hesitant</option><option>FOMO / Rushed</option><option>Revenge Mindset</option>
          </select>
        </div>
        <div>
          <label class="text-xs text-zinc-400">Rule Adherence</label>
          <select id="f-rule" class="mt-1 h-10 w-full rounded-lg border border-white/15 bg-[#111114] px-2.5 text-xs text-white">
            <option>100% Followed Plan</option><option>Partial Rule Break</option><option>Broke Rules</option>
          </select>
        </div>
      </div>
      <div>
        <label class="text-xs text-zinc-400">Notes</label>
        <textarea id="f-notes" rows="2" class="mt-1 w-full rounded-lg border border-white/15 bg-white/5 p-2.5 text-sm text-white"></textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="rounded-lg border border-white/15 px-4 py-2 text-xs text-zinc-300">Cancel</button>
        <button type="submit" class="rounded-lg bg-white px-5 py-2 text-xs font-semibold text-black">Save Entry</button>
      </div>
    </form>
  </div>

  <script>
    const KEY = 'aplus_edge_entries_v1';
    const STEPS = [
      ['dailyBias', 'Daily Bias', 'HTF narrative & draw on liquidity aligned'],
      ['liqSweep', 'Liq Sweep', 'Key session/swing high or low swept'],
      ['cisd', 'CISD', 'Change in State of Delivery confirmed'],
      ['bbFvg', 'BB & FVG', 'Breaker Block + Fair Value Gap overlap'],
      ['volImbalance', 'Volume Imbalance', 'Prior move volume overpowered by CISD candle']
    ];
    let entries = (() => {
      try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : ${initialJson}; } catch { return []; }
    })();
    let tab = 'overview';
    let today = new Date().toISOString().slice(0, 10);
    let selectedDate = today;

    function fmtR(v) { const n = Math.abs(v) < 0.005 ? 0 : v; return (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n).toFixed(1) + 'R'; }
    function persist() { localStorage.setItem(KEY, JSON.stringify(entries)); }
    function setTab(t) { tab = t; render(); }

    function openModal(dateStr) {
      document.getElementById('f-date').value = dateStr || selectedDate || today;
      document.getElementById('f-pair').value = '';
      document.getElementById('f-outcome').value = 'WIN';
      document.getElementById('f-rmult').value = '2.5';
      document.getElementById('f-notes').value = '';
      const box = document.getElementById('f-checks');
      box.innerHTML = STEPS.map(([k, l, d]) =>
        '<label class="flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-xs"><input type="checkbox" data-key="' + k + '" onchange="updateGrade()" class="mt-0.5 accent-white" /><span><strong class="text-white">' + l + '</strong><span class="block text-[11px] text-zinc-400">' + d + '</span></span></label>'
      ).join('');
      updateGrade();
      document.getElementById('modal-backdrop').classList.remove('hidden');
      document.getElementById('modal-backdrop').classList.add('flex');
    }
    function closeModal() {
      document.getElementById('modal-backdrop').classList.add('hidden');
      document.getElementById('modal-backdrop').classList.remove('flex');
    }
    function autoR() {
      const o = document.getElementById('f-outcome').value;
      document.getElementById('f-rmult').value = o === 'LOSS' ? '-1.0' : o === 'BE' ? '0.0' : '2.5';
    }
    function updateGrade() {
      const c = document.querySelectorAll('#f-checks input:checked').length;
      const g = c === 5 ? 'A+' : c >= 3 ? 'B' : 'C';
      document.getElementById('f-grade').textContent = c + '/5 · Grade ' + g;
    }
    function saveEntry(e) {
      e.preventDefault();
      const confluences = {};
      document.querySelectorAll('#f-checks input').forEach(el => confluences[el.dataset.key] = el.checked);
      const count = Object.values(confluences).filter(Boolean).length;
      const grade = count === 5 ? 'A+' : count >= 3 ? 'B' : 'C';
      const outcome = document.getElementById('f-outcome').value;
      let r = Number(document.getElementById('f-rmult').value) || 0;
      if (outcome === 'BE') r = 0;
      if (outcome === 'LOSS' && r > 0) r = -r;
      if (outcome === 'WIN' && r < 0) r = Math.abs(r);
      entries.push({
        id: 'tr-' + Date.now(),
        date: document.getElementById('f-date').value,
        pair: document.getElementById('f-pair').value.trim().toUpperCase(),
        confluences, grade, confluenceCount: count, outcome, rMultiple: r,
        mindset: document.getElementById('f-mindset').value,
        ruleAdherence: document.getElementById('f-rule').value,
        notes: document.getElementById('f-notes').value.trim(),
        createdAt: Date.now()
      });
      persist(); closeModal(); render();
    }
    function delEntry(id) { entries = entries.filter(x => x.id !== id); persist(); render(); }

    function render() {
      const root = document.getElementById('app-root');
      const netR = entries.reduce((s, e) => s + e.rMultiple, 0);
      const wins = entries.filter(e => e.outcome === 'WIN').length;
      const losses = entries.filter(e => e.outcome === 'LOSS').length;
      const be = entries.filter(e => e.outcome === 'BE').length;
      const wr = wins + losses > 0 ? ((wins / (wins + losses)) * 100).toFixed(1) : '0.0';
      const aPlus = entries.filter(e => e.grade === 'A+').length;
      const grossW = entries.filter(e => e.rMultiple > 0).reduce((s, e) => s + e.rMultiple, 0);
      const grossL = entries.filter(e => e.rMultiple < 0).reduce((s, e) => s + Math.abs(e.rMultiple), 0);
      const ratio = entries.length === 0 ? '—' : grossL === 0 ? (grossW > 0 ? '∞' : '0.00') : (grossW / grossL).toFixed(2);
      const avgR = entries.length ? (netR / entries.length).toFixed(2) : '0.00';

      if (tab === 'overview') {
        root.innerHTML = \`
          <div class="space-y-6">
            <section class="glass rounded-2xl p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div><p class="text-xs text-zinc-400">A+ EDGE · Pure Process Analytics</p><h1 class="mt-1 text-xl font-semibold text-white">5-Step Confluence &amp; R-Multiple Tracker</h1></div>
              <div class="num-mono text-right"><p class="text-xs text-zinc-400">A+ Setups Taken</p><p class="text-2xl font-semibold text-white">\${aPlus} / \${entries.length}</p></div>
            </section>
            <section class="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div class="glass rounded-2xl p-4"><p class="text-xs text-zinc-400">Net Edge Return</p><p class="num-mono mt-2 text-2xl font-semibold text-white">\${fmtR(netR)}</p></div>
              <div class="glass rounded-2xl p-4"><p class="text-xs text-zinc-400">Win Rate</p><p class="num-mono mt-2 text-2xl font-semibold text-white">\${wr}%</p><p class="num-mono text-[11px] text-zinc-500">\${wins}W-\${losses}L-\${be}BE</p></div>
              <div class="glass rounded-2xl p-4"><p class="text-xs text-zinc-400">Edge Ratio</p><p class="num-mono mt-2 text-2xl font-semibold text-white">\${ratio}</p></div>
              <div class="glass rounded-2xl p-4"><p class="text-xs text-zinc-400">Avg R Expectancy</p><p class="num-mono mt-2 text-2xl font-semibold text-white">\${Number(avgR)>=0?'+':''}\${avgR}R</p></div>
            </section>
            <section class="glass rounded-2xl p-5 overflow-x-auto">
              <h2 class="text-sm font-semibold text-white mb-4">Recent Backtest Entries</h2>
              \${entries.length === 0 ? '<p class="text-xs text-zinc-500 py-6 text-center">No entries yet. Click Log Setup to begin.</p>' : \`
                <table class="w-full min-w-[600px] text-left text-xs">
                  <thead><tr class="border-b border-white/10 text-zinc-500"><th class="py-2">Date</th><th>Pair</th><th>Grade</th><th>Mindset</th><th>Outcome</th><th class="text-right">R-Multiple</th><th></th></tr></thead>
                  <tbody class="divide-y divide-white/5">\${[...entries].reverse().map(e => \`
                    <tr><td class="num-mono py-3 text-zinc-300">\${e.date}</td><td class="font-medium text-white">\${e.pair}</td><td class="num-mono">\${e.grade} (\${e.confluenceCount}/5)</td><td class="text-zinc-400">\${e.mindset}</td><td class="num-mono">\${e.outcome}</td><td class="num-mono text-right font-semibold text-white">\${fmtR(e.rMultiple)}</td><td class="text-right"><button onclick="delEntry('\${e.id}')" class="text-zinc-500 hover:text-white">Delete</button></td></tr>
                  \`).join('')}</tbody>
                </table>\`}
            </section>
          </div>\`;
      } else {
        const dayItems = entries.filter(e => e.date === selectedDate);
        root.innerHTML = \`
          <div class="glass rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-semibold text-white">Backtested Data · <span class="num-mono">\${selectedDate}</span></h2>
              <div class="flex items-center gap-2">
                <input type="date" value="\${selectedDate}" onchange="selectedDate=this.value;render()" class="num-mono h-9 rounded-lg border border-white/15 bg-white/5 px-3 text-xs text-white" />
                <button onclick="openModal(selectedDate)" class="h-9 rounded-lg bg-white px-3 text-xs font-semibold text-black">+ Add Entry</button>
              </div>
            </div>
            \${dayItems.length === 0 ? '<p class="text-xs text-zinc-500 py-6 text-center">No entries for this date.</p>' : dayItems.map(e => \`
              <div class="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex items-start justify-between">
                <div><p class="font-semibold text-white">\${e.pair} · <span class="num-mono text-xs text-zinc-400">Grade \${e.grade}</span></p><p class="text-xs text-zinc-400 mt-1">\${e.mindset} · \${e.ruleAdherence}</p><p class="text-xs text-zinc-500 mt-2">\${e.notes || ''}</p></div>
                <div class="text-right"><p class="num-mono font-semibold text-white">\${fmtR(e.rMultiple)}</p><button onclick="delEntry('\${e.id}')" class="mt-2 text-[11px] text-zinc-500 hover:text-white">Delete</button></div>
              </div>
            \`).join('')}
          </div>\`;
      }
      if (window.lucide) lucide.createIcons();
    }
    render();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtml(entries: TradeEntry[]): void {
  const html = buildStandaloneHtml(entries);
  const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'a-plus-edge.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
