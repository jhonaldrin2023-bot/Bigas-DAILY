import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from 'expo-router';

// White status-bar icons while a dark-green screen is showing.
export function LightStatusBar() {
  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  return focused ? <StatusBar style="light" /> : null;
}
