// Cart: "Tip your delivery partner" and the Feeding India donation. Texts, amounts and on/off come from
// Admin > User App Settings; the server adds both to the bill again and ignores what is switched off.
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { HandHeart, Bike } from 'lucide-react-native';
import { Text, TextInput } from '@/native/ui';
import { colors, makeStyles, sp, useTheme } from '@/theme';

const MAX = 500;

function AmountCard({ icon: Icon, tint, title, description, amounts, value, onPick, custom }) {
  const s = useStyles();
  const t = useTheme();
  const [other, setOther] = useState(false);
  const list = (amounts || []).map(Number).filter((n) => n > 0 && n <= MAX);
  return (
    <View style={s.card}>
      <View style={s.head}>
        <View style={[s.icon, { backgroundColor: `${tint}1A` }]}>
          <Icon size={20} color={tint} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.title}>{title}</Text>
          {!!description && <Text style={s.desc}>{description}</Text>}
        </View>
      </View>
      <View style={s.row}>
        {list.map((n) => {
          const active = !other && value === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                setOther(false);
                onPick(active ? 0 : n);
              }}
              style={[s.chip, active && { borderColor: tint, backgroundColor: `${tint}14` }]}
            >
              <Text style={[s.chipText, active && { color: tint }]}>{`₹${n}`}</Text>
            </Pressable>
          );
        })}
        {custom && (
          <Pressable
            onPress={() => {
              setOther((v) => !v);
              onPick(0);
            }}
            style={[s.chip, other && { borderColor: tint, backgroundColor: `${tint}14` }]}
          >
            <Text style={[s.chipText, other && { color: tint }]}>Other</Text>
          </Pressable>
        )}
      </View>
      {other && (
        <TextInput
          autoFocus
          value={value ? String(value) : ''}
          onChangeText={(v) => onPick(Math.min(MAX, Number(String(v).replace(/\D/g, '')) || 0))}
          keyboardType="number-pad"
          placeholder={`Enter amount (up to ₹${MAX})`}
          placeholderTextColor={t.dark ? colors.gray[500] : colors.gray[400]}
          style={s.input}
        />
      )}
    </View>
  );
}

export default function CartExtras({ cms, isDelivery, tip, setTip, donation, setDonation }) {
  const tipping = cms?.tipping;
  const feeding = cms?.feedingIndia;
  return (
    <>
      {isDelivery && tipping && tipping.enabled !== false && (
        <AmountCard icon={Bike} tint="#DC2626" title={tipping.title} description={tipping.description} amounts={tipping.amounts} value={tip} onPick={setTip} custom />
      )}
      {feeding && feeding.enabled !== false && (
        <AmountCard icon={HandHeart} tint="#EA580C" title={feeding.title} description={feeding.description} amounts={feeding.amounts} value={donation} onPick={setDonation} />
      )}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.dark ? '#1a1a1a' : colors.white,
    borderRadius: 16,
    padding: sp(4),
    borderWidth: 1,
    borderColor: t.dark ? colors.gray[800] : colors.gray[100],
  },
  head: { flexDirection: 'row', gap: sp(3), alignItems: 'flex-start' },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: t.dark ? colors.white : colors.gray[900] },
  desc: { fontSize: 12, lineHeight: 17, marginTop: 2, color: t.dark ? colors.gray[400] : colors.gray[500] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: sp(2), marginTop: sp(3) },
  chip: { borderWidth: 1, borderColor: t.dark ? colors.gray[700] : colors.gray[200], borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  chipText: { fontSize: 13, fontWeight: '700', color: t.dark ? colors.gray[200] : colors.gray[700] },
  input: {
    marginTop: sp(3),
    borderWidth: 1,
    borderColor: t.dark ? colors.gray[700] : colors.gray[200],
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 15,
    color: t.dark ? colors.white : colors.gray[900],
  },
}));
