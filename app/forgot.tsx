import { useState } from 'react';
import { Text } from 'react-native';
import { Alert } from '../src/alert';
import { router } from 'expo-router';
import { Screen, Header, Input, BigButton } from '../src/ui';
import { cloudConfigured, errText, resetPassword } from '../src/cloud';
import { C } from '../src/theme';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!cloudConfigured) return Alert.alert('Not set up', 'Cloud backup is not configured yet.');
    if (!email.includes('@')) return Alert.alert('Kulang', 'Please enter your email address.');
    setBusy(true);
    try {
      await resetPassword(email.trim());
      Alert.alert('Email sent', 'If this email has an account, a password reset link was sent. Check your inbox and spam folder.');
      router.back();
    } catch (e) { Alert.alert('Sorry', errText(e)); }
    setBusy(false);
  }

  return (
    <Screen>
      <Header title="Forgot password" back />
      <Text style={{ color: C.text, fontSize: 16, marginBottom: 14 }}>Enter the email you used to create your account. We will send a reset link.</Text>
      <Input label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <BigButton label={busy ? 'Sending...' : 'Send Reset Link'} icon="mail" onPress={submit} />
    </Screen>
  );
}
