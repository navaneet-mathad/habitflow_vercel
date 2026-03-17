'use client';

import { useState, useEffect } from 'react';
import { X, ChevronRight, Plus } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import type { Habit } from '@/lib/types';
import { HABIT_ICONS, HABIT_COLORS, getDayName, cn } from '@/lib/utils';

interface AddHabitModalProps {
  onClose: () => void;
  editHabit?: Habit | null;
}

const FREQUENCIES = [
  { value: 'daily', label: 'Daily', desc: 'Every day' },
  { value: 'weekly', label: 'Weekly', desc: 'Specific days' },
  { value: 'custom', label: 'Custom', desc: 'Choose days' },
] as const;

const GOAL_TYPES = [
  { value: 'check', label: '✅ Yes/No', desc: 'Simple completion' },
  { value: 'count', label: '🔢 Count', desc: 'Track a number' },
  { value: 'timer', label: '⏱️ Timer', desc: 'Track duration' },
  { value: 'numeric', label: '📊 Numeric', desc: 'Enter a value' },
] as const;

const TEMPLATE_HABITS = [
  { name: 'Morning Exercise', icon: '🏃', color: '#FF6B6B', goal: { type: 'check' as const, target: 1 } },
  { name: 'Read Books', icon: '📚', color: '#4DABF7', goal: { type: 'count' as const, target: 30, unit: 'pages' } },
  { name: 'Drink Water', icon: '💧', color: '#38D9A9', goal: { type: 'count' as const, target: 8, unit: 'glasses' } },
  { name: 'Meditate', icon: '🧘', color: '#DA77F2', goal: { type: 'timer' as const, target: 600 } },
  { name: 'Sleep 8h', icon: '😴', color: '#748FFC', goal: { type: 'check' as const, target: 1 } },
  { name: 'No Social Media', icon: '📵', color: '#FF8E53', goal: { type: 'check' as const, target: 1 } },
];

