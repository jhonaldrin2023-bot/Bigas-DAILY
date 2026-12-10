import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './ui';
import { C } from './theme';
import { useWeather } from './useWeather';
import { describe, tomorrowOf, verdict } from './weather';
import { parse } from './dates';

export function WeatherCard({ province }: { province?: string }) {
  const { forecast, stale, loading } = useWeather(province);
  if (!forecast) {
    return (
      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.forest }}>Weather</Text>
        {loading ? <ActivityIndicator color={C.forest} style={{ marginTop: 12 }} /> :
          <Text style={{ color: C.muted, marginTop: 8, fontSize: 15 }}>
            No internet and no saved forecast yet. Connect to the internet once to load the weather.
          </Text>}
      </Card>
    );
  }
  const v = verdict(tomorrowOf(forecast));
  const now = describe(forecast.current.code);
  return (
    <Card>
      {v && (
        <View style={{ backgroundColor: v.color, borderRadius: 16, padding: 14, marginBottom: 12 }}>
          <Text style={{ color: C.white, fontSize: 21, fontWeight: '800' }}>{v.emoji} {v.title}</Text>
          <Text style={{ color: C.white, fontSize: 15, marginTop: 4 }}>{v.tip}</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <Ionicons name={now.icon as any} size={36} color={C.gold} />
        <View style={{ marginLeft: 10 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: C.forest }}>{Math.round(forecast.current.temp)}°C · {now.label}</Text>
          <Text style={{ color: C.muted }}>{province} · Humidity {forecast.current.humidity}%</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {forecast.days.map((d) => {
          const w = describe(d.code);
          return (
            <View key={d.date} style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: C.muted }}>
                {parse(d.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </Text>
              <Ionicons name={w.icon as any} size={24} color={C.earth} style={{ marginVertical: 4 }} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: C.forest }}>{Math.round(d.max)}°</Text>
              <Text style={{ fontSize: 12, color: '#4F6F8F' }}>💧{d.rainChance}%</Text>
            </View>
          );
        })}
      </View>
      <Text style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>
        {stale ? 'Offline: showing saved forecast from ' + new Date(forecast.updatedAt).toLocaleString() : 'Live forecast by Open-Meteo'}
      </Text>
    </Card>
  );
}
