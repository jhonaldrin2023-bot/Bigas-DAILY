import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

export function Ring({ value, size = 64, stroke = 8, color = '#78A66A', track = 'rgba(255,255,255,0.3)', label, textColor = '#fff' }:
  { value: number; size?: number; stroke?: number; color?: string; track?: string; label?: string; textColor?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * v} ${c}`} rotation={-90} origin={`${size / 2}, ${size / 2}`} />
      </Svg>
      <Text style={{ color: textColor, fontWeight: '900', fontSize: size / 4.2 }}>{label ?? Math.round(v * 100) + '%'}</Text>
    </View>
  );
}
