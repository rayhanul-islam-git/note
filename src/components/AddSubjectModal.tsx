import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { COLOR_PALETTE } from '../data/defaultState';
import { DAY_LABELS, TRANSLATIONS } from '../i18n/translations';
import {
  SUBJECT_COLORS,
  type DayKey,
  type DaySubject,
  type Language,
  type SubjectColor,
} from '../types/study';

interface AddSubjectModalProps {
  open: boolean;
  language: Language;
  dayKey: DayKey;
  editingSubject: DaySubject | null;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    color: SubjectColor;
    initialGoal?: string;
    subjectId?: string;
  }) => void;
}

export function AddSubjectModal({
  open,
  language,
  dayKey,
  editingSubject,
  onClose,
  onSave,
}: AddSubjectModalProps) {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState('');
  const [color, setColor] = useState<SubjectColor>('indigo');
  const [initialGoal, setInitialGoal] = useState('');

  useEffect(() => {
    if (open) {
      setName(editingSubject?.name ?? '');
      setColor(editingSubject?.color ?? 'indigo');
      setInitialGoal('');
    }
  }, [open, editingSubject]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({
      name: trimmed,
      color,
      initialGoal: editingSubject ? undefined : initialGoal.trim() || undefined,
      subjectId: editingSubject?.id,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
      <div className="animate-fade-in w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingSubject ? t.editSubject : t.addSubject}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {DAY_LABELS[language][dayKey].full}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.subjectNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.subjectNamePlaceholder}
              required
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.subjectColorLabel}
            </label>
            <div className="flex flex-wrap gap-2.5">
              {SUBJECT_COLORS.map((c) => {
                const selected = color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-7 w-7 rounded-full ${COLOR_PALETTE[c].dot} transition-transform ${
                      selected
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    aria-label={c}
                  />
                );
              })}
            </div>
          </div>

          {!editingSubject && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.firstGoalLabel}
              </label>
              <input
                type="text"
                value={initialGoal}
                onChange={(e) => setInitialGoal(e.target.value)}
                placeholder={t.firstGoalPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-indigo-400"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
