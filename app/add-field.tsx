import { useState } from 'react';
import { Alert } from '../src/alert';
import { router } from 'expo-router';
import { Screen, Header, Input, Chips, DateStepper, BigButton } from '../src/ui';
import { VARIETIES } from '../src/stages';
import { addDays, today } from '../src/dates';
import { load, save, uid } from '../src/storage';
import { Field } from '../src/types';
import { syncReminders } from '../src/notifications';

export default function AddField() {
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [variety, setVariety] = useState('NSIC Rc222');
  const [planting, setPlanting] = useState(today());
  const [expected, setExpected] = useState(addDays(today(), 110));
  const [expectedKg, setExpectedKg] = useState('');

  function changePlanting(v: string) { setPlanting(v); setExpected(addDays(v, 110)); }

  async function submit() {
    const ha = parseFloat(size.replace(',', '.'));
    if (name.trim().length < 2) return Alert.alert('Kulang', 'Please give the field a name.');
    if (!ha || ha <= 0) return Alert.alert('Kulang', 'Please enter the farm size in hectares, for example 1.5');
    if (expected <= planting) return Alert.alert('Check dates', 'Harvest date must be after the planting date.');
    const kg = parseFloat(expectedKg);
    const fields = await load<Field[]>('fields', []);
    const f: Field = { id: uid(), name: name.trim(), sizeHa: ha, variety, plantingDate: planting, expectedHarvest: expected, expectedKg: kg > 0 ? kg : undefined };
    await save('fields', [f, ...fields]);
    await syncReminders();
    Alert.alert('Saved!', `${f.name} was added.`);
    router.back();
  }

  return (
    <Screen>
      <Header title="Add Rice Field" back />
      <Input label="Field name" value={name} onChangeText={setName} placeholder="e.g. Palayan sa Bukid" />
      <Input label="Size (hectares)" value={size} onChangeText={setSize} keyboardType="decimal-pad" placeholder="e.g. 1.5" />
      <Chips label="Rice variety" options={VARIETIES} value={variety} onChange={setVariety} />
      <DateStepper label="Planting date" value={planting} onChange={changePlanting} />
      <DateStepper label="Expected harvest date (about 110 days, you can change it)" value={expected} onChange={setExpected} />
      <Input label="Estimated harvest in kg (optional)" value={expectedKg} onChangeText={setExpectedKg} keyboardType="numeric" placeholder="e.g. 6000" />
      <BigButton label="Save Field" icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
