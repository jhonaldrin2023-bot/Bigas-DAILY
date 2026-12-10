import { useState } from 'react';
import { Alert } from '../src/alert';
import { router } from 'expo-router';
import { Screen, Header, Input, Chips, DateStepper, BigButton } from '../src/ui';
import { EVENT_TYPES } from '../src/stages';
import { addDays, today } from '../src/dates';
import { load, save, uid } from '../src/storage';
import { FarmEvent } from '../src/types';
import { syncReminders } from '../src/notifications';

export default function AddEvent() {
  const [type, setType] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(addDays(today(), 1));

  async function submit() {
    if (!type) return Alert.alert('Kulang', 'Please choose the kind of activity.');
    const events = await load<FarmEvent[]>('events', []);
    await save('events', [{ id: uid(), type, title: title.trim() || type, date }, ...events]);
    await syncReminders();
    Alert.alert('Saved!', 'Activity added to your calendar.');
    router.back();
  }

  return (
    <Screen>
      <Header title="Schedule Activity" back />
      <Chips label="Kind of activity" options={Object.keys(EVENT_TYPES)} value={type} onChange={setType} />
      <Input label="Note (optional)" value={title} onChangeText={setTitle} placeholder="e.g. Second fertilizer, Field 1" />
      <DateStepper label="Date" value={date} onChange={setDate} />
      <BigButton label="Save to Calendar" icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
