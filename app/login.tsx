import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Alert } from '../src/alert';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Input, BigButton } from '../src/ui';
import { applyBackup, cloudConfigured, errText, pullBackup, pushBackup, signIn, signUp } from '../src/cloud';
import { load } from '../src/storage';
import { Profile } from '../src/types';
import { C } from '../src/theme';

export default function Login() {
  const { mode: startMode } = useLocalSearchParams<{ mode?: string }>();
  const [signup, setSignup] = useState(startMode === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cloudConfigured) {
    return (
      <Screen>
        <Header title="Login" back />
        <Text style={{ color: C.text, fontSize: 16 }}>
          Cloud backup is not set up yet. Open SETUP-STAGE4.md in your project and follow the Supabase steps, then restart the app.
        </Text>
      </Screen>
    );
  }

  async function submit() {
    if (!email.includes('@')) return Alert.alert('Kulang', 'Please enter your email address.');
    if (password.length < 6) return Alert.alert('Kulang', 'Password must be at least 6 characters.');
    setBusy(true);
    try {
      const local = await load<Profile | null>('profile', null);
      if (signup) {
        const r = await signUp(email.trim(), password);
        if (!r.session) {
          Alert.alert('Check your email', 'We sent a confirmation link. Open it, then come back and log in.');
          setSignup(false); setBusy(false); return;
        }
        if (local) { await pushBackup(); router.replace('/(tabs)' as any); }
        else router.replace({ pathname: '/register', params: { signedIn: '1' } } as any);
        setBusy(false); return;
      }
      await signIn(email.trim(), password);
      const cloud = await pullBackup();
      if (cloud && !local) {
        await applyBackup(cloud);
        Alert.alert('Welcome back!', 'Your farm records were restored.');
        router.replace('/(tabs)' as any);
      } else if (cloud && local) {
        Alert.alert('Backup found', 'Which records do you want to keep?', [
          { text: 'Use cloud backup', onPress: async () => { await applyBackup(cloud); router.replace('/(tabs)' as any); } },
          { text: 'Keep this phone', onPress: async () => { await pushBackup(); router.replace('/(tabs)' as any); } },
        ]);
      } else if (local) { await pushBackup(); router.replace('/(tabs)' as any); }
      else router.replace({ pathname: '/register', params: { signedIn: '1' } } as any);
    } catch (e) {
      Alert.alert(signup ? 'Cannot create account' : 'Cannot log in', errText(e));
    }
    setBusy(false);
  }

  return (
    <Screen>
      <Header title={signup ? 'Create account' : 'Login'} back sub="Back up your farm records safely online" />
      <Input label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="juan@email.com" />
      <Input label="Password (at least 6 characters)" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
      <BigButton label={busy ? 'Please wait...' : signup ? 'Create Account' : 'Log In'} icon="log-in" onPress={submit} />
      <BigButton label={signup ? 'I already have an account' : 'Create a new account'} kind="light" onPress={() => setSignup(!signup)} />
      {!signup && (
        <Pressable onPress={() => router.push('/forgot' as any)} style={{ padding: 12, alignItems: 'center' }}>
          <Text style={{ color: C.forest, fontWeight: '800', fontSize: 16 }}>Forgot password?</Text>
        </Pressable>
      )}
    </Screen>
  );
}
