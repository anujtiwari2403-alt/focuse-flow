import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_GOALS,
  INITIAL_MILESTONES,
  INITIAL_PROFILE,
  INITIAL_SESSIONS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import type {
  AccentTone,
  Activity,
  ActivityCategory,
  ExecutionMode,
  GoalTarget,
  MilestoneBadge,
  ScreenId,
  SessionLog,
  TimerPhase,
  TimerState,
  UserProfile,
  UserSettings,
} from '../types/focusflow';
import { soundEngine } from '../utils/soundEngine';

const STORAGE_KEY = 'focusflow_state_v1';

interface PersistedState {
  profile: UserProfile;
  settings: UserSettings;
  activities: Activity[];
  sessions: SessionLog[];
  goals: GoalTarget[];
}

interface FocusFlowContextValue {
  screen: ScreenId;
  previousScreen: ScreenId;
  navigate: (next: ScreenId) => void;
  goBack: () => void;

  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;

  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;

  activities: Activity[];
  addActivity: (input: {
    name: string;
    subtitle: string;
    category: ActivityCategory;
    tag: string;
    icon: string;
    tone: AccentTone;
    defaultDurationMin: number;
  }) => Activity;
  deleteActivity: (id: string) => void;

  sessions: SessionLog[];
  addManualSession: (input: {
    activityId: string;
    title: string;
    mode: ExecutionMode;
    durationMinutes: number;
    focusScore: number;
    notes: string;
  }) => void;
  deleteSession: (id: string) => void;

  goals: GoalTarget[];
  addGoal: (input: {
    title: string;
    weeklyTargetHours: number;
    tone: AccentTone;
    activityId?: string;
  }) => void;
  deleteGoal: (id: string) => void;

  milestones: MilestoneBadge[];

  timer: TimerState;
  toggleTimer: () => void;
  resetTimer: () => void;
  skipPhase: () => void;
  completeCurrentSessionEarly: () => void;
  selectActivityForTimer: (activityId: string, startImmediately?: boolean) => void;
  setTimerObjective: (objective: string) => void;
  setTimerMode: (mode: ExecutionMode) => void;
  setTimerNotes: (notes: string) => void;
  toggleAmbientSound: () => void;
  setAmbientVolume: (vol: number) => void;

  todayFocusMinutes: number;
  weeklyFocusMinutes: number;
  todaySessionCount: number;
  avgFocusScore: number;

  toastMessage: string | null;
  showToast: (msg: string) => void;

  syncNow: () => void;
  exportData: (format: 'json' | 'csv') => void;
  resetAllData: () => void;
}

const FocusFlowContext = createContext<FocusFlowContextValue | null>(null);

function loadPersisted(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed.activities || !parsed.sessions || !parsed.settings) return null;
    return {
      profile: parsed.profile ?? INITIAL_PROFILE,
      settings: { ...INITIAL_SETTINGS, ...parsed.settings },
      activities: parsed.activities,
      sessions: parsed.sessions,
      goals: parsed.goals ?? INITIAL_GOALS,
    };
  } catch {
    return null;
  }
}

