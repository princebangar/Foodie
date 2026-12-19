// Settings > Notifications: the server skips the pushes switched off here.
import React, { useEffect, useState } from 'react';
import { Switch, View } from 'react-native';
import { Bell, Tag } from 'lucide-react-native';
import { toast } from '@/lib/toast';
import { Text } from '@/native/ui';
import { colors, makeStyles, useTheme } from '@/theme';
import { userAPI } from '@food/api';

const ROWS = [
  { key: 'orders', icon: Bell, title: 'Order updates', sub: 'Accepted, on the way, delivered' },
  { key: 'offers', icon: Tag, title: 'Offers and promotions', sub: 'Coupons, new offers and announcements' },
];

export default function NotificationSettings() {
  const s = useStyles();
  const t = useTheme();
  const [prefs, setPrefs] = useState(null);

  useEffect(() => {
    let alive = true;
    userAPI
      .getNotificationSettings()
      .then((r) => alive && setPrefs(r?.data?.data || null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const change = async (key, value) => {
    const before = prefs;
    setPrefs({ ...prefs, [key]: value });
    try {
      await userAPI.updateNotificationSettings({ [key]: value });
    } catch (e) {
      setPrefs(before);
      toast.error(e?.response?.data?.message || 'Could not save. Please try again.');
    }
  };

  return (
    <View>
      <Text style={s.heading}>Notifications</Text>
      {ROWS.map((r) => (
        <View key={r.key} style={s.row}>
          <r.icon size={20} color={t.dark ? colors.gray[400] : colors.gray[500]} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.title}>{r.title}</Text>
            <Text style={s.sub}>{r.sub}</Text>
          </View>
          <Switch
            value={prefs ? prefs[r.key] : true}
            disabled={!prefs}
            onValueChange={(v) => change(r.key, v)}
            trackColor={{ true: '#16A34A', false: colors.gray[300] }}
            thumbColor={colors.white}
            accessibilityLabel={r.title}
          />
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5, marginTop: 20, color: t.dark ? colors.gray[400] : colors.gray[500] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.dark ? colors.gray[800] : colors.gray[200] },
  title: { fontSize: 16, fontWeight: '600', color: t.dark ? colors.white : colors.gray[900] },
  sub: { fontSize: 13, marginTop: 2, color: t.dark ? colors.gray[400] : colors.gray[500] },
}));
