import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';

type TimeRange = 'Daily' | 'Weekly' | 'Monthly';

const HEATMAP_ROWS: { day: string; blocks: { intensity: number; hours: string }[] }[] = [
  {
    day: 'Mon',
    blocks: [
      { intensity: 3, hours: '2.4h' },
      { intensity: 0, hours: '0.3h' },
      { intensity: 1, hours: '1.1h' },
      { intensity: 2, hours: '1.4h' },
    ],
  },
  {
    day: 'Tue',
    blocks: [
      { intensity: 3, hours: '2.6h' },
      { intensity: 1, hours: '0.9h' },
      { intensity: 0, hours: '0.2h' },
      { intensity: 2, hours: '2.4h' },
    ],
  },
  {
    day: 'Wed',
    blocks: [
      { intensity: 3, hours: '2.1h' },
      { intensity: 0, hours: '0.4h' },
      { intensity: 3, hours: '1.8h' },
      { intensity: 0, hours: '0.5h' },
    ],
  },
  {
    day: 'Thu',
    blocks: [
      { intensity: 4, hours: '3.1h' },
      { intensity: 1, hours: '1.2h' },
      { intensity: 1, hours: '0.9h' },
      { intensity: 3, hours: '1.3h' },
    ],
  },
  {
    day: 'Fri',
    blocks: [
      { intensity: 3, hours: '2.2h' },
      { intensity: 0, hours: '0.2h' },
      { intensity: 0, hours: '0.4h' },
      { intensity: 2, hours: '1.6h' },
    ],
  },
  {
    day: 'Sat',
    blocks: [
      { intensity: 1, hours: '1.0h' },
      { intensity: 2, hours: '1.5h' },
      { intensity: 0, hours: '0.2h' },
      { intensity: 0, hours: '0.3h' },
    ],
  },
  {
    day: 'Sun',
    blocks: [
      { intensity: 0, hours: '0.4h' },
      { intensity: 1, hours: '0.8h' },
      { intensity: 3, hours: '1.7h' },
      { intensity: 2, hours: '1.1h' },
    ],
  },
];

const BLOCK_WINDOWS = ['06-12', '12-16', '16-20', '20-00'];

