import { Check } from 'lucide-react';
import { DAY_LABELS, TRANSLATIONS, formatNum } from '../i18n/translations';
import { DAY_ORDER, type DayKey, type DaySubject, type Language } from '../types/study';

interface WeekDayTabsProps {
  language: Language;
  selectedDay: DayKey;
  todayKey: DayKey;
  weekSchedule: Record<DayKey, DaySubject[]>;
  onSelectDay: (day: DayKey) => void;
}

export function WeekDayTabs({
  language,
  selectedDay,
  todayKey,
  weekSchedule,
  onSelectDay,
}: WeekDayTabsProps) {
  const t = TRANSLATIONS[language];

  return (
    <div className="no-scrollbar flex items-stretch gap-2 overflow-x-auto pb-1">
      {DAY_ORDER.map((day) => {
        const subjects = weekSchedule[day] ?? [];
        const total = subjects.reduce((acc, s) => acc + s.goals.length, 0);
        const done = subjects.reduce(
          (acc, s) => acc + s.goals.filter((g) => g.completed).length,
          0
        );
        const isSelected = selectedDay === day;
        const isToday = todayKey === day;
        const isAllDone = total > 0 && done === total;

        return (
          <button
            key={day}
            type="button"
            onClick={() => onSelectDay(day)}
            className={`group relative flex min-w-[92px] flex-1 flex-col items-start justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
              isSelected
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-600'
                : 'border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/80'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1.5">
              <span className="text-xs font-bold tracking-wide">
                {DAY_LABELS[language][day].short}
              </span>
              {isToday && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  }`}
                >
                  {t.todayBadge}
                </span>
              )}
            </div>

            <div className="mt-2 flex w-full items-center justify-between">
              <span
                className={`text-[11px] font-semibold ${
                  isSelected
                    ? 'text-indigo-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {total === 0
                  ? '—'
                  : `${formatNum(done, language)}/${formatNum(total, language)}`}
              </span>
              {isAllDone && (
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${
                    isSelected
                      ? 'bg-emerald-400 text-slate-900'
                      : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
