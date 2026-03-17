# 🌊 HabitFlow — Premium Habit Tracker

A full-featured habit tracking app inspired by HabitNow, built with Next.js. All premium features included, zero subscriptions.

## ✨ Features

- ✅ Daily / Weekly / Custom frequency habits
- 🔢 4 goal types: Yes/No, Count, Timer, Numeric
- 🔥 Streak tracking with fire indicators
- 📅 Date navigation — log past days
- 🏆 Challenges — multi-habit timelines
- 📊 Analytics — heatmap, charts, completion rates
- 🎮 Gamification — XP, levels, 8 achievements
- 🎨 Custom colors & icons per habit
- 📤 Export / Import JSON backup
- 🌓 Dark / Light theme toggle
- 📱 PWA-ready (installable on mobile)

## 🚀 Deploy to Vercel

### Option 1: Vercel CLI
```bash
npm install -g vercel
vercel
```

### Option 2: Vercel Dashboard
1. Push this folder to a GitHub repository
2. Go to vercel.com → New Project → Import repo
3. Vercel auto-detects Next.js → click Deploy

## 💻 Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## 📦 Data Storage

All data is stored in browser localStorage under `habitflow-storage`.
Use Export in Settings to backup your data as JSON.
