import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COUNTRY, HOME_CITY } from '@/config/market';
import { ZONES } from '@/config/rates';
import { useBooking, type ShipmentInput } from '@/components/booking-context';
import { useDriver } from '@/components/driver-context';
import { celebrate, NumericText } from '@/components/motion';
import { StandardForm } from '@/components/standard-form';
import { Text } from '@/components/text';
import { Button, card, Chip, Field, Press } from '@/components/ui';
import { colors, radius } from '@/theme';
import { missingFields, type Vehicle } from '@/utils/assistant';
import { formatMoney } from '@/utils/money';
import { distanceKm, quote } from '@/utils/pricing';

const VEHICLES: { vehicle: Vehicle; title: string }[] = [
  { vehicle: 'bike', title: 'Bike' },
  { vehicle: 'car', title: 'Car' },
  { vehicle: 'truck', title: 'Truck' },
];

type Mode = 'express' | 'standard';

/**
 * Leaves the booking screen without a flash. The new screen opens on top while this form stays
 * mounted underneath; once its slide ends, the screens between `base` and the new screen are
 * removed out of sight, so Back goes to `base`. Removing this screen first (dismissTo + push)
 * clears the form on Android before its exit animation ends, which shows as a blank frame.
 */
function useFinishBooking() {
  const navigation = useNavigation();
  return (base: 'home' | 'business/index', href: `/track/${string}` | `/package/${string}`) => {
    const target = href.startsWith('/track/') ? 'track/[id]' : 'package/[id]';
    let done = false;
    let tries = 0;
    const tidy = () => {
      if (done) return;
      const state = navigation.getState();
      if (!state) return;
      const { routes } = state;
      const top = routes[routes.length - 1];
      // A slide can end before the new screen is in the state (or this screen's own earlier
      // slide can report late). Wait until the new screen is really on top.
      if (top?.name !== target) {
        if (++tries < 5) setTimeout(tidy, 400);
        return;
      }
      done = true;
      unsubscribe();
      let end = routes.length - 2;
      while (end >= 0 && routes[end].name !== base) end--;
      const below = end >= 0 ? routes.slice(0, end + 1) : [{ key: `${base}-${Date.now()}`, name: base }];
      const next = [...below, top];
      if (next.length === routes.length && end === routes.length - 2) return;
      // The top screen keeps its key, so nothing animates. This navigator only accepts a complete state.
      navigation.reset({ ...state, stale: false, index: next.length - 1, routes: next } as Parameters<typeof navigation.reset>[0]);
    };
    const unsubscribe = navigation.addListener('transitionEnd' as never, tidy); // stack event; not in the generic type
    // Fallback for platforms that don't report the end of the slide (web).
    setTimeout(tidy, 700);
    router.push(href);
  };
}

const MODES: { mode: Mode; title: string; detail: string }[] = [
  { mode: 'express', title: 'Express', detail: `Same day, within ${HOME_CITY.name}` },
  { mode: 'standard', title: 'Standard', detail: `${ZONES.A.days[0]}–${ZONES.E.days[1]} days, anywhere in ${COUNTRY}` },
];

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {MODES.map((m) => {
        const on = m.mode === mode;
        return (
          <Press
            key={m.mode}
            label={`${m.title}: ${m.detail}`}
            selected={on}
            onPress={() => onChange(m.mode)}
            style={{ flex: 1, gap: 2, padding: 14, borderRadius: radius.medium, borderWidth: on ? 2 : 1, borderColor: on ? colors.ink : colors.line, backgroundColor: on ? colors.accentSoft : colors.surface }}>
            <Text style={{ fontSize: 17, fontWeight: '700' }}>{m.title}</Text>
            <Text style={{ fontSize: 14, color: colors.muted }}>{m.detail}</Text>
          </Press>
        );
      })}
    </View>
  );
}

function ExpressForm() {
  const { draft, setDraft, book } = useBooking();
  const { online: driverOnline } = useDriver();
  const finish = useFinishBooking();
  const missing = missingFields(draft);
  const km = distanceKm(draft.pickup, draft.dropoff);

  const confirm = () => {
    celebrate('Delivery booked');
    const id = book(draft, { waitForDriver: driverOnline });
    finish('home', `/track/${id}`);
  };

  return (
    <View style={{ gap: 18 }}>
      <Field label="Item" value={draft.item} onChangeText={(item) => setDraft({ ...draft, item })} placeholder="What is it?" />
      <Field label="Pickup" value={draft.pickup} onChangeText={(pickup) => setDraft({ ...draft, pickup })} placeholder="Address or saved place" />
      <Field label="Drop-off" value={draft.dropoff} onChangeText={(dropoff) => setDraft({ ...draft, dropoff })} placeholder="Address or saved place" />
      <Field label="When" value={draft.deadline} onChangeText={(deadline) => setDraft({ ...draft, deadline })} />
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>Vehicle</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {VEHICLES.map((v) => (
            <Chip key={v.vehicle} title={v.title} selected={v.vehicle === draft.vehicle} onPress={() => setDraft({ ...draft, vehicle: v.vehicle })} />
          ))}
        </View>
      </View>
      {draft.handling.length > 0 && <Text style={{ fontSize: 16, color: colors.accentInk }}>Driver notes: {draft.handling.join(', ')}</Text>}
      <View style={card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ fontSize: 17, color: colors.ink }}>Total</Text>
          <NumericText value={missing.length ? '–' : formatMoney(quote(draft.vehicle, km))} style={{ fontSize: 28, fontWeight: '700', color: colors.ink }} />
        </View>
        <Text style={{ fontSize: 14, color: colors.muted }}>
          {missing.length ? 'Add the item, pickup and drop-off to see the price.' : `Sample price for ${km} km. No payment is taken.`}
        </Text>
        <Button title="Book delivery" onPress={confirm} disabled={missing.length > 0} />
      </View>
    </View>
  );
}

export default function Booking() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string; seller?: string }>();
  const seller = params.seller === '1';
  const [mode, setMode] = useState<Mode>(seller || params.mode === 'standard' ? 'standard' : 'express');
  const { bookShipments } = useBooking();
  const finish = useFinishBooking();

  const bookStandard = (input: ShipmentInput) => {
    celebrate('Shipment booked');
    const [id] = bookShipments([input]);
    finish(seller ? 'business/index' : 'home', `/package/${id}`);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 18 }}>
      <Stack.Screen options={{ title: seller ? 'New shipment' : mode === 'express' ? 'Review delivery' : `Ship across ${COUNTRY}` }} />
      {!seller && <ModeSwitch mode={mode} onChange={setMode} />}
      {mode === 'express' ? <ExpressForm /> : <StandardForm seller={seller} onBook={bookStandard} />}
    </ScrollView>
  );
}
