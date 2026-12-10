import { addDays, today } from './dates';

export const PROVINCES = [
  { name: 'Nueva Ecija', lat: 15.58, lon: 121.0 }, { name: 'Pangasinan', lat: 15.9, lon: 120.35 },
  { name: 'Isabela', lat: 16.97, lon: 121.81 }, { name: 'Tarlac', lat: 15.48, lon: 120.6 },
  { name: 'Pampanga', lat: 15.07, lon: 120.66 }, { name: 'Bulacan', lat: 14.85, lon: 120.81 },
  { name: 'Laguna', lat: 14.17, lon: 121.33 }, { name: 'Camarines Sur', lat: 13.52, lon: 123.35 },
  { name: 'Iloilo', lat: 10.72, lon: 122.56 }, { name: 'Negros Occidental', lat: 10.4, lon: 122.9 },
  { name: 'Leyte', lat: 10.9, lon: 124.9 }, { name: 'Cotabato', lat: 7.2, lon: 124.25 },
  { name: 'Bukidnon', lat: 8.15, lon: 125.1 }, { name: 'Agusan del Sur', lat: 8.5, lon: 125.9 },
];

export type Day = { date: string; code: number; max: number; min: number; rainChance: number; rainMm: number };
export type Forecast = { updatedAt: string; current: { temp: number; humidity: number; code: number }; days: Day[] };

// Real forecast from Open-Meteo (free, no API key needed).
export async function fetchForecast(lat: number, lon: number): Promise<Forecast> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum` +
    `&timezone=Asia%2FManila&forecast_days=5`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('weather request failed');
  const j = await r.json();
  const d = j.daily;
  return {
    updatedAt: new Date().toISOString(),
    current: { temp: j.current.temperature_2m, humidity: j.current.relative_humidity_2m, code: j.current.weather_code },
    days: d.time.map((t: string, i: number) => ({
      date: t, code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i],
      rainChance: d.precipitation_probability_max[i] ?? 0, rainMm: d.precipitation_sum[i] ?? 0,
    })),
  };
}

export function describe(code: number): { label: string; icon: string } {
  if (code === 0) return { label: 'Sunny', icon: 'sunny' };
  if (code <= 2) return { label: 'Partly cloudy', icon: 'partly-sunny' };
  if (code === 3 || code === 45 || code === 48) return { label: 'Cloudy', icon: 'cloud' };
  if (code >= 95) return { label: 'Thunderstorm', icon: 'thunderstorm' };
  if (code >= 51) return { label: 'Rainy', icon: 'rainy' };
  return { label: 'Cloudy', icon: 'cloud' };
}

export function tomorrowOf(f: Forecast): Day | undefined {
  return f.days.find((d) => d.date === addDays(today(), 1)) ?? f.days[1];
}

export function verdict(d?: Day) {
  if (!d) return null;
  if (d.rainChance >= 50)
    return { emoji: '🌧️', title: 'Rain likely tomorrow', color: '#4F6F8F',
      tip: 'Do not dry palay in the open. Keep harvested palay covered and indoors. Husking is better on a sunny day.' };
  if (d.rainChance >= 30)
    return { emoji: '⛅', title: 'Maybe rain tomorrow', color: '#B98A1E',
      tip: 'Dry palay in the morning and watch the sky. Keep tarps ready to cover it fast.' };
  return { emoji: '☀️', title: 'Sunny tomorrow', color: C_GREEN,
    tip: 'Good weather for drying and husking. Spread your palay early in the morning.' };
}
const C_GREEN = '#285943';
