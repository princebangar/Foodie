// Gift cards & rewards: buy (from the wallet), claim a code, send rewards to a friend (admin's limit, ₹20 by default).
// Amounts, validity and the transfer limit: Admin > User App Settings. Every rule is checked again by the server.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Copy, Gift, Send, Share2, Ticket, Wallet } from 'lucide-react-native';
import { useNavigate } from '@/lib/router';
import { toast } from '@/lib/toast';
import { Text, TextInput, KeyboardAwareScrollView } from '@/native/ui';
import { alpha, colors, makeStyles, sp, useTheme } from '@/theme';
import AnimatedPage from '@food/components/user/AnimatedPage';
import { userAPI } from '@food/api';

const RED = '#E23744';
const TABS = [
  { id: 'buy', label: 'Buy gift', icon: Gift },
  { id: 'claim', label: 'Claim gift', icon: Ticket },
  { id: 'transfer', label: 'Transfer', icon: Send },
];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default function GiftCards() {
  const navigate = useNavigate();
  const s = useStyles();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('buy');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [amount, setAmount] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [rewardAmount, setRewardAmount] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await userAPI.getGiftCards();
      setData(res?.data?.data || null);
      setError('');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load gift cards. Please try again.');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn, done) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fn();
      done(res?.data?.data);
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const shareCard = (c) =>
    Share.share({
      message: `You got a ${money(c.amount)} Foodie gift card!${c.message ? ` "${c.message}"` : ''}\nCode: ${c.code}\nOpen Foodie > Profile > Gift cards > Claim gift. Valid till ${day(c.expiresAt)}.`,
    }).catch(() => {});

  const Button = ({ title, onPress, disabled }) => (
    <Pressable onPress={onPress} disabled={busy || disabled} style={({ pressed }) => [s.button, (busy || disabled) && { opacity: 0.5 }, pressed && { backgroundColor: '#CB202D' }]}>
      {busy ? <ActivityIndicator color={colors.white} /> : <Text style={s.buttonText}>{title}</Text>}
    </Pressable>
  );
  const inputProps = { placeholderTextColor: t.dark ? colors.gray[500] : colors.gray[400], style: s.input };

  return (
    <AnimatedPage style={s.page}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => navigate(-1)} hitSlop={8} accessibilityLabel="Go back" style={{ padding: 6 }}>
          <ArrowLeft size={24} color={t.dark ? colors.white : colors.gray[900]} />
        </Pressable>
        <Text style={s.title}>Gift cards & rewards</Text>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: sp(4), paddingBottom: insets.bottom + sp(10), gap: sp(4) }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        {!data ? (
          error ? (
            <View style={s.center}>
              <Text style={s.muted}>{error}</Text>
              <Pressable onPress={load}><Text style={s.link}>Try again</Text></Pressable>
            </View>
          ) : (
            <View style={s.center}><ActivityIndicator color={RED} /></View>
          )
        ) : (
          <>
            <View style={s.balances}>
              <Pressable onPress={() => navigate('/food/user/wallet')} style={{ flex: 1 }}>
                <Text style={s.balLabel}>Wallet balance</Text>
                <Text style={s.balValue}>{money(data.balance)}</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={s.balLabel}>Rewards earned</Text>
                <Text style={s.balValue}>{money(data.rewards)}</Text>
              </View>
            </View>

            <View style={s.tabs}>
              {TABS.map((x) => {
                const on = tab === x.id;
                return (
                  <Pressable key={x.id} onPress={() => setTab(x.id)} style={[s.tab, on && s.tabOn]}>
                    <x.icon size={16} color={on ? colors.white : RED} />
                    <Text style={[s.tabText, on && { color: colors.white }]}>{x.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {tab === 'buy' && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Choose an amount</Text>
                <View style={s.wrap}>
                  {data.amounts.map((n) => (
                    <Pressable key={n} onPress={() => setAmount(n)} style={[s.chip, amount === n && s.chipOn]}>
                      <Text style={[s.chipText, amount === n && { color: RED }]}>{money(n)}</Text>
                    </Pressable>
                  ))}
                </View>
                <TextInput {...inputProps} value={name} onChangeText={setName} maxLength={80} placeholder="Friend's name (optional)" />
                <TextInput {...inputProps} value={message} onChangeText={setMessage} maxLength={250} placeholder="Message (optional)" />
                {amount > data.balance ? (
                  <Pressable onPress={() => navigate('/food/user/wallet')} style={s.note}>
                    <Wallet size={16} color="#B45309" />
                    <Text style={s.noteText}>{`Add ${money(amount - data.balance)} to your wallet to buy this gift card`}</Text>
                  </Pressable>
                ) : null}
                <Button
                  title={amount ? `Buy for ${money(amount)}` : 'Buy gift card'}
                  disabled={!amount || amount > data.balance}
                  onPress={() =>
                    run(
                      () => userAPI.buyGiftCard({ amount, recipientName: name.trim(), message: message.trim() }),
                      (card) => {
                        toast.success('Gift card ready. Share the code with your friend.');
                        setAmount(0);
                        setName('');
                        setMessage('');
                        if (card?.code) shareCard(card);
                      },
                    )
                  }
                />
              </View>
            )}

            {tab === 'claim' && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Have a gift card code?</Text>
                <TextInput {...inputProps} value={code} onChangeText={(v) => setCode(v.toUpperCase())} autoCapitalize="characters" autoCorrect={false} placeholder="Enter code (GIFT...)" />
                <Button
                  title="Claim to wallet"
                  disabled={!code.trim()}
                  onPress={() =>
                    run(
                      () => userAPI.claimGiftCard(code.trim()),
                      (r) => {
                        toast.success(`${money(r?.amount)} added to your wallet`);
                        setCode('');
                      },
                    )
                  }
                />
              </View>
            )}

            {tab === 'transfer' && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Send rewards to a friend</Text>
                <Text style={s.muted}>{`You can transfer up to ${money(data.transferLimit)} from your rewards. Available to send: ${money(data.transferable)}.`}</Text>
                <TextInput {...inputProps} value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 15))} keyboardType="phone-pad" placeholder="Friend's mobile number" />
                <TextInput {...inputProps} value={rewardAmount} onChangeText={(v) => setRewardAmount(v.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="Amount" />
                <Button
                  title="Transfer"
                  disabled={phone.length < 8 || !Number(rewardAmount) || Number(rewardAmount) > data.transferable}
                  onPress={() =>
                    run(
                      () => userAPI.transferRewards({ phone, amount: Number(rewardAmount) }),
                      (r) => {
                        toast.success(`${money(r?.amount)} sent to ${r?.to || 'your friend'}`);
                        setPhone('');
                        setRewardAmount('');
                      },
                    )
                  }
                />
              </View>
            )}

            {tab === 'buy' && data.bought.length > 0 && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Your gift cards</Text>
                {data.bought.map((c) => {
                  const expired = c.status === 'active' && new Date(c.expiresAt) < new Date();
                  const live = c.status === 'active' && !expired;
                  return (
                    <View key={c._id} style={s.item}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={s.itemTitle}>{`${money(c.amount)}${c.recipientName ? ` · ${c.recipientName}` : ''}`}</Text>
                        <Text style={s.muted}>{c.code}</Text>
                        <Text style={s.small}>{c.status === 'claimed' ? `Claimed ${day(c.claimedAt)}` : expired ? 'Expired' : `Valid till ${day(c.expiresAt)}`}</Text>
                      </View>
                      {live && (
                        <>
                          <Pressable
                            hitSlop={8}
                            accessibilityLabel="Copy code"
                            onPress={() => navigator.clipboard.writeText(c.code).then(() => toast.success('Code copied')).catch(() => {})}
                          >
                            <Copy size={20} color={RED} />
                          </Pressable>
                          <Pressable hitSlop={8} accessibilityLabel="Share gift card" onPress={() => shareCard(c)}><Share2 size={20} color={RED} /></Pressable>
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
            {tab === 'claim' && data.claimed.length > 0 && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Claimed gifts</Text>
                {data.claimed.map((c) => (
                  <View key={c._id} style={s.item}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.itemTitle}>{money(c.amount)}</Text>
                      {!!c.message && <Text style={s.muted}>{c.message}</Text>}
                    </View>
                    <Text style={s.small}>{day(c.claimedAt)}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </KeyboardAwareScrollView>
    </AnimatedPage>
  );
}

const useStyles = makeStyles((t) => ({
  page: { flex: 1, backgroundColor: t.dark ? '#0a0a0a' : '#F5F6F8' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 10, backgroundColor: t.dark ? '#111' : colors.white },
  title: { fontSize: 18, fontWeight: '700', color: t.dark ? colors.white : colors.gray[900] },
  center: { paddingVertical: 80, alignItems: 'center', gap: 12 },
  muted: { fontSize: 13, lineHeight: 19, color: t.dark ? colors.gray[400] : colors.gray[600] },
  small: { fontSize: 11, color: t.dark ? colors.gray[500] : colors.gray[500], marginTop: 2 },
  link: { fontSize: 14, fontWeight: '700', color: RED },
  balances: { flexDirection: 'row', backgroundColor: RED, borderRadius: 18, padding: 18, gap: 12 },
  balLabel: { fontSize: 12, color: alpha(colors.white, 0.85) },
  balValue: { fontSize: 24, fontWeight: '800', color: colors.white, marginTop: 4 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 12, backgroundColor: t.dark ? '#1a1a1a' : colors.white },
  tabOn: { backgroundColor: RED },
  tabText: { fontSize: 13, fontWeight: '700', color: t.dark ? colors.gray[200] : colors.gray[800] },
  card: { backgroundColor: t.dark ? '#1a1a1a' : colors.white, borderRadius: 16, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: t.dark ? colors.white : colors.gray[900] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { borderWidth: 1, borderColor: t.dark ? colors.gray[700] : colors.gray[200], borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11 },
  chipOn: { borderColor: RED, backgroundColor: alpha(RED, 0.08) },
  chipText: { fontSize: 15, fontWeight: '700', color: t.dark ? colors.gray[200] : colors.gray[800] },
  input: { height: 48, borderWidth: 1, borderColor: t.dark ? colors.gray[700] : colors.gray[200], borderRadius: 12, paddingHorizontal: 14, fontSize: 15, color: t.dark ? colors.white : colors.gray[900] },
  note: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#FFFBEB', borderRadius: 12, padding: 12 },
  noteText: { flex: 1, fontSize: 13, color: '#B45309' },
  button: { height: 50, borderRadius: 12, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '700', color: colors.white },
  item: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.dark ? colors.gray[800] : colors.gray[100] },
  itemTitle: { fontSize: 15, fontWeight: '700', color: t.dark ? colors.white : colors.gray[900] },
}));
