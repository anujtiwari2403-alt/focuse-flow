import React, { useState } from 'react';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { ScreenId } from '../types/focusflow';
import { BrandMark } from './BrandMark';
import { Icon } from './Icon';

const PRIMARY_TABS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid_view' },
  { id: 'timer', label: 'Timer', icon: 'timer' },
  { id: 'activities', label: 'Activities', icon: 'layers' },
  { id: 'goals', label: 'Goals', icon: 'flag' },
  { id: 'analytics', label: 'Analytics', icon: 'insights' },
];

const SECONDARY_LINKS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'history', label: 'Session Logs', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'tune' },
];

const SCREEN_TITLES: Record<ScreenId, string> = {
  overview: 'Overview',
  timer: 'Focus Timer',
  activities: 'Activities',
  goals: 'Goals & Targets',
  analytics: 'Analytics',
  history: 'Session History',
  settings: 'Settings',
};

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ShellLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    screen,
    navigate,
    goBack,
    profile,
    timer,
    toggleTimer,
    activities,
    sessions,
    toastMessage,
  } = useFocusFlow();

  const [notifOpen, setNotifOpen] = useState(false);

  const isStackScreen = screen === 'history' || screen === 'settings';
  const activeActivity = activities.find((a) => a.id === timer.activityId);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-surface-container-low border-r border-outline-variant/25 z-40">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-outline-variant/20">
          <BrandMark className="w-8 h-8 shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-base font-bold tracking-tight text-on-surface whitespace-nowrap">
              FOCUSFLOW
            </span>
            <span className="font-mono text-[11px] text-outline whitespace-nowrap">
              Deep Work Suite
            </span>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 font-mono text-[11px] text-outline tracking-wider">Workspace</p>
          {PRIMARY_TABS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <Icon name={item.icon} filled={active} className="text-[20px]" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-5 pb-2">
            <p className="px-3 pb-2 font-mono text-[11px] text-outline tracking-wider">Records & System</p>
            {SECONDARY_LINKS.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <Icon name={item.icon} filled={active} className="text-[20px]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Live Mini Timer Widget in Sidebar */}
        <div className="p-4 border-t border-outline-variant/20">
          <div className="rounded-xl bg-surface-container p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-secondary truncate">
                {timer.phase === 'focus' ? activeActivity?.name ?? 'Focus' : 'Recovery Break'}
              </span>
              {timer.isRunning && (
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate('timer')}
                className="font-mono text-2xl font-bold tabular-nums text-on-surface hover:text-primary transition-colors"
              >
                {formatClock(timer.remainingSeconds)}
              </button>
              <button
                onClick={toggleTimer}
                aria-label={timer.isRunning ? 'Pause timer' : 'Start timer'}
                className="w-9 h-9 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center hover:opacity-90 active:scale-95 transition"
              >
                <Icon name={timer.isRunning ? 'pause' : 'play_arrow'} filled className="text-lg" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 pt-safe bg-surface-container-low/85 backdrop-blur-xl border-b border-outline-variant/20">
          <div className="h-16 px-4 lg:px-8 max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
            {/* Left: Stack Back Button OR Brand on Mobile / Page Title on Desktop */}
            <div className="flex items-center gap-2.5 min-w-0">
              {isStackScreen ? (
                <button
                  onClick={goBack}
                  aria-label="Go Back"
                  className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-variant/40 transition-colors shrink-0"
                >
                  <Icon name="arrow_back_ios_new" className="text-lg" />
                </button>
              ) : null}

              <button
                onClick={() => navigate('overview')}
                className="flex items-center gap-2.5 lg:hidden text-left min-w-0"
              >
                <BrandMark className="w-8 h-8 shrink-0" />
                <span className="font-display text-base font-bold tracking-tight text-on-surface whitespace-nowrap">
                  FOCUSFLOW
                </span>
              </button>

              <div className="hidden lg:flex items-center gap-3 min-w-0">
                <h1 className="font-display text-lg font-semibold text-on-surface truncate">
                  {SCREEN_TITLES[screen]}
                </h1>
              </div>
            </div>

            {/* Right: Contextual Actions */}
            <div className="flex items-center gap-2 shrink-0 relative">
              {screen !== 'timer' && (
                <button
                  onClick={() => navigate('timer')}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-xs font-mono font-medium text-on-surface transition-colors whitespace-nowrap"
                >
                  <Icon
                    name={timer.isRunning ? 'timelapse' : 'play_arrow'}
                    filled
                    className={`text-base ${timer.isRunning ? 'text-secondary' : 'text-primary'}`}
                  />
                  <span className="tabular-nums">
                    {timer.isRunning
                      ? `Running · ${formatClock(timer.remainingSeconds)}`
                      : `Focus Timer · ${formatClock(timer.remainingSeconds)}`}
                  </span>
                </button>
              )}

              <button
                onClick={() => navigate('history')}
                aria-label="Session History"
                title="Session History"
                className={`w-11 h-11 flex items-center justify-center rounded-full transition-colors ${
                  screen === 'history'
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-variant/40 hover:text-on-surface'
                }`}
              >
                <Icon name="history" className="text-xl" />
              </button>

              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Recent Activity Feed"
                title="Recent Activity"
                className="relative w-11 h-11 flex items-center justify-center rounded-full text-secondary hover:bg-surface-variant/40 transition-colors"
              >
                <Icon name="notifications" className="text-xl" />
                {timer.isRunning && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_#7bd0ff]" />
                )}
              </button>

              <button
                onClick={() => navigate('settings')}
                aria-label="Settings and Profile"
                title="Settings & Profile"
                className={`w-11 h-11 flex items-center justify-center rounded-full transition-all ${
                  screen === 'settings' ? 'ring-2 ring-primary' : 'hover:ring-2 hover:ring-primary/40'
                }`}
              >
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>

              {/* Activity Feed Popover */}
              {notifOpen && (
                <div className="absolute right-0 top-14 w-80 rounded-xl bg-surface-container-high border border-outline-variant/30 shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-outline-variant/20">
                    <span className="font-display text-sm font-semibold text-on-surface">
                      Recent Telemetry
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-mono text-outline hover:text-on-surface"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-outline-variant/15 max-h-64 overflow-y-auto">
                    {sessions.slice(0, 4).map((s) => (
                      <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-on-surface truncate">{s.title}</p>
                          <p className="text-[11px] font-mono text-outline">
                            {s.activityName} · {s.durationMinutes}m
                          </p>
                        </div>
                        <span className="font-mono text-xs text-secondary tabular-nums shrink-0">
                          {s.focusScore}%
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('history');
                    }}
                    className="mt-2 w-full py-2 rounded-lg bg-surface-container text-xs font-medium text-secondary hover:bg-surface-variant transition-colors"
                  >
                    Open Full Session Log
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-4 lg:px-8 pt-5 ${
            isStackScreen ? 'pb-12' : 'pb-24 lg:pb-12'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (5 core views, hidden on stack views & desktop) */}
      {!isStackScreen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-container-low/95 backdrop-blur-xl border-t border-outline-variant/20 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]"
        >
          <div className="grid grid-cols-5 items-center h-16 px-1">
            {PRIMARY_TABS.map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center min-h-[44px] transition-colors ${
                    active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-0.5 w-7 h-1 rounded-full bg-primary shadow-[0_0_10px_#d0bcff]" />
                  )}
                  <Icon name={tab.icon} filled={active} className="text-[21px]" />
                  <span className="font-mono text-[10px] mt-0.5 whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Global Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-surface-container-highest border border-outline-variant/30 text-on-surface text-xs font-mono flex items-center gap-2 shadow-2xl transition-all duration-200 ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <Icon name="check_circle" filled className="text-base text-secondary" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
};
