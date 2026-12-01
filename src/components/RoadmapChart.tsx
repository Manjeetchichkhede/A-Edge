import React, {useMemo, useState} from 'react';
import {Plus, TrendingUp} from 'lucide-react';
import {EquityPoint} from '../utils/analytics';
import {formatR} from '../types/trade';

interface RoadmapChartProps {
  allPoints: EquityPoint[];
  aPlusPoints: EquityPoint[];
  onLogFirst: () => void;
}

export const RoadmapChart: React.FC<RoadmapChartProps> = ({
  allPoints,
  aPlusPoints,
  onLogFirst,
}) => {
  const [seriesMode, setSeriesMode] = useState<'all' | 'aplus'>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const points = seriesMode === 'all' ? allPoints : aPlusPoints;

  const chartData = useMemo(() => {
    const width = 920;
    const height = 280;
    const padLeft = 52;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 34;

    if (points.length === 0) {
      return null;
    }

    // Prepend origin (0, 0R) so even a single trade draws a clear vector from 0R
    const plotted = [
      {
        index: 0,
        date: 'Start',
        pair: 'Baseline',
        grade: 'A+' as const,
        outcome: 'START',
        rMultiple: 0,
        cumulativeR: 0,
        id: 'origin',
      },
      ...points,
    ];

    const values = plotted.map((p) => p.cumulativeR);
    const rawMin = Math.min(0, ...values);
    const rawMax = Math.max(0, ...values);
    const spread = Math.max(2, rawMax - rawMin);
    const minVal = rawMin - spread * 0.14;
    const maxVal = rawMax + spread * 0.14;
    const range = maxVal - minVal || 1;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const getX = (idx: number) => {
      if (plotted.length <= 1) return padLeft;
      return padLeft + (idx / (plotted.length - 1)) * plotW;
    };

    const getY = (val: number) => {
      return padTop + ((maxVal - val) / range) * plotH;
    };

    const coords = plotted.map((p, i) => ({
      ...p,
      x: getX(i),
      y: getY(p.cumulativeR),
    }));

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const zeroY = getY(0);
    const bottomY = height - padBottom;
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${bottomY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${bottomY.toFixed(1)} Z`;

    // 4 clean horizontal reference ticks
    const tickCount = 4;
    const yTicks = Array.from({length: tickCount + 1}, (_, i) => {
      const val = minVal + ((maxVal - minVal) * i) / tickCount;
      return {val, y: getY(val)};
    });

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      coords,
      linePath,
      areaPath,
      zeroY,
      yTicks,
    };
  }, [points]);

  const inspected =
    activeIndex !== null && chartData && chartData.coords[activeIndex]
      ? chartData.coords[activeIndex]
      : chartData && chartData.coords.length > 1
        ? chartData.coords[chartData.coords.length - 1]
        : null;

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-white">
            Process Roadmap Curve
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Cumulative R-multiple progression across chronological executions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {inspected && inspected.index > 0 && (
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="num-mono text-zinc-300">#{inspected.index}</span>
              <span aria-hidden="true">·</span>
              <span className="num-mono">{inspected.date}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-white">{inspected.pair}</span>
              <span aria-hidden="true">·</span>
              <span className="num-mono text-white">
                {formatR(inspected.cumulativeR)}
              </span>
            </div>
          )}

          <div
            className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5"
            role="tablist"
            aria-label="Curve filter"
          >
            <button
              type="button"
              role="tab"
              aria-selected={seriesMode === 'all'}
              onClick={() => {
                setSeriesMode('all');
                setActiveIndex(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                seriesMode === 'all'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              All Setups
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={seriesMode === 'aplus'}
              onClick={() => {
                setSeriesMode('aplus');
                setActiveIndex(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                seriesMode === 'aplus'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              A+ Only
            </button>
          </div>
        </div>
      </div>

      {!chartData ? (
        <div className="mt-6 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300">
            <TrendingUp className="h-5 w-5" />
          </div>
          <p className="mt-4 text-sm font-medium text-white">
            {seriesMode === 'aplus' && allPoints.length > 0
              ? 'No 5/5 A+ setups logged yet'
              : 'No process curve data yet'}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-400">
            {seriesMode === 'aplus' && allPoints.length > 0
              ? 'Switch back to All Setups or wait for a full 5/5 confluence alignment to start plotting your A+ curve.'
              : 'Every trade you log plots a new point on your cumulative R-multiple trajectory.'}
          </p>
          {allPoints.length === 0 && (
            <button
              type="button"
              onClick={onLogFirst}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Log First Setup
            </button>
          )}
        </div>
      ) : (
        <div className="relative mt-5">
          <svg
            viewBox={`0 0 ${chartData.width} ${chartData.height}`}
            className="h-[240px] w-full select-none sm:h-[275px]"
            role="img"
            aria-label="Cumulative R-Multiple Process Roadmap Curve"
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id="roadmapFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
                <stop offset="68%" stopColor="#ffffff" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal grid lines & Y axis labels */}
            {chartData.yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={chartData.padLeft}
                  y1={tick.y}
                  x2={chartData.width - chartData.padRight}
                  y2={tick.y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <text
                  x={chartData.padLeft - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  fill="#71717a"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatR(tick.val)}
                </text>
              </g>
            ))}

            {/* 0.0R dashed baseline */}
            <line
              x1={chartData.padLeft}
              y1={chartData.zeroY}
              x2={chartData.width - chartData.padRight}
              y2={chartData.zeroY}
              stroke="rgba(255,255,255,0.22)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />

            {/* Gradient area under curve */}
            <path d={chartData.areaPath} fill="url(#roadmapFill)" />

            {/* Main monochrome white growth line */}
            <path
              d={chartData.linePath}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Vertical crosshair on active point */}
            {activeIndex !== null && chartData.coords[activeIndex] && (
              <line
                x1={chartData.coords[activeIndex].x}
                y1={chartData.padTop}
                x2={chartData.coords[activeIndex].x}
                y2={chartData.height - chartData.padBottom}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )}

            {/* Interactive data points */}
            {chartData.coords.map((pt, i) => {
              if (i === 0) return null;
              const isSelected = activeIndex === i;
              const isAPlus = pt.grade === 'A+';
              return (
                <g
                  key={pt.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => setActiveIndex(i)}
                  onFocus={() => setActiveIndex(i)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Trade ${pt.index}, ${pt.pair}, ${pt.grade}, ${formatR(pt.rMultiple)}, cumulative ${formatR(pt.cumulativeR)}`}
                >
                  {/* Generous invisible hit circle for touch ergonomics */}
                  <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5.5 : isAPlus ? 4 : 3}
                    fill={isSelected ? '#ffffff' : isAPlus ? '#ffffff' : '#71717a'}
                    stroke="#050505"
                    strokeWidth="2"
                    filter={isSelected ? 'url(#nodeGlow)' : undefined}
                  />
                </g>
              );
            })}

            {/* X-axis endpoints */}
            <text
              x={chartData.padLeft}
              y={chartData.height - 8}
              fill="#71717a"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              0R Start
            </text>
            <text
              x={chartData.width - chartData.padRight}
              y={chartData.height - 8}
              textAnchor="end"
              fill="#a1a1aa"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {points.length} {points.length === 1 ? 'Setup' : 'Setups'} ·{' '}
              {formatR(points[points.length - 1].cumulativeR)}
            </text>
          </svg>

          {/* Interactive Point Readout Bar below SVG (never clips on mobile!) */}
          {inspected && inspected.index > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-zinc-400">
                <span className="font-medium text-white">
                  {activeIndex !== null ? 'Selected Point' : 'Latest Point'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="num-mono text-zinc-200">{inspected.date}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-zinc-200">{inspected.pair}</span>
                <span aria-hidden="true">·</span>
                <span className="num-mono text-zinc-300">
                  Grade {inspected.grade}
                </span>
              </div>
              <div className="flex items-center gap-3 num-mono">
                <span
                  className={
                    inspected.rMultiple > 0
                      ? 'text-white'
                      : inspected.rMultiple < 0
                        ? 'text-zinc-500'
                        : 'text-zinc-400'
                  }
                >
                  Trade {formatR(inspected.rMultiple)}
                </span>
                <span className="text-zinc-600">/</span>
                <span className="font-semibold text-white">
                  Cum {formatR(inspected.cumulativeR)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
