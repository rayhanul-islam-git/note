# Note — Weekly Study Planner

A clean, minimal, bilingual (**বাংলা + English**) weekly study planner built for Web and Android.

- **Live Website (Vercel):** https://note-study-planner.vercel.app
- **Android APK (v1.0.0):** https://github.com/rayhanul-islam-git/note/releases/download/v1.0.0/Note.apk

## Features
- **Monday – Sunday Weekly Schedule**: Organize study subjects day-by-day across the entire week (`Day View` and `Full Week` grid).
- **Daily Subject Goals & Notes**: Add daily study goals under each subject with optional notes and target study minutes.
- **Completion Tracking**: One-tap completion ticks with live daily and weekly progress bars.
- **Daily Remaining-Study Reminders**: Native Android repeating notifications (`@capacitor/local-notifications`) + Web notifications reminding you which subjects and goals are still left today.
- **White Default + Night Mode Toggle**: Crisp white default theme with an instant dark mode toggle.
- **Interactive 3D Progress Visual**: Live Three.js 3D sculpture that responds to your daily completion progress and pointer drag.
- **Offline-First + Backup**: Automatic `localStorage` persistence with JSON export & import.

## Android APK
Download the latest signed Android APK (`Note.apk`) from the [Releases](https://github.com/rayhanul-islam-git/note/releases) page.

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Build Android APK
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleRelease
```
