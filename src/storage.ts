import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export async function load<T>(key: string, fallback: T): Promise<T> {
  try { const v = await AsyncStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; }
  catch { return fallback; }
}
const DATA_KEYS = ['profile', 'fields', 'records', 'events', 'expenses'];
export async function save<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
  if (DATA_KEYS.includes(key)) await AsyncStorage.setItem('dirty', '1'); // waiting for cloud backup
}
export async function clearAll() { await AsyncStorage.clear(); }

// Loads data every time the screen comes into focus, so lists refresh after adding records.
export function useStored<T>(key: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      load<T>(key, fallback).then((v) => { if (alive) { setData(v); setLoaded(true); } });
      return () => { alive = false; };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key])
  );
  const update = useCallback(async (next: T) => { setData(next); await save(key, next); }, [key]);
  return { data, update, loaded };
}
