import {
  DAY_ORDER,
  type DayKey,
  type DaySubject,
  type StudyGoal,
  type StudyState,
  type SubjectColor,
} from '../types/study';

export const STORAGE_KEY = 'note_study_planner_v1';
export const APK_RELEASE_URL =
  'https://github.com/rayhanul-islam-git/note/releases/download/v1.0.0/Note.apk';

export function getTodayDayKey(date: Date = new Date()): DayKey {
  // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat
  const map: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[date.getDay()] ?? 'mon';
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function makeGoal(
  title: string,
  options?: { note?: string; targetMinutes?: number; completed?: boolean }
): StudyGoal {
  return {
    id: createId('goal'),
    title,
    note: options?.note,
    targetMinutes: options?.targetMinutes,
    completed: Boolean(options?.completed),
    completedAt: options?.completed ? new Date().toISOString() : undefined,
  };
}

function makeSubject(
  name: string,
  color: SubjectColor,
  goals: StudyGoal[]
): DaySubject {
  return {
    id: createId('sub'),
    name,
    color,
    goals,
  };
}

export function createDefaultState(): StudyState {
  const today = getTodayDayKey();

  const emptyWeek: Record<DayKey, DaySubject[]> = {
    mon: [
      makeSubject('Mathematics', 'indigo', [
        makeGoal('Calculus — Limits & Continuity', {
          note: 'Exercises 1.1 – 1.3',
          targetMinutes: 45,
          completed: true,
        }),
        makeGoal('Solve 10 Practice Problems', {
          targetMinutes: 30,
        }),
      ]),
      makeSubject('Physics', 'emerald', [
        makeGoal('Vector & Motion Revision', {
          note: 'Key formulas summary',
          targetMinutes: 40,
        }),
      ]),
    ],
    tue: [
      makeSubject('Chemistry', 'amber', [
        makeGoal('Organic Functional Groups', {
          note: 'Make flash notes',
          targetMinutes: 35,
        }),
      ]),
      makeSubject('English', 'sky', [
        makeGoal('Reading Comprehension & Vocabulary', {
          targetMinutes: 30,
        }),
      ]),
    ],
    wed: [
      makeSubject('Biology', 'teal', [
        makeGoal('Cell Structure & Division Notes', {
          targetMinutes: 45,
        }),
      ]),
      makeSubject('Mathematics', 'indigo', [
        makeGoal('Derivative Rules Drill', {
          targetMinutes: 35,
        }),
      ]),
    ],
    thu: [
      makeSubject('Physics', 'emerald', [
        makeGoal('Newton’s Laws & Friction Numericals', {
          targetMinutes: 45,
        }),
      ]),
    ],
    fri: [
      makeSubject('ICT / Coding', 'violet', [
        makeGoal('Weekly Concept Review & Practice', {
          targetMinutes: 40,
        }),
      ]),
    ],
    sat: [
      makeSubject('Weekly Mock Test', 'rose', [
        makeGoal('Solve 1 Timed Model Paper', {
          targetMinutes: 60,
        }),
      ]),
    ],
    sun: [
      makeSubject('Light Revision', 'slate', [
        makeGoal('Review Weak Topics from the Week', {
          targetMinutes: 30,
        }),
      ]),
    ],
  };

  // Ensure today always has a visible starter sample if today was only 1 item
  if (emptyWeek[today].length < 2) {
    emptyWeek[today].push(
      makeSubject('Daily Core Review', 'indigo', [
        makeGoal('Quick 25-min Summary Notes', { targetMinutes: 25 }),
      ])
    );
  }

  return {
    version: 1,
    weekSchedule: emptyWeek,
    notifications: {
      enabled: true,
      reminderTime: '20:00',
      morningEnabled: false,
      morningTime: '09:00',
    },
    language: 'bn',
    theme: 'light', // Strictly Light / White by default
  };
}

export function loadStudyState(): StudyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.weekSchedule) {
      return createDefaultState();
    }
    const defaults = createDefaultState();
    const weekSchedule = { ...defaults.weekSchedule };
    for (const day of DAY_ORDER) {
      if (Array.isArray(parsed.weekSchedule[day])) {
        weekSchedule[day] = parsed.weekSchedule[day];
      }
    }
    return {
      version: 1,
      weekSchedule,
      notifications: {
        ...defaults.notifications,
        ...(parsed.notifications ?? {}),
      },
      language: parsed.language === 'en' ? 'en' : 'bn',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return createDefaultState();
  }
}

