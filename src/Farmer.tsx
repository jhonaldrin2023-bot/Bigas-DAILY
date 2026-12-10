import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

// Friendly Filipino farmer with a salakot (traditional hat), holding palay.
export function Farmer({ size = 140 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 200 220">
      <Path d="M140 196 L150 124 M149 196 L162 128 M158 196 L172 136" stroke="#C99A38" strokeWidth="4" strokeLinecap="round" />
      <Ellipse cx="150" cy="120" rx="5" ry="9" fill="#D9AC45" />
      <Ellipse cx="162" cy="124" rx="5" ry="9" fill="#D9AC45" />
      <Ellipse cx="172" cy="132" rx="5" ry="9" fill="#D9AC45" />
      <Rect x="56" y="130" width="88" height="86" rx="32" fill="#78A66A" />
      <Rect x="84" y="122" width="32" height="24" rx="10" fill="#E0A87A" />
      <Circle cx="100" cy="98" r="32" fill="#E9B88A" />
      <Circle cx="89" cy="100" r="3.2" fill="#3B2A1D" />
      <Circle cx="111" cy="100" r="3.2" fill="#3B2A1D" />
      <Path d="M88 112 Q100 123 112 112" stroke="#3B2A1D" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Circle cx="148" cy="194" r="10" fill="#E9B88A" />
      <Path d="M20 88 Q100 -8 180 88 Q100 74 20 88 Z" fill="#D9AC45" />
      <Path d="M100 20 L100 80 M64 40 Q70 64 78 80 M136 40 Q130 64 122 80" stroke="#B98A1E" strokeWidth="3" fill="none" />
    </Svg>
  );
}
