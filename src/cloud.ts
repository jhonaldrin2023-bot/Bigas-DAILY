import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { load } from './storage';

export const cloudConfigured = !!supabase;
export const DATA_KEYS = ['profile', 'fields', 'records', 'events', 'expenses'];

export async function currentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase!.auth.signUp({ email, password });
  if (error) throw error;
  return data; // data.session is null when Supabase requires email confirmation
}
export async function signIn(email: string, password: string) {
  const { error } = await supabase!.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function signOut() { await supabase?.auth.signOut(); }
export async function resetPassword(email: string) {
  const { error } = await supabase!.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

async function snapshot() {
  const out: Record<string, unknown> = {};
  for (const k of DATA_KEYS) out[k] = await load<unknown>(k, null);
  return out;
}

export async function pushBackup() {
  const u = await currentUser();
  if (!supabase || !u) throw new Error('Not logged in');
  const now = new Date().toISOString();
  const { error } = await supabase.from('backups').upsert({ user_id: u.id, data: await snapshot(), updated_at: now });
  if (error) throw error;
  await AsyncStorage.removeItem('dirty');
  await AsyncStorage.setItem('lastBackup', now);
}

export async function pullBackup(): Promise<Record<string, any> | null> {
  const u = await currentUser();
  if (!supabase || !u) throw new Error('Not logged in');
  const { data, error } = await supabase.from('backups').select('data').eq('user_id', u.id).maybeSingle();
  if (error) throw error;
  return (data?.data as Record<string, any>) ?? null;
}

export async function applyBackup(d: Record<string, any>) {
  for (const k of DATA_KEYS) {
    if (d[k] != null) await AsyncStorage.setItem(k, JSON.stringify(d[k]));
    else await AsyncStorage.removeItem(k);
  }
  await AsyncStorage.removeItem('dirty');
  await AsyncStorage.setItem('lastBackup', new Date().toISOString());
}

export async function deleteBackup() {
  const u = await currentUser();
  if (!supabase || !u) throw new Error('Not logged in');
  const { error } = await supabase.from('backups').delete().eq('user_id', u.id);
  if (error) throw error;
  await AsyncStorage.removeItem('lastBackup');
}

// Offline-friendly: changes are marked "dirty" on the phone and uploaded later when internet works.
export async function syncIfDirty() {
  if (!supabase) return;
  if ((await AsyncStorage.getItem('dirty')) !== '1') return;
  try { if (await currentUser()) await pushBackup(); } catch { /* try again next time */ }
}

export function errText(e: any) {
  const m = String(e?.message ?? e);
  if (/Invalid login/i.test(m)) return 'Wrong email or password.';
  if (/Email not confirmed/i.test(m)) return 'Please open the confirmation link we sent to your email, then log in.';
  if (/already registered/i.test(m)) return 'This email already has an account. Please log in.';
  if (/Password should/i.test(m)) return 'Password must be at least 6 characters.';
  if (/network|fetch/i.test(m)) return 'No internet connection. Please try again when you are online.';
  return m;
}
