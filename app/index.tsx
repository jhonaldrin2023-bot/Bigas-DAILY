import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { load } from '../src/storage';
import { Profile } from '../src/types';
import { C } from '../src/theme';

export default function Index() {
  const [target, setTarget] = useState<string | null>(null);
  useEffect(() => { load<Profile | null>('profile', null).then((p) => setTarget(p ? '/(tabs)' : '/welcome')); }, []);
  if (!target) return <View style={{ flex: 1, backgroundColor: C.cream, justifyContent: 'center' }}><ActivityIndicator size="large" color={C.forest} /></View>;
  return <Redirect href={target as any} />;
}
