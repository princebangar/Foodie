// Profile picture, or the first letter of the customer's name on a coloured circle when no photo is uploaded.
import React from 'react';
import { View } from 'react-native';
import { AppImage, Text } from '@/native/ui';

// Rich, readable colours for white text. One is picked from the whole name, so customers with the same
// first letter still get different colours, and one customer always keeps the same colour.
const PALETTE = [
  '#E23744', '#7C3AED', '#0284C7', '#16A34A', '#EA580C', '#DB2777',
  '#0D9488', '#4F46E5', '#C026D3', '#B45309', '#0891B2', '#65A30D',
];

export const initialOf = (name) => {
  const c = String(name || '').trim().match(/[A-Za-z0-9\u0900-\u097F]/);
  return c ? c[0].toUpperCase() : '';
};

const colourFor = (name) => {
  const key = String(name || '').trim().toLowerCase();
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

export default function UserAvatar({ profile, size = 36, style, fallback, textStyle }) {
  const photo = profile?.profileImage;
  const name = profile?.name || profile?.fullName;
  const letter = initialOf(name);
  if (photo || !letter) {
    return <AppImage src={photo || fallback} fallback={fallback} style={style || { width: size, height: size }} contentFit="cover" />;
  }
  const fontSize = Math.round(size * 0.45);
  // The circle fills its parent: no min size here, a min size larger than the parent pushed the letter off centre.
  return (
    <View style={[{ width: '100%', height: '100%', backgroundColor: colourFor(name), alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text
        style={[
          { color: '#fff', fontWeight: '800', fontSize, lineHeight: Math.round(fontSize * 1.25), textAlign: 'center', includeFontPadding: false, textAlignVertical: 'center' },
          textStyle,
        ]}
      >
        {letter}
      </Text>
    </View>
  );
}
