'use client';

import { Home, BarChart2, Trophy, List, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'today' | 'habits' | 'challenges' | 'stats' | 'settings';

interface NavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const NAV_ITEMS: { tab: Tab; icon: React.ElementType; label: string }[] = [
  { tab: 'today', icon: Home, label: 'Today' },
  { tab: 'habits', icon: List, label: 'Habits' },
  { tab: 'challenges', icon: Trophy, label: 'Challenges' },
  { tab: 'stats', icon: BarChart2, label: 'Stats' },
  { tab: 'settings', icon: Settings, label: 'Settings' },
];

export function BottomNav({ activeTab, onTabChange }: NavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto">
      <div className="mx-4 mb-4 rounded-2xl border border-[var(--border)] overflow-hidden"
        style={{ background: 'rgba(19, 22, 29, 0.9)', backdropFilter: 'blur(20px)' }}>
        <div className="flex">
          {NAV_ITEMS.map(({ tab, icon: Icon, label }) => (
            <button key={tab} onClick={() => onTabChange(tab)}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 px-2 transition-all relative',
                activeTab === tab ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              )}>
              {activeTab === tab && (
                <div className="absolute inset-x-3 top-1.5 h-0.5 rounded-full"
                  style={{ background: 'var(--accent)' }} />
              )}
              <Icon size={20} strokeWidth={activeTab === tab ? 2.5 : 1.8} />
              <span className={cn('text-[10px] font-semibold', activeTab === tab ? '' : 'font-medium')}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
