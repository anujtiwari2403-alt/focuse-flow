import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { ExecutionMode } from '../types/focusflow';

type FilterChip = 'All' | 'High Focus' | 'Today';
type SortMode = 'newest' | 'longest';
type DateRange = '7d' | '30d' | 'all';

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `${timeStr} Today`;
  if (isYesterday) return `Yesterday ${timeStr}`;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export const HistoryView: React.FC = () => {
  const {
    sessions,
    activities,
    profile,
    todayFocusMinutes,
    avgFocusScore,
    addManualSession,
    deleteSession,
  } = useFocusFlow();

  const [search, setSearch] = useState('');
  const [chip, setChip] = useState<FilterChip>('All');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [dateRange, setDateRange] = useState<DateRange>('7d');
  const [visibleCount, setVisibleCount] = useState(6);
  const [logModalOpen, setLogModalOpen] = useState(false);

  // Manual session log state
  const [newActId, setNewActId] = useState(activities[0]?.id ?? 'act-dsa');
  const [newTitle, setNewTitle] = useState('');
  const [newMode, setNewMode] = useState<ExecutionMode>('Deep Work');
  const [newDuration, setNewDuration] = useState(45);
  const [newNotes, setNewNotes] = useState('');

  const totalHoursAll = useMemo(() => {
    const mins = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    return (mins / 60).toFixed(1);
  }, [sessions]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const nowMs = Date.now();
    const cutoff =
      dateRange === '7d'
        ? nowMs - 7 * 24 * 60 * 60 * 1000
        : dateRange === '30d'
          ? nowMs - 30 * 24 * 60 * 60 * 1000
          : 0;
    const todayStr = new Date().toDateString();

    const list = sessions.filter((s) => {
      if (cutoff && new Date(s.timestamp).getTime() < cutoff) return false;
      if (chip === 'High Focus' && s.focusScore < 92) return false;
      if (chip === 'Today' && new Date(s.timestamp).toDateString() !== todayStr) return false;
      if (q) {
        const hay = `${s.title} ${s.activityName} ${s.categoryLabel} ${s.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'longest') return b.durationMinutes - a.durationMinutes;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [sessions, search, chip, sortMode, dateRange]);

  const visibleSessions = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const act = activities.find((a) => a.id === newActId);
    addManualSession({
      activityId: newActId,
      title: newTitle.trim() || `${act?.name ?? 'Focus'}: Deep Work Session`,
      mode: newMode,
      durationMinutes: Math.max(5, newDuration),
      focusScore: 93,
      notes: newNotes.trim(),
    });
    setNewTitle('');
    setNewNotes('');
    setLogModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Summary Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-surface-container-high border border-outline-variant/20 p-5 shadow-xl">
        <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-secondary/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] text-secondary tracking-widest uppercase block mb-1">
              Deep Work Telemetry
            </span>
            <h2 className="font-display text-2xl font-bold text-on-surface tracking-tight">
              Session History &amp; Logs
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              {sessions.length} sessions logged · {totalHoursAll} hrs archived
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="flex items-center gap-1 font-mono text-xs text-primary font-semibold tabular-nums">
                <Icon name="bolt" filled className="text-sm" />
                <span>{avgFocusScore}% AVG FLOW</span>
              </div>
            </div>
            <button
              onClick={() => setLogModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-primary-container text-on-primary-container font-display text-xs font-semibold flex items-center gap-1.5 hover:opacity-95 active:scale-95 transition whitespace-nowrap"
            >
              <Icon name="add" className="text-base" />
              <span>Log Session</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3 mt-4 bg-surface-container-low/80 rounded-xl p-3.5 border border-outline-variant/15">
          <div>
            <span className="font-mono text-[11px] text-outline block">Today</span>
            <span className="font-mono text-xl font-bold tabular-nums text-on-surface">
              {Math.floor(todayFocusMinutes / 60)}h {todayFocusMinutes % 60}m
            </span>
          </div>
          <div>
            <span className="font-mono text-[11px] text-outline block">Streak</span>
            <div className="flex items-center gap-1">
              <span className="font-mono text-xl font-bold tabular-nums text-secondary">
                {profile.streakDays}d
              </span>
              <Icon name="local_fire_department" filled className="text-sm text-secondary" />
            </div>
          </div>
          <div>
            <span className="font-mono text-[11px] text-outline block">Efficiency</span>
            <span className="font-mono text-xl font-bold tabular-nums text-primary">+14%</span>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
              <Icon name="search" className="text-lg" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search session notes, activities..."
              className="w-full h-11 pl-10 pr-10 bg-surface-container-low rounded-xl border border-outline-variant/20 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary/40 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface"
              >
                <Icon name="close" className="text-base" />
              </button>
            )}
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            aria-label="Filter Date Range"
            className="h-11 px-3.5 rounded-xl bg-surface-container-high border border-outline-variant/20 font-display text-xs text-on-surface focus:outline-none"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(['All', 'Today', 'High Focus'] as FilterChip[]).map((c) => {
              const active = chip === c;
              return (
                <button
                  key={c}
                  onClick={() => setChip(c)}
                  className={`px-3.5 py-1.5 rounded-lg font-display text-xs whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  {c === 'All' ? 'All Categories' : c === 'High Focus' ? 'High Focus (92%+)' : 'Today'}
                </button>
              );
            })}

            <button
              onClick={() => setSortMode((m) => (m === 'newest' ? 'longest' : 'newest'))}
              className="px-3.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-display text-xs flex items-center gap-1 whitespace-nowrap transition-colors"
            >
              <Icon name="swap_vert" className="text-sm" />
              <span>Sort: {sortMode === 'newest' ? 'Newest' : 'Longest'}</span>
            </button>
          </div>

          <span className="font-mono text-xs text-on-surface-variant tabular-nums">
            {filtered.length} matching sessions
          </span>
        </div>
      </section>

      {/* Session Log Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visibleSessions.map((ses) => {
          const scoreColor =
            ses.tone === 'secondary'
              ? 'text-secondary'
              : ses.tone === 'tertiary'
                ? 'text-tertiary'
                : 'text-primary';

          return (
            <div
              key={ses.id}
              className="relative overflow-hidden rounded-xl bg-surface-container border border-outline-variant/20 p-4 shadow-md flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-on-surface-variant mb-1">
                    <span className={scoreColor}>{ses.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimestamp(ses.timestamp)}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-on-surface truncate">
                    {ses.title}
                  </h3>
                </div>

                {/* Focus Score Ring */}
                <div className="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 py-1 rounded-lg shrink-0">
                  <svg className="w-4 h-4 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-variant"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className={scoreColor}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={`${ses.focusScore}, 100`}
                      strokeLinecap="round"
                      strokeWidth="4"
                    />
                  </svg>
                  <span className={`font-mono text-xs font-bold tabular-nums ${scoreColor}`}>
                    {ses.focusScore}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between font-mono text-xs text-on-surface-variant">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1 text-on-surface tabular-nums">
                    <Icon name="timer" className="text-sm text-primary" />
                    {ses.durationMinutes}m duration
                  </span>
                  <span className="flex items-center gap-1 text-secondary">
                    <Icon name="check_circle" filled className="text-sm" />
                    Completed
                  </span>
                </div>
                <button
                  onClick={() => deleteSession(ses.id)}
                  aria-label={`Delete ${ses.title}`}
                  className="text-outline hover:text-error transition-colors"
                >
                  <Icon name="delete_outline" className="text-base" />
                </button>
              </div>

              {ses.notes && (
                <div className="p-2.5 rounded-lg bg-surface-container-low text-on-surface-variant text-xs flex items-start gap-2">
                  <Icon name="sticky_note_2" className="text-sm text-outline mt-0.5 shrink-0" />
                  <p className="line-clamp-2">{ses.notes}</p>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {filtered.length === 0 && (
        <div className="p-8 rounded-2xl bg-surface-container text-center space-y-2">
          <p className="font-display text-base font-semibold text-on-surface">
            No matching sessions
          </p>
          <p className="text-xs text-on-surface-variant">
            Adjust your filters or complete a focus block to populate this log.
          </p>
        </div>
      )}

      {/* Pagination Footer */}
      {filtered.length > 0 && (
        <section className="flex flex-col items-center justify-center gap-3 pt-2 text-center">
          <span className="font-mono text-xs text-on-surface-variant tabular-nums">
            Showing {visibleSessions.length} of {filtered.length} sessions
          </span>
          <div className="w-48 h-1 bg-surface-container-high rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all"
              style={{
                width: `${Math.round((visibleSessions.length / filtered.length) * 100)}%`,
              }}
            />
          </div>
          {hasMore && (
            <button
              onClick={() => setVisibleCount((c) => c + 6)}
              className="px-6 py-3 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-display text-xs font-semibold flex items-center gap-2 transition-all active:scale-95"
            >
              <Icon name="expand_more" className="text-base text-secondary" />
              <span>Load More Sessions</span>
            </button>
          )}
        </section>
      )}

      {/* Manual Log Modal */}
      {logModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleLogSubmit}
            className="w-full max-w-md bg-surface-container-high rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl border border-outline-variant/25 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Log Focus Session
              </h3>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface"
              >
                <Icon name="close" className="text-base" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Session Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Binary Search Variants"
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline border border-outline-variant/25 focus:outline-none focus:border-primary/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Activity</label>
                <select
                  value={newActId}
                  onChange={(e) => setNewActId(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:outline-none"
                >
                  {activities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Duration (min)</label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm font-mono tabular-nums text-on-surface border border-outline-variant/25 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Execution Mode</label>
              <select
                value={newMode}
                onChange={(e) => setNewMode(e.target.value as ExecutionMode)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:outline-none"
              >
                <option value="Deep Work">Deep Work</option>
                <option value="Learning">Learning</option>
                <option value="Coding">Coding</option>
                <option value="Review">Review</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Notes</label>
              <textarea
                rows={2}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Key outcomes or notes..."
                className="w-full p-3 rounded-lg bg-surface-container-lowest text-xs font-mono text-on-surface placeholder:text-outline border border-outline-variant/25 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-95 transition-colors"
              >
                Save Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
