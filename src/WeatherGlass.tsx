import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from './theme';
import { useWeather } from './useWeather';
import { describe, tomorrowOf, verdict } from './weather';
import { parse } from './dates';

const glass = { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.28)', borderWidth: 1, borderRadius: 24 };

export function WeatherGlass({ province }: { province?: string }) {
  const { forecast, stale, loading } = useWeather(province);
  if (!forecast) {
    return (
      <View style={[glass, { padding: 18 }]}>
        <Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>Weather</Text>
        {loading ? <ActivityIndicator color={C.white} style={{ marginTop: 12 }} /> :
          <Text style={{ color: C.sage, marginTop: 8, fontSize: 15 }}>
            No internet and no saved forecast yet. Connect to the internet once to load the weather.
          </Text>}
      </View>
    );
  }
  const now = describe(forecast.current.code);
  const tmr = tomorrowOf(forecast);
  const v = verdict(tmr);
  const today = forecast.days[0];
  const Mini = ({ label, value }: { label: string; value: string }) => (
    <View style={{ flex: 1 }}>
      <Text style={{ color: C.sage, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: C.white, fontSize: 16, fontWeight: '800' }}>{value}</Text>
    </View>
  );
  return (
    <View style={[glass, { padding: 18 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name="location" size={16} color={C.gold} />
        <Text style={{ color: C.white, fontWeight: '700', marginLeft: 4 }}>{province}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 6 }}>
        <View>
          <Text style={{ color: C.white, fontSize: 56, fontWeight: '300' }}>{Math.round(forecast.current.temp)}°C</Text>
          <Text style={{ color: C.sage, fontSize: 16 }}>{now.label}</Text>
        </View>
        <Ionicons name={now.icon as any} size={72} color={C.gold} />
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        <Mini label="Humidity" value={`${forecast.current.humidity}%`} />
        <Mini label="Rain today" value={`${today?.rainChance ?? 0}%`} />
        <Mini label="Rain tomorrow" value={`${tmr?.rainChance ?? 0}%`} />
      </View>
      {v && (
        <View style={{ backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: 12, marginBottom: 12 }}>
          <Text style={{ color: v.color, fontSize: 18, fontWeight: '800' }}>{v.emoji} {v.title}</Text>
          <Text style={{ color: C.text, fontSize: 14, marginTop: 2 }}>{v.tip}</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {forecast.days.map((d) => (
          <View key={d.date} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: C.sage }}>{parse(d.date).toLocaleDateString('en-US', { weekday: 'short' })}</Text>
            <Ionicons name={describe(d.code).icon as any} size={22} color={C.white} style={{ marginVertical: 4 }} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: C.white }}>{Math.round(d.max)}°</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontSize: 11, color: C.sage, marginTop: 10 }}>
        {stale ? 'Offline: saved forecast from ' + new Date(forecast.updatedAt).toLocaleString() : 'Live forecast by Open-Meteo'}
      </Text>
    </View>
  );
}
