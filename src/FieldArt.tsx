import React from 'react';
import { View, ViewStyle, ImageBackground, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const GREENS = ['#2F6B45', '#3E7F4F', '#5B9A55', '#78A66A', '#4C8A4E', '#8DB66A'];
const GOLDS = ['#D9AC45', '#C99A38', '#E2BE6A'];

// Aerial rice-terrace look drawn with shapes, so it works with no photo files.
// To use a real photo instead, pass: source={require('../assets/images/yourphoto.jpg')}
export function FieldArt({ seed = 'a', height = 140, ripe = false, radius = 0, source, style, children }:
  { seed?: string; height?: number; ripe?: boolean; radius?: number; source?: ImageSourcePropType; style?: ViewStyle; children?: React.ReactNode }) {
  const n = [...seed].reduce((s, c) => s + c.charCodeAt(0), 0);
  const bands = Array.from({ length: 8 }, (_, i) => ({
    top: -30 + i * (height / 5.5),
    color: ripe && i % 3 === 1 ? GOLDS[(n + i) % GOLDS.length] : GREENS[(n + i * 2) % GREENS.length],
    rot: ((n + i) % 2 ? -1 : 1) * (5 + ((n * (i + 1)) % 9)),
  }));
  const overlay = (
    <LinearGradient colors={['rgba(15,40,28,0.05)', 'rgba(15,40,28,0.65)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
  );
  return (
    <View style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: '#2F6B45' }, style]}>
      {source ? <ImageBackground source={source} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> :
        bands.map((b, i) => (
          <View key={i} style={{ position: 'absolute', left: -50, right: -50, top: b.top, height: height / 3.6, borderRadius: 60,
            backgroundColor: b.color, opacity: 0.92, transform: [{ rotate: `${b.rot}deg` }] }} />
        ))}
      {overlay}
      {children}
    </View>
  );
}
