import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Easing, ReduceMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Order } from '@/components/booking-context';
import { useRouteStops } from '@/components/driver-context';
import { DRIVER_NAME, switchTo } from '@/components/roles';
import { DropsMap } from '@/components/route-map';
import { Text } from '@/components/text';
import { Avatar, Button, Icon, icons, Press, StatusPill } from '@/components/ui';
import { colors, radius } from '@/theme';
import { deliveryCode } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { dropProgress, OUTCOME_COPY, type DropProgress } from '@/utils/route';
import type { Shipment } from '@/utils/shipping';

/** Live map for a Standard parcel that is out for delivery on today's route. */
export function DropTracking({ order }: { order: Order & { ship: Shipment } }) {
  const insets = useSafeAreaInsets();
  const stops = useRouteStops();
  const drop = dropProgress(stops, order.id);

  return (
    <View style={{ flex: 1, backgroundColor: colors.grey }}>
      {drop && <MovingVan drop={drop} />}

      <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center' }}>
        <Press label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          <Icon name={icons.back} />
        </Press>
        <Text style={{ flex: 1, textAlign: 'center', marginRight: 44, fontSize: 17, fontWeight: '600' }}>Live tracking</Text>
      </View>

      <View style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 8, gap: 16, padding: 20, borderRadius: radius.large, borderCurve: 'continuous', backgroundColor: colors.surface, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}>
        {drop ? <DropCard order={order} drop={drop} /> : <NotOnRoute />}
      </View>
    </View>
  );
}

function MovingVan({ drop }: { drop: DropProgress }) {
  const { legs, legsDone, status } = drop;
  const position = useSharedValue(legsDone / legs);

  // Between the last finished drop and the next one; at the door once this drop is done.
  // Trip data rather than decoration, so it keeps moving with reduced motion.
  useEffect(() => {
    const target = status === 'pending' ? (legsDone + 0.5) / legs : 1;
    position.set(withTiming(target, { duration: 2200, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never }));
  }, [legs, legsDone, status, position]);

  return <DropsMap legs={legs} done={legsDone} position={position} />;
}

function DropCard({ order, drop }: { order: Order & { ship: Shipment }; drop: DropProgress }) {
  const { ship } = order;
  const pending = drop.status === 'pending';
  const outcome = drop.status === 'pending' ? 'Out for delivery' : OUTCOME_COPY[drop.status];
  const headline = !pending ? outcome : drop.before === 0 ? 'You’re the next stop' : `${drop.before} ${drop.before === 1 ? 'stop' : 'stops'} before yours`;

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 15, color: colors.muted }}>AWB {ship.awb}</Text>
          <Text accessibilityLiveRegion="polite" style={{ fontSize: 22, fontWeight: '700' }}>
            {headline}
          </Text>
        </View>
        <StatusPill delivered={drop.status === 'delivered'} label={outcome} />
      </View>

      {pending && (
        <View style={{ gap: 6 }}>
          {ship.cod ? <Text style={{ fontSize: 15 }}>Keep {formatMoney(ship.cod)} ready in cash.</Text> : null}
          <Text style={{ fontSize: 15 }}>
            Delivery OTP: <Text style={{ fontSize: 15, fontWeight: '700' }}>{deliveryCode(order.id)}</Text>. Share it at the door.
          </Text>
        </View>
      )}

      <View style={{ height: 1, backgroundColor: colors.line }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={DRIVER_NAME} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>{DRIVER_NAME}</Text>
          <Text style={{ fontSize: 15, color: colors.muted }}>Your delivery partner</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{pending ? `~${drop.etaMinutes} min` : 'Done'}</Text>
          <Text style={{ fontSize: 14, color: colors.muted }}>{pending ? 'Estimated' : 'Today'}</Text>
        </View>
      </View>
      {pending && <Button title="Deliver it in driver mode" tone="quiet" onPress={() => switchTo('/driver', { tab: 'route' })} />}
    </>
  );
}

function NotOnRoute() {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>No live map for this parcel</Text>
      <Text style={{ fontSize: 15, color: colors.muted }}>The map shows parcels that are out for delivery on today’s route in the city. Hub scans are on the parcel’s page.</Text>
    </View>
  );
}
