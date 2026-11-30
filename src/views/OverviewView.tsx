import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';
import { ASSET_PATHS } from '../data/seedData';

function formatHoursMinutes(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.round(diffHr / 24);
  return `${diffDays}d ago`;
}

export const OverviewView: React.FC = () => {
  const {
    profile,
    settings,
    activities,
    sessions,
    timer,
    toggleTimer,
    navigate,
    todayFocusMinutes,
    weeklyFocusMinutes,
    todaySessionCount,
    avgFocusScore,
  } = useFocusFlow();

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(3); // Thu peak highlighted

  const firstName = profile.name.split(' ')[0] || 'Alex';
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const activeActivity = activities.find((a) => a.id === timer.activityId) ?? activities[0];
  const dailyQuotaMin = settings.dailyQuotaHours * 60;
  const dailyGoalPct = Math.min(100, Math.round((todayFocusMinutes / Math.max(1, dailyQuotaMin)) * 100));
  const weeklyTargetHours = Math.round(
    settings.dailyQuotaHours * Math.max(1, settings.activeDays.filter(Boolean).length)
  );

  // Weekly cadence bars (Mon..Sun), with today's bar synced to real todayFocusMinutes
  const weeklyBars = useMemo(() => {
    const todayDow = (new Date().getDay() + 6) % 7; // Mon=0 .. Sun=6
    const base = [
      { day: 'M', label: 'Mon', hours: 5.2 },
      { day: 'T', label: 'Tue', hours: 6.1 },
      { day: 'W', label: 'Wed', hours: 4.8 },
      { day: 'T', label: 'Thu', hours: 6.5 },
      { day: 'F', label: 'Fri', hours: 4.4 },
      { day: 'S', label: 'Sat', hours: 3.0 },
      { day: 'S', label: 'Sun', hours: 4.0 },
    ];
    return base.map((b, idx) =>
      idx === todayDow ? { ...b, hours: Number((todayFocusMinutes / 60).toFixed(1)) } : b
    );
  }, [todayFocusMinutes]);

  const maxBarHours = Math.max(...weeklyBars.map((b) => b.hours), 6.5);
  const avgDailyHours = (weeklyBars.reduce((s, b) => s + b.hours, 0) / 7).toFixed(1);

  // Effort Spectrum donut breakdown derived from activities
  const spectrum = useMemo(() => {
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
    const pCore = Math.round((core / total) * 100);
    const pAlgo = Math.round((algo / total) * 100);
    const pAiml = Math.round((aiml / total) * 100);
    const pCustom = Math.max(0, 100 - pCore - pAlgo - pAiml);
    return {
      totalHours: Math.round(total),
      segments: [
        { label: 'Core Tech', pct: pCore, colorClass: 'text-primary', dotClass: 'bg-primary' },
        { label: 'Algorithms', pct: pAlgo, colorClass: 'text-secondary', dotClass: 'bg-secondary' },
        {
          label: 'AI & ML',
          pct: pAiml,
          colorClass: 'text-tertiary-container',
          dotClass: 'bg-tertiary-container',
        },
        { label: 'Custom & Arch', pct: pCustom, colorClass: 'text-outline', dotClass: 'bg-outline' },
      ],
    };
  }, [activities]);

  let cumulativeOffset = 0;

  return (
    <div className="space-y-5 relative">
      {/* Subtle Ambient Glow */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-80 h-40 bg-primary-container/15 blur-3xl rounded-full pointer-events-none" />

      {/* Welcome & Streak Header */}
      <section className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] text-secondary uppercase tracking-widest block">
            Hyper-Focus Engine
          </span>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            {greeting}, {firstName}
          </h2>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Track your time. Master your focus.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-primary self-start sm:self-auto">
          <Icon name="local_fire_department" filled className="text-base text-primary" />
          <span className="font-semibold tabular-nums">{profile.streakDays}-day streak</span>
          <span className="text-outline" aria-hidden="true">·</span>
          <span className="text-on-surface-variant">{profile.tier} Workspace</span>
        </div>
      </section>

      {/* Top Desktop 12-Col Grid: Hero + Quick Start Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Context Visual */}
        <div className="lg:col-span-5 relative min-h-[140px] lg:min-h-[210px] rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/20 shadow-lg flex flex-col justify-end">
          <img
            src={ASSET_PATHS.heroWorkspace}
            alt="Minimalist dark developer desk with glowing violet and cyan lighting"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-low/75 to-transparent" />
          <div className="relative z-10 p-5 flex flex-col gap-1">
            <span className="font-mono text-[11px] text-secondary tracking-wider">
              {timer.isRunning ? 'DEEP WORK IN PROGRESS' : 'DEEP WORK CYCLE'}
            </span>
            <p className="font-display text-xl font-semibold text-on-surface leading-snug">
              {timer.isRunning ? `Focused on ${activeActivity?.name}` : 'Zone of Flow is ready'}
            </p>
            <p className="text-xs text-on-surface-variant">
              {timer.mode} · Block {timer.cycleIndex}/{settings.longBreakInterval}
            </p>
          </div>
        </div>

        {/* Quick Start Timer Widget */}
        <div className="lg:col-span-7 relative p-5 rounded-2xl bg-surface-container-high border border-outline-variant/20 shadow-xl overflow-hidden flex flex-col justify-between gap-4">
          <div className="absolute top-0 right-0 w-36 h-36 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono text-on-surface-variant">
                {timer.isRunning && (
                  <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_#7bd0ff] animate-pulse" />
                )}
                <span>
                  {timer.isRunning ? 'Active Session' : 'Queue · High Priority'} · {activeActivity?.category ?? 'Engineering'}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-on-surface truncate">
                {timer.objective || activeActivity?.name}
              </h3>
            </div>
            <button
              onClick={() => navigate('timer')}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-xs font-mono text-secondary hover:bg-surface-variant transition-colors whitespace-nowrap shrink-0"
            >
              Open Timer
            </button>
          </div>

          <div className="relative z-10 flex items-center justify-between p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/15">
            <div className="flex items-center gap-2.5 text-on-surface-variant">
              <Icon name="schedule" className="text-lg text-primary" />
              <span className="font-mono text-xs text-on-surface">
                {timer.isRunning ? 'Remaining Time' : 'Target Session'}
              </span>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-primary">
              {formatClock(timer.remainingSeconds)}
            </span>
          </div>

          <button
            onClick={toggleTimer}
            className={`relative z-10 w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-display text-base font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all ${
              timer.isRunning
                ? 'shadow-[0_0_28px_rgba(123,208,255,0.45)]'
                : 'shadow-[0_0_22px_rgba(160,120,255,0.32)]'
            }`}
          >
            <Icon name={timer.isRunning ? 'pause' : 'play_arrow'} filled className="text-xl" />
            <span className="tabular-nums">
              {timer.isRunning
                ? `Focus Active (${formatClock(timer.remainingSeconds)})`
                : `Start Focus (${Math.round(timer.remainingSeconds / 60)}m)`}
            </span>
          </button>
        </div>
      </div>

      {/* Key Metrics 4-Card Row (2x2 Mobile, 4-col Desktop) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {/* Today's Focus */}
        <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-on-surface-variant">Today&apos;s Focus</span>
            <div className="relative w-7 h-7">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-variant"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="text-primary"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${dailyGoalPct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="4"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {formatHoursMinutes(todayFocusMinutes)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-secondary font-mono text-[11px]">
              <Icon name="trending_up" className="text-xs" />
              <span>+18% vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Weekly Total */}
        <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-on-surface-variant">Weekly Total</span>
            <Icon name="date_range" className="text-base text-secondary" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {formatHoursMinutes(weeklyFocusMinutes)}
            </div>
            <div className="font-mono text-[11px] text-on-surface-variant mt-1">
              Target: <span className="text-tertiary tabular-nums">{weeklyTargetHours}h 00m</span>
            </div>
          </div>
        </div>

        {/* Completed Sessions */}
        <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-on-surface-variant">Sessions Today</span>
            <Icon name="verified" className="text-base text-primary" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {todaySessionCount} blocks
            </div>
            <div className="font-mono text-[11px] text-on-surface-variant mt-1">
              Avg Flow: <strong className="text-secondary tabular-nums">{avgFocusScore}%</strong>
            </div>
          </div>
        </div>

        {/* Daily Goal Progress */}
        <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-on-surface-variant">Daily Goal</span>
            <span className="font-mono text-xs text-primary font-bold tabular-nums">
              {dailyGoalPct}%
            </span>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl font-bold tabular-nums text-on-surface">
              {(todayFocusMinutes / 60).toFixed(1)} / {settings.dailyQuotaHours.toFixed(1)}h
            </div>
            <div className="w-full bg-surface-variant h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-300"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Charts Row: Weekly Cadence + Effort Spectrum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Productivity Bar Chart */}
        <section className="lg:col-span-7 p-5 rounded-2xl bg-surface-container-high border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-on-surface">Weekly Cadence</h3>
              <p className="text-xs text-on-surface-variant">
                Active concentration per day · Click a bar to inspect
              </p>
            </div>
            <span className="font-mono text-xs text-secondary tabular-nums shrink-0">
              Avg: {avgDailyHours}h/day
            </span>
          </div>

          <div className="w-full flex items-end justify-between h-40 pt-4 pb-1 gap-2">
            {weeklyBars.map((bar, idx) => {
              const heightPct = Math.max(12, Math.round((bar.hours / maxBarHours) * 100));
              const isSelected = selectedDayIdx === idx;
              return (
                <button
                  key={bar.label}
                  onClick={() => setSelectedDayIdx(idx)}
                  className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                >
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-secondary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    {bar.hours}h
                  </span>
                  <div className="w-full flex justify-center items-end h-24">
                    <div
                      className={`w-5 sm:w-7 rounded-t-md transition-all ${
                        isSelected
                          ? 'bg-secondary shadow-[0_0_12px_rgba(123,208,255,0.5)]'
                          : 'bg-primary-container/80 group-hover:bg-primary-container'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-xs ${
                      isSelected ? 'text-secondary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    {bar.day}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Distribution Donut Chart */}
        <section className="lg:col-span-5 p-5 rounded-2xl bg-surface-container border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-semibold text-on-surface">Effort Spectrum</h3>
            <span className="font-mono text-xs text-on-surface-variant">Past 7 Days</span>
          </div>

          <div className="flex items-center justify-between gap-5 my-auto">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 42 42">
                <circle
                  className="text-surface-variant"
                  cx="21"
                  cy="21"
                  fill="none"
                  r="15.9155"
                  stroke="currentColor"
                  strokeWidth="5"
                />
                {spectrum.segments.map((seg) => {
                  const dashArray = `${seg.pct} ${100 - seg.pct}`;
                  const offset = -cumulativeOffset;
                  cumulativeOffset += seg.pct;
                  return (
                    <circle
                      key={seg.label}
                      className={seg.colorClass}
                      cx="21"
                      cy="21"
                      fill="none"
                      r="15.9155"
                      stroke="currentColor"
                      strokeDasharray={dashArray}
                      strokeDashoffset={offset}
                      strokeWidth="5"
                    />
                  );
                })}
              </svg>
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="font-mono text-[10px] text-on-surface-variant leading-none">
                  TOTAL
                </span>
                <span className="font-display text-lg font-bold tabular-nums text-on-surface leading-tight">
                  {spectrum.totalHours}h
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              {spectrum.segments.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotClass}`} />
                    <span className="text-xs text-on-surface truncate">{seg.label}</span>
                  </div>
                  <span className="font-mono text-xs text-on-surface font-semibold tabular-nums">
                    {seg.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Sessions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-on-surface">Recent Sessions</h3>
          <button
            onClick={() => navigate('history')}
            className="font-mono text-xs text-secondary hover:text-primary transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <span>View Log</span>
            <Icon name="arrow_forward" className="text-sm" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sessions.slice(0, 3).map((ses) => {
            const act = activities.find((a) => a.id === ses.activityId);
            const toneColor =
              ses.tone === 'secondary'
                ? 'text-secondary'
                : ses.tone === 'tertiary'
                  ? 'text-tertiary'
                  : 'text-primary';
            return (
              <button
                key={ses.id}
                onClick={() => navigate('history')}
                className="p-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 ${toneColor}`}
                  >
                    <Icon name={act?.icon ?? 'code_blocks'} className="text-xl" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-on-surface truncate">
                      {ses.title}
                    </p>
                    <p className="font-mono text-[11px] text-on-surface-variant truncate mt-0.5">
                      {ses.categoryLabel} · {formatRelativeTime(ses.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-primary block">
                    {ses.durationMinutes}m
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-on-surface-variant">
                    {ses.focusScore}% flow
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
