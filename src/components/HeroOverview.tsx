import { BellRing, CheckCircle2, Clock, Plus } from 'lucide-react';
import { DAY_LABELS, TRANSLATIONS, formatNum } from '../i18n/translations';
import type { DayKey, Language, ThemeMode } from '../types/study';
import { StudyOrb3D } from './StudyOrb3D';

interface HeroOverviewProps {
  language: Language;
  theme: ThemeMode;
  selectedDay: DayKey;
  isToday: boolean;
  dayDone: number;
  dayTotal: number;
  weekDone: number;
  weekTotal: number;
  onAddSubject: () => void;
  onTestReminder: () => void;
}

export function HeroOverview({
  language,
  theme,
  selectedDay,
  isToday,
  dayDone,
  dayTotal,
  weekDone,
  weekTotal,
  onAddSubject,
  onTestReminder,
}: HeroOverviewProps) {
  const t = TRANSLATIONS[language];
  const dayLabel = DAY_LABELS[language][selectedDay].full;
  const dayPct = dayTotal > 0 ? Math.round((dayDone / dayTotal) * 100) : 0;
  const weekPct = weekTotal > 0 ? Math.round((weekDone / weekTotal) * 100) : 0;
  const remaining = Math.max(0, dayTotal - dayDone);

  const formattedDate = new Intl.DateTimeFormat(
    language === 'bn' ? 'bn-BD' : 'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  ).format(new Date());

  return (
    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Left Progress Summary */}
        <div className="space-y-4 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {dayLabel}
              {isToday && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {t.todayBadge}
                </span>
              )}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {formattedDate}
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.goalsCompletedText(
                Number(dayDone),
                Number(dayTotal)
              ).replace(/\d+/g, (m) => formatNum(Number(m), language))}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {dayTotal === 0
                ? t.noSubjectsDesc
                : remaining === 0
                  ? t.allCaughtUpDesc
                  : t.remainingBannerTitle(remaining)}
            </p>
          </div>

          {/* Dual Progress Bars */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  {t.todayProgress}
                </span>
                <span className="text-slate-900 dark:text-white">
                  {formatNum(dayPct, language)}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${dayPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  {t.weeklyProgress}
                </span>
                <span className="text-slate-900 dark:text-white">
                  {formatNum(weekDone, language)}/{formatNum(weekTotal, language)} ({formatNum(weekPct, language)}%)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${weekPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onAddSubject}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-slate-800 active:scale-[0.98] dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              {t.addSubject}
            </button>
            <button
              type="button"
              onClick={onTestReminder}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <BellRing className="h-4 w-4 text-amber-500" />
              {t.testReminder}
            </button>
          </div>
        </div>

        {/* Right Interactive 3D Visual */}
        <div className="md:col-span-5">
          <StudyOrb3D
            completedCount={dayDone}
            totalCount={dayTotal}
            theme={theme}
            language={language}
            hintText={t.interactive3DHint}
          />
        </div>
      </div>
    </section>
  );
}
