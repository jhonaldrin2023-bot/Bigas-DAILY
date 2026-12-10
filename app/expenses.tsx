import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Alert } from '../src/alert';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, Card, BigButton, Chips, Empty } from '../src/ui';
import { useStored } from '../src/storage';
import { Expense } from '../src/types';
import { CATEGORIES, PERIODS, inPeriod, peso, total } from '../src/expenses';
import { nice } from '../src/dates';
import { C } from '../src/theme';

export default function Expenses() {
  const { data: all, update } = useStored<Expense[]>('expenses', []);
  const [period, setPeriod] = useState('This month');
  const list = all.filter((e) => inPeriod(e, period)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = total(list);
  const byCat = Object.keys(CATEGORIES)
    .map((c) => ({ c, v: total(list.filter((e) => e.category === c)) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);

  function remove(e: Expense) {
    Alert.alert('Delete expense?', `${e.category} · ${peso(e.amount)}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => update(all.filter((x) => x.id !== e.id)) },
    ]);
  }

  return (
    <Screen>
      <Header title="Expenses" back sub="Gastos sa pagsasaka" />
      <Chips options={PERIODS} value={period} onChange={setPeriod} />
      <BigButton label="Add Expense" icon="add-circle" onPress={() => router.push('/add-expense' as any)} />

      <Card>
        <Text style={{ color: C.muted }}>Total ({period.toLowerCase()})</Text>
        <Text style={{ fontSize: 34, fontWeight: '900', color: C.forest }}>{peso(sum)}</Text>
        {byCat.map(({ c, v }) => (
          <View key={c} style={{ marginTop: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: C.text, fontWeight: '700' }}>{c}</Text>
              <Text style={{ color: C.text }}>{peso(v)} · {Math.round((v / sum) * 100)}%</Text>
            </View>
            <View style={{ height: 12, borderRadius: 6, backgroundColor: C.sage, marginTop: 4, overflow: 'hidden' }}>
              <View style={{ width: `${Math.round((v / sum) * 100)}%`, height: '100%', backgroundColor: CATEGORIES[c] }} />
            </View>
          </View>
        ))}
      </Card>

      {list.length === 0 && <Empty emoji="🧾" text="No expense in this period." />}
      {list.map((e) => (
        <Pressable key={e.id} onPress={() => router.push({ pathname: '/add-expense', params: { id: e.id } } as any)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: CATEGORIES[e.category], marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: C.forest }}>{e.category} · {peso(e.amount)}</Text>
              <Text style={{ color: C.muted }}>{nice(e.date)}{e.note ? ` · ${e.note}` : ''}</Text>
              <Text style={{ color: C.leaf, fontSize: 12 }}>Tap to edit</Text>
            </View>
            <Pressable onPress={() => remove(e)} hitSlop={12}><Ionicons name="trash-outline" size={22} color={C.danger} /></Pressable>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
