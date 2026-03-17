'use client';

import { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { TodayView } from '@/components/habits/TodayView';
import { HabitsView } from '@/components/habits/HabitsView';
import { ChallengesView } from '@/components/habits/ChallengesView';
import { StatsView } from '@/components/stats/StatsView';
import { SettingsView } from '@/components/settings/SettingsView';

type Tab = 'today' | 'habits' | 'challenges' | 'stats' | 'settings';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('today');

  return (
    <main className="min-h-screen max-w-md mx-auto relative" style={{ background: 'var(--bg-primary)' }}>
      <div className="fixed inset-0 max-w-md mx-auto pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #6C63FF 0%, transparent 70%)' }} />
      </div>

      <div className="relative h-screen overflow-hidden flex flex-col">
        <div className="flex-1 overflow-hidden relative">
          <div className={activeTab === 'today' ? 'h-full' : 'hidden h-full'}>
            <TodayView />
          </div>
          <div className={activeTab === 'habits' ? 'h-full' : 'hidden h-full'}>
            <HabitsView />
          </div>
          <div className={activeTab === 'challenges' ? 'h-full' : 'hidden h-full'}>
            <ChallengesView />
          </div>
          <div className={activeTab === 'stats' ? 'h-full' : 'hidden h-full'}>
            <StatsView />
          </div>
          <div className={activeTab === 'settings' ? 'h-full' : 'hidden h-full'}>
            <SettingsView />
          </div>
        </div>

        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </main>
  );
}
