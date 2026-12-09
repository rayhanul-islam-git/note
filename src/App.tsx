import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BookPlus, Copy, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AddSubjectModal } from './components/AddSubjectModal';
import { Header } from './components/Header';
import { HeroOverview } from './components/HeroOverview';
import { RemainingBanner } from './components/RemainingBanner';
import { SettingsModal } from './components/SettingsModal';
import { SubjectCard } from './components/SubjectCard';
import { WeekDayTabs } from './components/WeekDayTabs';
import { WeekOverviewGrid } from './components/WeekOverviewGrid';
import {
  createId,
  exportStateToJson,
  getTodayDayKey,
  loadStudyState,
  saveStudyState,
  validateAndParseImportJson,
} from './data/defaultState';
import { DAY_LABELS, TRANSLATIONS } from './i18n/translations';
import {
  buildRemainingSummary,
  sendTestNotification,
  syncDailyNotifications,
} from './services/notifications';
import {
  DAY_ORDER,
  type DayKey,
  type DaySubject,
  type NotificationSettings,
  type StudyState,
  type SubjectColor,
} from './types/study';

export function App() {
  const [state, setState] = useState<StudyState>(() => loadStudyState());
  const todayKey = useMemo(() => getTodayDayKey(), []);
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayKey);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [modalTargetDay, setModalTargetDay] = useState<DayKey>(todayKey);
  const [editingSubject, setEditingSubject] = useState<DaySubject | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; body?: string } | null>(null);

  const t = TRANSLATIONS[state.language];

  const showToast = (title: string, body?: string) => {
    setToast({ title, body });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist state & apply Light/Dark theme cleanly
  useEffect(() => {
    saveStudyState(state);

    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.language;

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        state.theme === 'dark' ? '#0B1120' : '#FFFFFF'
      );
    }

    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({
        style: state.theme === 'dark' ? Style.Dark : Style.Light,
      }).catch(() => {});
    }

    syncDailyNotifications(state);
  }, [state]);

  // Web daily reminder timer (checks every 30 seconds while tab is open)
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;

    const checkWebReminders = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const todayStamp = now.toISOString().slice(0, 10);

      const triggerIfMatch = (enabled: boolean, time: string, key: string) => {
        if (!enabled || hhmm !== time) return;
        const firedKey = `note_web_notif_${key}_${todayStamp}`;
        if (localStorage.getItem(firedKey)) return;
        localStorage.setItem(firedKey, '1');
        const summary = buildRemainingSummary(state, getTodayDayKey(now));
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(summary.title, {
              body: summary.body,
              icon: '/favicon.svg',
            });
          } catch {
            // fallback to toast
          }
        }
        showToast(summary.title, summary.body);
      };

      triggerIfMatch(
        state.notifications.enabled,
        state.notifications.reminderTime,
        'evening'
      );
      triggerIfMatch(
        state.notifications.morningEnabled,
        state.notifications.morningTime,
        'morning'
      );
    };

    const interval = setInterval(checkWebReminders, 30000);
    return () => clearInterval(interval);
  }, [state]);

  const todaySummary = useMemo(
    () => buildRemainingSummary(state, todayKey),
    [state, todayKey]
  );

  const selectedSubjects = state.weekSchedule[selectedDay] ?? [];
  const selectedDayTotal = selectedSubjects.reduce(
    (sum, s) => sum + s.goals.length,
    0
  );
  const selectedDayDone = selectedSubjects.reduce(
    (sum, s) => sum + s.goals.filter((g) => g.completed).length,
    0
  );

  const { weekDone, weekTotal } = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const day of DAY_ORDER) {
      for (const sub of state.weekSchedule[day] ?? []) {
        total += sub.goals.length;
        done += sub.goals.filter((g) => g.completed).length;
      }
    }
    return { weekDone: done, weekTotal: total };
  }, [state.weekSchedule]);

  const toggleGoal = (day: DayKey, subjectId: string, goalId: string) => {
    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [day]: (prev.weekSchedule[day] ?? []).map((sub) => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            goals: sub.goals.map((g) => {
              if (g.id !== goalId) return g;
              const nextCompleted = !g.completed;
              return {
                ...g,
                completed: nextCompleted,
                completedAt: nextCompleted ? new Date().toISOString() : undefined,
              };
            }),
          };
        }),
      },
    }));
  };

  const addGoal = (
    day: DayKey,
    subjectId: string,
    title: string,
    note?: string,
    targetMinutes?: number
  ) => {
    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [day]: (prev.weekSchedule[day] ?? []).map((sub) => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            goals: [
              ...sub.goals,
              {
                id: createId('goal'),
                title,
                note,
                targetMinutes,
                completed: false,
              },
            ],
          };
        }),
      },
    }));
  };

  const updateGoal = (
    day: DayKey,
    subjectId: string,
    goalId: string,
    updates: { title: string; note?: string; targetMinutes?: number }
  ) => {
    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [day]: (prev.weekSchedule[day] ?? []).map((sub) => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            goals: sub.goals.map((g) =>
              g.id === goalId ? { ...g, ...updates } : g
            ),
          };
        }),
      },
    }));
  };

  const deleteGoal = (day: DayKey, subjectId: string, goalId: string) => {
    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [day]: (prev.weekSchedule[day] ?? []).map((sub) => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            goals: sub.goals.filter((g) => g.id !== goalId),
          };
        }),
      },
    }));
  };

  const saveSubject = (payload: {
    name: string;
    color: SubjectColor;
    initialGoal?: string;
    subjectId?: string;
  }) => {
    const targetDay = modalTargetDay;
    setState((prev) => {
      const current = prev.weekSchedule[targetDay] ?? [];
      if (payload.subjectId) {
        return {
          ...prev,
          weekSchedule: {
            ...prev.weekSchedule,
            [targetDay]: current.map((sub) =>
              sub.id === payload.subjectId
                ? { ...sub, name: payload.name, color: payload.color }
                : sub
            ),
          },
        };
      }

      const newSubject: DaySubject = {
        id: createId('sub'),
        name: payload.name,
        color: payload.color,
        goals: payload.initialGoal
          ? [
              {
                id: createId('goal'),
                title: payload.initialGoal,
                completed: false,
              },
            ]
          : [],
      };
      return {
        ...prev,
        weekSchedule: {
          ...prev.weekSchedule,
          [targetDay]: [...current, newSubject],
        },
      };
    });
  };

  const deleteSubject = (day: DayKey, subjectId: string) => {
    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [day]: (prev.weekSchedule[day] ?? []).filter((s) => s.id !== subjectId),
      },
    }));
  };

  const copySubjectsFromDay = (sourceDay: DayKey) => {
    const sourceSubjects = state.weekSchedule[sourceDay] ?? [];
    if (sourceSubjects.length === 0) return;

    setState((prev) => ({
      ...prev,
      weekSchedule: {
        ...prev.weekSchedule,
        [selectedDay]: sourceSubjects.map((s) => ({
          ...s,
          id: createId('sub'),
          goals: s.goals.map((g) => ({
            ...g,
            id: createId('goal'),
            completed: false,
            completedAt: undefined,
          })),
        })),
      },
    }));
  };

  const handleTestReminder = async () => {
    await sendTestNotification(state, (summary) => {
      showToast(summary.title, summary.body);
    });
    showToast(todaySummary.title, todaySummary.body);
  };

  const handleResetWeekTicks = () => {
    setState((prev) => {
      const nextWeek = { ...prev.weekSchedule };
      for (const day of DAY_ORDER) {
        nextWeek[day] = (nextWeek[day] ?? []).map((sub) => ({
          ...sub,
          goals: sub.goals.map((g) => ({
            ...g,
            completed: false,
            completedAt: undefined,
          })),
        }));
      }
      return { ...prev, weekSchedule: nextWeek };
    });
    showToast(t.weekResetDone);
  };

  const handleUpdateNotifications = (notifications: NotificationSettings) => {
    setState((prev) => ({ ...prev, notifications }));
  };

  const handleImportBackup = (jsonText: string) => {
    const parsed = validateAndParseImportJson(jsonText);
    if (!parsed) return false;
    setState(parsed);
    return true;
  };

  const openAddModalForDay = (day: DayKey) => {
    setEditingSubject(null);
    setModalTargetDay(day);
    setSubjectModalOpen(true);
  };

  const nonEmptyOtherDays = DAY_ORDER.filter(
    (d) => d !== selectedDay && (state.weekSchedule[d]?.length ?? 0) > 0
  );

  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-900 transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      <Header
        language={state.language}
        theme={state.theme}
        viewMode={viewMode}
        remainingToday={todaySummary.remainingCount}
        onToggleLanguage={() =>
          setState((prev) => ({
            ...prev,
            language: prev.language === 'bn' ? 'en' : 'bn',
          }))
        }
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            theme: prev.theme === 'light' ? 'dark' : 'light',
          }))
        }
        onChangeViewMode={setViewMode}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6 sm:py-7">
        {/* Daily Remaining Study Reminder Banner */}
        <RemainingBanner
          language={state.language}
          summary={todaySummary}
          showJumpToToday={viewMode === 'week' || selectedDay !== todayKey}
          onJumpToToday={() => {
            setSelectedDay(todayKey);
            setViewMode('day');
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {/* Hero Progress + Interactive 3D Visual */}
        <HeroOverview
          language={state.language}
          theme={state.theme}
          selectedDay={viewMode === 'day' ? selectedDay : todayKey}
          isToday={viewMode === 'week' || selectedDay === todayKey}
          dayDone={viewMode === 'day' ? selectedDayDone : todaySummary.completedCount}
          dayTotal={viewMode === 'day' ? selectedDayTotal : todaySummary.totalCount}
          weekDone={weekDone}
          weekTotal={weekTotal}
          onAddSubject={() =>
            openAddModalForDay(viewMode === 'day' ? selectedDay : todayKey)
          }
          onTestReminder={handleTestReminder}
        />

        {viewMode === 'day' ? (
          <>
            {/* Monday - Sunday Selector */}
            <WeekDayTabs
              language={state.language}
              selectedDay={selectedDay}
              todayKey={todayKey}
              weekSchedule={state.weekSchedule}
              onSelectDay={setSelectedDay}
            />

            {/* Day's Subject Cards */}
            {selectedSubjects.length === 0 ? (
              <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <BookPlus className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {t.noSubjectsTitle}
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  {t.noSubjectsDesc}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => openAddModalForDay(selectedDay)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    {t.addSubject}
                  </button>

                  {nonEmptyOtherDays.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <Copy className="h-3.5 w-3.5" />
                        {t.copyDayPrompt}
                      </span>
                      {nonEmptyOtherDays.slice(0, 4).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => copySubjectsFromDay(d)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {DAY_LABELS[state.language][d].short}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {selectedSubjects.map((subject) => (
                  <SubjectCard
                    key={subject.id}
                    language={state.language}
                    subject={subject}
                    onToggleGoal={(subId, goalId) =>
                      toggleGoal(selectedDay, subId, goalId)
                    }
                    onAddGoal={(subId, title, note, mins) =>
                      addGoal(selectedDay, subId, title, note, mins)
                    }
                    onUpdateGoal={(subId, goalId, updates) =>
                      updateGoal(selectedDay, subId, goalId, updates)
                    }
                    onDeleteGoal={(subId, goalId) =>
                      deleteGoal(selectedDay, subId, goalId)
                    }
                    onEditSubject={(sub) => {
                      setEditingSubject(sub);
                      setModalTargetDay(selectedDay);
                      setSubjectModalOpen(true);
                    }}
                    onDeleteSubject={(subId) =>
                      deleteSubject(selectedDay, subId)
                    }
                  />
                ))}
              </section>
            )}
          </>
        ) : (
          <WeekOverviewGrid
            language={state.language}
            todayKey={todayKey}
            weekSchedule={state.weekSchedule}
            onSelectDayAndFocus={(day) => {
              setSelectedDay(day);
              setViewMode('day');
            }}
            onToggleGoal={toggleGoal}
            onAddSubjectForDay={openAddModalForDay}
          />
        )}
      </main>

      {/* Modals */}
      <AddSubjectModal
        open={subjectModalOpen}
        language={state.language}
        dayKey={modalTargetDay}
        editingSubject={editingSubject}
        onClose={() => setSubjectModalOpen(false)}
        onSave={saveSubject}
      />

      <SettingsModal
        open={settingsOpen}
        language={state.language}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onUpdateNotifications={handleUpdateNotifications}
        onSendTestNotification={handleTestReminder}
        onResetWeekTicks={handleResetWeekTicks}
        onExportBackup={() => exportStateToJson(state)}
        onImportBackup={handleImportBackup}
      />

      {/* In-app Notification Toast */}
      {toast && (
        <div className="fixed right-4 bottom-4 z-50 max-w-sm animate-fade-in rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {toast.title}
              </p>
              {toast.body && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {toast.body}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
