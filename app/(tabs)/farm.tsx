import { View, Text, Pressable } from 'react-native';
import { Alert } from '../../src/alert';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, BigButton, Progress, Empty } from '../../src/ui';
import { FieldArt } from '../../src/FieldArt';
import { Ring } from '../../src/Ring';
import { useStored } from '../../src/storage';
import { Field } from '../../src/types';
import { stageOf } from '../../src/stages';
import { nice } from '../../src/dates';
import { C } from '../../src/theme';
import { syncReminders } from '../../src/notifications';

const glass = { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 };

export default function Farm() {
  const { data: fields, update } = useStored<Field[]>('fields', []);

  function remove(f: Field) {
    Alert.alert('Delete field?', `Delete "${f.name}" and its harvest record?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await update(fields.filter((x) => x.id !== f.id)); syncReminders(); } },
    ]);
  }

  return (
    <Screen pad={110}>
      <Header title="My Farm" sub="Your rice fields and harvest dates" />
      <BigButton label="Add Rice Field" icon="add-circle" onPress={() => router.push('/add-field' as any)} />
      {fields.length === 0 && <Empty text="No rice field yet. Tap 'Add Rice Field' to begin." />}
      {fields.map((f) => {
        const s = stageOf(f);
        return (
          <View key={f.id} style={{ backgroundColor: C.white, borderRadius: 26, overflow: 'hidden', marginBottom: 16, elevation: 2 }}>
            <FieldArt seed={f.id} ripe={s.progress > 0.75} height={170}>
              <View style={{ position: 'absolute', left: 12, right: 12, top: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={glass}><Text style={{ color: C.white, fontWeight: '800' }}>{s.icon} {s.name}</Text></View>
                <Pressable onPress={() => remove(f)} hitSlop={12} style={[glass, { paddingVertical: 8 }]}>
                  <Ionicons name="trash-outline" size={20} color={C.white} />
                </Pressable>
              </View>
              <View style={{ position: 'absolute', right: 14, bottom: 12 }}><Ring value={s.progress} size={62} stroke={7} color={C.gold} /></View>
              <View style={{ position: 'absolute', left: 14, right: 88, bottom: 12 }}>
                <Text style={{ color: C.white, fontSize: 24, fontWeight: '900' }}>{f.name}</Text>
                <Text style={{ color: C.sage, fontSize: 14 }}>{f.sizeHa} ha · {f.variety}</Text>
              </View>
            </FieldArt>
            <View style={{ padding: 16 }}>
              <Progress value={s.progress} color={s.progress >= 1 ? C.gold : C.leaf} />
              <View style={{ flexDirection: 'row', marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.muted, fontSize: 12 }}>Planted</Text>
                  <Text style={{ color: C.text, fontWeight: '800' }}>{nice(f.plantingDate)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.muted, fontSize: 12 }}>Expected harvest</Text>
                  <Text style={{ color: C.text, fontWeight: '800' }}>{nice(f.expectedHarvest)}</Text>
                  {!f.harvest && s.daysLeft >= 0 ? <Text style={{ color: C.leaf, fontWeight: '800' }}>{s.daysLeft} days to go</Text> : null}
                </View>
              </View>
              {f.harvest ? (
                <View style={{ backgroundColor: C.cream, borderRadius: 16, padding: 12, marginTop: 12 }}>
                  <Text style={{ fontWeight: '800', color: C.forest }}>Harvested {nice(f.harvest.date)}</Text>
                  <Text style={{ color: C.text }}>{f.harvest.kg.toLocaleString()} kg · about {f.harvest.sacks} sacks · {f.harvest.quality}</Text>
                  <Text style={{ color: C.text }}>Value: ₱{Math.round(f.harvest.kg * f.harvest.pricePerKg).toLocaleString()}</Text>
                  {f.expectedKg ? (
                    <Text style={{ color: C.earth, fontWeight: '700' }}>
                      Expected {f.expectedKg.toLocaleString()} kg → actual is {Math.round((f.harvest.kg / f.expectedKg) * 100)}% of expected
                    </Text>
                  ) : null}
                </View>
              ) : (
                <BigButton label="Record Harvest" icon="basket" kind="gold" style={{ marginTop: 14, marginBottom: 0 }}
                  onPress={() => router.push({ pathname: '/harvest', params: { id: f.id } } as any)} />
              )}
            </View>
          </View>
        );
      })}
    </Screen>
  );
}
