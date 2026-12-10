import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { load } from './storage';
import { addDays, parse } from './dates';
import { FarmEvent, Field } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true,
  }),
});

const CHANNEL = 'reminders';

export async function enableReminders(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Farm reminders', importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    return status === 'granted';
  } catch { return false; }
}

const at = (dateStr: string, hour: number) => { const d = parse(dateStr); d.setHours(hour, 0, 0, 0); return d; };

// Rebuilds every reminder from the saved calendar and fields. Safe to call any time.
export async function syncReminders() {
  try {
    const on = await load<boolean>('remindersOn', false);
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on) return;
    const events = await load<FarmEvent[]>('events', []);
    const fields = await load<Field[]>('fields', []);
    const items = [
      ...events.map((e) => ({ title: e.title, type: e.type, date: e.date })),
      ...fields.filter((f) => !f.harvest).map((f) => ({ title: `Harvest: ${f.name}`, type: 'Harvest', date: f.expectedHarvest })),
    ];
    const jobs: { when: Date; title: string; body: string }[] = [];
    for (const i of items) {
      jobs.push({ when: at(addDays(i.date, -1), 18), title: 'Bukas: ' + i.title, body: `${i.type} is tomorrow. Prepare today.` });
      jobs.push({ when: at(i.date, 6), title: 'Ngayon: ' + i.title, body: `${i.type} is today.` });
    }
    const future = jobs.filter((j) => j.when.getTime() > Date.now())
      .sort((a, b) => a.when.getTime() - b.when.getTime()).slice(0, 40);
    for (const j of future) {
      await Notifications.scheduleNotificationAsync({
        content: { title: j.title, body: j.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: j.when, channelId: CHANNEL },
      });
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Bigas Daily', body: 'Naitala mo na ba ang gawain mo ngayon?' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 17, minute: 30, channelId: CHANNEL },
    });
  } catch { /* reminders are optional; never crash the app */ }
}

export async function testReminder() {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Test reminder 🌾', body: 'Reminders are working!' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL },
  });
}
