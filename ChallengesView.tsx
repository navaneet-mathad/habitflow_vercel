'use client';

import { useState } from 'react';
import { Plus, Trophy, Calendar, Target, X, Flame } from 'lucide-react';
import { format, parseISO, differenceInDays, isPast } from 'date-fns';
import { useHabitStore } from '@/lib/store';
import type { Challenge } from '@/lib/types';
import { cn } from '@/lib/utils';

export function ChallengesView() {
  const { habits, challenges, addChallenge, deleteChallenge } = useHabitStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState('');

  const activeHabits = habits.filter(h => !h.archived);

  const toggleHabit = (id: string) => {
    setSelectedHabits(prev => prev.includes(id) ? prev.filter(h => h !== id) : [...prev, id]);
  };

  const handleCreate = () => {
    if (!name || !endDate || selectedHabits.length === 0) return;
    addChallenge({ name, description, habitIds: selectedHabits, startDate, endDate });
    setName(''); setDescription(''); setSelectedHabits([]); setEndDate('');
    setShowAdd(false);
  };

  const getChallengeProgress = (challenge: Challenge) => {
    const totalDays = differenceInDays(parseISO(challenge.endDate), parseISO(challenge.startDate)) + 1;
    const daysPassed = Math.min(differenceInDays(new Date(), parseISO(challenge.startDate)) + 1, totalDays);
    const completions = challenge.habitIds.reduce((acc, hid) => {
      const habit = habits.find(h => h.id === hid);
      if (!habit) return acc;
      return acc + habit.records.filter(r => {
        const d = parseISO(r.date);
        return d >= parseISO(challenge.startDate) && d <= parseISO(challenge.endDate) && r.value > 0 && !r.skipped;
      }).length;
    }, 0);
    const totalPossible = challenge.habitIds.length * totalDays;
    const progress = totalPossible > 0 ? Math.round((completions / totalPossible) * 100) : 0;
    return { totalDays, daysPassed, completions, progress, daysLeft: Math.max(0, totalDays - daysPassed) };
  };

  const PRESET_CHALLENGES = [
    { name: '21-Day Habit Builder', desc: 'Build 3 habits for 21 days', days: 21, icon: '🔨' },
    { name: '30-Day Fitness', desc: 'Exercise every day for a month', days: 30, icon: '💪' },
    { name: '7-Day Kickstart', desc: 'Jumpstart your routine', days: 7, icon: '🚀' },
    { name: '66-Day Automation', desc: 'Make habits automatic', days: 66, icon: '🤖' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Challenges</h1>
            <p className="text-sm text-[var(--text-muted)]">Push your limits</p>
          </div>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #a78bfa)' }}>
            <Plus size={16} /> New
          </button>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {/* Active Challenges */}
        {challenges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-lg font-semibold mb-2">No challenges yet</h3>
            <p className="text-sm text-[var(--text-muted)] mb-6 max-w-xs">Create a challenge to push yourself further and build lasting habits</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary">Start a Challenge</button>
          </div>
        ) : (
          <div className="space-y-3">
            {challenges.map(c => {
              const prog = getChallengeProgress(c);
              const ended = isPast(parseISO(c.endDate));
              return (
                <div key={c.id} className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: `radial-gradient(circle at 90% 10%, #6C63FF, transparent 60%)` }} />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-bold flex items-center gap-2">
                          <Trophy size={16} className="text-yellow-400" />
                          {c.name}
                        </div>
                        {c.description && <p className="text-xs text-[var(--text-muted)] mt-0.5">{c.description}</p>}
                      </div>
                      <button onClick={() => deleteChallenge(c.id)}
                        className="w-7 h-7 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)]">
                        <X size={14} />
                      </button>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center gap-3 mb-3 text-xs text-[var(--text-muted)]">
                      <div className="flex items-center gap-1"><Calendar size={11} />{format(parseISO(c.startDate), 'MMM d')}</div>
                      <div>→</div>
                      <div>{format(parseISO(c.endDate), 'MMM d, yyyy')}</div>
                      {!ended && <div className="ml-auto font-semibold text-[var(--accent)]">{prog.daysLeft} days left</div>}
                      {ended && <div className="ml-auto font-semibold text-green-400">Completed!</div>}
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[var(--text-muted)]">Progress</span>
                        <span className="font-bold">{prog.progress}%</span>
                      </div>
                      <div className="h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all"
                          style={{ width: `${prog.progress}%`, background: 'linear-gradient(90deg, #6C63FF, #a78bfa)' }} />
                      </div>
                    </div>

                    {/* Habits in challenge */}
                    <div className="flex gap-2 flex-wrap">
                      {c.habitIds.map(hid => {
                        const h = habits.find(h => h.id === hid);
                        if (!h) return null;
                        return (
                          <span key={hid} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl"
                            style={{ background: `${h.color}20`, color: h.color }}>
                            {h.icon} {h.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Preset ideas */}
        <div>
          <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">Challenge Ideas</h2>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_CHALLENGES.map(p => (
              <button key={p.name}
                onClick={() => {
                  setName(p.name); setDescription(p.desc);
                  const end = new Date(); end.setDate(end.getDate() + p.days - 1);
                  setEndDate(format(end, 'yyyy-MM-dd'));
                  setShowAdd(true);
                }}
                className="text-left p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)] hover:bg-[var(--accent-muted)] transition-all">
                <div className="text-2xl mb-1">{p.icon}</div>
                <div className="text-sm font-semibold">{p.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{p.days} days</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
              <h2 className="text-lg font-bold">New Challenge</h2>
              <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto max-h-[70vh]">
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Challenge name" className="input-field" />
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" className="input-field" />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-[var(--text-muted)] mb-1 block">Start Date</label>
                  <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="input-field" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-[var(--text-muted)] mb-1 block">End Date</label>
                  <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="input-field" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[var(--text-muted)] mb-2 block">Select Habits</label>
                <div className="space-y-2">
                  {activeHabits.map(h => (
                    <button key={h.id} onClick={() => toggleHabit(h.id)}
                      className={cn('w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                        selectedHabits.includes(h.id) ? 'border-[var(--accent)] bg-[var(--accent-muted)]' : 'border-[var(--border)] bg-[var(--bg-elevated)]')}>
                      <span className="text-xl">{h.icon}</span>
                      <span className="text-sm font-medium flex-1">{h.name}</span>
                      {selectedHabits.includes(h.id) && <span className="text-[var(--accent)]">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-[var(--border-subtle)] flex gap-3">
              <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleCreate}
                disabled={!name || !endDate || selectedHabits.length === 0}
                className="btn-primary flex-1 disabled:opacity-40">
                Create Challenge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
