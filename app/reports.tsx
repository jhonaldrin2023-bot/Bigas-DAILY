import { useState } from 'react';
import { View, Text } from 'react-native';
import { Alert } from '../src/alert';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Screen, Header, Card, BigButton, Empty } from '../src/ui';
import { useStored } from '../src/storage';
import { Expense, Field, Profile } from '../src/types';
import { lastMonths, peso, total } from '../src/expenses';
import { nice } from '../src/dates';
import { C } from '../src/theme';
import { Ring } from '../src/Ring';

export default function Reports() {
  const { data: expenses } = useStored<Expense[]>('expenses', []);
  const { data: fields } = useStored<Field[]>('fields', []);
  const { data: profile } = useStored<Profile | null>('profile', null);
  const [busy, setBusy] = useState(false);

  const harvested = fields.filter((f) => f.harvest);
  const totalExp = total(expenses);
  const totalKg = harvested.reduce((s, f) => s + f.harvest!.kg, 0);
  const income = harvested.reduce((s, f) => s + f.harvest!.kg * f.harvest!.pricePerKg, 0);
  const net = income - totalExp;
  const haHarvested = harvested.reduce((s, f) => s + f.sizeHa, 0);
  const avgPerHa = haHarvested > 0 ? totalKg / haHarvested : 0;
  const months = lastMonths(6).map((m) => ({ ...m, v: total(expenses.filter((e) => e.date.slice(0, 7) === m.key)) }));
  const maxM = Math.max(1, ...months.map((m) => m.v));

  async function exportPdf() {
    setBusy(true);
    try {
      const rows = harvested.map((f) => `<tr><td>${f.name}</td><td>${f.variety}</td><td>${nice(f.harvest!.date)}</td><td>${f.harvest!.kg.toLocaleString()} kg</td><td>${peso(f.harvest!.kg * f.harvest!.pricePerKg)}</td></tr>`).join('');
      const mrows = months.map((m) => `<tr><td>${m.label}</td><td>${peso(m.v)}</td></tr>`).join('');
      const html = `<html><body style="font-family:sans-serif;padding:24px;color:#1F2D24">
        <h1 style="color:#285943">Rice Farmers Track Bigas Daily</h1>
        <p>${profile?.name ?? ''} · ${profile?.barangay ?? ''} · ${nice(new Date().toISOString().slice(0, 10))}</p>
        <h2>Summary</h2>
        <p>Total expenses: <b>${peso(totalExp)}</b><br/>Total harvest: <b>${totalKg.toLocaleString()} kg</b><br/>
        Average: <b>${Math.round(avgPerHa).toLocaleString()} kg per hectare</b><br/>Estimated income: <b>${peso(income)}</b><br/>Net profit: <b>${peso(net)}</b></p>
        <h2>Harvest history</h2><table border="1" cellpadding="6" style="border-collapse:collapse"><tr><th>Field</th><th>Variety</th><th>Date</th><th>Harvest</th><th>Value</th></tr>${rows}</table>
        <h2>Monthly expenses</h2><table border="1" cellpadding="6" style="border-collapse:collapse">${mrows}</table></body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
      else Alert.alert('PDF saved', uri);
    } catch {
      Alert.alert('Sorry', 'The PDF could not be made. Please try again.');
    }
    setBusy(false);
  }

  const Row = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={{ color: C.text, fontSize: 16 }}>{label}</Text>
      <Text style={{ color: bold ? (net >= 0 ? C.forest : C.danger) : C.text, fontWeight: '800', fontSize: 16 }}>{value}</Text>
    </View>
  );

  return (
    <Screen>
      <Header title="Reports" back sub="Kita, gastos, at ani" />
      <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ring value={income > 0 ? totalExp / income : 0} size={92} stroke={10} color={C.gold} track={C.sage} textColor={C.forest}
          label={income > 0 ? Math.round(Math.min(1, totalExp / income) * 100) + '%' : '-'} />
        <View style={{ marginLeft: 16, flex: 1 }}>
          <Text style={{ color: C.muted }}>Net profit</Text>
          <Text style={{ fontSize: 28, fontWeight: '900', color: net >= 0 ? C.forest : C.danger }}>{peso(net)}</Text>
          <Text style={{ color: C.muted, fontSize: 13 }}>Ring: share of your income spent on farming</Text>
        </View>
      </Card>
      <Card>
        <Row label="Total expenses" value={peso(totalExp)} />
        <Row label="Total harvest" value={`${totalKg.toLocaleString()} kg`} />
        <Row label="Average per hectare" value={`${Math.round(avgPerHa).toLocaleString()} kg`} />
        <Row label="Estimated income" value={peso(income)} />
        <Row label="Net profit" value={peso(net)} bold />
        {harvested.length === 0 && <Text style={{ color: C.muted, marginTop: 6 }}>Record a harvest to see income and profit.</Text>}
      </Card>

      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.forest, marginBottom: 10 }}>Monthly expenses</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 150 }}>
          {months.map((m) => (
            <View key={m.key} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
              <Text style={{ fontSize: 10, color: C.muted }}>{m.v ? peso(m.v) : ''}</Text>
              <View style={{ width: '60%', height: Math.max(4, (m.v / maxM) * 110), backgroundColor: C.gold, borderRadius: 8, marginVertical: 3 }} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: C.text }}>{m.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, marginBottom: 8 }}>Harvest history</Text>
      {harvested.length === 0 ? <Empty text="No harvest recorded yet." /> : harvested.map((f) => (
        <Card key={f.id}>
          <Text style={{ fontWeight: '800', color: C.forest, fontSize: 17 }}>🌾 {f.name} · {f.variety}</Text>
          <Text style={{ color: C.text }}>{nice(f.harvest!.date)} · {f.harvest!.kg.toLocaleString()} kg · {peso(f.harvest!.kg * f.harvest!.pricePerKg)}</Text>
        </Card>
      ))}
      <BigButton label={busy ? 'Making PDF...' : 'Export Report as PDF'} icon="document-text" kind="gold" onPress={exportPdf} />
    </Screen>
  );
}
