'use client';

import { useState, useCallback } from 'react';
import { format } from 'date-fns';
import { MoreVertical, Flame, ChevronRight, CheckCircle2, SkipForward, Edit2, Trash2, Archive, BarChart2, Plus, Minus } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import type { Habit } from '@/lib/types';
import { cn, getStreakEmoji, secondsToTime } from '@/lib/utils';

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onViewStats: (habit: Habit) => void;
  selectedDate: string;
}

export function HabitCard({ habit, onEdit, onViewStats, selectedDate }: HabitCardProps) {
  const { logHabit, skipHabit, deleteHabit, archiveHabit, getHabitRecord, getStreak } = useHabitStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  const record = getHabitRecord(habit.id, selectedDate);
  const streak = getStreak(habit.id);
  const isCompleted = record && record.value > 0 && !record.skipped;
  const isSkipped = record?.skipped;
  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');

  const target = habit.goal.target;
  const currentValue = record?.value ?? 0;
  const progress = target > 0 ? Math.min((currentValue / target) * 100, 100) : (isCompleted ? 100 : 0);

  const handleCheck = useCallback(() => {
    if (habit.goal.type === 'check') {
      if (isCompleted) {
        // uncomplete
        logHabit(habit.id, selectedDate, 0);
      } else {
        logHabit(habit.id, selectedDate, 1);
        setJustCompleted(true);
        setTimeout(() => setJustCompleted(false), 1000);
      }
    }
  }, [isCompleted, habit, selectedDate, logHabit]);

  const handleCount = (delta: number) => {
    const newVal = Math.max(0, currentValue + delta);
    logHabit(habit.id, selectedDate, newVal);
  };

  const handleTimer = () => {
    if (timerRunning) {
      if (timerInterval) clearInterval(timerInterval);
      setTimerInterval(null);
      setTimerRunning(false);
    } else {
      const interval = setInterval(() => {
        const cur = useHabitStore.getState().getHabitRecord(habit.id, selectedDate)?.value ?? 0;
        logHabit(habit.id, selectedDate, cur + 1);
      }, 1000);
      setTimerInterval(interval);
      setTimerRunning(true);
    }
  };

  const completionColor = habit.color || '#6C63FF';

  return (
    <div className={cn(
      'relative rounded-2xl border transition-all duration-200 overflow-hidden group',
      isCompleted ? 'border-opacity-40' : 'border-[var(--border-subtle)]',
      isSkipped ? 'opacity-50' : '',
      'bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)]'
    )}
    style={isCompleted ? { borderColor: completionColor + '40' } : {}}
    >
      {/* Completion glow */}
      {isCompleted && (
        <div className="absolute inset-0 opacity-5 rounded-2xl pointer-events-none"
          style={{ background: `radial-gradient(circle at 30% 50%, ${completionColor}, transparent 70%)` }} />
      )}

      <div className="p-4 flex items-center gap-3">
        {/* Check / Icon */}
        <div className="relative">
          <button
            onClick={habit.goal.type === 'check' ? handleCheck : undefined}
            className={cn(
              'w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all duration-200 flex-shrink-0',
              habit.goal.type === 'check' && 'cursor-pointer',
              isCompleted ? 'scale-105' : 'hover:scale-105'
            )}
            style={{
              background: isCompleted ? completionColor : `${completionColor}20`,
              boxShadow: isCompleted ? `0 4px 16px ${completionColor}40` : 'none',
            }}
          >
            {justCompleted ? (
              <span className="animate-checkmark">✓</span>
            ) : (
              <span>{habit.icon}</span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={cn(
              'font-semibold text-[15px] truncate',
              isCompleted ? 'line-through opacity-60' : 'text-[var(--text-primary)]'
            )}>{habit.name}</span>
            {streak > 0 && (
              <span className="flex items-center gap-1 text-xs font-bold shrink-0"
                style={{ color: streak >= 7 ? '#FF6B35' : '#8890A8' }}>
                <Flame size={12} />
                {streak}
              </span>
            )}
          </div>

          {habit.description && (
            <p className="text-xs text-[var(--text-muted)] truncate mb-1">{habit.description}</p>
          )}

          {/* Progress bar */}
          {habit.goal.type !== 'check' && (
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, background: completionColor }} />
              </div>
              <span className="text-xs font-medium mono text-[var(--text-muted)] shrink-0">
                {habit.goal.type === 'timer' ? secondsToTime(currentValue) : currentValue}
                <span className="opacity-50">/{habit.goal.type === 'timer' ? secondsToTime(target) : `${target}${habit.goal.unit ? ` ${habit.goal.unit}` : ''}`}</span>
              </span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {habit.goal.type === 'count' && (
            <div className="flex items-center gap-1">
              <button onClick={() => handleCount(-1)}
                className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] flex items-center justify-center transition-all">
                <Minus size={14} />
              </button>
              <span className="w-8 text-center font-bold mono text-sm">{currentValue}</span>
              <button onClick={() => handleCount(1)}
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all text-white"
                style={{ background: completionColor }}>
                <Plus size={14} />
              </button>
            </div>
          )}

          {habit.goal.type === 'timer' && (
            <button onClick={handleTimer}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                timerRunning ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-white'
              )}
              style={!timerRunning ? { background: completionColor } : {}}>
              {timerRunning ? '⏸ Pause' : '▶ Start'}
            </button>
          )}

          {habit.goal.type === 'numeric' && (
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={currentValue || ''}
                onChange={(e) => logHabit(habit.id, selectedDate, Number(e.target.value))}
                placeholder="0"
                className="w-16 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-2 py-1.5 text-center text-sm font-bold outline-none focus:border-[var(--accent)] mono"
              />
              {habit.goal.unit && <span className="text-xs text-[var(--text-muted)]">{habit.goal.unit}</span>}
            </div>
          )}

          {/* Menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-all opacity-0 group-hover:opacity-100"
            >
              <MoreVertical size={16} />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-xl py-1 w-44 animate-fade-in">
                  {[
                    { icon: BarChart2, label: 'View Stats', action: () => { onViewStats(habit); setMenuOpen(false); } },
                    { icon: Edit2, label: 'Edit', action: () => { onEdit(habit); setMenuOpen(false); } },
                    { icon: SkipForward, label: isSkipped ? 'Unskip' : 'Skip Today', action: () => { if (isSkipped) logHabit(habit.id, selectedDate, 0); else skipHabit(habit.id, selectedDate); setMenuOpen(false); } },
                    { icon: Archive, label: 'Archive', action: () => { archiveHabit(habit.id); setMenuOpen(false); }, danger: false },
                    { icon: Trash2, label: 'Delete', action: () => { if (confirm('Delete this habit?')) deleteHabit(habit.id); setMenuOpen(false); }, danger: true },
                  ].map(item => (
                    <button key={item.label} onClick={item.action}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-[var(--bg-card)]',
                        item.danger ? 'text-red-400' : 'text-[var(--text-secondary)]'
                      )}>
                      <item.icon size={15} />
                      {item.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Note input on long press/tap */}
      {record && isCompleted && record.note && (
        <div className="px-4 pb-3">
          <p className="text-xs text-[var(--text-muted)] italic">📝 {record.note}</p>
        </div>
      )}
    </div>
  );
}
