import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const HABIT_ICONS = [
  '🏃', '💪', '🧘', '🚴', '🏊', '⚽', '🎾', '🏋️',
  '📚', '✍️', '🎨', '🎵', '🧠', '💡', '📝', '🎯',
  '💊', '🥗', '💧', '🥤', '🍎', '😴', '🌙', '☀️',
  '🧹', '🏠', '💰', '📊', '💻', '📱', '🤝', '❤️',
  '🌱', '🌿', '🌟', '⭐', '🔥', '❄️', '🎉', '✅',
  '🚶', '🛁', '🦷', '👁️', '🧴', '☕', '🍵', '🌞',
];

export const HABIT_COLORS = [
  '#FF6B6B', '#FF8E53', '#FFA94D', '#FFD43B', '#A9E34B',
  '#69DB7C', '#38D9A9', '#4DABF7', '#748FFC', '#DA77F2',
  '#F783AC', '#FF6B6B', '#20C997', '#339AF0', '#7950F2',
  '#F03E3E', '#E67700', '#2F9E44', '#1971C2', '#862E9C',
];

export const MOTIVATIONAL_QUOTES = [
  "Small steps lead to big changes.",
  "Every day is a new opportunity.",
  "Consistency is the key to success.",
  "Progress, not perfection.",
  "You are what you repeatedly do.",
  "Build the life you want, one habit at a time.",
  "The secret of getting ahead is getting started.",
  "Success is the sum of small efforts repeated.",
  "Your habits define your future.",
  "One habit at a time, one day at a time.",
];

export function getRandomQuote() {
  return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
}

export function formatDate(date: string) {
  return format(parseISO(date), 'MMM d, yyyy');
}

export function getLevelInfo(xp: number) {
  const level = Math.floor(xp / 500) + 1;
  const currentLevelXP = (level - 1) * 500;
  const nextLevelXP = level * 500;
  const progress = ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
  return { level, progress, xp, nextLevelXP, currentLevelXP };
}

export function getDayName(day: number, short = false) {
  const days = short
    ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[day];
}

export function getStreakEmoji(streak: number) {
  if (streak >= 100) return '🏆';
  if (streak >= 30) return '💎';
  if (streak >= 14) return '🔥';
  if (streak >= 7) return '⭐';
  if (streak >= 3) return '✨';
  return '🌱';
}

export function secondsToTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
