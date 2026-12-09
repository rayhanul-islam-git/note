import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rakib.note',
  appName: 'Note',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_note',
      iconColor: '#4F46E5',
    },
  },
};

export default config;
