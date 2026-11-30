import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { AccentTone } from '../types/focusflow';

type Horizon = 'This Week' | 'Monthly' | 'Quarterly';

const TONE_CLASSES: Record<AccentTone, { dot: string; bar: string; text: string }> = {
  secondary: {
    dot: 'bg-secondary shadow-[0_0_6px_#7bd0ff]',
    bar: 'bg-secondary shadow-[0_0_12px_rgba(123,208,255,0.55)]',
    text: 'text-secondary',
  },
  primary: {
    dot: 'bg-primary shadow-[0_0_6px_#d0bcff]',
    bar: 'bg-primary shadow-[0_0_12px_rgba(208,188,255,0.55)]',
    text: 'text-primary',
  },
  tertiary: {
    dot: 'bg-tertiary shadow-[0_0_6px_#b4c5ff]',
    bar: 'bg-tertiary shadow-[0_0_12px_rgba(180,197,255,0.55)]',
    text: 'text-tertiary',
  },
  cyan: {
    dot: 'bg-secondary-container shadow-[0_0_6px_#00a6e0]',
    bar: 'bg-secondary-container shadow-[0_0_12px_rgba(0,166,224,0.55)]',
    text: 'text-secondary-container',
  },
  violet: {
    dot: 'bg-primary-fixed shadow-[0_0_6px_#e9ddff]',
    bar: 'bg-primary-fixed shadow-[0_0_12px_rgba(233,221,255,0.5)]',
    text: 'text-primary-fixed',
  },
};

