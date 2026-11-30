export type ScreenId =
  | 'overview'
  | 'timer'
  | 'activities'
  | 'goals'
  | 'analytics'
  | 'history'
  | 'settings';

export type AccentTone = 'primary' | 'secondary' | 'tertiary' | 'cyan' | 'violet';

export type ActivityCategory = 'Core Tech' | 'Algorithms' | 'AI & ML' | 'Custom';

export type ExecutionMode = 'Deep Work' | 'Learning' | 'Coding' | 'Review';

export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface Activity {
  id: string;
  name: string;
  subtitle: string;
  category: ActivityCategory;
  tag: string;
  icon: string;
  tone: AccentTone;
  weeklyHours: number;
  streakDays?: number;
  sparkline: number[];
  isCustom?: boolean;
  defaultDurationMin?: number;
}

export interface SessionLog {
  id: string;
  activityId: string;
  activityName: string;
  categoryLabel: string;
  title: string;
  mode: ExecutionMode;
  durationMinutes: number;
  focusScore: number;
  completed: boolean;
  timestamp: string; // ISO string
  notes: string;
  tone: AccentTone;
}

export interface GoalTarget {
  id: string;
  title: string;
  activityId?: string;
  achievedHours: number;
  weeklyTargetHours: number;
  tone: AccentTone;
}

export interface MilestoneBadge {
  id: string;
  title: string;
  badgeLabel: string;
  description: string;
  imageUrl: string;
  tone: AccentTone;
  unlocked: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  tier: string;
  streakDays: number;
}

export interface UserSettings {
  dailyQuotaHours: number;
  activeDays: boolean[]; // Mon..Sun (7)
  focusDurationMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  longBreakInterval: number;
  tickingSound: boolean;
  completionChime: boolean;
  autoStartBreaks: boolean;
  timezone: string;
  startOfWeek: 'Monday' | 'Sunday';
  lastSyncedAt: string;
}

export interface TimerState {
  phase: TimerPhase;
  activityId: string;
  objective: string;
  mode: ExecutionMode;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  cycleIndex: number; // 1..longBreakInterval
  notes: string;
  ambientSoundOn: boolean;
  ambientVolume: number;
}