export function saveStudyState(state: StudyState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem('note_theme', state.theme);
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function exportStateToJson(state: StudyState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `note-study-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function validateAndParseImportJson(text: string): StudyState | null {
  try {
    const parsed = JSON.parse(text) as Partial<StudyState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.weekSchedule) {
      return null;
    }
    const defaults = createDefaultState();
    const weekSchedule = { ...defaults.weekSchedule };
    let validDayCount = 0;
    for (const day of DAY_ORDER) {
      const subjects = parsed.weekSchedule[day];
      if (Array.isArray(subjects)) {
        validDayCount++;
        weekSchedule[day] = subjects.map((sub) => ({
          id: typeof sub.id === 'string' ? sub.id : createId('sub'),
          name: typeof sub.name === 'string' ? sub.name : 'Subject',
          color: sub.color ?? 'indigo',
          goals: Array.isArray(sub.goals)
            ? sub.goals.map((g) => ({
                id: typeof g.id === 'string' ? g.id : createId('goal'),
                title: typeof g.title === 'string' ? g.title : 'Study Goal',
                note: typeof g.note === 'string' ? g.note : undefined,
                targetMinutes:
                  typeof g.targetMinutes === 'number' ? g.targetMinutes : undefined,
                completed: Boolean(g.completed),
                completedAt:
                  typeof g.completedAt === 'string' ? g.completedAt : undefined,
              }))
            : [],
        }));
      }
    }
    if (validDayCount === 0) return null;
    return {
      version: 1,
      weekSchedule,
      notifications: {
        ...defaults.notifications,
        ...(parsed.notifications ?? {}),
      },
      language: parsed.language === 'en' ? 'en' : 'bn',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return null;
  }
}

export const COLOR_PALETTE: Record<
  SubjectColor,
  {
    dot: string;
    badgeBg: string;
    badgeText: string;
    borderLeft: string;
    progressBar: string;
    hex: string;
  }
> = {
  indigo: {
    dot: 'bg-indigo-500',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-500/15',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    borderLeft: 'border-l-indigo-500',
    progressBar: 'bg-indigo-500',
    hex: '#6366F1',
  },
  emerald: {
    dot: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-500/15',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    borderLeft: 'border-l-emerald-500',
    progressBar: 'bg-emerald-500',
    hex: '#10B981',
  },
  amber: {
    dot: 'bg-amber-500',
    badgeBg: 'bg-amber-50 dark:bg-amber-500/15',
    badgeText: 'text-amber-700 dark:text-amber-300',
    borderLeft: 'border-l-amber-500',
    progressBar: 'bg-amber-500',
    hex: '#F59E0B',
  },
  rose: {
    dot: 'bg-rose-500',
    badgeBg: 'bg-rose-50 dark:bg-rose-500/15',
    badgeText: 'text-rose-700 dark:text-rose-300',
    borderLeft: 'border-l-rose-500',
    progressBar: 'bg-rose-500',
    hex: '#F43F5E',
  },
  sky: {
    dot: 'bg-sky-500',
    badgeBg: 'bg-sky-50 dark:bg-sky-500/15',
    badgeText: 'text-sky-700 dark:text-sky-300',
    borderLeft: 'border-l-sky-500',
    progressBar: 'bg-sky-500',
    hex: '#0EA5E9',
  },
  violet: {
    dot: 'bg-violet-500',
    badgeBg: 'bg-violet-50 dark:bg-violet-500/15',
    badgeText: 'text-violet-700 dark:text-violet-300',
    borderLeft: 'border-l-violet-500',
    progressBar: 'bg-violet-500',
    hex: '#8B5CF6',
  },
  teal: {
    dot: 'bg-teal-500',
    badgeBg: 'bg-teal-50 dark:bg-teal-500/15',
    badgeText: 'text-teal-700 dark:text-teal-300',
    borderLeft: 'border-l-teal-500',
    progressBar: 'bg-teal-500',
    hex: '#14B8A6',
  },
  slate: {
    dot: 'bg-slate-500',
    badgeBg: 'bg-slate-100 dark:bg-slate-500/15',
    badgeText: 'text-slate-700 dark:text-slate-300',
    borderLeft: 'border-l-slate-500',
    progressBar: 'bg-slate-500',
    hex: '#64748B',
  },
};
