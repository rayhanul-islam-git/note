import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { COLOR_PALETTE } from '../data/defaultState';
import { DAY_LABELS, TRANSLATIONS, formatNum } from '../i18n/translations';
import { DAY_ORDER, type DayKey, type DaySubject, type Language } from '../types/study';

interface WeekOverviewGridProps {
  language: Language;
  todayKey: DayKey;
  weekSchedule: Record<DayKey, DaySubject[]>;
  onSelectDayAndFocus: (day: DayKey) => void;
  onToggleGoal: (day: DayKey, subjectId: string, goalId: string) => void;
  onAddSubjectForDay: (day: DayKey) => void;
}

export function WeekOverviewGrid({
  language,
  todayKey,
  weekSchedule,
  onSelectDayAndFocus,
  onToggleGoal,
  onAddSubjectForDay,
}: WeekOverviewGridProps) {
  const t = TRANSLATIONS[language];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {DAY_ORDER.map((day) => {
        const subjects = weekSchedule[day] ?? [];
        const total = subjects.reduce((sum, s) => sum + s.goals.length, 0);
        const done = subjects.reduce(
          (sum, s) => sum + s.goals.filter((g) => g.completed).length,
          0
        );
        const isToday = day === todayKey;

        return (
          <div
            key={day}
            className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
              isToday
                ? 'border-indigo-300 bg-indigo-50/30 dark:border-indigo-700/70 dark:bg-indigo-950/20'
                : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900/70'
            }`}
          >
            <div>
              {/* Day Header */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectDayAndFocus(day)}
                  className="group flex items-center gap-1.5 text-left"
                >
                  <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {DAY_LABELS[language][day].full}
                  </span>
                  {isToday && (
                    <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      {t.todayBadge}
                    </span>
                  )}
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>

                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {formatNum(done, language)}/{formatNum(total, language)}
                </span>
              </div>

              {/* Subjects & Goals */}
              <div className="mt-3 space-y-3">
                {subjects.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                    {t.noSubjectsTitle}
                  </p>
                ) : (
                  subjects.map((sub) => {
                    const palette = COLOR_PALETTE[sub.color] ?? COLOR_PALETTE.indigo;
                    return (
                      <div key={sub.id} className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            {sub.name}
                          </span>
                        </div>
                        <div className="space-y-1 pl-3">
                          {sub.goals.map((goal) => (
                            <button
                              key={goal.id}
                              type="button"
                              onClick={() => onToggleGoal(day, sub.id, goal.id)}
                              className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                  goal.completed
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                                }`}
                              >
                                {goal.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                              </span>
                              <span
                                className={`text-xs leading-snug ${
                                  goal.completed
                                    ? 'text-slate-400 line-through dark:text-slate-500'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {goal.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAddSubjectForDay(day)}
              className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-slate-200 py-2 text-xs font-semibold text-slate-500 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-400 dark:hover:border-indigo-700 dark:hover:text-indigo-400"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addSubject}
            </button>
          </div>
        );
      })}
    </section>
  );
}
