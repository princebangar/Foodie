// Offers & coupons, paid promotion, packaging charge and deductions of this restaurant.
//  - offer: the restaurant says what it gives; admin approves and decides the % customers see
//  - promotion: plans and prices from Admin > Partner Onboarding & Rules, paid from the payout balance
//  - packaging: one charge per delivery order, up to admin's maximum
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ArrowLeft, BadgePercent, Megaphone, Package, Receipt } from 'lucide-react-native';
import { useSearchParams } from '@/lib/router';
import { toast } from '@/lib/toast';
import { KeyboardAwareScrollView, Screen, StatusBarSpacer, Text, TextInput } from '@/native/ui';
import { alpha, colors, restaurantTheme } from '@/theme';
import useRestaurantBackNavigation from '@food/hooks/useRestaurantBackNavigation';
import { restaurantAPI } from '@food/api';

const BRAND = restaurantTheme.brand;
const TABS = [
  { id: 'offers', label: 'Offers', icon: BadgePercent },
  { id: 'promote', label: 'Promote', icon: Megaphone },
  { id: 'packaging', label: 'Packaging', icon: Package },
  { id: 'charges', label: 'Deductions', icon: Receipt },
];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const messageOf = (e, fallback) => e?.response?.data?.message || fallback;

/** Loads once, shows loading / error with "Try again", pull to refresh. */
function useLoad(fn) {
  const [state, setState] = useState({ data: null, error: '', refreshing: false });
  const load = useCallback(
    async (refreshing = false) => {
      if (refreshing) setState((s) => ({ ...s, refreshing: true }));
      try {
        const res = await fn();
        setState({ data: res?.data?.data ?? null, error: '', refreshing: false });
      } catch (e) {
        setState((s) => ({ ...s, refreshing: false, error: messageOf(e, 'Could not load. Please try again.') }));
      }
    },
    // the API functions are constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    load();
  }, [load]);
  return { ...state, load };
}

function Body({ state, children }) {
  if (!state.data) {
    return (
      <View style={styles.center}>
        {state.error ? (
          <>
            <Text style={styles.muted}>{state.error}</Text>
            <Pressable onPress={() => state.load()}>
              <Text style={styles.link}>Try again</Text>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator color={BRAND} />
        )}
      </View>
    );
  }
  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={state.refreshing} onRefresh={() => state.load(true)} />}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

function Button({ title, onPress, busy, disabled }) {
  return (
    <Pressable onPress={onPress} disabled={busy || disabled} style={({ pressed }) => [styles.button, (busy || disabled) && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}>
      {busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>{title}</Text>}
    </Pressable>
  );
}

function Input({ label, ...props }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.gray[400]} style={styles.input} {...props} />
    </View>
  );
}

const OFFER_STATUS = {
  pending: { text: 'Waiting for approval', bg: '#FFFBEB', fg: '#B45309' },
  approved: { text: 'Live', bg: '#ECFDF5', fg: '#047857' },
  rejected: { text: 'Rejected', bg: '#FEF2F2', fg: '#B91C1C' },
  paused: { text: 'Paused', bg: colors.gray[100], fg: colors.gray[600] },
};
const EMPTY = { couponCode: '', percent: '', maxDiscount: '', minOrderValue: '', validDays: '30' };

