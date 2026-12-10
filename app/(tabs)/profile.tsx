import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Alert } from '../../src/alert';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen, Header, Card, Chips, BigButton } from '../../src/ui';
import { Farmer } from '../../src/Farmer';
import { clearAll, useStored } from '../../src/storage';
import { Profile } from '../../src/types';
import { PROVINCES } from '../../src/weather';
import { applyBackup, cloudConfigured, currentUser, deleteBackup, errText, pullBackup, pushBackup, signOut } from '../../src/cloud';
import { C } from '../../src/theme';

export default function ProfileScreen() {
  const { data: p, update } = useStored<Profile | null>('profile', null);
  const [email, setEmail] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const u = await currentUser();
    setEmail(u?.email ?? null);
    setLast(await AsyncStorage.getItem('lastBackup'));
    setDirty((await AsyncStorage.getItem('dirty')) === '1');
  }, []);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } catch (e) { Alert.alert('Sorry', errText(e)); }
    await refresh(); setBusy(false);
  }
  const backupNow = () => run(async () => { await pushBackup(); Alert.alert('Done!', 'Your records are backed up.'); });
  const restore = () => run(async () => {
    const d = await pullBackup();
    if (!d) return Alert.alert('No backup', 'No backup was found for this account yet.');
    Alert.alert('Restore backup?', 'This replaces the records on this phone with your online backup.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Restore', style: 'destructive', onPress: async () => { await applyBackup(d); router.replace('/(tabs)' as any); } },
    ]);
  });
  const logout = () => run(async () => { await signOut(); });
  const removeCloud = () => Alert.alert('Delete online backup?', 'Your phone records stay. Only the online copy is deleted.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => run(async () => { await deleteBackup(); }) },
  ]);
  const reset = () => Alert.alert('Delete all data on this phone?', 'This removes your profile, fields, records and calendar from this phone and logs you out. An online backup is not deleted.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete everything', style: 'destructive', onPress: async () => { await signOut(); await clearAll(); router.replace('/welcome' as any); } },
  ]);

  return (
    <Screen pad={110}>
      <Header title="Profile" sub="Your account and backup" />
      {p && (
        <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Farmer size={84} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: C.forest }}>{p.name}</Text>
            {p.mobile ? <Text style={{ color: C.text, marginTop: 4 }}>📱 {p.mobile}</Text> : null}
            {p.barangay ? <Text style={{ color: C.text }}>📍 {p.barangay}</Text> : null}
            {p.farmLocation ? <Text style={{ color: C.text }}>🌾 {p.farmLocation}</Text> : null}
          </View>
        </Card>
      )}

      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.forest, marginBottom: 6 }}>☁️ Cloud backup</Text>
        {!cloudConfigured ? (
          <Text style={{ color: C.muted }}>Not set up yet. Your records are saved on this phone only. See SETUP-STAGE4.md to turn on online backup.</Text>
        ) : email ? (
          <>
            <Text style={{ color: C.text }}>Logged in as <Text style={{ fontWeight: '800' }}>{email}</Text></Text>
            <Text style={{ color: dirty ? C.earth : C.leaf, fontWeight: '700', marginVertical: 6 }}>
              {dirty ? 'Waiting to back up (it will upload when you have internet)' : last ? 'Backed up ' + new Date(last).toLocaleString() : 'Not backed up yet'}
            </Text>
            <BigButton label={busy ? 'Please wait...' : 'Back up now'} icon="cloud-upload" onPress={backupNow} />
            <BigButton label="Restore from backup" icon="cloud-download" kind="light" onPress={restore} />
            <BigButton label="Log out" icon="log-out" kind="light" onPress={logout} />
            <BigButton label="Delete online backup" icon="trash" kind="danger" onPress={removeCloud} style={{ marginBottom: 0 }} />
          </>
        ) : (
          <>
            <Text style={{ color: C.muted, marginBottom: 10 }}>Log in to keep your records safe if you lose or change your phone.</Text>
            <BigButton label="Log in" icon="log-in" onPress={() => router.push('/login' as any)} />
            <BigButton label="Create account" icon="person-add" kind="light" onPress={() => router.push({ pathname: '/login', params: { mode: 'signup' } } as any)} style={{ marginBottom: 0 }} />
          </>
        )}
      </Card>

      {p && <Chips label="Province for weather" options={PROVINCES.map((x) => x.name)} value={p.province} onChange={(v) => update({ ...p, province: v })} />}
      <BigButton label="Delete all data on this phone" icon="trash" kind="danger" onPress={reset} />
    </Screen>
  );
}
