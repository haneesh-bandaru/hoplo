import { router, Stack } from 'expo-router';
import { ScrollView, Share, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/config/brand';
import { useBooking, type Order } from '@/components/booking-context';
import { CSS_EASE_OUT, listItem, riseIn } from '@/components/motion';
import { DRIVER_NAME, switchTo } from '@/components/roles';
import { formatDay } from '@/components/standard-form';
import { Text } from '@/components/text';
import { Button, Icon, icons, Press, StatusPill } from '@/components/ui';
import { colors, radius } from '@/theme';
import { deliveryCode } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { chargeableKg, deliveryBy, inAgentArea, isFinished, placeFor, scansAt, shipmentStatus, ZONES, type Shipment, type ShipmentStatus } from '@/utils/shipping';

const MILESTONES = ['Booked', 'Picked up', 'In transit', 'Out for delivery', 'Delivered'] as const;

function milestoneIndex(status: ShipmentStatus): number {
  if (status === 'Delivery attempted' || status === 'Rescheduled') return 3;
  if (status === 'Returning to seller' || status === 'Returned') return -1;
  return MILESTONES.indexOf(status as (typeof MILESTONES)[number]);
}

const formatTime = (time: number) => new Date(time).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

function Milestones({ status }: { status: ShipmentStatus }) {
  const reduced = useReducedMotion();
  const current = milestoneIndex(status);
  if (current < 0) return null;
  return (
    <View accessibilityLabel={`Step ${current + 1} of ${MILESTONES.length}: ${MILESTONES[current]}`} style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {MILESTONES.map((m, i) => (
          <View key={m} style={{ flex: 1, height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(28,28,28,0.15)' }}>
            {/* Each reached step fills left to right, one after another; a step reached while you watch fills on its own. */}
            {i <= current && (
              <Animated.View
                style={[
                  { position: 'absolute', left: 0, top: 0, bottom: 0, width: '100%', borderRadius: 3, backgroundColor: colors.ink },
                  !reduced && {
                    animationName: { from: { width: '0%' }, to: { width: '100%' } },
                    animationDuration: '520ms',
                    animationDelay: `${120 + i * 110}ms`,
                    animationTimingFunction: CSS_EASE_OUT,
                    animationFillMode: 'backwards',
                  },
                ]}
              />
            )}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 13, color: colors.accentInk }}>Booked</Text>
        <Text style={{ fontSize: 13, color: colors.accentInk }}>Delivered</Text>
      </View>
    </View>
  );
}

function headline(status: ShipmentStatus, ship: Shipment, order: Order, deliveredAt?: number) {
  if (status === 'Delivered' && deliveredAt) return `Delivered on ${formatDay(deliveredAt)}`;
  if (status === 'Returned') return 'Back with the seller';
  if (status === 'Returning to seller') return 'On its way back to the seller';
  if (status === 'Delivery attempted') return 'We’ll try again on the next working day';
  if (status === 'Rescheduled') return 'Delivery moved to another day';
  if (status === 'Out for delivery') return 'Arriving today';
  return `Expected by ${formatDay(deliveryBy(ship.zone, order.bookedAt))}`;
}

export function ShipmentDetail({ order, now }: { order: Order & { ship: Shipment }; now: number }) {
  const insets = useSafeAreaInsets();
  const { orders, requestReturn } = useBooking();
  const { ship } = order;
  const scans = scansAt(ship, order.bookedAt, now);
  const status = shipmentStatus(scans);
  const from = placeFor(ship.fromPin);
  const to = placeFor(ship.toPin);
  const deliveredAt = scans.find((s) => s.kind === 'delivered')?.at;
  const outForDelivery = status === 'Out for delivery';
  const agentHere = inAgentArea(ship.toPin);
  const existingReturn = orders.find((o) => o.ship?.returnOf === order.id);
  const canReturn = status === 'Delivered' && !ship.returnOf && !existingReturn;
  const demo = ship.journeyMs < 3_600_000;

  const rows: [string, string][] = [
    ['AWB number', ship.awb],
    ['From', from ? `${from.area}, ${from.city} ${from.pin}` : ship.fromPin],
    ['To', ship.address ?? (to ? `${to.city} ${to.pin}` : ship.toPin)],
    ['Receiver', ship.consignee],
    ['Weight charged', `${chargeableKg(ship.weightKg)} kg`],
    ['Zone', `${ship.zone}, ${ZONES[ship.zone].label}`],
    ['Shipping charge', formatMoney(ship.price)],
    ...(ship.cod ? [['Cash on delivery', formatMoney(ship.cod)] as [string, string]] : [['Payment', 'Prepaid'] as [string, string]]),
    ...(ship.returnOf ? [['Return of', `#${ship.returnOf}`] as [string, string]] : []),
    ...(existingReturn ? [['Return booked', `#${existingReturn.id}`] as [string, string]] : []),
  ];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 22 }}>
      <Stack.Screen
        options={{
          title: `#${order.id}`,
          headerRight: () => (
            <Press label="Share tracking number" onPress={() => Share.share({ message: `Track my ${BRAND.name} shipment: AWB ${ship.awb}` })} style={{ padding: 8 }}>
              <Icon name={icons.share} />
            </Press>
          ),
        }}
      />
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 28, fontWeight: '700' }}>
          {order.item} to {to?.city ?? ship.toPin}
        </Text>
        <StatusPill delivered={isFinished(status)} label={status} />
      </View>

      <View style={{ gap: 14, padding: 20, borderRadius: radius.large, borderCurve: 'continuous', backgroundColor: colors.accentSoft }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 14, color: colors.accentInk }}>AWB {ship.awb}</Text>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{headline(status, ship, order, deliveredAt)}</Text>
        </View>
        <Milestones status={status} />
      </View>

      {outForDelivery && (
        <View style={{ gap: 12, padding: 20, borderRadius: radius.large, borderWidth: 1.5, borderColor: colors.ink }}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>{agentHere ? `Out for delivery with ${DRIVER_NAME}` : `Out for delivery in ${to?.city}`}</Text>
          {ship.cod ? <Text style={{ fontSize: 15 }}>Keep {formatMoney(ship.cod)} ready in cash.</Text> : null}
          <Text style={{ fontSize: 15 }}>
            Delivery OTP: <Text style={{ fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{deliveryCode(order.id)}</Text>. Share it with the agent at the door.
          </Text>
          {agentHere ? (
            <>
              <Button title="Track it live on the map" onPress={() => router.push(`/track/${order.id}`)} />
              <Button title="Deliver it in driver mode" tone="quiet" onPress={() => switchTo('/driver', { tab: 'route' })} />
            </>
          ) : (
            <Text style={{ fontSize: 14, color: colors.muted }}>A local agent in {to?.city} will deliver it shortly.</Text>
          )}
        </View>
      )}

      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 21, fontWeight: '700', marginBottom: 8 }}>Shipment history</Text>
        {scans.map((scan, i) => (
          // Scans arrive one by one when the screen opens; a new scan slides in at the top and pushes the rest down.
          <Animated.View key={`${scan.kind}-${scan.at}`} entering={riseIn(Math.min(i, 8) * 45)} layout={listItem.layout} style={{ flexDirection: 'row', gap: 16 }}>
            <View style={{ width: 12, alignItems: 'center' }}>
              <View style={{ marginTop: 6, width: i === 0 ? 12 : 8, height: i === 0 ? 12 : 8, borderRadius: 6, backgroundColor: i === 0 ? colors.accent : colors.ink, borderWidth: i === 0 ? 2 : 0, borderColor: colors.ink }} />
              {i < scans.length - 1 && <View style={{ flex: 1, width: 1, backgroundColor: colors.line }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 16, gap: 2 }}>
              <Text style={{ fontSize: 17, fontWeight: i === 0 ? '700' : '500' }}>{scan.title}</Text>
              <Text style={{ fontSize: 14, color: colors.muted }}>
                {scan.place} · {formatTime(scan.at)}
              </Text>
            </View>
          </Animated.View>
        ))}
        {demo && !isFinished(status) && <Text style={{ fontSize: 14, color: colors.muted }}>Demo: days of hub travel play out in about a minute.</Text>}
      </View>

      <View style={{ borderRadius: radius.large, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.line, paddingHorizontal: 20 }}>
        {rows.map(([label, value], i) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
            <Text style={{ fontSize: 15, color: colors.muted }}>{label}</Text>
            <Text selectable style={{ flexShrink: 1, textAlign: 'right', fontSize: 15, fontVariant: ['tabular-nums'] }}>
              {value}
            </Text>
          </View>
        ))}
      </View>

      {canReturn && (
        <Button
          title="Request a return"
          tone="quiet"
          onPress={() => {
            const id = requestReturn(order.id);
            if (id) router.replace(`/package/${id}`);
          }}
        />
      )}
    </ScrollView>
  );
}