function Offers() {
  const state = useLoad(restaurantAPI.getMyOffers);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const digits = (key, max) => (v) => setForm((f) => ({ ...f, [key]: v.replace(/\D/g, '').slice(0, max) }));

  const submit = async () => {
    setBusy(true);
    try {
      await restaurantAPI.createMyOffer({
        couponCode: form.couponCode,
        percent: Number(form.percent),
        maxDiscount: Number(form.maxDiscount) || null,
        minOrderValue: Number(form.minOrderValue) || null,
        validDays: Number(form.validDays) || null,
      });
      toast.success('Offer sent for approval');
      setForm(EMPTY);
      await state.load();
    } catch (e) {
      toast.error(messageOf(e, 'Could not send the offer'));
    } finally {
      setBusy(false);
    }
  };

  const act = async (offer, action) => {
    try {
      await restaurantAPI.updateMyOffer(offer._id, action);
      await state.load();
    } catch (e) {
      toast.error(messageOf(e, 'Could not update the offer'));
    }
  };

  return (
    <Body state={state}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create an offer</Text>
        <Text style={styles.muted}>Our team reviews it and may show customers a higher or lower discount. You only pay the discount you enter here.</Text>
        <View style={styles.row}>
          <Input label="Coupon code" value={form.couponCode} onChangeText={(v) => setForm((f) => ({ ...f, couponCode: v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15) }))} autoCapitalize="characters" autoCorrect={false} placeholder="TASTY25" />
          <Input label="Your discount %" value={form.percent} onChangeText={digits('percent', 3)} keyboardType="number-pad" placeholder="25" />
        </View>
        <View style={styles.row}>
          <Input label="Max discount ₹ (optional)" value={form.maxDiscount} onChangeText={digits('maxDiscount', 5)} keyboardType="number-pad" placeholder="100" />
          <Input label="Min order ₹ (optional)" value={form.minOrderValue} onChangeText={digits('minOrderValue', 5)} keyboardType="number-pad" placeholder="199" />
        </View>
        <Input label="Valid for how many days (empty = no end)" value={form.validDays} onChangeText={digits('validDays', 3)} keyboardType="number-pad" placeholder="30" />
        <Button title="Send for approval" onPress={submit} busy={busy} disabled={form.couponCode.length < 4 || !(Number(form.percent) >= 1 && Number(form.percent) <= 100)} />
      </View>
      {(state.data || []).map((o) => {
        const paused = o.status === 'approved' && o.offerId?.status === 'paused';
        const st = OFFER_STATUS[paused ? 'paused' : o.status];
        return (
          <View key={o._id} style={styles.card}>
            <View style={styles.between}>
              <Text style={styles.cardTitle}>{o.couponCode}</Text>
              <View style={[styles.badge, { backgroundColor: st.bg }]}>
                <Text style={[styles.badgeText, { color: st.fg }]}>{st.text}</Text>
              </View>
            </View>
            <Text style={styles.muted}>
              {`You give ${o.restaurantPercent}%${o.maxDiscount ? ` up to ${money(o.maxDiscount)}` : ''}${o.minOrderValue ? ` on orders above ${money(o.minOrderValue)}` : ''}${o.endDate ? ` · till ${day(o.endDate)}` : ''}`}
            </Text>
            {o.status === 'approved' ? <Text style={styles.muted}>{`Customers see ${o.customerPercent}% off · used ${o.offerId?.usedCount || 0} times`}</Text> : null}
            {o.status === 'rejected' && o.rejectionReason ? <Text style={[styles.muted, { color: '#B91C1C' }]}>{o.rejectionReason}</Text> : null}
            {o.status === 'pending' ? (
              <Pressable onPress={() => act(o, 'delete')} hitSlop={8}><Text style={styles.link}>Withdraw</Text></Pressable>
            ) : o.status === 'approved' && o.offerId ? (
              <Pressable onPress={() => act(o, paused ? 'resume' : 'pause')} hitSlop={8}><Text style={styles.link}>{paused ? 'Resume offer' : 'Pause offer'}</Text></Pressable>
            ) : null}
          </View>
        );
      })}
    </Body>
  );
}

