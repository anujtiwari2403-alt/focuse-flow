import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const FOCUS_DURATIONS = [
  { min: 25, label: 'Pomodoro' },
  { min: 30, label: 'Optimal' },
  { min: 45, label: 'Classic' },
  { min: 60, label: 'Deep Flow' },
];
const TIMEZONES = [
  'UTC-05:00 (Eastern Time, US & Canada)',
  'UTC-08:00 (Pacific Time, US & Canada)',
  'UTC+00:00 (London, UTC)',
  'UTC+01:00 (Berlin, Central Europe)',
  'UTC+05:30 (India Standard Time)',
  'UTC+09:00 (Tokyo, JST)',
];

export const SettingsView: React.FC = () => {
  const {
    profile,
    updateProfile,
    settings,
    updateSettings,
    syncNow,
    exportData,
    resetAllData,
    showToast,
  } = useFocusFlow();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [dangerModalOpen, setDangerModalOpen] = useState(false);

  const activeCycleCount = Math.max(1, settings.activeDays.filter(Boolean).length);
  const weeklyCommitment = Math.round(settings.dailyQuotaHours * activeCycleCount);

  const updateQuota = (val: number) => {
    const clamped = Math.min(10, Math.max(2, Number(val.toFixed(1))));
    updateSettings({ dailyQuotaHours: clamped });
  };

  const toggleDay = (idx: number) => {
    const next = settings.activeDays.map((v, i) => (i === idx ? !v : v));
    updateSettings({ activeDays: next });
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: draftName.trim() || profile.name,
      email: draftEmail.trim() || profile.email,
    });
    setEditProfileOpen(false);
  };

  const handleConfirmReset = () => {
    resetAllData();
    setDangerModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Profile & Membership Card */}
      <section className="relative overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/20 p-5 shadow-xl">
        <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover shrink-0 ring-2 ring-primary/30"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-on-surface truncate">
                  {profile.name}
                </h2>
                <span className="font-mono text-[11px] text-primary">· {profile.tier}</span>
              </div>
              <p className="text-xs text-on-surface-variant truncate">{profile.email}</p>
              <p className="font-mono text-xs text-secondary mt-1 flex items-center gap-1">
                <Icon name="local_fire_department" filled className="text-sm" />
                <span>{profile.streakDays}-Day Deep Flow Streak</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setDraftName(profile.name);
              setDraftEmail(profile.email);
              setEditProfileOpen(true);
            }}
            aria-label="Edit Profile"
            className="w-10 h-10 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0 transition-colors"
          >
            <Icon name="edit" className="text-lg" />
          </button>
        </div>
      </section>

      {/* Main Settings 2-Column Grid on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Section 1: Daily Target & Goals */}
        <section className="rounded-2xl bg-surface-container border border-outline-variant/20 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                <Icon name="track_changes" className="text-xl" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-on-surface">
                  Daily Target &amp; Goals
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Calibrate your daily focus threshold
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-secondary tabular-nums shrink-0">
              {settings.dailyQuotaHours.toFixed(1)} hrs/day
            </span>
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-on-surface">Focus Quota</span>
              <div className="flex items-center gap-1.5 bg-surface-container-highest rounded-lg p-1">
                <button
                  onClick={() => updateQuota(settings.dailyQuotaHours - 0.5)}
                  aria-label="Decrease daily quota"
                  className="w-7 h-7 rounded-md bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-bright active:scale-95 transition"
                >
                  <Icon name="remove" className="text-base" />
                </button>
                <span className="font-mono text-lg font-semibold tabular-nums text-on-surface px-2.5">
                  {settings.dailyQuotaHours.toFixed(1)}
                </span>
                <button
                  onClick={() => updateQuota(settings.dailyQuotaHours + 0.5)}
                  aria-label="Increase daily quota"
                  className="w-7 h-7 rounded-md bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-bright active:scale-95 transition"
                >
                  <Icon name="add" className="text-base" />
                </button>
              </div>
            </div>

            <input
              type="range"
              min={2}
              max={10}
              step={0.5}
              value={settings.dailyQuotaHours}
              onChange={(e) => updateQuota(Number(e.target.value))}
              aria-label="Daily Focus Quota Slider"
              className="w-full accent-primary h-1.5 rounded-lg bg-surface-container-highest cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[11px] text-on-surface-variant">
              <span>Light (2h)</span>
              <span>Standard (6h)</span>
              <span>Hyper-Deep (10h)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl">
            <div className="flex items-center gap-3">
              <Icon name="calendar_view_week" className="text-on-surface-variant text-xl" />
              <div>
                <p className="text-sm text-on-surface">Weekly Commitment</p>
                <p className="text-xs text-on-surface-variant tabular-nums">
                  Computed over {activeCycleCount} active cycles
                </p>
              </div>
            </div>
            <span className="font-mono text-xl font-bold tabular-nums text-primary">
              {weeklyCommitment} hrs
            </span>
          </div>

          <div className="space-y-2">
            <span className="text-xs text-on-surface-variant block">
              Active Cadence (Tap to toggle)
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_LABELS.map((lbl, idx) => {
                const active = settings.activeDays[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => toggleDay(idx)}
                    aria-pressed={active}
                    className={`h-10 rounded-lg font-mono text-xs transition-all ${
                      active
                        ? 'bg-primary-container text-on-primary-container font-semibold shadow-[0_0_10px_rgba(160,120,255,0.28)]'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Timer Preferences */}
        <section className="rounded-2xl bg-surface-container border border-outline-variant/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-secondary-container/20 text-secondary flex items-center justify-center">
              <Icon name="timer" className="text-xl" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-on-surface">
                Timer Preferences
              </h3>
              <p className="text-xs text-on-surface-variant">
                Fine-tune focus blocks &amp; recovery intervals
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-on-surface">Focus Duration</span>
              <span className="font-mono text-xs text-secondary">Default Block</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {FOCUS_DURATIONS.map((opt) => {
                const active = settings.focusDurationMin === opt.min;
                return (
                  <button
                    key={opt.min}
                    onClick={() => {
                      updateSettings({ focusDurationMin: opt.min });
                      showToast(`Default focus set to ${opt.min}m`);
                    }}
                    className={`py-2.5 rounded-lg font-mono text-xs flex flex-col items-center justify-center transition-all ${
                      active
                        ? 'bg-primary-container text-on-primary-container font-semibold shadow-[0_0_12px_rgba(160,120,255,0.3)]'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="tabular-nums">{opt.min}m</span>
                    <span className="text-[10px] opacity-75">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-container-low p-3 rounded-xl space-y-2">
              <span className="text-xs text-on-surface block">Short Break</span>
              <div className="grid grid-cols-2 gap-1.5">
                {[5, 10].map((m) => (
                  <button
                    key={m}
                    onClick={() => updateSettings({ shortBreakMin: m })}
                    className={`py-1.5 rounded-md font-mono text-xs tabular-nums transition-all ${
                      settings.shortBreakMin === m
                        ? 'bg-secondary-container text-on-secondary-container font-semibold'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-low p-3 rounded-xl space-y-2">
              <span className="text-xs text-on-surface block">Long Break</span>
              <div className="grid grid-cols-3 gap-1">
                {[15, 20, 30].map((m) => (
                  <button
                    key={m}
                    onClick={() => updateSettings({ longBreakMin: m })}
                    className={`py-1.5 rounded-md font-mono text-xs tabular-nums transition-all ${
                      settings.longBreakMin === m
                        ? 'bg-secondary-container text-on-secondary-container font-semibold'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Long Break Interval */}
          <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon name="timelapse" className="text-secondary text-lg shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-on-surface truncate">Long Break Interval</p>
                <p className="text-xs text-on-surface-variant truncate">
                  Frequency of full recovery cycles
                </p>
              </div>
            </div>
            <select
              value={settings.longBreakInterval}
              onChange={(e) => updateSettings({ longBreakInterval: Number(e.target.value) })}
              aria-label="Long Break Interval"
              className="bg-surface-container px-2.5 py-1.5 rounded-lg font-mono text-xs text-on-surface focus:outline-none shrink-0"
            >
              <option value={2}>Every 2 sessions</option>
              <option value={3}>Every 3 sessions</option>
              <option value={4}>Every 4 sessions</option>
              <option value={6}>Every 6 sessions</option>
            </select>
          </div>

          {/* Acoustic & Automation Switches */}
          <div className="space-y-2.5">
            {[
              {
                key: 'tickingSound' as const,
                icon: 'graphic_eq',
                iconTone: 'text-primary',
                title: 'Ticking Sound',
                desc: 'Subtle mechanical cadence pulse',
                value: settings.tickingSound,
              },
              {
                key: 'completionChime' as const,
                icon: 'notifications_active',
                iconTone: 'text-secondary',
                title: 'Chime on Completion',
                desc: 'Resonant Tibetan bowl tone',
                value: settings.completionChime,
              },
              {
                key: 'autoStartBreaks' as const,
                icon: 'autorenew',
                iconTone: 'text-on-surface-variant',
                title: 'Auto-start Breaks',
                desc: 'Transition smoothly into recovery',
                value: settings.autoStartBreaks,
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon name={item.icon} className={`text-lg ${item.iconTone}`} />
                  <div className="min-w-0">
                    <p className="text-sm text-on-surface truncate">{item.title}</p>
                    <p className="text-xs text-on-surface-variant truncate">{item.desc}</p>
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={item.value}
                  aria-label={item.title}
                  onClick={() => updateSettings({ [item.key]: !item.value })}
                  className={`w-12 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                    item.value
                      ? item.key === 'completionChime'
                        ? 'bg-secondary-container justify-end'
                        : 'bg-primary-container justify-end'
                      : 'bg-surface-container-highest justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-on-surface shadow transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Timezone & Locale */}
        <section className="rounded-2xl bg-surface-container border border-outline-variant/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-surface-variant text-on-surface-variant flex items-center justify-center">
              <Icon name="public" className="text-xl" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-on-surface">
                Timezone &amp; Locale
              </h3>
              <p className="text-xs text-on-surface-variant">
                Synchronization for deep flow logs
              </p>
            </div>
          </div>

          <div className="p-3 bg-surface-container-low rounded-xl space-y-1.5">
            <label className="text-xs text-on-surface-variant block">Current Timezone</label>
            <select
              value={settings.timezone}
              onChange={(e) => updateSettings({ timezone: e.target.value })}
              className="w-full bg-surface-container px-3 py-2.5 rounded-lg font-mono text-xs text-on-surface focus:outline-none"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
            <div>
              <p className="text-sm text-on-surface">Start of Week</p>
              <p className="text-xs text-on-surface-variant">Determines weekly cadence rollovers</p>
            </div>
            <select
              value={settings.startOfWeek}
              onChange={(e) =>
                updateSettings({ startOfWeek: e.target.value as 'Monday' | 'Sunday' })
              }
              aria-label="Start of Week"
              className="bg-surface-container px-3 py-1.5 rounded-lg font-mono text-xs text-on-surface focus:outline-none"
            >
              <option value="Monday">Monday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>
        </section>

        {/* Section 4: Data Management */}
        <section className="rounded-2xl bg-surface-container border border-outline-variant/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-surface-variant text-on-surface-variant flex items-center justify-center">
              <Icon name="database" className="text-xl" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-on-surface">
                Data Management
              </h3>
              <p className="text-xs text-on-surface-variant">
                Local persistence, export &amp; system state
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-surface-container-low rounded-xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-on-surface">Local Workspace Backup</p>
              <p className="font-mono text-[11px] text-on-surface-variant truncate">
                Last saved {new Date(settings.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <button
              onClick={syncNow}
              className="px-3.5 py-2 rounded-lg bg-surface-container-highest text-secondary font-mono text-xs hover:bg-surface-bright active:scale-95 transition shrink-0"
            >
              Save Snapshot
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => exportData('json')}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-surface-container-high text-on-surface font-display text-xs font-semibold hover:bg-surface-bright active:scale-[0.98] transition"
            >
              <Icon name="download" className="text-base text-primary" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={() => exportData('csv')}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-surface-container-high text-on-surface font-display text-xs font-semibold hover:bg-surface-bright active:scale-[0.98] transition"
            >
              <Icon name="table_chart" className="text-base text-secondary" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="pt-1 space-y-1.5">
            <button
              onClick={() => setDangerModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-error-container/40 text-error hover:bg-error-container/65 active:scale-[0.98] transition font-display text-xs font-semibold"
            >
              <Icon name="warning" className="text-base" />
              <span>Clear History / Reset Stats</span>
            </button>
            <p className="text-[11px] text-outline text-center">
              Protected by confirmation before resetting workspace records
            </p>
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      {editProfileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleProfileSave}
            className="w-full max-w-sm bg-surface-container-high rounded-2xl p-6 shadow-2xl border border-outline-variant/25 space-y-4"
          >
            <h3 className="font-display text-lg font-semibold text-on-surface">Edit Profile</h3>
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Display Name</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Email</label>
              <input
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:outline-none"
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="flex-1 h-10 rounded-xl bg-surface-container text-on-surface text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-primary text-on-primary text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Danger Zone Modal */}
      {dangerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-container-lowest/80 backdrop-blur-md"
        >
          <div className="w-full max-w-sm rounded-2xl bg-surface-container-high border border-outline-variant/25 p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center text-error mx-auto">
              <Icon name="delete_forever" className="text-2xl" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Reset All Workspace Data?
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                This will restore focus streaks, session logs, custom activities, and targets back to their default state.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={handleConfirmReset}
                className="w-full py-2.5 rounded-xl bg-error text-on-error font-display text-xs font-semibold hover:opacity-90 active:scale-95 transition"
              >
                Confirm Full Reset
              </button>
              <button
                onClick={() => setDangerModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-surface-container text-on-surface font-display text-xs hover:bg-surface-bright transition"
              >
                Cancel &amp; Keep Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
