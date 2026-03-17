'use client';

import { useState } from 'react';
import { X, Flame, Trophy, Target, TrendingUp, Calendar, BarChart2 } from 'lucide-react';
import { format, parseISO, subDays, eachDayOfInterval, startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns';
import { useHabitStore } from '@/lib/store';
import type { Habit } from '@/lib/types';
import { getStreakEmoji, secondsToTime, cn } from '@/lib/utils';

interface HabitStatsProps {
  habit: Habit;
  onClose: () => void;
}

export function HabitStats({ habit, onClose }: HabitStatsProps) {
  const { getStreak, getLongestStreak, getCompletionRate } = useHabitStore();
  const [viewMonth, setViewMonth] = useState(new Date());

  const streak = getStreak(habit.id);
  const longestStreak = getLongestStreak(habit.id);
  const completionRate7 = getCompletionRate(habit.id, 7);
  const completionRate30 = getCompletionRate(habit.id, 30);
  const totalCompletions = habit.records.filter(r => r.value > 0 && !r.skipped).length;

  // Monthly calendar
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = monthStart.getDay();

  // Weekly chart (last 12 weeks)
  const last84Days = eachDayOfInterval({ start: subDays(new Date(), 83), end: new Date() });
  const weeklyData: { week: string; count: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const weekStart = subDays(new Date(), (11 - i) * 7 + 6);
    const weekEnd = subDays(new Date(), (11 - i) * 7);
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const count = weekDays.filter(d => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const rec = habit.records.find(r => r.date === dateStr);
      return rec && rec.value > 0 && !rec.skipped;
    }).length;
    weeklyData.push({ week: format(weekEnd, 'MMM d'), count });
  }

  const maxCount = Math.max(...weeklyData.map(w => w.count), 1);

  const getRecordForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return habit.records.find(r => r.date === dateStr);
  };

  const isCompleted = (date: Date) => {
    const rec = getRecordForDate(date);
    return rec && rec.value > 0 && !rec.skipped;
  };

  const isSkipped = (date: Date) => {
    const rec = getRecordForDate(date);
    return rec?.skipped;
  };

  const stats = [
    { icon: Flame, label: 'Current Streak', value: `${streak} ${getStreakEmoji(streak)}`, color: '#FF6B35' },
    { icon: Trophy, label: 'Longest Streak', value: `${longestStreak} days`, color: '#FFD43B' },
    { icon: Target, label: '30-Day Rate', value: `${completionRate30}%`, color: '#6C63FF' },
    { icon: BarChart2, label: 'Total Done', value: totalCompletions, color: '#22C55E' },
  ];

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: `${habit.color}20` }}>{habit.icon}</div>
            <div>
              <h2 className="text-lg font-bold">{habit.name}</h2>
              <p className="text-xs text-[var(--text-muted)]">Statistics</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)]">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map(s => (
              <div key={s.label} className="bg-[var(--bg-elevated)] rounded-2xl p-4 border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon size={14} style={{ color: s.color }} />
                  <span className="text-xs text-[var(--text-muted)]">{s.label}</span>
                </div>
                <div className="text-xl font-bold mono">{s.value}</div>
              </div>
            ))}
          </div>

          {/* Weekly Bar Chart */}
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3 flex items-center gap-2">
              <TrendingUp size={14} /> Weekly Overview (Last 12 Weeks)
            </h3>
            <div className="flex items-end gap-1 h-24">
              {weeklyData.map((w, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t-md transition-all duration-500 hover:opacity-80 relative group"
                    style={{
                      height: `${(w.count / maxCount) * 80}px`,
                      minHeight: w.count > 0 ? '4px' : '0',
                      background: w.count > 0 ? habit.color : 'var(--bg-elevated)',
                    }}>
                    {w.count > 0 && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[var(--bg-elevated)] text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {w.count}/7
                      </div>
                    )}
                  </div>
                  {i % 3 === 0 && <span className="text-[9px] text-[var(--text-muted)] whitespace-nowrap">{w.week}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Calendar */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)] flex items-center gap-2">
                <Calendar size={14} /> Monthly Calendar
              </h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setViewMonth(subMonths(viewMonth, 1))}
                  className="w-7 h-7 rounded-lg hover:bg-[var(--bg-elevated)] flex items-center justify-center text-sm">←</button>
                <span className="text-sm font-medium text-[var(--text-secondary)]">{format(viewMonth, 'MMM yyyy')}</span>
                <button onClick={() => setViewMonth(addMonths(viewMonth, 1))}
                  className="w-7 h-7 rounded-lg hover:bg-[var(--bg-elevated)] flex items-center justify-center text-sm">→</button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2">
              {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                <div key={d} className="text-center text-[10px] text-[var(--text-muted)] font-semibold py-1">{d}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Padding */}
              {Array.from({ length: startPadding }).map((_, i) => <div key={`p-${i}`} />)}

              {days.map(day => {
                const completed = isCompleted(day);
                const skipped = isSkipped(day);
                const rec = getRecordForDate(day);
                const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

                return (
                  <div key={day.toISOString()}
                    className={cn(
                      'aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all relative group cursor-default',
                      completed ? 'text-white' : skipped ? 'text-[var(--text-muted)] opacity-40' : 'text-[var(--text-muted)]',
                      isToday ? 'ring-2 ring-white ring-opacity-30' : '',
                    )}
                    style={completed ? { background: habit.color } : {}}>
                    {day.getDate()}
                    {rec?.note && <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded" style={{ background: habit.color }} />
                <span className="text-xs text-[var(--text-muted)]">Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-[var(--bg-elevated)]" />
                <span className="text-xs text-[var(--text-muted)]">Missed</span>
              </div>
            </div>
          </div>

          {/* Completion rates */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)]">Completion Rates</h3>
            {[
              { label: 'Last 7 days', value: completionRate7 },
              { label: 'Last 30 days', value: completionRate30 },
              { label: 'Last 90 days', value: getCompletionRate(habit.id, 90) },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="text-sm text-[var(--text-secondary)] w-28">{item.label}</span>
                <div className="flex-1 h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.value}%`, background: habit.color }} />
                </div>
                <span className="text-sm font-bold mono w-10 text-right">{item.value}%</span>
              </div>
            ))}
          </div>

          {/* Recent Notes */}
          {habit.records.filter(r => r.note).length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Recent Notes</h3>
              <div className="space-y-2">
                {habit.records.filter(r => r.note).slice(-5).reverse().map(r => (
                  <div key={r.date} className="bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)]">
                    <p className="text-xs text-[var(--text-muted)] mb-1">{format(parseISO(r.date), 'MMM d, yyyy')}</p>
                    <p className="text-sm">{r.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