function Promote() {
  const state = useLoad(restaurantAPI.getPromotions);
  const [busy, setBusy] = useState('');
  const d = state.data;

  const buy = (plan) =>
    Alert.alert(plan.name, `${money(plan.price)} will be taken from your payout balance (${money(d.balance)}).`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Promote',
        onPress: async () => {
          setBusy(plan.id);
          try {
            await restaurantAPI.buyPromotion(plan.id);
            toast.success('Your restaurant is now promoted');
            await state.load();
          } catch (e) {
            toast.error(messageOf(e, 'Could not start the promotion'));
          } finally {
            setBusy('');
          }
        },
      },
    ]);

  return (
    <Body state={state}>
      {d ? (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Show your restaurant first</Text>
            <Text style={styles.muted}>Your restaurant comes on top of the list and your offers come first for customers in your zone.</Text>
            <Text style={styles.big}>{`Payout balance: ${money(d.balance)}`}</Text>
            {d.active ? <Text style={[styles.muted, { color: '#047857', fontWeight: '700' }]}>{`Promotion running till ${day(d.active.endAt)}. A new plan is added after it.`}</Text> : null}
          </View>
          {!d.enabled || !d.plans.length ? <Text style={[styles.muted, styles.empty]}>No promotion plans are available right now.</Text> : null}
          {d.enabled
            ? d.plans.map((p) => (
                <View key={p.id} style={styles.card}>
                  <View style={styles.between}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{p.name}</Text>
                      <Text style={styles.muted}>{`${p.days} ${Number(p.days) === 1 ? 'day' : 'days'}`}</Text>
                    </View>
                    <Text style={styles.price}>{money(p.price)}</Text>
                  </View>
                  <Button title={Number(p.price) > d.balance ? 'Not enough payout balance' : 'Promote'} onPress={() => buy(p)} busy={busy === p.id} disabled={!!busy || Number(p.price) > d.balance} />
                </View>
              ))
            : null}
          {d.history.length ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>History</Text>
              {d.history.map((h) => (
                <View key={h._id} style={styles.line}>
                  <Text style={[styles.muted, { flex: 1 }]}>{`${h.planName || 'Promotion'} · ${day(h.startAt)} - ${day(h.endAt)}${h.status === 'stopped' ? ' (stopped)' : ''}`}</Text>
                  <Text style={styles.label}>{money(h.price)}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </>
      ) : null}
    </Body>
  );
}

function Packaging() {
  const state = useLoad(restaurantAPI.getPackaging);
  const [amount, setAmount] = useState(null);
  const [busy, setBusy] = useState(false);
  const d = state.data;
  const value = amount ?? String(d?.amount ?? '');
  const save = async () => {
    setBusy(true);
    try {
      await restaurantAPI.savePackaging(Number(value) || 0);
      toast.success('Packaging charge saved');
      setAmount(null);
      await state.load();
    } catch (e) {
      toast.error(messageOf(e, 'Could not save'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Body state={state}>
      {d && !d.enabled ? (
        <Text style={[styles.muted, styles.empty]}>Packaging charges are turned off by admin.</Text>
      ) : d ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Packaging charge per delivery order</Text>
          <Text style={styles.muted}>{`Added to the customer's bill and paid to you. Maximum ${money(d.maxAmount)}. Enter 0 for no charge.`}</Text>
          <Input label="Amount ₹" value={value} onChangeText={(v) => setAmount(v.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="0" />
          <Button title="Save" onPress={save} busy={busy} disabled={Number(value || 0) > d.maxAmount || Number(value || 0) === Number(d.amount)} />
        </View>
      ) : null}
    </Body>
  );
}

const CHARGE_NAMES = { late_cancel: 'Late cancellation', food_quality: 'Food quality complaint', promotion: 'Promotion plan', other: 'Deduction' };

function Charges() {
  const state = useLoad(restaurantAPI.getCharges);
  return (
    <Body state={state}>
      {state.data && !state.data.length ? <Text style={[styles.muted, styles.empty]}>No deductions from your payout.</Text> : null}
      {(state.data || []).map((c) => (
        <View key={c._id} style={[styles.card, { gap: 4 }]}>
          <View style={styles.between}>
            <Text style={[styles.cardTitle, { flex: 1 }]}>{CHARGE_NAMES[c.kind] || 'Deduction'}</Text>
            <Text style={[styles.price, c.status === 'waived' && { textDecorationLine: 'line-through', color: colors.gray[400] }]}>{`-${money(c.amount)}`}</Text>
          </View>
          {c.note ? <Text style={styles.muted}>{c.note}</Text> : null}
          <Text style={styles.muted}>{`${day(c.createdAt)}${c.status === 'waived' ? ' · Waived' : ''}`}</Text>
        </View>
      ))}
    </Body>
  );
}

const PAGES = { offers: Offers, promote: Promote, packaging: Packaging, charges: Charges };

export default function GrowthPage() {
  const goBack = useRestaurantBackNavigation();
  const [params] = useSearchParams();
  const asked = params.get('tab');
  const [tab, setTab] = useState(PAGES[asked] ? asked : 'offers');
  const Page = PAGES[tab];
  return (
    <Screen bg="#F6F7F9" edges={['bottom']}>
      <View style={{ backgroundColor: colors.white }}>
        <StatusBarSpacer />
        <View style={styles.header}>
          <Pressable onPress={goBack} hitSlop={8} accessibilityLabel="Go back">
            <ArrowLeft size={24} color={colors.gray[900]} />
          </Pressable>
          <Text style={styles.title}>Grow your business</Text>
        </View>
        <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.tab, on && { backgroundColor: BRAND, borderColor: BRAND }]}>
                <t.icon size={15} color={on ? colors.white : colors.gray[600]} />
                <Text style={[styles.tabText, on && { color: colors.white }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <View style={{ flex: 1 }}>
        <Page key={tab} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 18, fontWeight: '700', color: colors.gray[900] },
  tabs: { gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.gray[200], backgroundColor: colors.white },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.gray[700] },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  card: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.gray[100], padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.gray[900] },
  muted: { fontSize: 13, lineHeight: 19, color: colors.gray[600] },
  empty: { textAlign: 'center', paddingVertical: 48 },
  big: { fontSize: 17, fontWeight: '800', color: colors.gray[900] },
  price: { fontSize: 18, fontWeight: '800', color: BRAND },
  row: { flexDirection: 'row', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: colors.gray[100], paddingTop: 10 },
  label: { fontSize: 12, fontWeight: '600', color: colors.gray[700] },
  input: { height: 46, borderWidth: 1, borderColor: colors.gray[200], borderRadius: 12, paddingHorizontal: 12, fontSize: 15, color: colors.gray[900], backgroundColor: colors.white },
  button: { height: 48, borderRadius: 12, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.white },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  link: { fontSize: 14, fontWeight: '700', color: alpha(BRAND, 1) },
});
