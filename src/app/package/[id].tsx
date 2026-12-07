import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/config/brand';
import { useBooking, useNow } from '@/components/booking-context';
import { ShipmentDetail } from '@/components/shipment-detail';
import { Text } from '@/components/text';
import { Icon, icons, Press, StatusPill } from '@/components/ui';
import { colors, radius } from '@/theme';
import { deliveryCode } from '@/utils/jobs';
import { orderProgress, stageTime, statusLabel, weightFor } from '@/utils/orders';
import { etaMinutes, STAGES, stageAt, stageTitle } from '@/utils/tracking';

const formatTime = (time: number) => new Date(time).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function PackageDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { orders } = useBooking();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Stack.Screen options={{ title: 'Not found' }} />
        <Text style={{ fontSize: 17 }}>No parcel with number {id}.</Text>
      </View>
    );
  }

  if (order.ship) return <ShipmentDetail order={{ ...order, ship: order.ship }} now={now} />;

  const progress = orderProgress(order, now);
  const stage = stageAt(progress);
  // Driver orders have no fixed schedule, so expect them from the current ETA.
  const expected = order.manualProgress !== undefined ? now + etaMinutes(progress, order.tripMinutes) * 60_000 : order.bookedAt + order.tripMs;
  const current = STAGES.indexOf(stage);
  const delivered = stage === 'delivered';
  const rows = [
    ['Tariff', `${order.size}, by ${order.vehicle}`],
    ['Weight', weightFor(order.size)],
    ['Deliver to', order.dropoff],
    ...(delivered ? [] : [['Delivery code', `${deliveryCode(order.id)}, give it to your driver`]]),
    ...(order.handling.length ? [['Driver notes', order.handling.join(', ')]] : []),
  ];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 24 }}>
      <Stack.Screen
        options={{
          title: `#${order.id}`,
          headerRight: () => (
            <Press label="Share tracking number" onPress={() => Share.share({ message: `Track my ${BRAND.name} parcel: #${order.id}` })} style={{ padding: 8 }}>
              <Icon name={icons.share} />
            </Press>
          ),
        }}
      />
      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 30, fontWeight: '700' }}>{order.item} from {order.pickup}</Text>
        <StatusPill delivered={delivered} label={statusLabel(order, now)} />
      </View>

      <View accessibilityLiveRegion="polite">
        {STAGES.map((s, i) => {
          const done = i <= current;
          const isCurrent = i === current && !delivered;
          const at = stageTime(order, s);
          return (
            <View key={s} style={{ flexDirection: 'row', gap: 16 }}>
              <View style={{ width: 12, alignItems: 'center' }}>
                <View style={{ marginTop: isCurrent ? 12 : 7, width: isCurrent ? 12 : 8, height: isCurrent ? 12 : 8, borderRadius: 6, backgroundColor: isCurrent ? colors.accent : done ? colors.ink : colors.line }} />
                {i < STAGES.length - 1 && <View style={{ flex: 1, width: 1, backgroundColor: colors.line }} />}
              </View>
              <View style={{ flex: 1, paddingBottom: 18, gap: 2 }}>
                <Text style={{ fontSize: isCurrent ? 26 : 17, fontWeight: done ? '600' : '400', color: done ? colors.ink : colors.muted }}>
                  {stageTitle(s)}
                </Text>
                <Text style={{ fontSize: 14, color: colors.muted, fontVariant: ['tabular-nums'] }}>
                  {done && at !== undefined ? formatTime(at) : s === 'delivered' ? `Expected around ${new Date(expected).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}` : ''}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ borderRadius: radius.large, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.line, paddingHorizontal: 20 }}>
        {rows.map(([label, value], i) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 16, borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
            <Text style={{ fontSize: 16, color: colors.muted }}>{label}</Text>
            <Text selectable style={{ flexShrink: 1, textAlign: 'right', fontSize: 16 }}>{value}</Text>
          </View>
        ))}
      </View>

      {order.proofPhoto && (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 21, fontWeight: '700' }}>Proof of delivery</Text>
          <Image
            source={{ uri: order.proofPhoto }}
            accessibilityLabel={`Photo ${order.driver} took at drop-off`}
            style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: radius.large, backgroundColor: colors.grey }}
          />
          <Text style={{ fontSize: 14, color: colors.muted }}>
            Taken by {order.driver} at {order.dropoff}
          </Text>
        </View>
      )}

      <Press
        label="Track on the map"
        onPress={() => router.push(`/track/${order.id}`)}
        style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderRadius: radius.medium, borderWidth: 2, borderColor: colors.accent }}>
        <Text style={{ fontSize: 17 }}>{delivered ? 'See the route' : 'Track on the map'}</Text>
        <Icon name={icons.chevron} size={16} />
      </Press>
    </ScrollView>
  );
}
