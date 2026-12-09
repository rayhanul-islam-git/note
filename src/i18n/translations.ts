import type { DayKey, Language } from '../types/study';

export const DAY_LABELS: Record<Language, Record<DayKey, { full: string; short: string }>> = {
  bn: {
    mon: { full: 'সোমবার', short: 'সোম' },
    tue: { full: 'মঙ্গলবার', short: 'মঙ্গল' },
    wed: { full: 'বুধবার', short: 'বুধ' },
    thu: { full: 'বৃহস্পতিবার', short: 'বৃহঃ' },
    fri: { full: 'শুক্রবার', short: 'শুক্র' },
    sat: { full: 'শনিবার', short: 'শনি' },
    sun: { full: 'রবিবার', short: 'রবি' },
  },
  en: {
    mon: { full: 'Monday', short: 'Mon' },
    tue: { full: 'Tuesday', short: 'Tue' },
    wed: { full: 'Wednesday', short: 'Wed' },
    thu: { full: 'Thursday', short: 'Thu' },
    fri: { full: 'Friday', short: 'Fri' },
    sat: { full: 'Saturday', short: 'Sat' },
    sun: { full: 'Sunday', short: 'Sun' },
  },
};

export interface Translations {
  appName: string;
  appTagline: string;
  dayView: string;
  weekView: string;
  todayBadge: string;
  addSubject: string;
  editSubject: string;
  deleteSubject: string;
  deleteSubjectConfirm: string;
  subjectNameLabel: string;
  subjectNamePlaceholder: string;
  subjectColorLabel: string;
  firstGoalLabel: string;
  firstGoalPlaceholder: string;
  save: string;
  cancel: string;
  add: string;
  addGoalPlaceholder: string;
  goalNotePlaceholder: string;
  minutesPlaceholder: string;
  minShort: string;
  completedLabel: string;
  remainingLabel: string;
  goalsCompletedText: (done: number, total: number) => string;
  allCaughtUpTitle: string;
  allCaughtUpDesc: string;
  remainingBannerTitle: (count: number) => string;
  jumpToToday: string;
  testReminder: string;
  noSubjectsTitle: string;
  noSubjectsDesc: string;
  copyFromDay: string;
  copyDayPrompt: string;
  notificationsSettingsTitle: string;
  dailyReminderLabel: string;
  dailyReminderDesc: string;
  reminderTimeLabel: string;
  morningReminderLabel: string;
  morningReminderDesc: string;
  morningTimeLabel: string;
  notificationPreviewLabel: string;
  sendTestNotification: string;
  permissionStatusLabel: string;
  permissionGranted: string;
  permissionDenied: string;
  permissionPrompt: string;
  requestPermission: string;
  weeklyActionsTitle: string;
  resetWeekTicks: string;
  resetWeekTicksDesc: string;
  resetWeekConfirm: string;
  backupTitle: string;
  exportBackup: string;
  importBackup: string;
  importSuccess: string;
  importError: string;
  downloadApk: string;
  interactive3DHint: string;
  weeklyProgress: string;
  todayProgress: string;
  openSettings: string;
  lightMode: string;
  darkMode: string;
  editGoal: string;
  deleteGoal: string;
  addNoteToggle: string;
  remainingCountBadge: (n: number) => string;
  doneAllBadge: string;
  emptyGoalsInSubject: string;
  testNotificationSent: string;
  weekResetDone: string;
  notifEmptyToday: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  bn: {
    appName: 'Note',
    appTagline: 'সাপ্তাহিক পড়াশোনার প্ল্যানার',
    dayView: 'দিনভিত্তিক',
    weekView: 'পুরো সপ্তাহ',
    todayBadge: 'আজ',
    addSubject: 'সাবজেক্ট যোগ করুন',
    editSubject: 'সাবজেক্ট এডিট',
    deleteSubject: 'সাবজেক্ট মুছুন',
    deleteSubjectConfirm: 'এই সাবজেক্ট এবং এর সব গোল মুছে ফেলতে চান?',
    subjectNameLabel: 'সাবজেক্টের নাম',
    subjectNamePlaceholder: 'যেমন: Physics, Math, English',
    subjectColorLabel: 'কালার বেছে নিন',
    firstGoalLabel: 'প্রথম ডেইলি গোল (ঐচ্ছিক)',
    firstGoalPlaceholder: 'যেমন: অধ্যায় ৩ রিভিশন + ১০টি অংক',
    save: 'সেভ করুন',
    cancel: 'বাতিল',
    add: 'যোগ করুন',
    addGoalPlaceholder: 'নতুন ডেইলি গোল লিখুন এবং Enter চাপুন...',
    goalNotePlaceholder: 'ছোট নোট (ঐচ্ছিক, যেমন: পেজ ২৪-৩০)',
    minutesPlaceholder: 'মিনিট',
    minShort: 'মি.',
    completedLabel: 'সম্পন্ন',
    remainingLabel: 'বাকি',
    goalsCompletedText: (done, total) => `${done} / ${total} টি গোল সম্পন্ন`,
    allCaughtUpTitle: 'আজকের সব পড়া সম্পন্ন!',
    allCaughtUpDesc: 'দারুণ! আজকের তালিকায় আর কোনো পড়া বাকি নেই।',
    remainingBannerTitle: (count) =>
      `আজকের ${toBengaliDigits(count)}টি পড়া এখনও বাকি আছে`,
    jumpToToday: 'আজে যান',
    testReminder: 'রিমাইন্ডার দেখুন',
    noSubjectsTitle: 'এই দিনের জন্য কোনো সাবজেক্ট নেই',
    noSubjectsDesc: 'নিচের বাটনে ক্লিক করে আপনার ডেইলি সাবজেক্ট ও গোল সাজিয়ে নিন।',
    copyFromDay: 'অন্য দিন থেকে কপি করুন',
    copyDayPrompt: 'কোন দিনের রুটিন কপি করবেন?',
    notificationsSettingsTitle: 'নোটিফিকেশন ও সেটিংস',
    dailyReminderLabel: 'ডেইলি বাকি পড়ার রিমাইন্ডার',
    dailyReminderDesc: 'প্রতিদিন নির্দিষ্ট সময়ে আজকের কোন পড়া বাকি আছে তা নোটিফিকেশনে দেখাবে।',
    reminderTimeLabel: 'রিমাইন্ডারের সময়',
    morningReminderLabel: 'সকালের পড়াশোনার রিমাইন্ডার',
    morningReminderDesc: 'সকালে দিনের শুরুতে আজকের রুটিন মনে করিয়ে দেবে।',
    morningTimeLabel: 'সকালের সময়',
    notificationPreviewLabel: 'আজকের নোটিফিকেশন প্রিভিউ',
    sendTestNotification: 'টেস্ট নোটিফিকেশন পাঠান',
    permissionStatusLabel: 'পারমিশন স্ট্যাটাস',
    permissionGranted: 'অনুমতি দেওয়া আছে',
    permissionDenied: 'ব্লক করা আছে',
    permissionPrompt: 'অনুমতি নেওয়া হয়নি',
    requestPermission: 'অনুমতি দিন',
    weeklyActionsTitle: 'সাপ্তাহিক রিসেট',
    resetWeekTicks: 'নতুন সপ্তাহ শুরু করুন (টিক রিসেট)',
    resetWeekTicksDesc: 'সাবজেক্ট ও গোলগুলো থাকবে, শুধু সব টিক চিহ্ন আনচেক হবে।',
    resetWeekConfirm: 'সব দিনের সম্পন্ন টিক চিহ্ন রিসেট করতে চান?',
    backupTitle: 'ডেটা ব্যাকআপ ও রিস্টোর',
    exportBackup: 'ব্যাকআপ ডাউনলোড (JSON)',
    importBackup: 'ব্যাকআপ ইমপোর্ট',
    importSuccess: 'ব্যাকআপ সফলভাবে ইমপোর্ট হয়েছে!',
    importError: 'সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।',
    downloadApk: 'Android APK',
    interactive3DHint: '3D প্রগ্রেস ভিজ্যুয়াল • ড্র্যাগ করে ঘোরান',
    weeklyProgress: 'সপ্তাহের অগ্রগতি',
    todayProgress: 'আজকের অগ্রগতি',
    openSettings: 'রিমাইন্ডার ও সেটিংস',
    lightMode: 'হোয়াইট মোড',
    darkMode: 'নাইট মোড',
    editGoal: 'গোল এডিট',
    deleteGoal: 'গোল মুছুন',
    addNoteToggle: '+ নোট / সময়',
    remainingCountBadge: (n) => `${n} বাকি`,
    doneAllBadge: 'সব শেষ',
    emptyGoalsInSubject: 'এখনও কোনো গোল যোগ করা হয়নি। নিচে লিখে যোগ করুন।',
    testNotificationSent: 'নোটিফিকেশন পাঠানো হয়েছে!',
    weekResetDone: 'নতুন সপ্তাহের জন্য সব টিক রিসেট করা হয়েছে।',
    notifEmptyToday: 'আজকের জন্য কোনো পড়া যোগ করা হয়নি।',
  },
  en: {
    appName: 'Note',
    appTagline: 'Weekly Study Planner',
    dayView: 'Day View',
    weekView: 'Full Week',
    todayBadge: 'Today',
    addSubject: 'Add Subject',
    editSubject: 'Edit Subject',
    deleteSubject: 'Delete Subject',
    deleteSubjectConfirm: 'Delete this subject and all of its daily goals?',
    subjectNameLabel: 'Subject Name',
    subjectNamePlaceholder: 'e.g. Physics, Math, English',
    subjectColorLabel: 'Accent Color',
    firstGoalLabel: 'First Daily Goal (Optional)',
    firstGoalPlaceholder: 'e.g. Review Chapter 3 + 10 problems',
    save: 'Save',
    cancel: 'Cancel',
    add: 'Add',
    addGoalPlaceholder: 'Type a daily study goal and press Enter...',
    goalNotePlaceholder: 'Short note (optional, e.g. Pages 24–30)',
    minutesPlaceholder: 'Min',
    minShort: 'm',
    completedLabel: 'Completed',
    remainingLabel: 'Remaining',
    goalsCompletedText: (done, total) => `${done} / ${total} goals completed`,
    allCaughtUpTitle: 'All study goals done for today!',
    allCaughtUpDesc: 'Great job — nothing remaining in today’s study list.',
    remainingBannerTitle: (count) => `${count} study ${count === 1 ? 'goal' : 'goals'} remaining today`,
    jumpToToday: 'Go to Today',
    testReminder: 'Preview Reminder',
    noSubjectsTitle: 'No subjects planned for this day',
    noSubjectsDesc: 'Add your subjects and daily goals to structure your study day.',
    copyFromDay: 'Copy from another day',
    copyDayPrompt: 'Copy subjects from:',
    notificationsSettingsTitle: 'Reminders & Settings',
    dailyReminderLabel: 'Daily Remaining Study Reminder',
    dailyReminderDesc: 'Notifies you at your chosen time showing which subjects and goals remain today.',
    reminderTimeLabel: 'Reminder Time',
    morningReminderLabel: 'Morning Kickoff Reminder',
    morningReminderDesc: 'Gentle morning nudge to review today’s study plan.',
    morningTimeLabel: 'Morning Time',
    notificationPreviewLabel: 'Today’s Notification Preview',
    sendTestNotification: 'Send Test Notification',
    permissionStatusLabel: 'Permission Status',
    permissionGranted: 'Enabled',
    permissionDenied: 'Blocked',
    permissionPrompt: 'Not Requested',
    requestPermission: 'Enable Notifications',
    weeklyActionsTitle: 'Weekly Reset',
    resetWeekTicks: 'Start New Week (Clear Ticks)',
    resetWeekTicksDesc: 'Keeps all subjects and goals intact while unchecking completion ticks.',
    resetWeekConfirm: 'Clear all completion ticks across Monday–Sunday?',
    backupTitle: 'Backup & Restore',
    exportBackup: 'Export Backup (JSON)',
    importBackup: 'Import Backup',
    importSuccess: 'Backup imported successfully!',
    importError: 'Please choose a valid Note JSON backup file.',
    downloadApk: 'Android APK',
    interactive3DHint: 'Interactive 3D Progress • Drag to rotate',
    weeklyProgress: 'Weekly Progress',
    todayProgress: 'Today’s Progress',
    openSettings: 'Reminders & Settings',
    lightMode: 'Light Mode',
    darkMode: 'Night Mode',
    editGoal: 'Edit Goal',
    deleteGoal: 'Delete Goal',
    addNoteToggle: '+ Note / Time',
    remainingCountBadge: (n) => `${n} left`,
    doneAllBadge: 'Done',
    emptyGoalsInSubject: 'No daily goals yet. Add one below.',
    testNotificationSent: 'Reminder notification triggered!',
    weekResetDone: 'All weekly completion ticks have been cleared.',
    notifEmptyToday: 'No study goals scheduled for today yet.',
  },
};

export function toBengaliDigits(value: number | string): string {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function formatNum(value: number, lang: Language): string {
  return lang === 'bn' ? toBengaliDigits(value) : String(value);
}
