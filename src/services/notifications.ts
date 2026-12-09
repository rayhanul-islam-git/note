import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getTodayDayKey } from '../data/defaultState';
import { DAY_LABELS, TRANSLATIONS, formatNum } from '../i18n/translations';
import type { DayKey, RemainingSummary, StudyState } from '../types/study';

const CHANNEL_ID = 'note_daily_reminders';
const EVENING_NOTIF_ID = 1001;
const MORNING_NOTIF_ID = 1002;
const TEST_NOTIF_ID = 1099;

export type NotifPermissionState = 'granted' | 'denied' | 'prompt';

export function buildRemainingSummary(
  state: StudyState,
  dayKey: DayKey = getTodayDayKey()
): RemainingSummary {
  const subjects = state.weekSchedule[dayKey] ?? [];
  const lang = state.language;
  const t = TRANSLATIONS[lang];
  const dayName = DAY_LABELS[lang][dayKey].full;

  let totalCount = 0;
  let completedCount = 0;
  const bySubject: RemainingSummary['bySubject'] = [];

  for (const sub of subjects) {
    const subTotal = sub.goals.length;
    const subDone = sub.goals.filter((g) => g.completed).length;
    const remainingGoals = sub.goals.filter((g) => !g.completed);

    totalCount += subTotal;
    completedCount += subDone;

    if (remainingGoals.length > 0) {
      bySubject.push({
        subjectId: sub.id,
        subjectName: sub.name,
        color: sub.color,
        remainingGoals,
      });
    }
  }

  const remainingCount = totalCount - completedCount;

  if (totalCount === 0) {
    return {
      dayKey,
      totalCount,
      completedCount,
      remainingCount,
      bySubject,
      title: lang === 'bn' ? `Note — ${dayName}` : `Note — ${dayName}`,
      body: t.notifEmptyToday,
    };
  }

  if (remainingCount === 0) {
    return {
      dayKey,
      totalCount,
      completedCount,
      remainingCount,
      bySubject,
      title: lang === 'bn' ? `Note — ${dayName}` : `Note — ${dayName}`,
      body: t.allCaughtUpTitle,
    };
  }

  const subjectSummary = bySubject
    .map((s) => `${s.subjectName} (${formatNum(s.remainingGoals.length, lang)})`)
    .join(', ');

  const title =
    lang === 'bn'
      ? `Note — আজকের বাকি পড়া (${formatNum(remainingCount, lang)}টি)`
      : `Note — ${remainingCount} Study ${remainingCount === 1 ? 'Goal' : 'Goals'} Left`;

  const body =
    lang === 'bn'
      ? `${dayName}-এ আপনার বাকি আছে: ${subjectSummary}`
      : `Remaining for ${dayName}: ${subjectSummary}`;

  return {
    dayKey,
    totalCount,
    completedCount,
    remainingCount,
    bySubject,
    title,
    body,
  };
}

export async function initNotificationChannel(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Daily Study Reminders',
      description: 'Daily reminders showing remaining study subjects and goals',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
  } catch {
    // Channel creation can fail on older Android or web; ignore safely
  }
}

export async function getNotificationPermission(): Promise<NotifPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      if (status.display === 'granted') return 'granted';
      if (status.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'prompt';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'prompt';
}

export async function requestNotificationPermission(): Promise<NotifPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      await initNotificationChannel();
      const status = await LocalNotifications.requestPermissions();
      if (status.display === 'granted') return 'granted';
      if (status.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  try {
    const res = await Notification.requestPermission();
    if (res === 'granted') return 'granted';
    if (res === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'denied';
  }
}

function parseTime(hhmm: string, fallbackHour: number, fallbackMinute: number) {
  const parts = hhmm.split(':');
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  return {
    hour: Number.isFinite(hour) && hour >= 0 && hour <= 23 ? hour : fallbackHour,
    minute: Number.isFinite(minute) && minute >= 0 && minute <= 59 ? minute : fallbackMinute,
  };
}

export async function syncDailyNotifications(state: StudyState): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await initNotificationChannel();
    const perm = await getNotificationPermission();
    if (perm !== 'granted') return;

    await LocalNotifications.cancel({
      notifications: [{ id: EVENING_NOTIF_ID }, { id: MORNING_NOTIF_ID }],
    });

    const summary = buildRemainingSummary(state, getTodayDayKey());
    const notificationsToSchedule = [];

    if (state.notifications.enabled) {
      const { hour, minute } = parseTime(state.notifications.reminderTime, 20, 0);
      notificationsToSchedule.push({
        id: EVENING_NOTIF_ID,
        title: summary.title,
        body: summary.body,
        channelId: CHANNEL_ID,
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
      });
    }

    if (state.notifications.morningEnabled) {
      const { hour, minute } = parseTime(state.notifications.morningTime, 9, 0);
      const lang = state.language;
      notificationsToSchedule.push({
        id: MORNING_NOTIF_ID,
        title:
          lang === 'bn'
            ? 'Note — আজকের পড়াশোনা শুরু করুন'
            : 'Note — Today’s Study Plan',
        body: summary.body,
        channelId: CHANNEL_ID,
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
      });
    }

    if (notificationsToSchedule.length > 0) {
      await LocalNotifications.schedule({
        notifications: notificationsToSchedule,
      });
    }
  } catch {
    // Ignore native scheduling failures if permission revoked
  }
}

export async function sendTestNotification(
  state: StudyState,
  onInAppFallback?: (summary: RemainingSummary) => void
): Promise<boolean> {
  const summary = buildRemainingSummary(state, getTodayDayKey());

  if (Capacitor.isNativePlatform()) {
    try {
      await initNotificationChannel();
      const perm = await requestNotificationPermission();
      if (perm === 'granted') {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: TEST_NOTIF_ID,
              title: summary.title,
              body: summary.body,
              channelId: CHANNEL_ID,
              schedule: { at: new Date(Date.now() + 800) },
            },
          ],
        });
        return true;
      }
    } catch {
      // fall through to in-app
    }
  } else if (typeof window !== 'undefined' && 'Notification' in window) {
    let perm = await getNotificationPermission();
    if (perm === 'prompt') {
      perm = await requestNotificationPermission();
    }
    if (perm === 'granted') {
      try {
        new Notification(summary.title, {
          body: summary.body,
          icon: '/favicon.svg',
        });
        onInAppFallback?.(summary);
        return true;
      } catch {
        // fallback below
      }
    }
  }

  onInAppFallback?.(summary);
  return false;
}
