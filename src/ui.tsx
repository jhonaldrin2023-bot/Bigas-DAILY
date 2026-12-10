import React from 'react';
import { View, Text, TextInput, Pressable, ScrollView, TextInputProps, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C } from './theme';
import { addDays, nice, today } from './dates';

export function Screen({ children, bg = C.cream, pad = 48 }: { children: React.ReactNode; bg?: string; pad?: number }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: pad }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Header({ title, back = false, sub }: { title: string; back?: boolean; sub?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {back && (
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color={C.forest} />
          <Text style={{ color: C.forest, fontWeight: '700', fontSize: 16, marginLeft: 6 }}>Back</Text>
        </Pressable>
      )}
      <Text style={{ fontSize: 28, fontWeight: '800', color: C.forest }}>{title}</Text>
      {sub ? <Text style={{ fontSize: 15, color: C.muted, marginTop: 2 }}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[{ backgroundColor: C.white, borderRadius: 22, padding: 16, marginBottom: 14,
      shadowColor: '#285943', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }, style]}>
      {children}
    </View>
  );
}

export function BigButton({ label, onPress, icon, kind = 'primary', style }:
  { label: string; onPress: () => void; icon?: string; kind?: 'primary' | 'gold' | 'light' | 'danger'; style?: ViewStyle }) {
  const bg = { primary: C.forest, gold: C.gold, light: C.sage, danger: C.danger }[kind];
  const fg = kind === 'light' ? C.forest : kind === 'gold' ? C.text : C.white;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ minHeight: 56, borderRadius: 18, backgroundColor: bg,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginBottom: 10,
      opacity: pressed ? 0.8 : 1 }, style]}>
      {icon ? <Ionicons name={icon as any} size={22} color={fg} style={{ marginRight: 8 }} /> : null}
      <Text style={{ color: fg, fontSize: 17, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
}

export function Input({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 6 }}>{label}</Text>
      <TextInput placeholderTextColor="#9AA79F" {...props}
        style={[{ backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5, borderColor: C.sage, paddingHorizontal: 14,
          minHeight: 54, fontSize: 17, color: C.text }, props.multiline ? { minHeight: 90, textAlignVertical: 'top', paddingTop: 12 } : null]} />
    </View>
  );
}

export function Chips({ label, options, value, onChange }:
  { label?: string; options: string[]; value?: string; onChange: (v: string) => void }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={{ fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 8 }}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map((o) => {
          const on = o === value;
          return (
            <Pressable key={o} onPress={() => onChange(o)} style={{ paddingVertical: 11, paddingHorizontal: 15, borderRadius: 999,
              backgroundColor: on ? C.forest : C.white, borderWidth: 1.5, borderColor: on ? C.forest : C.sage, marginRight: 8, marginBottom: 8 }}>
              <Text style={{ color: on ? C.white : C.forest, fontWeight: '700', fontSize: 15 }}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// No typing needed: farmers tap to move the date.
export function DateStepper({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const Btn = ({ t, n }: { t: string; n: number }) => (
    <Pressable onPress={() => onChange(addDays(value, n))} style={{ flex: 1, minHeight: 46, borderRadius: 12, backgroundColor: C.sage,
      alignItems: 'center', justifyContent: 'center', marginHorizontal: 3 }}>
      <Text style={{ color: C.forest, fontWeight: '800' }}>{t}</Text>
    </Pressable>
  );
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 6 }}>{label}</Text>
      <View style={{ backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5, borderColor: C.sage, padding: 10 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.forest, textAlign: 'center', marginBottom: 8 }}>{nice(value)}</Text>
        <View style={{ flexDirection: 'row' }}>
          <Btn t="-7" n={-7} /><Btn t="-1" n={-1} />
          <Pressable onPress={() => onChange(today())} style={{ flex: 1.4, minHeight: 46, borderRadius: 12, backgroundColor: C.gold,
            alignItems: 'center', justifyContent: 'center', marginHorizontal: 3 }}>
            <Text style={{ fontWeight: '800', color: C.text }}>Today</Text>
          </Pressable>
          <Btn t="+1" n={1} /><Btn t="+7" n={7} />
        </View>
      </View>
    </View>
  );
}

export function Progress({ value, color = C.leaf }: { value: number; color?: string }) {
  return (
    <View style={{ height: 12, borderRadius: 6, backgroundColor: C.sage, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(value * 100)}%`, height: '100%', backgroundColor: color, borderRadius: 6 }} />
    </View>
  );
}

export function Empty({ emoji = '🌾', text }: { emoji?: string; text: string }) {
  return (
    <View style={{ alignItems: 'center', padding: 28 }}>
      <Text style={{ fontSize: 54 }}>{emoji}</Text>
      <Text style={{ fontSize: 16, color: C.muted, textAlign: 'center', marginTop: 8 }}>{text}</Text>
    </View>
  );
}
