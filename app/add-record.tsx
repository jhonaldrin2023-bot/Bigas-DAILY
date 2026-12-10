import { useState } from 'react';
import { Alert } from '../src/alert';
import { router } from 'expo-router';
import { Screen, Header, Input, Chips, DateStepper, BigButton } from '../src/ui';
import { ACTIVITIES } from '../src/stages';
import { today } from '../src/dates';
import { load, save, uid, useStored } from '../src/storage';
import { DailyRecord, Field } from '../src/types';

export default function AddRecord() {
  const { data: fields } = useStored<Field[]>('fields', []);
  const [activity, setActivity] = useState('');
  const [date, setDate] = useState(today());
  const [fieldName, setFieldName] = useState('');
  const [materials, setMaterials] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  async function submit() {
    if (!activity) return Alert.alert('Kulang', 'Please choose the farm activity.');
    const records = await load<DailyRecord[]>('records', []);
    const r: DailyRecord = { id: uid(), activity, date, fieldId: fields.find((f) => f.name === fieldName)?.id, materials: materials.trim(), quantity: quantity.trim(), notes: notes.trim() };
    await save('records', [r, ...records]);
    Alert.alert('Saved!', 'Your daily record was saved.');
    router.back();
  }

  return (
    <Screen>
      <Header title="Daily Record" back />
      <Chips label="What did you do?" options={ACTIVITIES} value={activity} onChange={setActivity} />
      <DateStepper label="Date" value={date} onChange={setDate} />
      {fields.length > 0 && <Chips label="Which field? (optional)" options={fields.map((f) => f.name)} value={fieldName} onChange={setFieldName} />}
      <Input label="Materials used (optional)" value={materials} onChangeText={setMaterials} placeholder="e.g. Urea, binhi, gasolina" />
      <Input label="Quantity (optional)" value={quantity} onChangeText={setQuantity} placeholder="e.g. 3 sacks" />
      <Input label="Notes (optional)" value={notes} onChangeText={setNotes} multiline placeholder="Other things to remember" />
      <BigButton label="Save Record" icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
