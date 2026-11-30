import React, { useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { ExecutionMode } from '../types/focusflow';

const EXECUTION_MODES: ExecutionMode[] = ['Deep Work', 'Learning', 'Coding', 'Review'];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TimerView: React.FC = () => {
  const {
    activities,
    settings,
    profile,
    timer,
    toggleTimer,
    resetTimer,
    skipPhase,
    completeCurrentSessionEarly,
    selectActivityForTimer,
    setTimerObjective,
    setTimerMode,
    setTimerNotes,
    toggleAmbientSound,
    setAmbientVolume,
    avgFocusScore,
  } = useFocusFlow();

  const [editingObjective, setEditingObjective] = useState(false);
  const [draftObjective, setDraftObjective] = useState(timer.objective);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const notesRef = useRef<HTMLTextAreaElement | null>(null);

  const activeActivity = activities.find((a) => a.id === timer.activityId) ?? activities[0];

  const circumference = 640.88;
  const progressRatio = timer.totalSeconds > 0 ? timer.remainingSeconds / timer.totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const phaseLabel =
    timer.phase === 'focus'
      ? timer.isRunning
        ? 'Focus Mode Active'
        : 'Focus Ready'
      : timer.phase === 'shortBreak'
        ? 'Short Recovery Break'
        : 'Long Recovery Break';

  const saveObjective = () => {
    setTimerObjective(draftObjective.trim() || `${activeActivity?.name ?? 'Focus'} Session`);
    setEditingObjective(false);
  };

  const applyMarkdown = (prefix: string, suffix = '') => {
    const el = notesRef.current;
    if (!el) {
      setTimerNotes(`${timer.notes}${prefix}text${suffix}`);
      return;
    }
    const start = el.selectionStart ?? timer.notes.length;
    const end = el.selectionEnd ?? timer.notes.length;
    const selected = timer.notes.slice(start, end) || 'note';
    const next =
      timer.notes.slice(0, start) + prefix + selected + suffix + timer.notes.slice(end);
    setTimerNotes(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  };

  return (
    <div className="relative space-y-6">
      {/* Ambient Background Glow */}
      <div className="absolute -top-8 left-1/3 w-72 h-72 rounded-full bg-primary-container/15 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-24 right-1/4 w-64 h-64 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Column: Timer Ring & Controls */}
        <div className="lg:col-span-7 flex flex-col items-center p-5 sm:p-6 rounded-2xl bg-surface-container border border-outline-variant/20 shadow-xl">
          {/* Status Header Line */}
          <div className="flex items-center gap-2 font-mono text-xs text-secondary mb-4">
            {timer.isRunning && (
              <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_#7bd0ff] animate-pulse" />
            )}
            <span>{phaseLabel}</span>
            <span className="text-outline" aria-hidden="true">·</span>
            <span className="text-on-surface-variant tabular-nums">
              Pomodoro Block {timer.cycleIndex}/{settings.longBreakInterval}
            </span>
          </div>

          {/* Active Objective Card */}
          <div className="w-full bg-surface-container-low rounded-xl p-3.5 border border-outline-variant/20 mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-lg bg-primary-container/20 flex items-center justify-center shrink-0 text-primary">
                <Icon name={activeActivity?.icon ?? 'terminal'} className="text-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] text-outline">Current Objective</p>
                {editingObjective ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveObjective();
                    }}
                    className="flex items-center gap-2 mt-1"
                  >
                    <input
                      value={draftObjective}
                      onChange={(e) => setDraftObjective(e.target.value)}
                      autoFocus
                      className="w-full bg-surface-container-lowest px-2.5 py-1 rounded-md text-sm text-on-surface border border-primary/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-md bg-primary text-on-primary text-xs font-medium shrink-0"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <h2 className="font-display text-base font-semibold text-on-surface truncate">
                    {timer.objective}
                  </h2>
                )}
              </div>
            </div>

            {!editingObjective && (
              <button
                onClick={() => {
                  setDraftObjective(timer.objective);
                  setEditingObjective(true);
                }}
                aria-label="Edit Objective"
                className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors shrink-0"
              >
                <Icon name="edit" className="text-base" />
              </button>
            )}
          </div>

          {/* Circular SVG Countdown */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 240 240">
              <defs>
                <linearGradient id="timerGrad" x1="0%" x2="100%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#7bd0ff" />
                  <stop offset="60%" stopColor="#a078ff" />
                  <stop offset="100%" stopColor="#d0bcff" />
                </linearGradient>
                <filter height="140%" id="neonGlow" width="140%" x="-20%" y="-20%">
                  <feGaussianBlur result="blur" stdDeviation="5" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <circle cx="120" cy="120" fill="transparent" r="102" stroke="#1c2b3c" strokeWidth="10" />
              <circle
                className="transition-all duration-500 ease-linear"
                cx="120"
                cy="120"
                fill="transparent"
                filter="url(#neonGlow)"
                r="102"
                stroke="url(#timerGrad)"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                strokeWidth="10"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center select-none pointer-events-none">
              <span className="font-mono text-5xl sm:text-6xl font-bold tabular-nums text-on-surface tracking-tighter drop-shadow-[0_0_18px_rgba(208,188,255,0.4)]">
                {formatClock(timer.remainingSeconds)}
              </span>
              <span className="font-mono text-xs text-secondary mt-2 font-medium">
                {timer.phase === 'focus' ? `Remaining in ${timer.mode}` : 'Recovery Interval'}
              </span>
              <span className="text-xs font-mono text-outline mt-0.5 tabular-nums">
                Target: {Math.round(timer.totalSeconds / 60)}m 00s
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2.5 mt-6">
            <button
              onClick={toggleTimer}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md active:scale-95 ${
                timer.isRunning
                  ? 'bg-surface-container-high text-secondary hover:bg-surface-variant'
                  : 'bg-primary-container text-on-primary-container shadow-[0_0_18px_rgba(160,120,255,0.35)] hover:opacity-95'
              }`}
            >
              <Icon name={timer.isRunning ? 'pause' : 'play_arrow'} filled className="text-xl" />
              <span className="font-display text-sm font-semibold">
                {timer.isRunning ? 'Pause' : 'Start'}
              </span>
            </button>

            <button
              onClick={resetTimer}
              className="py-3 px-4 rounded-xl bg-surface-container-high text-on-surface-variant hover:bg-surface-variant transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Icon name="restart_alt" className="text-lg text-error" />
              <span className="font-display text-sm font-medium">Reset</span>
            </button>

            <button
              onClick={completeCurrentSessionEarly}
              title="Log current elapsed time and move to next phase"
              className="py-3 px-4 rounded-xl bg-secondary/15 text-secondary hover:bg-secondary/25 transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Icon name="check_circle" className="text-lg" />
              <span className="font-display text-sm font-medium">Log Block</span>
            </button>

            <button
              onClick={skipPhase}
              className="py-3 px-4 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-variant transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Icon name="fast_forward" className="text-lg text-primary" />
              <span className="font-display text-sm font-medium">
                {timer.phase === 'focus' ? 'Take Break' : 'Skip Break'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Subject, Mode, Soundscape & Scratchpad */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Domain / Subject Selector */}
          <section className="p-4 rounded-2xl bg-surface-container border border-outline-variant/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-outline flex items-center gap-1.5">
                <Icon name="code" className="text-sm" />
                <span>Domain / Subject</span>
              </span>
              <span className="font-mono text-[11px] text-secondary">Switch Focus Subject</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {activities.map((act) => {
                const selected = act.id === timer.activityId;
                return (
                  <button
                    key={act.id}
                    onClick={() => selectActivityForTimer(act.id, false)}
                    className={`px-3.5 py-2 rounded-lg font-display text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                      selected
                        ? 'bg-primary text-on-primary shadow-[0_0_12px_rgba(208,188,255,0.3)] font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {act.name}
                  </button>
                );
              })}
            </div>

            {/* Execution Mode */}
            <div className="pt-2 space-y-2">
              <span className="font-mono text-xs text-outline flex items-center gap-1.5">
                <Icon name="tune" className="text-sm" />
                <span>Execution Mode</span>
              </span>
              <div className="grid grid-cols-4 gap-2">
                {EXECUTION_MODES.map((m) => {
                  const active = timer.mode === m;
                  return (
                    <button
                      key={m}
                      onClick={() => setTimerMode(m)}
                      className={`py-2 px-1 rounded-lg font-display text-xs text-center transition-all whitespace-nowrap truncate ${
                        active
                          ? 'bg-secondary text-on-secondary font-semibold shadow-[0_0_10px_rgba(123,208,255,0.28)]'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Ambient Soundscape Bar (Real Web Audio Synthesizer) */}
          <section className="p-4 rounded-2xl bg-surface-container border border-outline-variant/20 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-secondary-container/20 text-secondary flex items-center justify-center">
                  <Icon name="headphones" className="text-lg" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-on-surface">
                    Rain &amp; Flow Waves
                  </h3>
                  <p className="text-xs text-outline">Synthesized 432Hz Binaural Ambience</p>
                </div>
              </div>
              <button
                onClick={toggleAmbientSound}
                role="switch"
                aria-checked={timer.ambientSoundOn}
                aria-label="Toggle Ambience Sound"
                className={`w-12 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                  timer.ambientSoundOn
                    ? 'bg-secondary justify-end'
                    : 'bg-surface-container-high justify-start'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full shadow-md transition-transform ${
                    timer.ambientSoundOn ? 'bg-on-secondary' : 'bg-outline'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-end gap-1 h-5 w-14 shrink-0" aria-hidden="true">
                {[3, 5, 2, 4, 3].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all ${
                      timer.ambientSoundOn
                        ? 'bg-secondary animate-pulse'
                        : 'bg-surface-variant opacity-50'
                    }`}
                    style={{
                      height: `${timer.ambientSoundOn ? h * 4 : 6}px`,
                      animationDelay: `${i * 140}ms`,
                    }}
                  />
                ))}
              </div>
              <div className="flex-1 flex items-center gap-2">
                <Icon name="volume_down" className="text-outline text-sm" />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={timer.ambientVolume}
                  onChange={(e) => setAmbientVolume(Number(e.target.value))}
                  aria-label="Ambience Sound Volume"
                  className="w-full h-1.5 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-secondary"
                />
                <Icon name="volume_up" className="text-outline text-sm" />
              </div>
            </div>
          </section>

          {/* Session Scratchpad */}
          <section className="p-4 rounded-2xl bg-surface-container border border-outline-variant/20 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <Icon name="edit_note" className="text-lg" />
                <h3 className="font-display text-sm font-semibold text-on-surface">
                  Session Scratchpad
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-outline">Markdown</span>
                <button
                  onClick={() => setNotesExpanded((v) => !v)}
                  aria-label="Expand Notes"
                  className="w-7 h-7 flex items-center justify-center text-outline hover:text-on-surface transition-colors"
                >
                  <Icon
                    name={notesExpanded ? 'close_fullscreen' : 'open_in_full'}
                    className="text-base"
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 py-1">
              <button
                onClick={() => applyMarkdown('**', '**')}
                className="px-2 h-7 rounded bg-surface-container-high text-on-surface-variant text-xs font-mono hover:text-primary transition-colors"
              >
                **B**
              </button>
              <button
                onClick={() => applyMarkdown('_', '_')}
                className="px-2 h-7 rounded bg-surface-container-high text-on-surface-variant text-xs italic font-mono hover:text-primary transition-colors"
              >
                _I_
              </button>
              <button
                onClick={() => applyMarkdown('`', '`')}
                className="px-2 h-7 rounded bg-surface-container-high text-on-surface-variant text-xs font-mono hover:text-primary transition-colors"
              >
                `code`
              </button>
              <button
                onClick={() => applyMarkdown('\n- ')}
                className="px-2 h-7 rounded bg-surface-container-high text-on-surface-variant text-xs font-mono hover:text-primary transition-colors"
              >
                - list
              </button>
              <div className="flex-1" />
              <span className="font-mono text-[11px] text-outline tabular-nums">
                {timer.notes.length} chars
              </span>
            </div>

            <textarea
              ref={notesRef}
              value={timer.notes}
              onChange={(e) => setTimerNotes(e.target.value)}
              rows={notesExpanded ? 7 : 3}
              placeholder="Jot session breakthroughs, blockers, or complexity notes..."
              className="w-full bg-surface-container-low rounded-xl p-3 font-mono text-xs text-on-surface placeholder:text-outline/70 outline-none focus:ring-1 focus:ring-primary/40 transition-all resize-none"
            />
          </section>

          {/* Contextual Quick Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/20 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary">
                <Icon name="local_fire_department" filled className="text-base" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-outline">Streak</p>
                <p className="font-mono text-xl font-bold tabular-nums text-on-surface leading-tight">
                  {profile.streakDays} Days
                </p>
              </div>
            </div>

            <div className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/20 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                <Icon name="psychology" className="text-base" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-outline">Focus Score</p>
                <p className="font-mono text-xl font-bold tabular-nums text-on-surface leading-tight">
                  {avgFocusScore}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
