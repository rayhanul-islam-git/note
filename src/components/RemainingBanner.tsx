import { Bell, CheckCheck } from 'lucide-react';
import { COLOR_PALETTE } from '../data/defaultState';
import { TRANSLATIONS, formatNum } from '../i18n/translations';
import type { Language, RemainingSummary } from '../types/study';

interface RemainingBannerProps {
  language: Language;
  summary: RemainingSummary;
  showJumpToToday: boolean;
  onJumpToToday: () => void;
  onOpenSettings: () => void;
}

export function RemainingBanner({
  language,
  summary,
  showJumpToToday,
  onJumpToToday,
  onOpenSettings,
}: RemainingBannerProps) {
  const t = TRANSLATIONS[language];

  if (summary.totalCount === 0) {
    return null;
  }

  if (summary.remainingCount === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-center gap-2.5">
          <CheckCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="font-semibold text-emerald-900 dark:text-emerald-200">
            {t.allCaughtUpTitle}
          </span>
        </div>
        {showJumpToToday && (
          <button
            type="button"
            onClick={onJumpToToday}
            className="text-xs font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900 dark:text-emerald-300"
          >
            {t.jumpToToday}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 dark:border-amber-900/50 dark:bg-amber-950/25">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Bell className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-amber-950 dark:text-amber-200 sm:text-sm">
            {t.remainingBannerTitle(summary.remainingCount).replace(
              String(summary.remainingCount),
              formatNum(summary.remainingCount, language)
            )}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {summary.bySubject.map((item) => {
              const palette = COLOR_PALETTE[item.color];
              return (
                <span
                  key={item.subjectId}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${palette.badgeBg} ${palette.badgeText}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} />
                  {item.subjectName} ({formatNum(item.remainingGoals.length, language)})
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {showJumpToToday && (
          <button
            type="button"
            onClick={onJumpToToday}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
          >
            {t.jumpToToday}
          </button>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-lg border border-amber-300/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-white dark:border-amber-800 dark:bg-slate-900/70 dark:text-amber-200"
        >
          {t.openSettings}
        </button>
      </div>
    </div>
  );
}
