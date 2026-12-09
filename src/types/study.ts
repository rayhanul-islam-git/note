export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export type SubjectColor =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'teal'
  | 'slate';

export const SUBJECT_COLORS: SubjectColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'sky',
  'violet',
  'teal',
  'slate',
];

export interface StudyGoal {
  id: string;
  title: string;
  note?: string;
  targetMinutes?: number;
  completed: boolean;
  completedAt?: string;
}

export interface DaySubject {
  id: string;
  name: string;
  color: SubjectColor;
  goals: StudyGoal[];
}

export interface NotificationSettings {
  enabled: boolean;
  reminderTime: string; // HH:mm (24h), default "20:00"
  morningEnabled: boolean;
  morningTime: string; // HH:mm (24h), default "09:00"
}

export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface StudyState {
  version: number;
  weekSchedule: Record<DayKey, DaySubject[]>;
  notifications: NotificationSettings;
  language: Language;
  theme: ThemeMode;
}

export interface RemainingSummary {
  dayKey: DayKey;
  totalCount: number;
  completedCount: number;
  remainingCount: number;
  bySubject: Array<{
    subjectId: string;
    subjectName: string;
    color: SubjectColor;
    remainingGoals: StudyGoal[];
  }>;
  title: string;
  body: string;
}
