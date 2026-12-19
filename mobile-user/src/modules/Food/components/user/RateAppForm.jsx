// Stars + comment for the Foodie app itself. Used by Profile > Send feedback and by the popup after an order is rated.
// Saved for admin (Customer Report > Feedback Experience). The Google review link is offered to everybody, whatever
// they rated: Google does not allow asking only happy customers.
import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { toast } from '@/lib/toast';
import { Text, TextInput } from '@/native/ui';
import { colors, makeStyles, useTheme } from '@/theme';
import { userAPI } from '@food/api';
import { useAppConfig } from '@/lib/appConfig';

const RED = '#DC2626';

export default function RateAppForm({ onDone, placeholder = 'Tell us what you like or what we should improve' }) {
  const s = useStyles();
  const t = useTheme();
  const googleUrl = String(useAppConfig('user_app_cms')?.ratings?.googleReviewUrl || '').trim();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (busy || !rating) return;
    setBusy(true);
    try {
      await userAPI.sendFeedback({ rating, comment: comment.trim() });
      toast.success('Thank you for your feedback!');
      if (/^https:\/\//i.test(googleUrl)) setSent(true);
      else onDone?.();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not send your feedback. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <View style={{ gap: 14 }}>
        <Text style={s.text}>Would you also like to review Foodie on Google? It helps other customers find us.</Text>
        <Pressable
          onPress={() => {
            Linking.openURL(googleUrl).catch(() => toast.error('Could not open Google'));
            onDone?.();
          }}
          style={s.button}
        >
          <Text style={s.buttonText}>Review on Google</Text>
        </Pressable>
        <Pressable onPress={onDone} style={{ alignItems: 'center', padding: 8 }}>
          <Text style={s.text}>Not now</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setRating(n)} hitSlop={4} accessibilityLabel={`${n} star`}>
            <Star size={38} color={n <= rating ? '#F59E0B' : colors.gray[300]} fill={n <= rating ? '#F59E0B' : 'none'} />
          </Pressable>
        ))}
      </View>
      <TextInput
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={1000}
        placeholder={placeholder}
        placeholderTextColor={t.dark ? colors.gray[500] : colors.gray[400]}
        style={s.input}
      />
      <Pressable onPress={submit} disabled={!rating || busy} style={[s.button, (!rating || busy) && { opacity: 0.5 }]}>
        {busy ? <ActivityIndicator color={colors.white} /> : <Text style={s.buttonText}>Send feedback</Text>}
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  text: { fontSize: 14, lineHeight: 21, textAlign: 'center', color: t.dark ? colors.gray[300] : colors.gray[600] },
  input: {
    minHeight: 110,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: t.dark ? colors.gray[700] : colors.gray[200],
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: t.dark ? colors.white : colors.gray[900],
  },
  button: { height: 50, borderRadius: 12, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '700', color: colors.white },
}));
