import { View, Text, Pressable } from 'react-native';
import { Alert } from '../../src/alert';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, Card, BigButton, Empty } from '../../src/ui';
import { useStored } from '../../src/storage';
import { FarmEvent, Field } from '../../src/types';
import { EVENT_TYPES } from '../../src/stages';
import { nice, today } from '../../src/dates';
import { C } from '../../src/theme';
import { enableReminders, syncReminders, testReminder } from '../../src/notifications';

type Item = { id: string; title: string; type: string; date: string; auto?: boolean };

export default function Calendar() {
  const { data: events, update } = useStored<FarmEvent[]>('events', []);
  const { data: fields } = useStored<Field[]>('fields', []);
  const { data: remindersOn, update: setReminders } = useStored<boolean>('remindersOn', false);

  // Expected harvest dates of growing fields show up automatically.
  const auto: Item[] = fields.filter((f) => !f.harvest).map((f) => ({
    id: 'h' + f.id, title: `Harvest: ${f.name}`, type: 'Harvest', date: f.expectedHarvest, auto: true }));
  const all: Item[] = [...events, ...auto].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = all.filter((i) => i.date >= today());
  const past = all.filter((i) => i.date < today()).reverse().slice(0, 8);

  function remove(i: Item) {
    Alert.alert('Delete?', i.title, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await update(events.filter((e) => e.id !== i.id)); syncReminders(); } },
    ]);
  }

  async function toggleReminders() {
    if (remindersOn) {
      await setReminders(false); await syncReminders();
      return Alert.alert('Reminders off', 'You will no longer get reminders.');
    }
    const ok = await enableReminders();
    if (!ok) return Alert.alert('Permission needed', 'Please allow notifications for this app in your phone Settings, then try again.');
    await setReminders(true); await syncReminders();
    Alert.alert('Reminders on', 'You will get a reminder the evening before and the morning of each activity, and a daily 5:30 PM reminder to record your farm work.');
  }

  const row = (i: Item) => (
    <Card key={i.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: EVENT_TYPES[i.type] ?? C.leaf, marginRight: 12 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: C.forest }}>{i.title}</Text>
        <Text style={{ color: C.muted }}>{nice(i.date)} · {i.type}</Text>
      </View>
      {!i.auto && <Pressable onPress={() => remove(i)} hitSlop={12}><Ionicons name="trash-outline" size={22} color={C.danger} /></Pressable>}
    </Card>
  );

  return (
    <Screen pad={110}>
      <Header title="Farming Calendar" sub="Green = planting/water · Yellow = fertilizer/harvest · Brown = pests/drying" />
      <BigButton label={remindersOn ? 'Reminders: ON (tap to turn off)' : 'Turn ON Reminders'} icon={remindersOn ? 'notifications' : 'notifications-off'}
        kind={remindersOn ? 'light' : 'gold'} onPress={toggleReminders} />
      {remindersOn && <BigButton label="Send test reminder (5 seconds)" icon="alarm" kind="light" onPress={async () => { await testReminder(); Alert.alert('Wait 5 seconds', 'A test reminder will appear.'); }} />}
      <BigButton label="Schedule an Activity" icon="add-circle" onPress={() => router.push('/add-event' as any)} />
      <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, marginBottom: 8 }}>Coming up</Text>
      {upcoming.length === 0 ? <Empty text="Nothing scheduled yet." /> : upcoming.map(row)}
      {past.length > 0 && <Text style={{ fontSize: 18, fontWeight: '800', color: C.muted, marginVertical: 8 }}>Past</Text>}
      {past.map(row)}
    </Screen>
  );
}
