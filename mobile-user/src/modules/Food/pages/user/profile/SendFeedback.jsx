// Profile > More > Send feedback
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useNavigate } from '@/lib/router';
import { KeyboardAwareScrollView, Text } from '@/native/ui';
import { colors, makeStyles, useTheme } from '@/theme';
import AnimatedPage from '@food/components/user/AnimatedPage';
import RateAppForm from '@food/components/user/RateAppForm';

export default function SendFeedback() {
  const navigate = useNavigate();
  const s = useStyles();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <AnimatedPage style={s.page}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => navigate(-1)} hitSlop={8} accessibilityLabel="Go back" style={{ padding: 6 }}>
          <ArrowLeft size={24} color={t.dark ? colors.white : colors.gray[900]} />
        </Pressable>
        <Text style={s.title}>Send feedback</Text>
      </View>
      <KeyboardAwareScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={s.lead}>How is your experience with the Foodie app?</Text>
        <RateAppForm onDone={() => navigate(-1)} />
      </KeyboardAwareScrollView>
    </AnimatedPage>
  );
}

const useStyles = makeStyles((t) => ({
  page: { flex: 1, backgroundColor: t.dark ? '#0a0a0a' : colors.white },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 10 },
  title: { fontSize: 18, fontWeight: '700', color: t.dark ? colors.white : colors.gray[900] },
  lead: { fontSize: 16, textAlign: 'center', fontWeight: '600', color: t.dark ? colors.gray[200] : colors.gray[800] },
}));
