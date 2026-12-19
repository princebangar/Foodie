// Profile picture, or the first letter of the customer's name on a coloured circle when no photo is uploaded.
import React from 'react';
import { View } from 'react-native';
import { AppImage, Text } from '@/native/ui';

const PALETTE = ['#E23744', '#7C3AED', '#0EA5E9', '#16A34A', '#F59E0B', '#DB2777', '#0D9488'];

export const initialOf = (name) => {
  const c = String(name || '').trim().match(/[A-Za-z0-9\u0900-\u097F]/);
  return c ? c[0].toUpperCase() : '';
};

export default function UserAvatar({ profile, size = 36, style, fallback, textStyle }) {
  const photo = profile?.profileImage;
  const letter = initialOf(profile?.name || profile?.fullName);
  if (photo || !letter) {
    return <AppImage src={photo || fallback} fallback={fallback} style={style || { width: size, height: size }} contentFit="cover" />;
  }
  const bg = PALETTE[letter.charCodeAt(0) % PALETTE.length];
  return (
    <View style={[{ width: '100%', height: '100%', minWidth: size, minHeight: size, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={[{ color: '#fff', fontWeight: '800', fontSize: Math.round(size * 0.45) }, textStyle]}>{letter}</Text>
    </View>
  );
}
