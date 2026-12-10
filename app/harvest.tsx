import { useState } from 'react';
import { Text } from 'react-native';
import { Alert } from '../src/alert';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Input, Chips, DateStepper, BigButton, Card } from '../src/ui';
import { today } from '../src/dates';
import { load, save } from '../src/storage';
import { Field } from '../src/types';
import { syncReminders } from '../src/notifications';
import { C } from '../src/theme';

export default function HarvestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [date, setDate] = useState(today());
  const [kg, setKg] = useState('');
  const [price, setPrice] = useState('');
  const [quality, setQuality] = useState('Good');
  const k = parseFloat(kg) || 0;
  const p = parseFloat(price) || 0;
  const sacks = Math.round((k / 50) * 10) / 10; // 1 sack of palay is about 50 kg

  async function submit() {
    if (k <= 0) return Alert.alert('Kulang', 'Please enter the total kilograms harvested.');
    const fields = await load<Field[]>('fields', []);
    await save('fields', fields.map((f) => (f.id === id ? { ...f, harvest: { date, kg: k, sacks, pricePerKg: p, quality } } : f)));
    await syncReminders();
    Alert.alert('Saved!', 'Harvest recorded. Congratulations sa inyong ani! 🌾');
    router.back();
  }

  return (
    <Screen>
      <Header title="Record Harvest" back />
      <DateStepper label="Harvest date" value={date} onChange={setDate} />
      <Input label="Total kilograms harvested" value={kg} onChangeText={setKg} keyboardType="numeric" placeholder="e.g. 5800" />
      <Input label="Selling price per kg (₱)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="e.g. 19" />
      <Chips label="Harvest quality" options={['Good', 'Fair', 'Poor']} value={quality} onChange={setQuality} />
      <Card>
        <Text style={{ color: C.text, fontSize: 16 }}>About <Text style={{ fontWeight: '800' }}>{sacks}</Text> sacks (50 kg each)</Text>
        <Text style={{ color: C.forest, fontSize: 20, fontWeight: '900', marginTop: 4 }}>Total value: ₱{Math.round(k * p).toLocaleString()}</Text>
      </Card>
      <BigButton label="Save Harvest" icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
