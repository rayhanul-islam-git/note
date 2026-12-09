import { useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Pencil,
  Plus,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { COLOR_PALETTE } from '../data/defaultState';
import { TRANSLATIONS, formatNum } from '../i18n/translations';
import type { DaySubject, Language, StudyGoal } from '../types/study';

interface SubjectCardProps {
  language: Language;
  subject: DaySubject;
  onToggleGoal: (subjectId: string, goalId: string) => void;
  onAddGoal: (
    subjectId: string,
    title: string,
    note?: string,
    targetMinutes?: number
  ) => void;
  onUpdateGoal: (
    subjectId: string,
    goalId: string,
    updates: { title: string; note?: string; targetMinutes?: number }
  ) => void;
  onDeleteGoal: (subjectId: string, goalId: string) => void;
  onEditSubject: (subject: DaySubject) => void;
  onDeleteSubject: (subjectId: string) => void;
}

export function SubjectCard({
  language,
  subject,
  onToggleGoal,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onEditSubject,
  onDeleteSubject,
}: SubjectCardProps) {
  const t = TRANSLATIONS[language];
  const palette = COLOR_PALETTE[subject.color] ?? COLOR_PALETTE.indigo;

  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newMinutes, setNewMinutes] = useState('');
  const [showExtras, setShowExtras] = useState(false);

  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editMinutes, setEditMinutes] = useState('');

  const total = subject.goals.length;
  const done = subject.goals.filter((g) => g.completed).length;
  const remaining = total - done;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const mins = Number(newMinutes);
    onAddGoal(
      subject.id,
      trimmed,
      newNote.trim() || undefined,
      Number.isFinite(mins) && mins > 0 ? mins : undefined
    );
    setNewTitle('');
    setNewNote('');
    setNewMinutes('');
    setShowExtras(false);
  };

  const startEditGoal = (goal: StudyGoal) => {
    setEditingGoalId(goal.id);
    setEditTitle(goal.title);
    setEditNote(goal.note ?? '');
    setEditMinutes(goal.targetMinutes ? String(goal.targetMinutes) : '');
  };

  const saveEditGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!editingGoalId) return;
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    const mins = Number(editMinutes);
    onUpdateGoal(subject.id, editingGoalId, {
      title: trimmed,
      note: editNote.trim() || undefined,
      targetMinutes: Number.isFinite(mins) && mins > 0 ? mins : undefined,
    });
    setEditingGoalId(null);
  };

  return (
    <article
      className={`animate-fade-in flex flex-col justify-between rounded-2xl border border-slate-200/90 border-l-4 ${palette.borderLeft} bg-white p-4 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900/75 sm:p-5`}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${palette.dot}`} />
              <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                {subject.name}
              </h3>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  total > 0 && remaining === 0
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : `${palette.badgeBg} ${palette.badgeText}`
                }`}
              >
                {total === 0
                  ? '0 / 0'
                  : remaining === 0
                    ? t.doneAllBadge
                    : t
                        .remainingCountBadge(remaining)
                        .replace(String(remaining), formatNum(remaining, language))}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {formatNum(done, language)}/{formatNum(total, language)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEditSubject(subject)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title={t.editSubject}
              aria-label={t.editSubject}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.deleteSubjectConfirm)) {
                  onDeleteSubject(subject.id);
                }
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
              title={t.deleteSubject}
              aria-label={t.deleteSubject}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mini Progress Bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              total > 0 && remaining === 0 ? 'bg-emerald-500' : palette.progressBar
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Daily Goals Checklist */}
        <div className="mt-4 space-y-2">
          {subject.goals.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {t.emptyGoalsInSubject}
            </p>
          ) : (
            subject.goals.map((goal) => {
              const isEditing = editingGoalId === goal.id;
              if (isEditing) {
                return (
                  <form
                    key={goal.id}
                    onSubmit={saveEditGoal}
                    className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-2.5 dark:border-indigo-900 dark:bg-indigo-950/25"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder={t.goalNotePlaceholder}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      />
                      <input
                        type="number"
                        min={1}
                        max={600}
                        value={editMinutes}
                        onChange={(e) => setEditMinutes(e.target.value)}
                        placeholder={t.minutesPlaceholder}
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingGoalId(null)}
                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        {t.save}
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={goal.id}
                  className={`group flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-all ${
                    goal.completed
                      ? 'border-emerald-200/70 bg-emerald-50/45 dark:border-emerald-900/40 dark:bg-emerald-950/20'
                      : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleGoal(subject.id, goal.id)}
                    aria-label={goal.title}
                    aria-pressed={goal.completed}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                      goal.completed
                        ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white shadow-xs'
                        : 'border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-indigo-400'
                    }`}
                  >
                    {goal.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <div
                    onClick={() => onToggleGoal(subject.id, goal.id)}
                    className="min-w-0 flex-1 cursor-pointer select-none"
                  >
                    <p
                      className={`text-sm font-medium leading-snug transition-colors ${
                        goal.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {goal.title}
                    </p>
                    {(goal.note || goal.targetMinutes) && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {goal.note && (
                          <span className="inline-flex items-center gap-1">
                            <StickyNote className="h-3 w-3 opacity-70" />
                            {goal.note}
                          </span>
                        )}
                        {goal.targetMinutes && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-1.5 py-0.5 font-medium text-slate-700 dark:bg-slate-700/70 dark:text-slate-300">
                            <Clock className="h-2.5 w-2.5" />
                            {formatNum(goal.targetMinutes, language)} {t.minShort}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => startEditGoal(goal)}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                      title={t.editGoal}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(subject.id, goal.id)}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      title={t.deleteGoal}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Inline Quick Add Goal */}
      <form onSubmit={handleAddSubmit} className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t.addGoalPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:text-white dark:focus:border-indigo-400 dark:focus:bg-slate-900"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white transition-colors hover:bg-slate-800 disabled:opacity-35 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            title={t.add}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowExtras((prev) => !prev)}
            className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            {showExtras ? t.cancel : t.addNoteToggle}
          </button>
        </div>

        {showExtras && (
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={t.goalNotePlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
            <input
              type="number"
              min={1}
              max={600}
              value={newMinutes}
              onChange={(e) => setNewMinutes(e.target.value)}
              placeholder={t.minutesPlaceholder}
              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
        )}
      </form>
    </article>
  );
}
