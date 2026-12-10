import { View, Text, Pressable } from 'react-native';
import { Alert } from '../../src/alert';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, Card, BigButton, Empty } from '../../src/ui';
import { useStored } from '../../src/storage';
import { DailyRecord, Field } from '../../src/types';
import { nice, today } from '../../src/dates';
import { C } from '../../src/theme';

export default function Tracker() {
  const { data: records, update } = useStored<DailyRecord[]>('records', []);
  const { data: fields } = useStored<Field[]>('fields', []);
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  function remove(r: DailyRecord) {
    Alert.alert('Delete record?', r.activity, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => update(records.filter((x) => x.id !== r.id)) },
    ]);
  }

  return (
    <Screen pad={110}>
      <Header title="Daily Tracker" sub="What did you do in the farm today?" />
      <BigButton label="Add Daily Record" icon="add-circle" onPress={() => router.push('/add-record' as any)} />
      {sorted.length === 0 && <Empty text="No record yet. Write down today's farm work." />}
      {sorted.map((r) => {
        const field = fields.find((f) => f.id === r.fieldId);
        const done = r.date <= today();
        return (
          <Card key={r.id} style={{ borderLeftWidth: 6, borderLeftColor: done ? C.leaf : C.gold }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: C.forest, flex: 1 }}>{r.activity}</Text>
              <Pressable onPress={() => remove(r)} hitSlop={12}><Ionicons name="trash-outline" size={22} color={C.danger} /></Pressable>
            </View>
            <Text style={{ color: C.muted }}>{nice(r.date)}{field ? ` · ${field.name}` : ''}</Text>
            {r.materials ? <Text style={{ color: C.text, marginTop: 4 }}>Materials: {r.materials}{r.quantity ? ` (${r.quantity})` : ''}</Text> : null}
            {r.notes ? <Text style={{ color: C.text, marginTop: 2 }}>{r.notes}</Text> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
