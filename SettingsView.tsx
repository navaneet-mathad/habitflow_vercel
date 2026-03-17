'use client';

import { useState } from 'react';
import { Download, Upload, Trash2, Archive, Moon, Sun, Bell, ChevronRight, Shield, Star, RefreshCw, Package, Check } from 'lucide-react';
import { useHabitStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function SettingsView() {
  const { habits, settings, updateSettings, importData, exportData, archiveHabit } = useHabitStore();
  const [importError, setImportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const archivedHabits = habits.filter(h => h.archived);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habitflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.habits && Array.isArray(data.habits)) {
          importData(data);
          setImportError(null);
        } else {
          setImportError('Invalid backup file format');
        }
      } catch {
        setImportError('Could not parse backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const settingSections = [
    {
      title: 'Appearance',
      items: [
        {
          icon: Moon, label: 'Theme',
          control: (
            <div className="flex gap-1">
              {(['dark', 'light'] as const).map(t => (
                <button key={t} onClick={() => updateSettings({ theme: t })}
                  className={cn('px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                    settings.theme === t ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]')}>
                  {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                </button>
              ))}
            </div>
          )
        },
        {
          icon: RefreshCw, label: 'Week starts on',
          control: (
            <div className="flex gap-1">
              {([{v: 0, l: 'Sun'}, {v: 1, l: 'Mon'}] as const).map(opt => (
                <button key={opt.v} onClick={() => updateSettings({ weekStart: opt.v })}
                  className={cn('px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                    settings.weekStart === opt.v ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]')}>
                  {opt.l}
                </button>
              ))}
            </div>
          )
        },
      ]
    },
    {
      title: 'Display',
      items: [
        {
          icon: Star, label: 'Show Score',
          control: (
            <button onClick={() => updateSettings({ showScore: !settings.showScore })}
              className={cn('w-12 h-6 rounded-full transition-all relative', settings.showScore ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)]')}>
              <div className={cn('w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow', settings.showScore ? 'left-6' : 'left-0.5')} />
            </button>
          )
        },
        {
          icon: Star, label: 'Motivational Quotes',
          control: (
            <button onClick={() => updateSettings({ motivationalQuotes: !settings.motivationalQuotes })}
              className={cn('w-12 h-6 rounded-full transition-all relative', settings.motivationalQuotes ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)]')}>
              <div className={cn('w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow', settings.motivationalQuotes ? 'left-6' : 'left-0.5')} />
            </button>
          )
        },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">Customize your experience</p>
      </div>

      <div className="px-5 space-y-6">
        {/* Profile / Premium Banner */}
        <div className="relative rounded-2xl overflow-hidden p-5"
          style={{ background: 'linear-gradient(135deg, #1a1033 0%, #3b2070 100%)', border: '1px solid rgba(168,139,250,0.3)' }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: 'rgba(168,139,250,0.2)', border: '2px solid rgba(168,139,250,0.4)' }}>
              👤
            </div>
            <div>
              <div className="font-bold text-lg">HabitFlow User</div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-purple-200 bg-purple-500/30 border border-purple-400/30">
                  ✦ ALL FEATURES UNLOCKED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings sections */}
        {settingSections.map(section => (
          <div key={section.title}>
            <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">{section.title}</h2>
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
              {section.items.map((item, i) => (
                <div key={item.label}
                  className={cn('flex items-center justify-between px-4 py-3.5', i > 0 ? 'border-t border-[var(--border-subtle)]' : '')}>
                  <div className="flex items-center gap-3">
                    <item.icon size={16} className="text-[var(--text-muted)]" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  {item.control}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Data Management */}
        <div>
          <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Data</h2>
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
            <button onClick={handleExport}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-[var(--bg-elevated)] transition-all">
              <Download size={16} className="text-blue-400" />
              <div className="flex-1 text-left">
                <div className="text-sm font-medium">Export Data</div>
                <div className="text-xs text-[var(--text-muted)]">Download backup JSON</div>
              </div>
              {exportSuccess ? <Check size={16} className="text-green-400" /> : <ChevronRight size={16} className="text-[var(--text-muted)]" />}
            </button>
            <label className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-[var(--bg-elevated)] transition-all cursor-pointer border-t border-[var(--border-subtle)]">
              <Upload size={16} className="text-green-400" />
              <div className="flex-1 text-left">
                <div className="text-sm font-medium">Import Data</div>
                <div className="text-xs text-[var(--text-muted)]">Restore from backup</div>
              </div>
              <ChevronRight size={16} className="text-[var(--text-muted)]" />
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
          {importError && <p className="text-xs text-red-400 mt-1 px-1">{importError}</p>}
        </div>

        {/* Archived Habits */}
        {archivedHabits.length > 0 && (
          <div>
            <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Archived Habits</h2>
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
              {archivedHabits.map((h, i) => (
                <div key={h.id}
                  className={cn('flex items-center gap-3 px-4 py-3', i > 0 ? 'border-t border-[var(--border-subtle)]' : '')}>
                  <span className="text-xl">{h.icon}</span>
                  <span className="flex-1 text-sm">{h.name}</span>
                  <button onClick={() => archiveHabit(h.id)}
                    className="text-xs text-[var(--accent)] hover:underline">Restore</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div>
          <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Summary</h2>
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold mono">{habits.filter(h => !h.archived).length}</div>
                <div className="text-xs text-[var(--text-muted)]">Active Habits</div>
              </div>
              <div>
                <div className="text-2xl font-bold mono">{habits.reduce((a, h) => a + h.records.filter(r => r.value > 0).length, 0)}</div>
                <div className="text-xs text-[var(--text-muted)]">Total Logs</div>
              </div>
              <div>
                <div className="text-2xl font-bold mono">{archivedHabits.length}</div>
                <div className="text-xs text-[var(--text-muted)]">Archived</div>
              </div>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="text-center py-4 space-y-1">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">🌊</span>
            <span className="font-bold text-lg">HabitFlow</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">Version 1.0.0 · All premium features included</p>
          <p className="text-xs text-[var(--text-muted)]">Your data is stored locally in your browser</p>
        </div>
      </div>
    </div>
  );
}