export const GoalsView: React.FC = () => {
  const { goals, addGoal, deleteGoal, milestones, settings, profile, todayFocusMinutes } =
    useFocusFlow();

  const [horizon, setHorizon] = useState<Horizon>('This Week');
  const [modalOpen, setModalOpen] = useState(false);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalHours, setGoalHours] = useState(10);
  const [goalTone, setGoalTone] = useState<AccentTone>('secondary');

  const multiplier = horizon === 'This Week' ? 1 : horizon === 'Monthly' ? 4 : 12;

  const dailyQuotaMin = settings.dailyQuotaHours * 60;
  const dailyPct = Math.min(100, Math.round((todayFocusMinutes / Math.max(1, dailyQuotaMin)) * 100));
  const remainingMin = Math.max(0, Math.round(dailyQuotaMin - todayFocusMinutes));

  const ringCirc = 251.32;
  const ringOffset = ringCirc * (1 - dailyPct / 100);

  const avgCompletionRate = goals.length
    ? Math.round(
        goals.reduce(
          (acc, g) => acc + Math.min(100, (g.achievedHours / Math.max(1, g.weeklyTargetHours)) * 100),
          0
        ) / goals.length
      )
    : 88;

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal({
      title: goalTitle.trim(),
      weeklyTargetHours: Math.max(1, goalHours),
      tone: goalTone,
    });
    setGoalTitle('');
    setGoalHours(10);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Horizon Switcher */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] text-secondary uppercase tracking-widest block">
            Performance Vectors
          </span>
          <h2 className="font-display text-2xl font-bold text-on-surface mt-0.5">
            Productivity Goals &amp; Targets
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-surface-container-low p-1 rounded-xl flex items-center border border-outline-variant/20">
            {(['This Week', 'Monthly', 'Quarterly'] as Horizon[]).map((tab) => {
              const active = horizon === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setHorizon(tab)}
                  className={`px-3.5 py-1.5 rounded-lg font-display text-xs transition-all whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setModalOpen(true)}
            aria-label="Add Goal"
            className="w-10 h-10 rounded-xl bg-surface-container-high text-primary hover:bg-surface-variant flex items-center justify-center active:scale-95 transition shrink-0"
          >
            <Icon name="add_task" className="text-xl" />
          </button>
        </div>
      </section>

      {/* Top Row: Active Velocity Hero + 3 Completion Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Focus Target Hero Card */}
        <section className="lg:col-span-7 relative overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/20 p-5 sm:p-6 shadow-xl flex flex-col justify-between gap-4">
          <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="bolt" filled className="text-secondary text-lg" />
              <span className="font-mono text-xs text-secondary tracking-wider uppercase">
                Active Velocity
              </span>
            </div>
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              Target: {settings.dailyQuotaHours.toFixed(1)}h / Day
            </span>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                <circle
                  className="text-surface-variant/40"
                  cx="50"
                  cy="50"
                  fill="none"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="7.5"
                />
                <circle
                  className="text-secondary drop-shadow-[0_0_10px_#7bd0ff] transition-all duration-500"
                  cx="50"
                  cy="50"
                  fill="none"
                  r="40"
                  stroke="currentColor"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  strokeWidth="7.5"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold tabular-nums text-on-surface leading-none">
                  {dailyPct}
                  <span className="text-secondary text-sm">%</span>
                </span>
                <span className="font-mono text-[10px] text-outline mt-1 uppercase">Completed</span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <span className="font-mono text-xs text-on-surface-variant block">
                Today&apos;s Focus Sum
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="font-mono text-2xl font-bold tabular-nums text-on-surface">
                  {Math.floor(todayFocusMinutes / 60)}h {todayFocusMinutes % 60}m
                </span>
                <span className="font-mono text-xs text-outline tabular-nums">
                  / {settings.dailyQuotaHours.toFixed(0)}h 00m
                </span>
              </div>
              <p className="text-xs text-outline leading-relaxed">
                {remainingMin > 0
                  ? `${Math.floor(remainingMin / 60)}h ${remainingMin % 60}m remaining to hit today's quota.`
                  : 'Daily focus quota achieved. Maintain steady recovery intervals.'}
              </p>
            </div>
          </div>
        </section>

        {/* Goal Completion Metric Strip */}
        <section className="lg:col-span-5 grid grid-cols-3 lg:grid-cols-1 gap-3">
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col lg:flex-row lg:items-center justify-between gap-1">
            <div className="flex items-center gap-2 text-secondary">
              <Icon name="donut_large" className="text-lg" />
              <span className="font-mono text-[11px] text-outline uppercase">Avg Rate</span>
            </div>
            <div className="lg:text-right">
              <span className="font-mono text-xl font-bold tabular-nums text-on-surface block">
                {avgCompletionRate}%
              </span>
              <span className="text-[11px] text-on-surface-variant">+4.2% vs prev</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col lg:flex-row lg:items-center justify-between gap-1">
            <div className="flex items-center gap-2 text-primary">
              <Icon name="local_fire_department" filled className="text-lg" />
              <span className="font-mono text-[11px] text-outline uppercase">Streak</span>
            </div>
            <div className="lg:text-right">
              <span className="font-mono text-xl font-bold tabular-nums text-on-surface block">
                {profile.streakDays} Days
              </span>
              <span className="text-[11px] text-on-surface-variant">Personal best</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col lg:flex-row lg:items-center justify-between gap-1">
            <div className="flex items-center gap-2 text-tertiary">
              <Icon name="verified" className="text-lg" />
              <span className="font-mono text-[11px] text-outline uppercase">Total</span>
            </div>
            <div className="lg:text-right">
              <span className="font-mono text-xl font-bold tabular-nums text-on-surface block">
                42
              </span>
              <span className="text-[11px] text-on-surface-variant">All-time won</span>
            </div>
          </div>
        </section>
      </div>

      {/* Category Allocations & Milestones Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Category-wise Targets */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="segment" className="text-primary text-lg" />
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Category Allocations
              </h3>
            </div>
            <span className="font-mono text-xs text-outline tabular-nums">
              {goals.length} Tracks Active
            </span>
          </div>

          <div className="space-y-3">
            {goals.map((goal) => {
              const target = goal.weeklyTargetHours * multiplier;
              const achieved = Number((goal.achievedHours * (multiplier === 1 ? 1 : multiplier * 0.85)).toFixed(1));
              const pct = Math.min(100, Math.round((achieved / Math.max(1, target)) * 100));
              const tone = TONE_CLASSES[goal.tone] ?? TONE_CLASSES.primary;

              return (
                <div
                  key={goal.id}
                  className="p-4 rounded-xl bg-surface-container border border-outline-variant/20 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${tone.dot}`} />
                      <span className="font-display text-sm font-medium text-on-surface truncate">
                        {goal.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-mono text-xs font-semibold tabular-nums ${tone.text}`}>
                        {pct}%
                      </span>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        aria-label={`Remove ${goal.title}`}
                        className="text-outline hover:text-error transition-colors"
                      >
                        <Icon name="close" className="text-sm" />
                      </button>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between font-mono text-xs text-outline tabular-nums">
                    <span>
                      Achieved: <strong className="text-on-surface font-medium">{achieved}h</strong>
                    </span>
                    <span>
                      Target: {target}h / {horizon === 'This Week' ? 'wk' : horizon === 'Monthly' ? 'mo' : 'qtr'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Milestones & CTA */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="workspace_premium" className="text-secondary text-lg" />
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Unlocked Milestones
              </h3>
            </div>
            <span className="font-mono text-xs text-secondary tabular-nums">
              {milestones.length} Badges Earned
            </span>
          </div>

          <div className="space-y-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 flex items-center gap-4"
              >
                <div className="relative w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={m.imageUrl}
                    alt={m.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-on-surface truncate">
                      {m.title}
                    </span>
                    <span className="font-mono text-[11px] text-secondary shrink-0">
                      {m.badgeLabel}
                    </span>
                  </div>
                  <p className="text-xs text-outline mt-0.5 line-clamp-2">{m.description}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary font-display text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(208,188,255,0.22)] hover:opacity-95 active:scale-[0.99] transition-all"
          >
            <Icon name="add_task" className="text-xl" />
            <span>Set New Goal</span>
          </button>
        </section>
      </div>

      {/* Establish New Target Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveGoal}
            className="w-full max-w-md bg-surface-container-high rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl border border-outline-variant/25 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="flag" className="text-primary text-xl" />
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Establish New Target
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface"
              >
                <Icon name="close" className="text-base" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Goal Descriptor</label>
              <input
                type="text"
                required
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. Distributed Systems Reading"
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline border border-outline-variant/25 focus:outline-none focus:border-primary/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Weekly Target (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={goalHours}
                  onChange={(e) => setGoalHours(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-mono tabular-nums border border-outline-variant/25 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Domain Accent</label>
                <div className="flex items-center gap-2.5 h-11 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant/25">
                  {(['secondary', 'primary', 'tertiary', 'cyan'] as AccentTone[]).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setGoalTone(t)}
                      className={`w-5 h-5 rounded-full ${
                        t === 'secondary'
                          ? 'bg-secondary'
                          : t === 'primary'
                            ? 'bg-primary'
                            : t === 'tertiary'
                              ? 'bg-tertiary'
                              : 'bg-secondary-container'
                      } ${goalTone === t ? 'ring-2 ring-on-surface ring-offset-2 ring-offset-surface-container-lowest' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-95 transition-colors"
              >
                Activate Target
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
