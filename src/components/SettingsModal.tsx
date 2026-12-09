import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Download,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  buildRemainingSummary,
  getNotificationPermission,
  requestNotificationPermission,
  type NotifPermissionState,
} from '../services/notifications';
import type { Language, NotificationSettings, StudyState } from '../types/study';

interface SettingsModalProps {
  open: boolean;
  language: Language;
  state: StudyState;
  onClose: () => void;
  onUpdateNotifications: (settings: NotificationSettings) => void;
  onSendTestNotification: () => void;
  onResetWeekTicks: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
}

export function SettingsModal({
  open,
  language,
  state,
  onClose,
  onUpdateNotifications,
  onSendTestNotification,
  onResetWeekTicks,
  onExportBackup,
  onImportBackup,
}: SettingsModalProps) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [perm, setPerm] = useState<NotifPermissionState>('prompt');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    getNotificationPermission().then(setPerm);
  }, [open]);

  if (!open) return null;

  const summary = buildRemainingSummary(state);

  const handleRequestPerm = async () => {
    const next = await requestNotificationPermission();
    setPerm(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result ?? ''));
      setFeedback(ok ? t.importSuccess : t.importError);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
      <div className="animate-fade-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.notificationsSettingsTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Notification Permission */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              <span>{t.permissionStatusLabel}:</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  perm === 'granted'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : perm === 'denied'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                }`}
              >
                {perm === 'granted'
                  ? t.permissionGranted
                  : perm === 'denied'
                    ? t.permissionDenied
                    : t.permissionPrompt}
              </span>
            </div>
            {perm !== 'granted' && (
              <button
                type="button"
                onClick={handleRequestPerm}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.requestPermission}
              </button>
            )}
          </div>

          {/* Evening Remaining Reminder */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.dailyReminderLabel}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.dailyReminderDesc}
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.notifications.enabled}
                onChange={(e) =>
                  onUpdateNotifications({
                    ...state.notifications,
                    enabled: e.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 accent-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.reminderTimeLabel}
              </label>
              <input
                type="time"
                value={state.notifications.reminderTime}
                disabled={!state.notifications.enabled}
                onChange={(e) =>
                  onUpdateNotifications({
                    ...state.notifications,
                    reminderTime: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Optional Morning Reminder */}
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {t.morningReminderLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {t.morningReminderDesc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={state.notifications.morningEnabled}
                  onChange={(e) =>
                    onUpdateNotifications({
                      ...state.notifications,
                      morningEnabled: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-4 w-4 accent-indigo-600"
                />
              </div>
              {state.notifications.morningEnabled && (
                <div className="mt-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.morningTimeLabel}
                  </label>
                  <input
                    type="time"
                    value={state.notifications.morningTime}
                    onChange={(e) =>
                      onUpdateNotifications({
                        ...state.notifications,
                        morningTime: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* Preview + Test Button */}
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.notificationPreviewLabel}
              </p>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                {summary.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {summary.body}
              </p>
            </div>

            <button
              type="button"
              onClick={onSendTestNotification}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <BellRing className="h-4 w-4" />
              {t.sendTestNotification}
            </button>
          </div>

          {/* Weekly Reset */}
          <div className="space-y-2 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {t.weeklyActionsTitle}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.resetWeekTicksDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.resetWeekConfirm)) {
                  onResetWeekTicks();
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetWeekTicks}
            </button>
          </div>

          {/* Backup & Restore */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {t.backupTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                {t.exportBackup}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Upload className="h-3.5 w-3.5" />
                {t.importBackup}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {feedback && (
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {feedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
