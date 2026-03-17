export type Frequency = 'daily' | 'weekly' | 'monthly' | 'custom';
export type GoalType = 'check' | 'count' | 'timer' | 'numeric';
export type HabitColor = string;
export type IconName = string;

export interface HabitGoal {
  type: GoalType;
  target: number;
  unit?: string;
}

export interface HabitReminder {
  id: string;
  time: string; // HH:mm
  days: number[]; // 0-6 (Sun-Sat)
  enabled: boolean;
}

export interface HabitRecord {
  date: string; // YYYY-MM-DD
  value: number; // 1 for check, count/timer value for others
  note?: string;
  skipped?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  frequency: Frequency;
  customDays?: number[]; // for custom frequency (0=Sun, 6=Sat)
  weeklyDays?: number[]; // for weekly (which days of week)
  goal: HabitGoal;
  reminders: HabitReminder[];
  tags: string[];
  records: HabitRecord[];
  createdAt: string;
  archived: boolean;
  order: number;
  streak?: number;
  longestStreak?: number;
  // Premium
  challengeMode?: boolean;
  challengeDays?: number;
  linkedHabits?: string[];
  notes?: string;
  motivation?: string;
  difficulty?: 1 | 2 | 3;
}

export interface HabitGroup {
  id: string;
  name: string;
  color: string;
  habitIds: string[];
  order: number;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  habitIds: string[];
  startDate: string;
  endDate: string;
  completed: boolean;
  createdAt: string;
}

export interface UserStats {
  totalHabits: number;
  activeHabits: number;
  completedToday: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  totalCompletions: number;
  perfectDays: number;
  level: number;
  xp: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  weekStart: 0 | 1; // 0=Sun, 1=Mon
  defaultView: 'today' | 'weekly' | 'monthly';
  showScore: boolean;
  motivationalQuotes: boolean;
  language: string;
  notificationsEnabled: boolean;
}
