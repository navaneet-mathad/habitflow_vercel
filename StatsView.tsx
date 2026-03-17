'use client';

import { useMemo } from 'react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { Flame, Trophy, Target, Zap, Star, TrendingUp, Award, Calendar } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import { getLevelInfo, getStreakEmoji, cn } from '@/lib/utils';

export function StatsView() {
  const { habits, getUserStats, getStreak, getLongestStreak } = useHabitStore();
  const stats = getUserStats();
  const levelInfo = getLevelInfo(stats.xp);

  const activeHabits = habits.filter(h => !h.archived);

  // Heatmap data - last 52 weeks (364 days)
  const heatmapData = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 363), end: new Date() });
    return days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const completed = activeHabits.filter(h => {
        const rec = h.records.find(r => r.date === dateStr);
        return rec && rec.value > 0 && !rec.skipped;
      }).length;
      const total = activeHabits.length;
      return {
        date: dateStr,
        completed,
        total,
        intensity: total > 0 ? completed / total : 0,
        dayOfWeek: day.getDay(),
      };
    });
  }, [habits]);

  // Group heatmap into weeks
  const heatmapWeeks = useMemo(() => {
    const weeks: typeof heatmapData[] = [];
    let week: typeof heatmapData = [];
    heatmapData.forEach((day, i) => {
      if (i === 0) {
        // Pad start
        for (let p = 0; p < day.dayOfWeek; p++) week.push({ date: '', completed: 0, total: 0, intensity: -1, dayOfWeek: p });
      }
      week.push(day);
      if (day.dayOfWeek === 6) { weeks.push(week); week = []; }
    });
    if (week.length > 0) weeks.push(week);
    return weeks;
  }, [heatmapData]);

  const topHabits = useMemo(() => {
    return activeHabits
      .map(h => ({ habit: h, streak: getStreak(h.id), rate: h.records.filter(r => r.value > 0 && !r.skipped).length }))
      .sort((a, b) => b.streak - a.streak || b.rate - a.rate)
      .slice(0, 5);
  }, [habits]);

  const achievements = [
    { icon: '🔥', name: 'On Fire', desc: 'Complete 7-day streak', unlocked: stats.currentStreak >= 7 },
    { icon: '💎', name: 'Diamond', desc: 'Complete 30-day streak', unlocked: stats.currentStreak >= 30 },
    { icon: '🎯', name: 'Perfectionist', desc: '5 perfect days', unlocked: stats.perfectDays >= 5 },
    { icon: '⭐', name: 'Consistent', desc: '100 total completions', unlocked: stats.totalCompletions >= 100 },
    { icon: '🏆', name: 'Champion', desc: '50-day streak', unlocked: stats.longestStreak >= 50 },
    { icon: '🌟', name: 'Level 5', desc: 'Reach level 5', unlocked: levelInfo.level >= 5 },
    { icon: '🚀', name: 'Launcher', desc: 'Create 5+ habits', unlocked: habits.length >= 5 },
    { icon: '📅', name: 'Month Master', desc: '30 perfect days', unlocked: stats.perfectDays >= 30 },
  ];

  const statCards = [
    { icon: Flame, label: 'Best Streak', value: `${stats.longestStreak}`, unit: 'days', color: '#FF6B35', emoji: getStreakEmoji(stats.longestStreak) },
    { icon: Zap, label: 'Current Streak', value: `${stats.currentStreak}`, unit: 'days', color: '#6C63FF', emoji: '⚡' },
    { icon: Target, label: 'Perfect Days', value: `${stats.perfectDays}`, unit: 'days', color: '#FFD43B', emoji: '🎯' },
    { icon: Award, label: 'Total Done', value: `${stats.totalCompletions}`, unit: 'times', color: '#22C55E', emoji: '✅' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-1">Analytics</h1>
        <p className="text-sm text-[var(--text-muted)]">Track your progress and achievements</p>
      </div>

      <div className="px-5 space-y-5">
        {/* Level Card */}
        <div className="relative rounded-2xl overflow-hidden p-5"
          style={{ background: 'linear-gradient(135deg, #1a1033 0%, #2d1b69 50%, #1a1033 100%)', border: '1px solid rgba(108,99,255,0.3)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6C63FF 0%, transparent 50%)' }} />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs font-semibold text-purple-300 mb-1 uppercase tracking-wider">Level {levelInfo.level}</div>
                <div className="text-3xl font-bold">{stats.xp.toLocaleString()} XP</div>
              </div>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                style={{ background: 'rgba(108,99,255,0.3)', border: '2px solid rgba(108,99,255,0.5)' }}>
                {levelInfo.level >= 10 ? '👑' : levelInfo.level >= 5 ? '💎' : levelInfo.level >= 3 ? '⭐' : '🌱'}
              </div>
            </div>
            <div className="h-2 bg-black/30 rounded-full overflow-hidden mb-1">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${levelInfo.progress}%`, background: 'linear-gradient(90deg, #6C63FF, #a78bfa)' }} />
            </div>
            <div className="flex justify-between text-xs text-purple-300/70">
              <span>{stats.xp - levelInfo.currentLevelXP} XP</span>
              <span>{levelInfo.nextLevelXP - levelInfo.currentLevelXP} XP to Level {levelInfo.level + 1}</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {statCards.map(s => (
            <div key={s.label} className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-full opacity-60"
                style={{ background: s.color }} />
              <div className="flex items-center gap-2 mb-2">
                <s.icon size={13} style={{ color: s.color }} />
                <span className="text-xs text-[var(--text-muted)]">{s.label}</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold mono">{s.value}</span>
                <span className="text-xs text-[var(--text-muted)] mb-0.5">{s.unit}</span>
                <span className="ml-auto text-xl">{s.emoji}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Activity Heatmap */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3 flex items-center gap-2">
            <Calendar size={14} /> Activity Heatmap
          </h3>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {heatmapWeeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {[0,1,2,3,4,5,6].map(dow => {
                  const day = week.find(d => d.dayOfWeek === dow);
                  if (!day || day.intensity === -1 || !day.date) {
                    return <div key={dow} className="w-3 h-3 rounded-[3px]" />;
                  }
                  const intensity = day.intensity;
                  const bg = intensity === 0 ? 'var(--bg-elevated)'
                    : intensity < 0.25 ? 'rgba(108,99,255,0.2)'
                    : intensity < 0.5 ? 'rgba(108,99,255,0.4)'
                    : intensity < 0.75 ? 'rgba(108,99,255,0.7)'
                    : '#6C63FF';
                  return (
                    <div key={dow} title={`${day.date}: ${day.completed}/${day.total}`}
                      className="w-3 h-3 rounded-[3px] heatmap-cell cursor-default"
                      style={{ background: bg }} />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2 justify-end">
            <span className="text-[10px] text-[var(--text-muted)]">Less</span>
            {['var(--bg-elevated)', 'rgba(108,99,255,0.2)', 'rgba(108,99,255,0.4)', 'rgba(108,99,255,0.7)', '#6C63FF'].map((c, i) => (
              <div key={i} className="w-3 h-3 rounded-[3px]" style={{ background: c }} />
            ))}
            <span className="text-[10px] text-[var(--text-muted)]">More</span>
          </div>
        </div>

        {/* Top Habits */}
        {topHabits.length > 0 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3 flex items-center gap-2">
              <TrendingUp size={14} /> Top Habits
            </h3>
            <div className="space-y-3">
              {topHabits.map(({ habit, streak, rate }, i) => (
                <div key={habit.id} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[var(--text-muted)] w-5 text-right">#{i+1}</span>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg"
                    style={{ background: `${habit.color}20` }}>{habit.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{habit.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{rate} completions</p>
                  </div>
                  {streak > 0 && (
                    <div className="flex items-center gap-1 text-xs font-bold" style={{ color: '#FF6B35' }}>
                      🔥 {streak}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievements */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3 flex items-center gap-2">
            <Trophy size={14} /> Achievements
          </h3>
          <div className="grid grid-cols-4 gap-3">
            {achievements.map(a => (
              <div key={a.name} className={cn('flex flex-col items-center text-center gap-1 p-2 rounded-xl transition-all', a.unlocked ? '' : 'opacity-30')}
                style={a.unlocked ? { background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)' } : {}}>
                <span className="text-2xl">{a.icon}</span>
                <span className="text-[10px] font-semibold leading-tight">{a.name}</span>
                {a.unlocked && <span className="text-[9px] text-green-400">Unlocked</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
