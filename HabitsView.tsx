'use client';

import { useState } from 'react';
import { Plus, Search, Grid, List, Archive, Filter, Tag } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import { AddHabitModal } from '@/components/habits/AddHabitModal';
import { HabitStats } from '@/components/habits/HabitStats';
import type { Habit } from '@/lib/types';
import { cn, getStreakEmoji } from '@/lib/utils';

export function HabitsView() {
  const { habits, getStreak, getCompletionRate } = useHabitStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [statsHabit, setStatsHabit] = useState<Habit | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showArchived, setShowArchived] = useState(false);

  const activeHabits = habits.filter(h => !h.archived);
  const archivedHabits = habits.filter(h => h.archived);

  const displayed = (showArchived ? archivedHabits : activeHabits)
    .filter(h => !search || h.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">All Habits</h1>
            <p className="text-sm text-[var(--text-muted)]">{activeHabits.length} active</p>
          </div>
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #a78bfa)' }}>
            <Plus size={16} /> New
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search habits..." className="input-field pl-9" />
          </div>
          <button onClick={() => setViewMode(v => v === 'list' ? 'grid' : 'list')}
            className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            {viewMode === 'list' ? <Grid size={18} /> : <List size={18} />}
          </button>
        </div>

        {/* Toggle archived */}
        <div className="flex gap-2">
          <button onClick={() => setShowArchived(false)}
            className={cn('px-3 py-1.5 rounded-xl text-sm font-medium transition-all',
              !showArchived ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]')}>
            Active ({activeHabits.length})
          </button>
          <button onClick={() => setShowArchived(true)}
            className={cn('px-3 py-1.5 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
              showArchived ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]')}>
            <Archive size={13} /> Archived ({archivedHabits.length})
          </button>
        </div>
      </div>

      {/* Habits */}
      <div className="flex-1 overflow-y-auto px-5 pb-24">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4 animate-float">
              {showArchived ? '📦' : '🌱'}
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {showArchived ? 'No archived habits' : 'No habits found'}
            </h3>
            {!showArchived && (
              <button onClick={() => setShowAddModal(true)} className="btn-primary mt-4">
                Create Your First Habit
              </button>
            )}
          </div>
        ) : viewMode === 'list' ? (
          <div className="space-y-2">
            {displayed.map(habit => {
              const streak = getStreak(habit.id);
              const rate = getCompletionRate(habit.id, 30);
              return (
                <div key={habit.id}
                  className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 hover:border-[var(--border)] transition-all cursor-pointer"
                  onClick={() => setStatsHabit(habit)}>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ background: `${habit.color}20` }}>{habit.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold truncate">{habit.name}</span>
                        {habit.difficulty && (
                          <span className="text-xs">{'⭐'.repeat(habit.difficulty)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[var(--text-muted)] capitalize">{habit.frequency}</span>
                        {habit.tags.map(t => (
                          <span key={t} className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${habit.color}15`, color: habit.color }}>#{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {streak > 0 && (
                        <span className="text-xs font-bold flex items-center gap-1" style={{ color: '#FF6B35' }}>
                          🔥 {streak}
                        </span>
                      )}
                      <span className="text-xs text-[var(--text-muted)]">{rate}%</span>
                    </div>
                  </div>

                  {/* Mini progress */}
                  <div className="mt-3">
                    <div className="h-1 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${rate}%`, background: habit.color }} />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-[10px] text-[var(--text-muted)]">30-day completion</span>
                      <span className="text-[10px] font-bold text-[var(--text-muted)]">{rate}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {displayed.map(habit => {
              const streak = getStreak(habit.id);
              const rate = getCompletionRate(habit.id, 30);
              return (
                <div key={habit.id}
                  className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 hover:border-[var(--border)] transition-all cursor-pointer"
                  onClick={() => setStatsHabit(habit)}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3"
                    style={{ background: `${habit.color}20` }}>{habit.icon}</div>
                  <div className="font-semibold text-sm mb-1 truncate">{habit.name}</div>
                  <div className="flex items-center justify-between">
                    {streak > 0 && <span className="text-xs" style={{ color: '#FF6B35' }}>🔥 {streak}</span>}
                    <span className="text-xs text-[var(--text-muted)] ml-auto">{rate}%</span>
                  </div>
                  <div className="mt-2 h-1 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${rate}%`, background: habit.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {(showAddModal || editHabit) && (
        <AddHabitModal onClose={() => { setShowAddModal(false); setEditHabit(null); }} editHabit={editHabit} />
      )}
      {statsHabit && <HabitStats habit={statsHabit} onClose={() => setStatsHabit(null)} />}
    </div>
  );
}
