'use client';

import { useState, useMemo } from 'react';
import { format, subDays, addDays, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Filter, Search, X } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import { HabitCard } from '@/components/habits/HabitCard';
import { AddHabitModal } from '@/components/habits/AddHabitModal';
import { HabitStats } from '@/components/habits/HabitStats';
import type { Habit } from '@/lib/types';
import { getRandomQuote, cn } from '@/lib/utils';

const QUOTE = getRandomQuote();

export function TodayView() {
  const { getTodayHabits, getUserStats, habits } = useHabitStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAddModal, setShowAddModal] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [statsHabit, setStatsHabit] = useState<Habit | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [filterTag, setFilterTag] = useState<string | null>(null);

  const todayHabits = getTodayHabits();
  const stats = getUserStats();
  const completionPercent = stats.activeHabits > 0
    ? Math.round((stats.completedToday / stats.activeHabits) * 100)
    : 0;

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    habits.forEach(h => h.tags.forEach(t => tags.add(t)));
    return Array.from(tags);
  }, [habits]);

  const filteredHabits = useMemo(() => {
    let list = todayHabits;
    if (searchQuery) {
      list = list.filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (filterTag) {
      list = list.filter(h => h.tags.includes(filterTag));
    }
    return list;
  }, [todayHabits, searchQuery, filterTag]);

  const navigateDate = (delta: number) => {
    const current = new Date(selectedDate);
    const next = delta > 0 ? addDays(current, 1) : subDays(current, 1);
    if (next <= new Date()) setSelectedDate(format(next, 'yyyy-MM-dd'));
  };

  const isSelectedToday = isToday(new Date(selectedDate));

  // Last 7 days for quick date picker
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return { date: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE'), num: format(d, 'd') };
  });

  const completedHabits = filteredHabits.filter(h => {
    const rec = useHabitStore.getState().getHabitRecord(h.id, selectedDate);
    return rec && rec.value > 0 && !rec.skipped;
  });

  const pendingHabits = filteredHabits.filter(h => {
    const rec = useHabitStore.getState().getHabitRecord(h.id, selectedDate);
    return !rec || rec.value === 0;
  });

  const skippedHabits = filteredHabits.filter(h => {
    const rec = useHabitStore.getState().getHabitRecord(h.id, selectedDate);
    return rec?.skipped;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        {/* Quote */}
        {isSelectedToday && (
          <p className="text-xs text-[var(--text-muted)] italic mb-3 text-center">{QUOTE}</p>
        )}

        {/* Date Navigation */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">
              {isSelectedToday ? 'Today' : format(new Date(selectedDate + 'T12:00:00'), 'EEEE')}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">{format(new Date(selectedDate + 'T12:00:00'), 'MMMM d, yyyy')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSearch(!showSearch)}
              className="w-9 h-9 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)] transition-all">
              {showSearch ? <X size={18} /> : <Search size={18} />}
            </button>
            <button onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #a78bfa)' }}>
              <Plus size={16} /> Add
            </button>
          </div>
        </div>

        {/* Search */}
        {showSearch && (
          <div className="mb-3 animate-fade-in">
            <input
              autoFocus
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search habits..."
              className="input-field"
            />
          </div>
        )}

        {/* Tags filter */}
        {allTags.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-hide">
            <button onClick={() => setFilterTag(null)}
              className={cn('tag shrink-0', !filterTag ? 'selected' : '')}>All</button>
            {allTags.map(tag => (
              <button key={tag} onClick={() => setFilterTag(filterTag === tag ? null : tag)}
                className={cn('tag shrink-0', filterTag === tag ? 'selected' : '')}>#{tag}</button>
            ))}
          </div>
        )}

        {/* 7-day date picker */}
        <div className="flex gap-1.5">
          {last7Days.map(({ date, label, num }) => {
            const isSelected = date === selectedDate;
            const hasActivity = habits.some(h => {
              const rec = h.records.find(r => r.date === date);
              return rec && rec.value > 0;
            });
            return (
              <button key={date} onClick={() => setSelectedDate(date)}
                className={cn(
                  'flex-1 flex flex-col items-center py-2 rounded-xl transition-all',
                  isSelected ? 'text-white' : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)]'
                )}
                style={isSelected ? { background: 'linear-gradient(135deg, #6C63FF, #a78bfa)' } : {}}>
                <span className="text-[10px] font-medium">{label}</span>
                <span className={cn('text-sm font-bold', isSelected ? '' : '')}>{num}</span>
                {hasActivity && !isSelected && (
                  <div className="w-1 h-1 rounded-full bg-[var(--accent)] mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-5 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[var(--text-secondary)]">
            {stats.completedToday} of {stats.activeHabits} completed
          </span>
          <span className="text-sm font-bold" style={{ color: completionPercent === 100 ? '#22C55E' : 'var(--accent)' }}>
            {completionPercent}%
          </span>
        </div>
        <div className="h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${completionPercent}%`,
              background: completionPercent === 100
                ? 'linear-gradient(90deg, #22C55E, #4ADE80)'
                : 'linear-gradient(90deg, #6C63FF, #a78bfa)'
            }} />
        </div>
        {completionPercent === 100 && stats.activeHabits > 0 && (
          <p className="text-center text-sm font-semibold text-green-400 mt-2 animate-fade-in">
            🎉 Perfect day! All habits completed!
          </p>
        )}
      </div>

      {/* Habits List */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 space-y-2">
        {filteredHabits.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4 animate-float">🌱</div>
            <h3 className="text-lg font-semibold mb-2">No habits yet</h3>
            <p className="text-sm text-[var(--text-muted)] mb-6">Start building your ideal routine</p>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              Add Your First Habit
            </button>
          </div>
        )}

        {/* Pending */}
        {pendingHabits.length > 0 && (
          <div className="space-y-2">
            {pendingHabits.map(h => (
              <div key={h.id} className="animate-fade-in">
                <HabitCard
                  habit={h}
                  onEdit={setEditHabit}
                  onViewStats={setStatsHabit}
                  selectedDate={selectedDate}
                />
              </div>
            ))}
          </div>
        )}

        {/* Completed */}
        {completedHabits.length > 0 && (
          <div className="space-y-2">
            {pendingHabits.length > 0 && (
              <div className="flex items-center gap-2 py-2">
                <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                <span className="text-xs text-[var(--text-muted)] font-medium">Completed</span>
                <div className="flex-1 h-px bg-[var(--border-subtle)]" />
              </div>
            )}
            {completedHabits.map(h => (
              <div key={h.id} className="animate-fade-in">
                <HabitCard
                  habit={h}
                  onEdit={setEditHabit}
                  onViewStats={setStatsHabit}
                  selectedDate={selectedDate}
                />
              </div>
            ))}
          </div>
        )}

        {/* Skipped */}
        {skippedHabits.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 py-2">
              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
              <span className="text-xs text-[var(--text-muted)] font-medium">Skipped</span>
              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
            </div>
            {skippedHabits.map(h => (
              <HabitCard key={h.id} habit={h} onEdit={setEditHabit} onViewStats={setStatsHabit} selectedDate={selectedDate} />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {(showAddModal || editHabit) && (
        <AddHabitModal
          onClose={() => { setShowAddModal(false); setEditHabit(null); }}
          editHabit={editHabit}
        />
      )}
      {statsHabit && <HabitStats habit={statsHabit} onClose={() => setStatsHabit(null)} />}
    </div>
  );
}
