import { useEffect, useState } from 'react';
import { Alert } from '../src/alert';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Input, Chips, DateStepper, BigButton } from '../src/ui';
import { CATEGORIES } from '../src/expenses';
import { today } from '../src/dates';
import { load, save, uid } from '../src/storage';
import { Expense } from '../src/types';

export default function AddExpense() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!id) return;
    load<Expense[]>('expenses', []).then((all) => {
      const e = all.find((x) => x.id === id);
      if (e) { setCategory(e.category); setAmount(String(e.amount)); setDate(e.date); setNote(e.note); }
    });
  }, [id]);

  async function submit() {
    const amt = parseFloat(amount.replace(',', '.'));
    if (!category) return Alert.alert('Kulang', 'Please choose what you paid for.');
    if (!amt || amt <= 0) return Alert.alert('Kulang', 'Please enter the amount in pesos.');
    const all = await load<Expense[]>('expenses', []);
    const rec: Expense = { id: id ?? uid(), category, amount: amt, date, note: note.trim() };
    await save('expenses', id ? all.map((x) => (x.id === id ? rec : x)) : [rec, ...all]);
    Alert.alert('Saved!', 'Your expense was saved.');
    router.back();
  }

  return (
    <Screen>
      <Header title={id ? 'Edit Expense' : 'Add Expense'} back />
      <Chips label="Paid for" options={Object.keys(CATEGORIES)} value={category} onChange={setCategory} />
      <Input label="Amount (₱)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="e.g. 1500" />
      <DateStepper label="Date" value={date} onChange={setDate} />
      <Input label="Note (optional)" value={note} onChangeText={setNote} placeholder="e.g. 3 sacks urea" />
      <BigButton label="Save Expense" icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
