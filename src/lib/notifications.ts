import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/**
 * Schedules a local notification that fires natively on Android/iOS even when the app is closed,
 * with a clean Web Notification API fallback when running in a desktop/mobile browser.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      const perm = await LocalNotifications.requestPermissions();
      return perm.display === 'granted';
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') return true;
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
  } catch {
    // ignore
  }
  return false;
}

export async function scheduleBackgroundNotification(opts: {
  id: number;
  title: string;
  body: string;
  at: Date;
}): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      const ok = await requestNotificationPermission();
      if (!ok) return false;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: opts.id,
            title: opts.title,
            body: opts.body,
            schedule: { at: opts.at },
            sound: 'beep.wav',
            smallIcon: 'ic_launcher'
          }
        ]
      });
      return true;
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      const delay = opts.at.getTime() - Date.now();
      if (delay <= 5000) {
        new Notification(opts.title, { body: opts.body, icon: './assets/icon-192.png' });
      }
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export async function fireImmediateNotification(title: string, body: string) {
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Math.random() * 999999),
            title,
            body,
            schedule: { at: new Date(Date.now() + 800) }
          }
        ]
      });
      return;
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: './assets/icon-192.png' });
    }
  } catch {
    // ignore
  }
}
