import { useState } from 'react';
import { Alert } from '../src/alert';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Input, Chips, BigButton } from '../src/ui';
import { PROVINCES } from '../src/weather';
import { save } from '../src/storage';
import { cloudConfigured, errText, pushBackup, signUp } from '../src/cloud';

export default function Register() {
  const { signedIn } = useLocalSearchParams<{ signedIn?: string }>();
  const needAccount = cloudConfigured && !signedIn;
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [barangay, setBarangay] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [province, setProvince] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (name.trim().length < 2) return Alert.alert('Kulang', 'Please enter your name.');
    if (!province) return Alert.alert('Kulang', 'Please choose your province. It is used for the weather forecast.');
    if (needAccount) {
      if (!email.includes('@')) return Alert.alert('Kulang', 'Please enter a valid email address.');
      if (password.length < 6) return Alert.alert('Kulang', 'Password must be at least 6 characters.');
      if (password !== confirm) return Alert.alert('Check password', 'The two passwords are not the same.');
    }
    setBusy(true);
    try {
      let needsConfirm = false;
      if (needAccount) { const r = await signUp(email.trim(), password); needsConfirm = !r.session; }
      await save('profile', { name: name.trim(), mobile: mobile.trim(), barangay: barangay.trim(), farmLocation: farmLocation.trim(), province });
      if (cloudConfigured && !needsConfirm) await pushBackup().catch(() => {});
      Alert.alert(needsConfirm ? 'Check your email' : 'Salamat!',
        needsConfirm ? 'We sent a confirmation link. Open it, then log in from the Profile tab to turn on cloud backup. You can use the app now.'
          : cloudConfigured ? 'Your account is ready and backup is on.' : 'Your profile is saved on this phone.');
      router.replace('/(tabs)' as any);
    } catch (e) { Alert.alert('Cannot create account', errText(e)); }
    setBusy(false);
  }

  return (
    <Screen>
      <Header title="Create your profile" back sub={cloudConfigured ? 'Your records will be backed up online' : 'Saved on this phone'} />
      <Input label="Full name" value={name} onChangeText={setName} placeholder="Juan Dela Cruz" />
      <Input label="Mobile number (optional)" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder="09XX XXX XXXX" />
      <Input label="Municipality / Barangay" value={barangay} onChangeText={setBarangay} placeholder="e.g. Cabanatuan, Brgy. Sangitan" />
      <Input label="Farm location" value={farmLocation} onChangeText={setFarmLocation} placeholder="e.g. Sitio Mabini" />
      <Chips label="Province (for weather)" options={PROVINCES.map((p) => p.name)} value={province} onChange={setProvince} />
      {needAccount && (<>
        <Input label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="juan@email.com" />
        <Input label="Password (at least 6 characters)" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
        <Input label="Type the password again" value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" />
      </>)}
      <BigButton label={busy ? 'Please wait...' : 'Save and Start'} icon="checkmark-circle" onPress={submit} />
    </Screen>
  );
}
