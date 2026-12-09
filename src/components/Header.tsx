import { Capacitor } from '@capacitor/core';
import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  Download,
  LayoutGrid,
  Moon,
  Sun,
} from 'lucide-react';
import { APK_RELEASE_URL } from '../data/defaultState';
import { TRANSLATIONS, formatNum } from '../i18n/translations';
import type { Language, ThemeMode } from '../types/study';

interface HeaderProps {
  language: Language;
  theme: ThemeMode;
  viewMode: 'day' | 'week';
  remainingToday: number;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onChangeViewMode: (mode: 'day' | 'week') => void;
  onOpenSettings: () => void;
}

export function Header({
  language,
  theme,
  viewMode,
  remainingToday,
  onToggleLanguage,
  onToggleTheme,
  onChangeViewMode,
  onOpenSettings,
}: HeaderProps) {
  const t = TRANSLATIONS[language];
  const isNative = Capacitor.isNativePlatform();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-[#0B1120]/85">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              {t.appName}
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.appTagline}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* View Mode Pill */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => onChangeViewMode('day')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'day'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>{t.dayView}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('week')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'week'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{t.weekView}</span>
            </button>
          </div>

          {/* Language Switch */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            title="Switch Language"
          >
            {language === 'bn' ? 'EN' : 'বাংলা'}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            title={theme === 'light' ? t.darkMode : t.lightMode}
            aria-label={theme === 'light' ? t.darkMode : t.lightMode}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          {/* Notification & Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="relative inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            title={t.openSettings}
            aria-label={t.openSettings}
          >
            <Bell className="h-4 w-4" />
            {remainingToday > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                {formatNum(remainingToday, language)}
              </span>
            )}
          </button>

          {/* APK Download Button (Web only) */}
          {!isNative && (
            <a
              href={APK_RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.downloadApk}</span>
              <span className="sm:hidden">APK</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
