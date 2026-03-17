import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, parseISO, differenceInDays, isToday, isYesterday, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import type { Habit, HabitGroup, HabitRecord, Challenge, AppSettings, UserStats } from './types';

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function calculateStreak(records: HabitRecord[], frequency: string, customDays?: number[], weeklyDays?: number[]): number {
  const today = format(new Date(), 'yyyy-MM-dd');
  const sortedDates = records
    .filter(r => !r.skipped && r.value > 0)
    .map(r => r.date)
    .sort((a, b) => b.localeCompare(a));
  
  if (sortedDates.length === 0) return 0;
  
  let streak = 0;
  let checkDate = new Date();
  
  // Check if completed today or yesterday
  if (sortedDates[0] !== today) {
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
    if (sortedDates[0] !== yesterday) return 0;
    checkDate = subDays(checkDate, 1);
  }

  for (const date of sortedDates) {
    const d = format(checkDate, 'yyyy-MM-dd');
    if (date === d) {
      streak++;
      checkDate = subDays(checkDate, 1);
    } else {
      break;
    }
  }
  return streak;
}

interface HabitStore {
  habits: Habit[];
  groups: HabitGroup[];
  challenges: Challenge[];
  settings: AppSettings;
  
  // Habit CRUD
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'records' | 'order' | 'archived'>) => string;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  archiveHabit: (id: string) => void;
  reorderHabits: (ids: string[]) => void;
  
  // Records
  logHabit: (habitId: string, date: string, value: number, note?: string) => void;
  skipHabit: (habitId: string, date: string) => void;
  deleteRecord: (habitId: string, date: string) => void;
  
  // Groups
  addGroup: (group: Omit<HabitGroup, 'id' | 'order'>) => void;
  updateGroup: (id: string, updates: Partial<HabitGroup>) => void;
  deleteGroup: (id: string) => void;
  
  // Challenges
  addChallenge: (challenge: Omit<Challenge, 'id' | 'createdAt' | 'completed'>) => void;
  deleteChallenge: (id: string) => void;
  
  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void;
  
  // Computed
  getHabitRecord: (habitId: string, date: string) => HabitRecord | undefined;
  getStreak: (habitId: string) => number;
  getLongestStreak: (habitId: string) => number;
  getCompletionRate: (habitId: string, days?: number) => number;
  getUserStats: () => UserStats;
  getTodayHabits: () => Habit[];
  getWeeklyData: (habitId: string) => { date: string; value: number }[];
  getMonthlyData: (habitId: string, year: number, month: number) => { date: string; value: number; completed: boolean }[];
  importData: (data: { habits: Habit[]; groups: HabitGroup[]; challenges: Challenge[] }) => void;
  exportData: () => { habits: Habit[]; groups: HabitGroup[]; challenges: Challenge[]; exportedAt: string };
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set, get) => ({
      habits: [],
      groups: [],
      challenges: [],
      settings: {
        theme: 'dark',
        weekStart: 1,
        defaultView: 'today',
        showScore: true,
        motivationalQuotes: true,
        language: 'en',
        notificationsEnabled: false,
      },

      addHabit: (habit) => {
        const id = generateId();
        const { habits } = get();
        set({
          habits: [...habits, {
            ...habit,
            id,
            createdAt: new Date().toISOString(),
            records: [],
            order: habits.length,
            archived: false,
          }]
        });
        return id;
      },

      updateHabit: (id, updates) => {
        set(state => ({
          habits: state.habits.map(h => h.id === id ? { ...h, ...updates } : h)
        }));
      },

      deleteHabit: (id) => {
        set(state => ({
          habits: state.habits.filter(h => h.id !== id),
          groups: state.groups.map(g => ({ ...g, habitIds: g.habitIds.filter(hid => hid !== id) }))
        }));
      },

      archiveHabit: (id) => {
        set(state => ({
          habits: state.habits.map(h => h.id === id ? { ...h, archived: !h.archived } : h)
        }));
      },

      reorderHabits: (ids) => {
        set(state => ({
          habits: state.habits.map(h => ({ ...h, order: ids.indexOf(h.id) }))
            .sort((a, b) => a.order - b.order)
        }));
      },

      logHabit: (habitId, date, value, note) => {
        set(state => ({
          habits: state.habits.map(h => {
            if (h.id !== habitId) return h;
            const existingIdx = h.records.findIndex(r => r.date === date);
            const newRecord: HabitRecord = { date, value, note, skipped: false };
            const records = existingIdx >= 0
              ? h.records.map((r, i) => i === existingIdx ? newRecord : r)
              : [...h.records, newRecord];
            return { ...h, records };
          })
        }));
      },

      skipHabit: (habitId, date) => {
        set(state => ({
          habits: state.habits.map(h => {
            if (h.id !== habitId) return h;
            const existingIdx = h.records.findIndex(r => r.date === date);
            const newRecord: HabitRecord = { date, value: 0, skipped: true };
            const records = existingIdx >= 0
              ? h.records.map((r, i) => i === existingIdx ? newRecord : r)
              : [...h.records, newRecord];
            return { ...h, records };
          })
        }));
      },

      deleteRecord: (habitId, date) => {
        set(state => ({
          habits: state.habits.map(h => {
            if (h.id !== habitId) return h;
            return { ...h, records: h.records.filter(r => r.date !== date) };
          })
        }));
      },

      addGroup: (group) => {
        const { groups } = get();
        set({
          groups: [...groups, { ...group, id: generateId(), order: groups.length }]
        });
      },

      updateGroup: (id, updates) => {
        set(state => ({
          groups: state.groups.map(g => g.id === id ? { ...g, ...updates } : g)
        }));
      },

      deleteGroup: (id) => {
        set(state => ({ groups: state.groups.filter(g => g.id !== id) }));
      },

      addChallenge: (challenge) => {
        set(state => ({
          challenges: [...state.challenges, {
            ...challenge,
            id: generateId(),
            createdAt: new Date().toISOString(),
            completed: false,
          }]
        }));
      },

      deleteChallenge: (id) => {
        set(state => ({ challenges: state.challenges.filter(c => c.id !== id) }));
      },

      updateSettings: (updates) => {
        set(state => ({ settings: { ...state.settings, ...updates } }));
      },

      getHabitRecord: (habitId, date) => {
        const habit = get().habits.find(h => h.id === habitId);
        return habit?.records.find(r => r.date === date);
      },

      getStreak: (habitId) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return 0;
        return calculateStreak(habit.records, habit.frequency, habit.customDays, habit.weeklyDays);
      },

      getLongestStreak: (habitId) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return 0;
        const completedDates = habit.records
          .filter(r => !r.skipped && r.value > 0)
          .map(r => r.date)
          .sort();
        
        if (completedDates.length === 0) return 0;
        let longest = 1, current = 1;
        for (let i = 1; i < completedDates.length; i++) {
          const diff = differenceInDays(parseISO(completedDates[i]), parseISO(completedDates[i - 1]));
          if (diff === 1) { current++; longest = Math.max(longest, current); }
          else current = 1;
        }
        return longest;
      },

      getCompletionRate: (habitId, days = 30) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return 0;
        const startDate = subDays(new Date(), days);
        const relevant = habit.records.filter(r => {
          const d = parseISO(r.date);
          return d >= startDate && !r.skipped;
        });
        const completed = relevant.filter(r => r.value > 0).length;
        return days > 0 ? Math.round((completed / days) * 100) : 0;
      },

      getUserStats: () => {
        const { habits } = get();
        const today = format(new Date(), 'yyyy-MM-dd');
        const active = habits.filter(h => !h.archived);
        const completedToday = active.filter(h => {
          const rec = h.records.find(r => r.date === today);
          return rec && rec.value > 0 && !rec.skipped;
        }).length;
        
        let totalCompletions = 0;
        let totalDays = 0;
        habits.forEach(h => {
          totalCompletions += h.records.filter(r => r.value > 0 && !r.skipped).length;
        });

        const streaks = active.map(h => calculateStreak(h.records, h.frequency));
        const currentStreak = streaks.length ? Math.max(...streaks) : 0;
        
        // Calculate perfect days (all habits completed)
        const last30Days = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() });
        let perfectDays = 0;
        last30Days.forEach(day => {
          const d = format(day, 'yyyy-MM-dd');
          const allDone = active.every(h => {
            const rec = h.records.find(r => r.date === d);
            return rec && rec.value > 0 && !rec.skipped;
          });
          if (active.length > 0 && allDone) perfectDays++;
        });

        const xp = totalCompletions * 10 + perfectDays * 50;
        const level = Math.floor(xp / 500) + 1;

        return {
          totalHabits: habits.length,
          activeHabits: active.length,
          completedToday,
          currentStreak,
          longestStreak: Math.max(0, ...active.map(h => {
            const completedDates = h.records.filter(r => !r.skipped && r.value > 0).map(r => r.date).sort();
            if (!completedDates.length) return 0;
            let longest = 1, current = 1;
            for (let i = 1; i < completedDates.length; i++) {
              const diff = differenceInDays(parseISO(completedDates[i]), parseISO(completedDates[i-1]));
              if (diff === 1) { current++; longest = Math.max(longest, current); } else current = 1;
            }
            return longest;
          })),
          completionRate: active.length ? Math.round((completedToday / active.length) * 100) : 0,
          totalCompletions,
          perfectDays,
          level,
          xp,
        };
      },

      getTodayHabits: () => {
        const { habits } = get();
        const today = new Date();
        const todayStr = format(today, 'yyyy-MM-dd');
        const dayOfWeek = today.getDay();
        
        return habits.filter(h => {
          if (h.archived) return false;
          if (h.frequency === 'daily') return true;
          if (h.frequency === 'weekly') return h.weeklyDays?.includes(dayOfWeek) ?? true;
          if (h.frequency === 'custom') return h.customDays?.includes(dayOfWeek) ?? false;
          return true;
        }).sort((a, b) => a.order - b.order);
      },

      getWeeklyData: (habitId) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return [];
        const days = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() });
        return days.map(day => {
          const date = format(day, 'yyyy-MM-dd');
          const rec = habit.records.find(r => r.date === date);
          return { date, value: rec?.value ?? 0 };
        });
      },

      getMonthlyData: (habitId, year, month) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) return [];
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0);
        const days = eachDayOfInterval({ start, end });
        return days.map(day => {
          const date = format(day, 'yyyy-MM-dd');
          const rec = habit.records.find(r => r.date === date);
          return {
            date,
            value: rec?.value ?? 0,
            completed: !!(rec && rec.value > 0 && !rec.skipped),
          };
        });
      },

      importData: (data) => {
        set({
          habits: data.habits || [],
          groups: data.groups || [],
          challenges: data.challenges || [],
        });
      },

      exportData: () => {
        const { habits, groups, challenges } = get();
        return { habits, groups, challenges, exportedAt: new Date().toISOString() };
      },
    }),
    {
      name: 'habitflow-storage',
      version: 1,
    }
  )
);