export function AddHabitModal({ onClose, editHabit }: AddHabitModalProps) {
  const { addHabit, updateHabit } = useHabitStore();
  const [step, setStep] = useState<'template' | 'form'>(editHabit ? 'form' : 'template');

  const [name, setName] = useState(editHabit?.name || '');
  const [description, setDescription] = useState(editHabit?.description || '');
  const [icon, setIcon] = useState(editHabit?.icon || '🔥');
  const [color, setColor] = useState(editHabit?.color || HABIT_COLORS[0]);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'custom'>(editHabit?.frequency as any || 'daily');
  const [weeklyDays, setWeeklyDays] = useState<number[]>(editHabit?.weeklyDays || [1, 2, 3, 4, 5]);
  const [goalType, setGoalType] = useState<'check' | 'count' | 'timer' | 'numeric'>(editHabit?.goal?.type as any || 'check');
  const [goalTarget, setGoalTarget] = useState(editHabit?.goal?.target?.toString() || '1');
  const [goalUnit, setGoalUnit] = useState(editHabit?.goal?.unit || '');
  const [tags, setTags] = useState<string[]>(editHabit?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [motivation, setMotivation] = useState(editHabit?.motivation || '');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(editHabit?.difficulty || 2);

  const toggleDay = (day: number) => {
    setWeeklyDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const applyTemplate = (t: typeof TEMPLATE_HABITS[0]) => {
    setName(t.name);
    setIcon(t.icon);
    setColor(t.color);
    setGoalType(t.goal.type);
    setGoalTarget(t.goal.target.toString());
    setGoalUnit((t.goal as any).unit || '');
    setStep('form');
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const habitData = {
      name: name.trim(),
      description: description.trim(),
      icon,
      color,
      frequency,
      weeklyDays: frequency === 'weekly' || frequency === 'custom' ? weeklyDays : undefined,
      customDays: frequency === 'custom' ? weeklyDays : undefined,
      goal: { type: goalType, target: Number(goalTarget) || 1, unit: goalUnit || undefined },
      reminders: editHabit?.reminders || [],
      tags,
      motivation,
      difficulty,
    };

    if (editHabit) {
      updateHabit(editHabit.id, habitData);
    } else {
      addHabit(habitData);
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            {step === 'form' && !editHabit && (
              <button onClick={() => setStep('template')} className="w-8 h-8 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)]">←</button>
            )}
            <h2 className="text-lg font-bold">{editHabit ? 'Edit Habit' : step === 'template' ? 'New Habit' : 'Customize'}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl hover:bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)]">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto max-h-[70vh]">
          {step === 'template' ? (
            <>
              <div>
                <p className="text-sm text-[var(--text-muted)] mb-3">Quick start with a template</p>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATE_HABITS.map(t => (
                    <button key={t.name} onClick={() => applyTemplate(t)}
                      className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] hover:bg-[var(--accent-muted)] transition-all text-left">
                      <span className="text-2xl">{t.icon}</span>
                      <span className="text-sm font-medium">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => setStep('form')}
                className="w-full py-3 rounded-xl border border-dashed border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all flex items-center justify-center gap-2 text-sm font-medium">
                <Plus size={16} /> Create from scratch
              </button>
            </>
          ) : (
            <>
              {/* Icon + Name */}
              <div className="flex gap-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl cursor-pointer hover:scale-105 transition-transform"
                    style={{ background: `${color}20`, border: `2px solid ${color}40` }}>
                    {icon}
                  </div>
                </div>
                <div className="flex-1">
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Habit name..."
                    className="input-field text-lg font-semibold"
                    autoFocus
                  />
                </div>
              </div>

              {/* Icons */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {HABIT_ICONS.map(ic => (
                    <button key={ic} onClick={() => setIcon(ic)}
                      className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all hover:scale-110',
                        icon === ic ? 'bg-[var(--accent-muted)] ring-2 ring-[var(--accent)]' : 'bg-[var(--bg-elevated)]')}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Color</label>
                <div className="flex flex-wrap gap-2">
                  {HABIT_COLORS.map(c => (
                    <button key={c} onClick={() => setColor(c)}
                      className={cn('w-8 h-8 rounded-xl transition-all hover:scale-110', color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--bg-secondary)]' : '')}
                      style={{ background: c }} />
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Description (optional)</label>
                <input value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Why is this habit important?" className="input-field" />
              </div>

              {/* Frequency */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Frequency</label>
                <div className="grid grid-cols-3 gap-2">
                  {FREQUENCIES.map(f => (
                    <button key={f.value} onClick={() => setFrequency(f.value)}
                      className={cn('p-3 rounded-xl border text-left transition-all',
                        frequency === f.value ? 'border-[var(--accent)] bg-[var(--accent-muted)]' : 'border-[var(--border)] bg-[var(--bg-elevated)]')}>
                      <div className="text-sm font-semibold">{f.label}</div>
                      <div className="text-xs text-[var(--text-muted)]">{f.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Days selection */}
              {(frequency === 'weekly' || frequency === 'custom') && (
                <div>
                  <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Days</label>
                  <div className="flex gap-2">
                    {[0,1,2,3,4,5,6].map(d => (
                      <button key={d} onClick={() => toggleDay(d)}
                        className={cn('flex-1 py-2 rounded-xl text-sm font-bold transition-all',
                          weeklyDays.includes(d) ? 'text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}
                        style={weeklyDays.includes(d) ? { background: color } : {}}>
                        {getDayName(d, true)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Goal Type */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Goal Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {GOAL_TYPES.map(gt => (
                    <button key={gt.value} onClick={() => setGoalType(gt.value as any)}
                      className={cn('p-3 rounded-xl border text-left transition-all',
                        goalType === gt.value ? 'border-[var(--accent)] bg-[var(--accent-muted)]' : 'border-[var(--border)] bg-[var(--bg-elevated)]')}>
                      <div className="text-sm font-semibold">{gt.label}</div>
                      <div className="text-xs text-[var(--text-muted)]">{gt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Goal target */}
              {goalType !== 'check' && (
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                      Target {goalType === 'timer' ? '(seconds)' : ''}
                    </label>
                    <input type="number" value={goalTarget} onChange={e => setGoalTarget(e.target.value)}
                      className="input-field mono" placeholder="10" />
                  </div>
                  {(goalType === 'count' || goalType === 'numeric') && (
                    <div className="flex-1">
                      <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Unit</label>
                      <input value={goalUnit} onChange={e => setGoalUnit(e.target.value)}
                        className="input-field" placeholder="pages, cups..." />
                    </div>
                  )}
                </div>
              )}

              {/* Difficulty */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Difficulty</label>
                <div className="flex gap-2">
                  {[{v: 1, label: '😌 Easy'}, {v: 2, label: '💪 Medium'}, {v: 3, label: '🔥 Hard'}].map(d => (
                    <button key={d.v} onClick={() => setDifficulty(d.v as 1|2|3)}
                      className={cn('flex-1 py-2 rounded-xl text-sm font-medium border transition-all',
                        difficulty === d.v ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]')}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(tag => (
                    <span key={tag} onClick={() => setTags(tags.filter(t => t !== tag))}
                      className="px-3 py-1 rounded-xl text-xs font-medium cursor-pointer transition-all"
                      style={{ background: `${color}20`, color: color, border: `1px solid ${color}40` }}>
                      #{tag} ×
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && tagInput.trim()) { setTags([...tags, tagInput.trim()]); setTagInput(''); } }}
                    placeholder="Add tag..." className="input-field flex-1" />
                  <button onClick={() => { if (tagInput.trim()) { setTags([...tags, tagInput.trim()]); setTagInput(''); } }}
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] transition-all">Add</button>
                </div>
              </div>

              {/* Motivation */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Motivation (optional)</label>
                <input value={motivation} onChange={e => setMotivation(e.target.value)}
                  placeholder="Why do you want this habit?" className="input-field" />
              </div>
            </>
          )}
        </div>

        {step === 'form' && (
          <div className="p-5 border-t border-[var(--border-subtle)] flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSave} disabled={!name.trim()}
              className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed">
              {editHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
