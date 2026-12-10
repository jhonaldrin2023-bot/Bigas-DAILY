import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Chips, Progress, BigButton } from '../../src/ui';
import { FieldArt } from '../../src/FieldArt';
import { WeatherGlass } from '../../src/WeatherGlass';
import { LightStatusBar } from '../../src/LightStatusBar';
import { useStored } from '../../src/storage';
import { Expense, Field, Profile } from '../../src/types';
import { peso, total } from '../../src/expenses';
import { stageOf } from '../../src/stages';
import { C } from '../../src/theme';
import { daysBetween, nice, today } from '../../src/dates';
import { useReminderSync } from '../../src/useReminders';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.white, borderRadius: 18, padding: 12, margin: 4 }}>
      <Text style={{ fontSize: 20, fontWeight: '900', color: C.forest }}>{value}</Text>
      <Text style={{ fontSize: 12, color: C.muted, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function Tile({ icon, label, to }: { icon: string; label: string; to: string }) {
  return (
    <Pressable onPress={() => router.push(to as any)} style={({ pressed }) => ({ width: '31.5%', margin: '0.9%', minHeight: 100, backgroundColor: C.white,
      borderRadius: 22, alignItems: 'center', justifyContent: 'center', padding: 8, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.sage, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
        <Ionicons name={icon as any} size={26} color={C.forest} />
      </View>
      <Text style={{ fontSize: 13, fontWeight: '800', color: C.forest, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export default function Home() {
  useReminderSync();
  const { data: profile } = useStored<Profile | null>('profile', null);
  const { data: fields } = useStored<Field[]>('fields', []);
  const { data: expenses } = useStored<Expense[]>('expenses', []);
  const [filter, setFilter] = useState('All');

  const active = fields.filter((f) => !f.harvest);
  const totalHa = fields.reduce((s, f) => s + f.sizeHa, 0);
  const totalKg = fields.reduce((s, f) => s + (f.harvest?.kg ?? 0), 0);
  const income = fields.reduce((s, f) => s + (f.harvest ? f.harvest.kg * f.harvest.pricePerKg : 0), 0);
  const next = [...active].sort((a, b) => a.expectedHarvest.localeCompare(b.expectedHarvest))[0];
  const shown = fields.filter((f) => filter === 'All' || (filter === 'Growing' ? !f.harvest : !!f.harvest));
  const first = profile?.name.split(' ')[0] ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: C.forest }}>
      <LightStatusBar />
      <LinearGradient colors={['#1E4634', '#285943', '#3B7550']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ padding: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
              <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.forest }}>{first.slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: C.sage, fontSize: 13 }}>Magandang araw! · {nice(today())}</Text>
                <Text style={{ color: C.white, fontSize: 22, fontWeight: '900' }}>{first} 🌾</Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/calendar' as any)} hitSlop={10}
                style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="notifications" size={22} color={C.white} />
              </Pressable>
            </View>
            <WeatherGlass province={profile?.province} />
            <Text style={{ color: C.gold, fontSize: 15, fontStyle: 'italic', marginTop: 14, textAlign: 'center' }}>
              Every seed you plant brings tomorrow's harvest.
            </Text>
          </View>

          <View style={{ backgroundColor: C.cream, borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 18, paddingBottom: 120, minHeight: 520 }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.forest, marginBottom: 6 }}>Farm overview</Text>
            <View style={{ flexDirection: 'row' }}><Stat label="Fields" value={String(fields.length)} /><Stat label="Hectares" value={totalHa.toFixed(1)} /></View>
            <View style={{ flexDirection: 'row' }}><Stat label="Growing now" value={String(active.length)} /><Stat label="Harvested (kg)" value={totalKg.toLocaleString()} /></View>
            <View style={{ flexDirection: 'row' }}><Stat label="Total expenses" value={peso(total(expenses))} /><Stat label="Est. income" value={peso(income)} /></View>
            {next ? (
              <Text style={{ margin: 6, fontSize: 15, color: C.text }}>
                🌾 Next harvest: <Text style={{ fontWeight: '800' }}>{next.name}</Text> on {nice(next.expectedHarvest)} ({daysBetween(today(), next.expectedHarvest)} days)
              </Text>
            ) : null}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, marginBottom: 8 }}>
              <Text style={{ fontSize: 20, fontWeight: '900', color: C.forest }}>My Fields</Text>
              <Pressable onPress={() => router.push('/(tabs)/farm' as any)} hitSlop={10}><Text style={{ color: C.leaf, fontWeight: '800' }}>See all</Text></Pressable>
            </View>
            <Chips options={['All', 'Growing', 'Harvested']} value={filter} onChange={setFilter} />
            {fields.length === 0 ? (
              <View style={{ backgroundColor: C.white, borderRadius: 24, overflow: 'hidden', marginBottom: 14 }}>
                <FieldArt seed="empty" height={110} />
                <View style={{ padding: 14 }}>
                  <Text style={{ color: C.text, fontSize: 16, marginBottom: 10 }}>No rice field yet. Add your first field to track its harvest date.</Text>
                  <BigButton label="Add Rice Field" icon="leaf" onPress={() => router.push('/add-field' as any)} style={{ marginBottom: 0 }} />
                </View>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18 }}>
                {shown.map((f) => {
                  const s = stageOf(f);
                  return (
                    <Pressable key={f.id} onPress={() => router.push('/(tabs)/farm' as any)}
                      style={{ width: 220, marginRight: 12, backgroundColor: C.white, borderRadius: 24, overflow: 'hidden' }}>
                      <FieldArt seed={f.id} ripe={s.progress > 0.75} height={120}>
                        <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                          <Text style={{ color: C.white, fontWeight: '800', fontSize: 12 }}>{s.icon} {s.name}</Text>
                        </View>
                      </FieldArt>
                      <View style={{ padding: 12 }}>
                        <Text style={{ fontSize: 17, fontWeight: '800', color: C.forest }}>{f.name}</Text>
                        <Text style={{ color: C.muted, marginBottom: 8 }}>{f.sizeHa} ha · {f.variety}</Text>
                        <Progress value={s.progress} color={s.progress >= 1 ? C.gold : C.leaf} />
                        <Text style={{ color: C.text, fontSize: 13, marginTop: 6 }}>
                          {f.harvest ? `Harvested ${nice(f.harvest.date)}` : s.daysLeft >= 0 ? `${s.daysLeft} days to harvest` : 'Ready to harvest'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
                {shown.length === 0 && <Text style={{ color: C.muted, padding: 10 }}>No fields in this filter.</Text>}
              </ScrollView>
            )}

            <Text style={{ fontSize: 20, fontWeight: '900', color: C.forest, marginTop: 18, marginBottom: 8 }}>Quick actions</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <Tile icon="create" label="Daily Record" to="/add-record" />
              <Tile icon="leaf" label="Add Field" to="/add-field" />
              <Tile icon="basket" label="Record Harvest" to="/(tabs)/farm" />
              <Tile icon="cash" label="Expenses" to="/expenses" />
              <Tile icon="bar-chart" label="Reports" to="/reports" />
              <Tile icon="calendar" label="Schedule" to="/add-event" />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
