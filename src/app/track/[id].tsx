import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Easing, ReduceMotion, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useBooking, type Order } from '@/components/booking-context';
import { DropTracking } from '@/components/drop-tracking';
import { DRIVER_NAME, switchTo } from '@/components/roles';
import { RouteMap } from '@/components/route-map';
import { Text } from '@/components/text';
import { Avatar, Button, Icon, icons, Press, StatusPill } from '@/components/ui';
import { colors, radius } from '@/theme';
import { etaText, orderProgress, progressAt, weightFor } from '@/utils/orders';
import { etaMinutes, stageAt, stageTitle, type Stage } from '@/utils/tracking';

export default function Track() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useBooking();
  const order = orders.find((o) => o.id === id) ?? orders[0];
  // Standard parcels follow the delivery route; Express follows a single rider.
  return order.ship ? <DropTracking key={order.id} order={{ ...order, ship: order.ship }} /> : <ExpressTrack key={order.id} order={order} />;
}

function ExpressTrack({ order }: { order: Order }) {
  const insets = useSafeAreaInsets();
  const manual = order.manualProgress;
  const waiting = manual === 0;
  const [start] = useState(() => orderProgress(order, Date.now()));
  const progress = useSharedValue(start);
  const [stage, setStage] = useState<Stage>(stageAt(start));
  const [eta, setEta] = useState(etaMinutes(start, order.tripMinutes));

  // Trip data rather than decoration, so it keeps moving with reduced motion.
  useEffect(() => {
    if (manual !== undefined) {
      // The in-app driver moves this order step by step.
      progress.set(withTiming(manual, { duration: 1800, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never }));
      return;
    }
    const from = progressAt(order.bookedAt, Date.now(), order.tripMs);
    progress.set(from);
    progress.set(withTiming(1, { duration: (1 - from) * order.tripMs, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
  }, [manual, order.bookedAt, order.tripMs, progress]);

  useAnimatedReaction(
    () => stageAt(progress.get()),
    (next, previous) => { if (next !== previous) scheduleOnRN(setStage, next); },
  );
  useAnimatedReaction(
    () => etaMinutes(progress.get(), order.tripMinutes),
    (next, previous) => { if (next !== previous) scheduleOnRN(setEta, next); },
  );

  const delivered = stage === 'delivered';

  return (
    <View style={{ flex: 1 }}>
      <RouteMap progress={progress} />

      <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center' }}>
        <Press label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          <Icon name={icons.back} />
        </Press>
        <Text style={{ flex: 1, textAlign: 'center', marginRight: 44, fontSize: 17, fontWeight: '600' }}>Live tracking</Text>
      </View>

      <View style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 8, gap: 16, padding: 20, borderRadius: radius.large, borderCurve: 'continuous', backgroundColor: colors.surface, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 15, color: colors.muted }}>Delivery ID</Text>
            <Text selectable style={{ fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] }}>#{order.id}</Text>
          </View>
          <StatusPill delivered={delivered} label={delivered ? 'Delivered' : waiting ? 'Finding driver' : 'On the way'} />
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {[['Tariff', order.size], ['Weight', weightFor(order.size)], ['To', order.dropoff]].map(([label, value]) => (
            <View key={label} style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 14, color: colors.muted }}>{label}</Text>
              <Text style={{ fontSize: 16 }}>{value}</Text>
            </View>
          ))}
        </View>
        <View style={{ height: 1, backgroundColor: colors.line }} />
        {waiting ? (
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
                <Icon name={icons.search} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 17, fontWeight: '700' }}>Finding a driver</Text>
                <Text style={{ fontSize: 15, color: colors.muted }}>Driver mode is online, so this waits for you to accept it.</Text>
              </View>
            </View>
            <Button title="Accept it in driver mode" onPress={() => switchTo('/driver')} />
          </View>
        ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={order.driver} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 17, fontWeight: '700' }}>{order.driver}</Text>
            <Text style={{ fontSize: 15, color: colors.muted }}>{order.driver === DRIVER_NAME ? 'You, in driver mode' : 'Demo driver'}</Text>
          </View>
          <View accessibilityLiveRegion="polite" style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{manual !== undefined ? etaText(order, manual) : delivered ? 'Done' : `${eta} min`}</Text>
            <Text style={{ fontSize: 14, color: colors.muted }}>{stageTitle(stage)}</Text>
          </View>
        </View>
        )}
      </View>
    </View>
  );
}