export const AnalyticsView: React.FC = () => {
  const { activities, sessions, exportData, todayFocusMinutes, weeklyFocusMinutes, avgFocusScore } =
    useFocusFlow();

  const [range, setRange] = useState<TimeRange>('Weekly');
  const [selectedCell, setSelectedCell] = useState<{
    day: string;
    window: string;
    hours: string;
  } | null>(null);
  const [exportStatus, setExportStatus] = useState<'idle' | 'done'>('idle');

  const topActivity = useMemo(() => {
    return [...activities].sort((a, b) => b.weeklyHours - a.weeklyHours)[0] ?? activities[0];
  }, [activities]);

  const peakSessionMin = useMemo(() => {
    return sessions.reduce((max, s) => Math.max(max, s.durationMinutes), 90);
  }, [sessions]);

  const totalDisplay = useMemo(() => {
    if (range === 'Daily') {
      return `${Math.floor(todayFocusMinutes / 60)}h ${todayFocusMinutes % 60}m`;
    }
    if (range === 'Weekly') {
      return `${Math.floor(weeklyFocusMinutes / 60)}h ${weeklyFocusMinutes % 60}m`;
    }
    const monthlyMin = weeklyFocusMinutes * 4;
    return `${Math.floor(monthlyMin / 60)}h ${monthlyMin % 60}m`;
  }, [range, todayFocusMinutes, weeklyFocusMinutes]);

  const trendSeries = useMemo(() => {
    if (range === 'Daily') {
      return {
        labels: ['06h', '09h', '12h', '15h', '18h', '21h', '24h'],
        points: [10, 82, 65, 48, 72, 35, 18],
        peakIdx: 1,
        peakWindow: '09:00 - 12:00',
      };
    }
    if (range === 'Monthly') {
      return {
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
        points: [42, 68, 86, 78],
        peakIdx: 2,
        peakWindow: 'Week 3 Peak',
      };
    }
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      points: [52, 64, 48, 92, 54, 38, 62],
      peakIdx: 3,
      peakWindow: '09:00 - 12:00',
    };
  }, [range]);

  const allocations = useMemo(() => {
    const core = activities
      .filter((a) => a.category === 'Core Tech')
      .reduce((s, a) => s + a.weeklyHours, 0);
    const algo = activities
      .filter((a) => a.category === 'Algorithms')
      .reduce((s, a) => s + a.weeklyHours, 0);
    const aiml = activities
      .filter((a) => a.category === 'AI & ML')
      .reduce((s, a) => s + a.weeklyHours, 0);
    const custom = activities
      .filter((a) => a.category === 'Custom')
      .reduce((s, a) => s + a.weeklyHours, 0);
    const total = Math.max(1, core + algo + aiml + custom);
    const p1 = Math.round((core / total) * 100);
    const p2 = Math.round((algo / total) * 100);
    const p3 = Math.round((aiml / total) * 100);
    const p4 = Math.max(0, 100 - p1 - p2 - p3);
    return [
      { label: 'Engineering', pct: p1, barClass: 'bg-secondary', dotClass: 'bg-secondary', textClass: 'text-secondary' },
      { label: 'Algorithms', pct: p2, barClass: 'bg-primary', dotClass: 'bg-primary', textClass: 'text-primary' },
      { label: 'AI Research', pct: p3, barClass: 'bg-tertiary-container', dotClass: 'bg-tertiary-container', textClass: 'text-tertiary' },
      { label: 'Custom & Arch', pct: p4, barClass: 'bg-surface-variant', dotClass: 'bg-outline', textClass: 'text-on-surface-variant' },
    ];
  }, [activities]);

  const handleDownload = () => {
    exportData('csv');
    setExportStatus('done');
    window.setTimeout(() => setExportStatus('idle'), 2200);
  };

  // Build smooth SVG path for Productivity Density chart
  const svgChart = useMemo(() => {
    const pts = trendSeries.points;
    const w = 320;
    const h = 110;
    const coords = pts.map((v, i) => ({
      x: pts.length > 1 ? (i / (pts.length - 1)) * w : w / 2,
      y: h - (v / 100) * 88 - 8,
    }));
    const d = coords.reduce((acc, pt, idx) => {
      if (idx === 0) return `M ${pt.x},${pt.y}`;
      const prev = coords[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx},${prev.y} ${cx},${pt.y} ${pt.x},${pt.y}`;
    }, '');
    const area = `${d} L ${w},120 L 0,120 Z`;
    const peakCoord = coords[trendSeries.peakIdx] ?? coords[0];
    return { d, area, peakCoord };
  }, [trendSeries]);

  return (
    <div className="space-y-6">
      {/* Header & Segment Filter */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] text-secondary uppercase tracking-widest">
            Performance Telemetry
          </p>
          <h2 className="font-display text-2xl font-bold text-on-surface mt-0.5">
            Focus Analytics &amp; Insights
          </h2>
        </div>

        <div className="bg-surface-container-low p-1 rounded-xl flex items-center border border-outline-variant/20">
          {(['Daily', 'Weekly', 'Monthly'] as TimeRange[]).map((item) => {
            const active = range === item;
            return (
              <button
                key={item}
                onClick={() => setRange(item)}
                className={`px-4 py-1.5 rounded-lg font-display text-xs transition-all whitespace-nowrap ${
                  active
                    ? 'bg-surface-container-highest text-primary font-semibold shadow-[0_0_12px_rgba(208,188,255,0.2)]'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Metrics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Total Focus Time */}
        <div className="lg:col-span-5 bg-surface-container rounded-2xl p-5 border border-outline-variant/20 flex items-center justify-between gap-4 relative overflow-hidden">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-primary shrink-0">
              <Icon name="timelapse" className="text-2xl" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] text-on-surface-variant uppercase">
                Total Focus Time ({range})
              </p>
              <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
                <span className="font-mono text-2xl font-bold tabular-nums text-on-surface">
                  {totalDisplay}
                </span>
                <span className="inline-flex items-center font-mono text-xs text-secondary">
                  <Icon name="trending_up" className="text-sm mr-0.5" />
                  +14%
                </span>
              </div>
            </div>
          </div>
          <div className="w-16 h-8 shrink-0">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 64 32" aria-hidden="true">
              <path
                d="M0,24 Q16,28 32,12 T64,4"
                fill="none"
                stroke="#7bd0ff"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
              <circle cx="64" cy="4" fill="#7bd0ff" r="3" />
            </svg>
          </div>
        </div>

        {/* Focus Score */}
        <div className="lg:col-span-3 bg-surface-container rounded-2xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-on-surface-variant">Focus Score</span>
            <Icon name="bolt" filled className="text-secondary text-lg" />
          </div>
          <div>
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {avgFocusScore}
              <span className="text-xs text-outline font-normal">/100</span>
            </div>
            <p className="text-xs text-secondary mt-0.5">Deep flow state</p>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-secondary h-full rounded-full"
              style={{ width: `${avgFocusScore}%` }}
            />
          </div>
        </div>

        {/* Peak Session */}
        <div className="lg:col-span-4 bg-surface-container rounded-2xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-on-surface-variant">Peak Session</span>
            <Icon name="local_fire_department" filled className="text-primary text-lg" />
          </div>
          <div>
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {Math.floor(peakSessionMin / 60)}h {peakSessionMin % 60}m
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">Longest unbroken block</p>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-full rounded-full w-[84%]" />
          </div>
        </div>
      </section>

      {/* Most Productive Activity Spotlight */}
      {topActivity && (
        <section className="bg-gradient-to-r from-surface-container-high to-surface-container rounded-2xl p-5 border border-outline-variant/20 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-secondary-container/20 text-secondary flex items-center justify-center shrink-0">
              <Icon name="workspace_premium" filled className="text-2xl" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-mono text-[11px] text-secondary uppercase tracking-wider">
                Rank #1 Focus Hub
              </span>
              <h3 className="font-display text-lg font-semibold text-on-surface mt-0.5 truncate">
                {topActivity.name} — {topActivity.subtitle.split(',')[0]}
              </h3>
              <div className="flex flex-wrap items-center gap-4 mt-1.5 font-mono text-xs text-on-surface-variant">
                <span className="text-primary flex items-center gap-1 tabular-nums">
                  <Icon name="schedule" className="text-sm" />
                  {topActivity.weeklyHours.toFixed(1)}h this week
                </span>
                <span className="text-secondary flex items-center gap-1 tabular-nums">
                  <Icon name="offline_bolt" className="text-sm" />
                  98% uninterrupted
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Charts Grid: Productivity Density + Time Allocation + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Productivity Density Area Chart */}
        <section className="lg:col-span-7 bg-surface-container rounded-2xl p-5 border border-outline-variant/20 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Productivity Density
              </h3>
              <p className="text-xs text-on-surface-variant">Recorded focus concentration</p>
            </div>
            <span className="font-mono text-xs text-primary shrink-0">
              Peak: {trendSeries.peakWindow}
            </span>
          </div>

          <div className="relative w-full h-44 flex flex-col justify-end pt-3">
            <svg
              className="w-full h-36 overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 320 120"
            >
              <defs>
                <linearGradient id="focusGlow" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#7bd0ff" stopOpacity="0.4" />
                  <stop offset="60%" stopColor="#d0bcff" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#051424" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lineGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#7bd0ff" />
                  <stop offset="50%" stopColor="#d0bcff" />
                  <stop offset="100%" stopColor="#7bd0ff" />
                </linearGradient>
              </defs>

              <line stroke="#273647" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="320" y1="30" y2="30" />
              <line stroke="#273647" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="320" y1="70" y2="70" />
              <line stroke="#273647" strokeWidth="1" x1="0" x2="320" y1="110" y2="110" />

              <path d={svgChart.area} fill="url(#focusGlow)" />
              <path
                d={svgChart.d}
                fill="none"
                stroke="url(#lineGrad)"
                strokeLinecap="round"
                strokeWidth="3"
              />
              <circle cx={svgChart.peakCoord.x} cy={svgChart.peakCoord.y} fill="#7bd0ff" fillOpacity="0.25" r="9" />
              <circle cx={svgChart.peakCoord.x} cy={svgChart.peakCoord.y} fill="#7bd0ff" r="4.5" />
            </svg>

            <div className="flex justify-between items-center text-outline font-mono text-[11px] pt-2">
              {trendSeries.labels.map((lbl, idx) => (
                <span
                  key={lbl}
                  className={idx === trendSeries.peakIdx ? 'text-secondary font-semibold' : ''}
                >
                  {lbl}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Time Allocation Stacked Bar */}
        <section className="lg:col-span-5 bg-surface-container rounded-2xl p-5 border border-outline-variant/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-on-surface">Time Allocation</h3>
            <span className="font-mono text-xs text-on-surface-variant">4 Active Tracks</span>
          </div>

          <div className="w-full h-3.5 rounded-full bg-surface-container-highest flex overflow-hidden p-0.5 gap-0.5">
            {allocations.map((a) => (
              <div
                key={a.label}
                className={`h-full first:rounded-l-full last:rounded-r-full transition-all ${a.barClass}`}
                style={{ width: `${Math.max(4, a.pct)}%` }}
                title={`${a.label}: ${a.pct}%`}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {allocations.map((a) => (
              <div
                key={a.label}
                className="bg-surface-container-high p-3 rounded-xl flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${a.dotClass}`} />
                  <span className="text-xs text-on-surface truncate">{a.label}</span>
                </div>
                <span className={`font-mono text-xs font-semibold tabular-nums ${a.textClass}`}>
                  {a.pct}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Heatmap Matrix: 7 Days x 4 Time Blocks */}
      <section className="bg-surface-container rounded-2xl p-5 border border-outline-variant/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-on-surface">
              Focus Intensity Matrix
            </h3>
            <p className="text-xs text-on-surface-variant">
              Time-of-day cognitive rhythm · Tap any cell to inspect
            </p>
          </div>

          <div className="flex items-center gap-3">
            {selectedCell && (
              <span className="font-mono text-xs text-secondary tabular-nums">
                {selectedCell.day} ({selectedCell.window}): {selectedCell.hours}
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-outline">Low</span>
              <div className="w-2.5 h-2.5 rounded bg-surface-variant" />
              <div className="w-2.5 h-2.5 rounded bg-primary/40" />
              <div className="w-2.5 h-2.5 rounded bg-secondary" />
              <span className="font-mono text-[10px] text-outline">High</span>
            </div>
          </div>
        </div>

        <div className="w-full space-y-2">
          <div className="grid grid-cols-5 text-center font-mono text-[11px] text-outline">
            <span />
            {BLOCK_WINDOWS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          {HEATMAP_ROWS.map((row) => (
            <div key={row.day} className="grid grid-cols-5 items-center gap-2">
              <span className="font-mono text-xs text-on-surface-variant">{row.day}</span>
              {row.blocks.map((blk, idx) => {
                const bg =
                  blk.intensity === 4
                    ? 'bg-secondary shadow-[0_0_8px_rgba(123,208,255,0.45)]'
                    : blk.intensity === 3
                      ? 'bg-secondary/85'
                      : blk.intensity === 2
                        ? 'bg-primary/70'
                        : blk.intensity === 1
                          ? 'bg-primary/35'
                          : 'bg-surface-variant';
                return (
                  <button
                    key={idx}
                    onClick={() =>
                      setSelectedCell({
                        day: row.day,
                        window: BLOCK_WINDOWS[idx],
                        hours: blk.hours,
                      })
                    }
                    aria-label={`${row.day} ${BLOCK_WINDOWS[idx]}: ${blk.hours}`}
                    className={`h-7 rounded-md transition-transform hover:scale-[1.03] ${bg}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Export CTA */}
      <section className="flex justify-end">
        <button
          onClick={handleDownload}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-container via-inverse-primary to-primary-container text-on-primary font-display text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(160,120,255,0.3)] active:scale-[0.99] transition-all"
        >
          <Icon name={exportStatus === 'done' ? 'check_circle' : 'file_download'} className="text-xl" />
          <span>
            {exportStatus === 'done' ? 'CSV Report Downloaded' : 'Download CSV Telemetry Report'}
          </span>
        </button>
      </section>
    </div>
  );
};