export const FocusFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersisted(), []);

  const [screen, setScreen] = useState<ScreenId>('overview');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('overview');

  const [profile, setProfile] = useState<UserProfile>(initial?.profile ?? INITIAL_PROFILE);
  const [settings, setSettings] = useState<UserSettings>(initial?.settings ?? INITIAL_SETTINGS);
  const [activities, setActivities] = useState<Activity[]>(
    initial?.activities ?? INITIAL_ACTIVITIES
  );
  const [sessions, setSessions] = useState<SessionLog[]>(initial?.sessions ?? INITIAL_SESSIONS);
  const [goals, setGoals] = useState<GoalTarget[]>(initial?.goals ?? INITIAL_GOALS);
  const [milestones] = useState<MilestoneBadge[]>(INITIAL_MILESTONES);

  const [timer, setTimer] = useState<TimerState>(() => ({
    phase: 'focus',
    activityId: 'act-dsa',
    objective: 'Optimizing Graph Traversal Algorithms',
    mode: 'Deep Work',
    remainingSeconds: 24 * 60 + 18,
    totalSeconds: (initial?.settings?.focusDurationMin ?? INITIAL_SETTINGS.focusDurationMin) * 60,
    isRunning: false,
    cycleIndex: 3,
    notes: 'Implemented memoization on recursion tree; analyzing time complexity next...',
    ambientSoundOn: false,
    ambientVolume: 65,
  }));

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        settings,
        activities,
        sessions,
        goals,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile, settings, activities, sessions, goals]);

  const navigate = useCallback(
    (next: ScreenId) => {
      if (next !== screen) {
        if (screen !== 'history' && screen !== 'settings') {
          setPreviousScreen(screen);
        }
        setScreen(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [screen]
  );

  const goBack = useCallback(() => {
    setScreen(previousScreen || 'overview');
  }, [previousScreen]);

  const logCompletedFocusBlock = useCallback(
    (durationMinutes: number, customNotes?: string) => {
      const act = activities.find((a) => a.id === timer.activityId) ?? activities[0];
      const newSession: SessionLog = {
        id: `ses-${Date.now()}`,
        activityId: act?.id ?? 'act-dsa',
        activityName: act?.name ?? 'Focus',
        categoryLabel: act?.category ?? 'Deep Work',
        title: timer.objective.trim() || `${act?.name ?? 'Focus'}: Deep Work Block`,
        mode: timer.mode,
        durationMinutes: Math.max(1, Math.round(durationMinutes)),
        focusScore: 95,
        completed: true,
        timestamp: new Date().toISOString(),
        notes: (customNotes ?? timer.notes).trim(),
        tone: act?.tone ?? 'primary',
      };

      setSessions((prev) => [newSession, ...prev]);

      const addedHours = durationMinutes / 60;
      setActivities((prev) =>
        prev.map((item) =>
          item.id === newSession.activityId
            ? {
                ...item,
                weeklyHours: Number((item.weeklyHours + addedHours).toFixed(1)),
                sparkline: [...item.sparkline.slice(1), Math.min(24, (item.sparkline.at(-1) ?? 12) + 2)],
              }
            : item
        )
      );

      setGoals((prev) =>
        prev.map((g) =>
          g.activityId === newSession.activityId
            ? { ...g, achievedHours: Number((g.achievedHours + addedHours).toFixed(1)) }
            : g
        )
      );

      return newSession;
    },
    [activities, timer.activityId, timer.mode, timer.notes, timer.objective]
  );

  // Refs for interval closure safety
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const logCompletedFocusBlockRef = useRef(logCompletedFocusBlock);
  logCompletedFocusBlockRef.current = logCompletedFocusBlock;

  // Live countdown interval
  useEffect(() => {
    if (!timer.isRunning) return;

    const interval = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds > 1) {
          if (settingsRef.current.tickingSound && prev.phase === 'focus') {
            soundEngine.playTick();
          }
          return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
        }

        // Phase completed
        if (settingsRef.current.completionChime) {
          soundEngine.playCompletionChime();
        }

        if (prev.phase === 'focus') {
          const mins = Math.max(1, Math.round(prev.totalSeconds / 60));
          logCompletedFocusBlockRef.current(mins, prev.notes);
          const isLong = prev.cycleIndex >= settingsRef.current.longBreakInterval;
          const nextPhase: TimerPhase = isLong ? 'longBreak' : 'shortBreak';
          const nextDuration =
            (isLong ? settingsRef.current.longBreakMin : settingsRef.current.shortBreakMin) * 60;
          showToast(`Focus block complete (${mins}m logged)`);
          return {
            ...prev,
            phase: nextPhase,
            remainingSeconds: nextDuration,
            totalSeconds: nextDuration,
            isRunning: settingsRef.current.autoStartBreaks,
          };
        }

        // Break finished -> back to focus
        const nextFocusSec = settingsRef.current.focusDurationMin * 60;
        const nextCycle =
          prev.phase === 'longBreak'
            ? 1
            : Math.min(settingsRef.current.longBreakInterval, prev.cycleIndex + 1);
        showToast('Recovery break finished — ready for next focus block');
        return {
          ...prev,
          phase: 'focus',
          cycleIndex: nextCycle,
          remainingSeconds: nextFocusSec,
          totalSeconds: nextFocusSec,
          isRunning: false,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timer.isRunning, showToast]);

  // Keep Web Audio ambient sound synced
  useEffect(() => {
    if (timer.ambientSoundOn) {
      soundEngine.startAmbient(timer.ambientVolume);
    } else {
      soundEngine.stopAmbient();
    }
  }, [timer.ambientSoundOn, timer.ambientVolume]);

  useEffect(() => {
    return () => {
      soundEngine.stopAmbient();
    };
  }, []);

  const toggleTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: !prev.isRunning }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer((prev) => {
      const mins =
        prev.phase === 'focus'
          ? settings.focusDurationMin
          : prev.phase === 'shortBreak'
            ? settings.shortBreakMin
            : settings.longBreakMin;
      return {
        ...prev,
        isRunning: false,
        remainingSeconds: mins * 60,
        totalSeconds: mins * 60,
      };
    });
    showToast('Timer reset');
  }, [settings, showToast]);

  const skipPhase = useCallback(() => {
    setTimer((prev) => {
      if (prev.phase === 'focus') {
        const isLong = prev.cycleIndex >= settings.longBreakInterval;
        const nextPhase: TimerPhase = isLong ? 'longBreak' : 'shortBreak';
        const nextSecs = (isLong ? settings.longBreakMin : settings.shortBreakMin) * 60;
        return {
          ...prev,
          phase: nextPhase,
          remainingSeconds: nextSecs,
          totalSeconds: nextSecs,
          isRunning: false,
        };
      }
      const focusSecs = settings.focusDurationMin * 60;
      const nextCycle =
        prev.phase === 'longBreak'
          ? 1
          : Math.min(settings.longBreakInterval, prev.cycleIndex + 1);
      return {
        ...prev,
        phase: 'focus',
        cycleIndex: nextCycle,
        remainingSeconds: focusSecs,
        totalSeconds: focusSecs,
        isRunning: false,
      };
    });
  }, [settings]);

  const completeCurrentSessionEarly = useCallback(() => {
    if (timer.phase !== 'focus') {
      skipPhase();
      return;
    }
    const elapsedMin = Math.max(
      1,
      Math.round((timer.totalSeconds - timer.remainingSeconds) / 60) || settings.focusDurationMin
    );
    logCompletedFocusBlock(elapsedMin, timer.notes);
    if (settings.completionChime) soundEngine.playCompletionChime();
    showToast(`Logged ${elapsedMin}m session to history`);
    skipPhase();
  }, [timer, settings.focusDurationMin, settings.completionChime, logCompletedFocusBlock, skipPhase, showToast]);

  const selectActivityForTimer = useCallback(
    (activityId: string, startImmediately = false) => {
      const act = activities.find((a) => a.id === activityId);
      if (!act) return;
      const mins = act.defaultDurationMin ?? settings.focusDurationMin;
      setTimer((prev) => ({
        ...prev,
        phase: 'focus',
        activityId: act.id,
        objective: `${act.name}: ${act.subtitle.split(',')[0]}`,
        totalSeconds: mins * 60,
        remainingSeconds: mins * 60,
        isRunning: startImmediately ? true : prev.isRunning,
      }));
      if (startImmediately) {
        showToast(`Focus Session Armed: ${act.name} (${mins}m)`);
        navigate('timer');
      }
    },
    [activities, settings.focusDurationMin, navigate, showToast]
  );

  const setTimerObjective = useCallback((objective: string) => {
    setTimer((prev) => ({ ...prev, objective }));
  }, []);

  const setTimerMode = useCallback((mode: ExecutionMode) => {
    setTimer((prev) => ({ ...prev, mode }));
  }, []);

  const setTimerNotes = useCallback((notes: string) => {
    setTimer((prev) => ({ ...prev, notes }));
  }, []);

  const toggleAmbientSound = useCallback(() => {
    setTimer((prev) => ({ ...prev, ambientSoundOn: !prev.ambientSoundOn }));
  }, []);

  const setAmbientVolume = useCallback((ambientVolume: number) => {
    setTimer((prev) => ({ ...prev, ambientVolume }));
    soundEngine.setAmbientVolume(ambientVolume);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      showToast('Profile updated');
    },
    [showToast]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.focusDurationMin !== undefined) {
        setTimer((t) =>
          t.phase === 'focus' && !t.isRunning
            ? {
                ...t,
                totalSeconds: patch.focusDurationMin! * 60,
                remainingSeconds: patch.focusDurationMin! * 60,
              }
            : t
        );
      }
      return next;
    });
  }, []);

  const addActivity = useCallback(
    (input: {
      name: string;
      subtitle: string;
      category: ActivityCategory;
      tag: string;
      icon: string;
      tone: AccentTone;
      defaultDurationMin: number;
    }) => {
      const created: Activity = {
        id: `act-${Date.now()}`,
        name: input.name,
        subtitle: input.subtitle || 'Custom focus routine',
        category: input.category,
        tag: input.tag || 'Custom',
        icon: input.icon || 'bolt',
        tone: input.tone,
        weeklyHours: 0,
        sparkline: [2, 4, 3, 6, 5, 8],
        isCustom: true,
        defaultDurationMin: input.defaultDurationMin,
      };
      setActivities((prev) => [...prev, created]);
      showToast(`Created activity: ${created.name}`);
      return created;
    },
    [showToast]
  );

  const deleteActivity = useCallback(
    (id: string) => {
      setActivities((prev) => prev.filter((a) => a.id !== id));
      showToast('Activity removed');
    },
    [showToast]
  );

  const addManualSession = useCallback(
    (input: {
      activityId: string;
      title: string;
      mode: ExecutionMode;
      durationMinutes: number;
      focusScore: number;
      notes: string;
    }) => {
      const act = activities.find((a) => a.id === input.activityId) ?? activities[0];
      const entry: SessionLog = {
        id: `ses-${Date.now()}`,
        activityId: act?.id ?? 'act-dsa',
        activityName: act?.name ?? 'Focus',
        categoryLabel: act?.category ?? 'Deep Work',
        title: input.title,
        mode: input.mode,
        durationMinutes: input.durationMinutes,
        focusScore: input.focusScore,
        completed: true,
        timestamp: new Date().toISOString(),
        notes: input.notes,
        tone: act?.tone ?? 'primary',
      };
      setSessions((prev) => [entry, ...prev]);
      const hrs = input.durationMinutes / 60;
      setActivities((prev) =>
        prev.map((a) =>
          a.id === entry.activityId
            ? { ...a, weeklyHours: Number((a.weeklyHours + hrs).toFixed(1)) }
            : a
        )
      );
      setGoals((prev) =>
        prev.map((g) =>
          g.activityId === entry.activityId
            ? { ...g, achievedHours: Number((g.achievedHours + hrs).toFixed(1)) }
            : g
        )
      );
      showToast(`Logged ${input.durationMinutes}m session`);
    },
    [activities, showToast]
  );

  const deleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast('Session removed from log');
    },
    [showToast]
  );

  const addGoal = useCallback(
    (input: { title: string; weeklyTargetHours: number; tone: AccentTone; activityId?: string }) => {
      const newGoal: GoalTarget = {
        id: `goal-${Date.now()}`,
        title: input.title,
        weeklyTargetHours: input.weeklyTargetHours,
        achievedHours: 0,
        tone: input.tone,
        activityId: input.activityId,
      };
      setGoals((prev) => [...prev, newGoal]);
      showToast(`Target activated: ${newGoal.title}`);
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      showToast('Target removed');
    },
    [showToast]
  );

  const syncNow = useCallback(() => {
    setSettings((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
    showToast('Workspace state synchronized');
  }, [showToast]);

  const exportData = useCallback(
    (format: 'json' | 'csv') => {
      let content = '';
      let mime = 'application/json';
      let filename = `focusflow-export-${new Date().toISOString().slice(0, 10)}.json`;

      if (format === 'json') {
        content = JSON.stringify({ profile, settings, activities, goals, sessions }, null, 2);
      } else {
        mime = 'text/csv;charset=utf-8;';
        filename = `focusflow-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
        const header = 'ID,Title,Activity,Category,Mode,DurationMin,FocusScore,Timestamp,Notes';
        const rows = sessions.map((s) =>
          [
            s.id,
            `"${s.title.replace(/"/g, '""')}"`,
            `"${s.activityName}"`,
            `"${s.categoryLabel}"`,
            s.mode,
            s.durationMinutes,
            s.focusScore,
            s.timestamp,
            `"${s.notes.replace(/"/g, '""')}"`,
          ].join(',')
        );
        content = [header, ...rows].join('\n');
      }

      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${filename}`);
    },
    [profile, settings, activities, goals, sessions, showToast]
  );

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(INITIAL_PROFILE);
    setSettings(INITIAL_SETTINGS);
    setActivities(INITIAL_ACTIVITIES);
    setSessions(INITIAL_SESSIONS);
    setGoals(INITIAL_GOALS);
    setTimer({
      phase: 'focus',
      activityId: 'act-dsa',
      objective: 'Optimizing Graph Traversal Algorithms',
      mode: 'Deep Work',
      remainingSeconds: INITIAL_SETTINGS.focusDurationMin * 60,
      totalSeconds: INITIAL_SETTINGS.focusDurationMin * 60,
      isRunning: false,
      cycleIndex: 1,
      notes: '',
      ambientSoundOn: false,
      ambientVolume: 65,
    });
    showToast('All workspace data restored to defaults');
  }, [showToast]);

  const { todayFocusMinutes, weeklyFocusMinutes, todaySessionCount, avgFocusScore } = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();
    const weekAgoTs = Date.now() - 7 * 24 * 60 * 60 * 1000;

    let todayMin = 0;
    let todayCount = 0;
    let weekMin = 0;
    let scoreSum = 0;

    sessions.forEach((s) => {
      const ts = new Date(s.timestamp).getTime();
      if (ts >= todayTs) {
        todayMin += s.durationMinutes;
        todayCount += 1;
      }
      if (ts >= weekAgoTs) {
        weekMin += s.durationMinutes;
      }
      scoreSum += s.focusScore;
    });

    // Include baseline weekly hours from activities if sessions were trimmed, ensuring cohesive metrics
    const actWeekMin = Math.round(activities.reduce((acc, a) => acc + a.weeklyHours * 60, 0));
    const displayWeekMin = Math.max(weekMin, Math.min(actWeekMin, 28 * 60 + 30 + (todayMin - 285)));

    return {
      todayFocusMinutes: todayMin,
      weeklyFocusMinutes: displayWeekMin > 0 ? displayWeekMin : weekMin,
      todaySessionCount: todayCount,
      avgFocusScore: sessions.length ? Math.round(scoreSum / sessions.length) : 92,
    };
  }, [sessions, activities]);

  const value: FocusFlowContextValue = {
    screen,
    previousScreen,
    navigate,
    goBack,
    profile,
    updateProfile,
    settings,
    updateSettings,
    activities,
    addActivity,
    deleteActivity,
    sessions,
    addManualSession,
    deleteSession,
    goals,
    addGoal,
    deleteGoal,
    milestones,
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
    todayFocusMinutes,
    weeklyFocusMinutes,
    todaySessionCount,
    avgFocusScore,
    toastMessage,
    showToast,
    syncNow,
    exportData,
    resetAllData,
  };

  return <FocusFlowContext.Provider value={value}>{children}</FocusFlowContext.Provider>;
};

export function useFocusFlow(): FocusFlowContextValue {
  const ctx = useContext(FocusFlowContext);
  if (!ctx) throw new Error('useFocusFlow must be used inside FocusFlowProvider');
  return ctx;
}
