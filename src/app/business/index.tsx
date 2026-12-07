import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBooking, useNow, type Order } from '@/components/booking-context';
import { useDriver } from '@/components/driver-context';
import { listItem, NumericText } from '@/components/motion';
import { SELLER_NAME, switchTo } from '@/components/roles';
import { Text } from '@/components/text';
import { Avatar, Button, Chip, Icon, icons, Press, StatusPill } from '@/components/ui';
import { colors, radius } from '@/theme';
import { formatMoney } from '@/utils/money';
import { isFinished, placeFor, scansAt, shipmentStatus, type ShipmentStatus } from '@/utils/shipping';

const FILTERS = ['All', 'In transit', 'Out for delivery', 'Delivered', 'Returns', 'Cash on delivery'] as const;
type Filter = (typeof FILTERS)[number];

type Row = { order: Order; status: ShipmentStatus };

const isReturn = (r: Row) => r.status === 'Returning to seller' || r.status === 'Returned' || Boolean(r.order.ship?.returnOf);

function matches(filter: Filter, r: Row): boolean {
  switch (filter) {
    case 'All':
      return true;
    case 'In transit':
      return ['Booked', 'Picked up', 'In transit'].includes(r.status);
    case 'Out for delivery':
      return ['Out for delivery', 'Delivery attempted', 'Rescheduled'].includes(r.status);
    case 'Delivered':
      return r.status === 'Delivered' && !r.order.ship?.returnOf;
    case 'Returns':
      return isReturn(r);
    case 'Cash on delivery':
      return Boolean(r.order.ship?.cod);
  }
}

export default function Business() {
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { orders } = useBooking();
  const { resetDemo } = useDriver();
  const [filter, setFilter] = useState<Filter>('All');

  const rows: Row[] = orders.filter((o) => o.ship?.seller).map((order) => ({ order, status: shipmentStatus(scansAt(order.ship!, order.bookedAt, now)) }));
  const codDue = rows.filter((r) => r.status === 'Delivered' && r.order.ship?.cod).reduce((sum, r) => sum + (r.order.ship?.cod ?? 0), 0);
  const codPending = rows.filter((r) => !isFinished(r.status) && !isReturn(r) && r.order.ship?.cod).reduce((sum, r) => sum + (r.order.ship?.cod ?? 0), 0);
  const stats = [
    ['Shipments', String(rows.length)],
    ['On the way', String(rows.filter((r) => !isFinished(r.status) && !isReturn(r)).length)],
    ['COD to receive', formatMoney(codDue)],
    ['Returns', String(rows.filter(isReturn).length)],
  ];
  const shown = rows.filter((r) => matches(filter, r));

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={SELLER_NAME.replace('&', '')} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 19, fontWeight: '600' }}>{SELLER_NAME}</Text>
          <Text style={{ fontSize: 14, color: colors.muted }}>Seller, ships from 560034</Text>
        </View>
        <Press label="Switch to customer mode" onPress={() => switchTo('/home')} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.grey }}>
          <Icon name={icons.swap} size={15} />
          <Text style={{ fontSize: 14, fontWeight: '600' }}>Customer</Text>
        </Press>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {stats.map(([label, value]) => (
          <View key={label} style={{ flexBasis: '47%', flexGrow: 1, gap: 4, padding: 14, borderRadius: radius.medium, backgroundColor: colors.grey }}>
            <Text style={{ fontSize: 14, color: colors.muted }}>{label}</Text>
            <NumericText value={value} style={{ fontSize: 22, fontWeight: '700' }} />
          </View>
        ))}
      </View>
      {codPending > 0 && (
        <Text style={{ fontSize: 14, color: colors.muted }}>
          {formatMoney(codPending)} more is out with agents as cash on delivery. Collected cash is paid to you weekly.
        </Text>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button title="New shipment" onPress={() => router.push({ pathname: '/booking', params: { seller: '1' } })} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="Bulk upload" tone="quiet" onPress={() => router.push('/business/bulk')} />
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 21, fontWeight: '700' }}>Shipments</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }} contentInset={{ left: 20, right: 20 }} contentOffset={{ x: -20, y: 0 }}>
          {FILTERS.map((f) => (
            <Chip key={f} title={f} selected={f === filter} onPress={() => setFilter(f)} />
          ))}
        </ScrollView>
        {shown.length === 0 && <Text style={{ fontSize: 15, color: colors.muted, paddingVertical: 12 }}>No shipments here.</Text>}
        <LayoutAnimationConfig skipEntering>
        {shown.map(({ order, status }) => {
          const ship = order.ship!;
          const to = placeFor(ship.toPin);
          return (
            <Animated.View key={order.id} {...listItem}>
            <Press label={`${order.id}, ${order.item} for ${ship.consignee}, ${status}`} onPress={() => router.push(`/package/${order.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
                <Icon name={icons.box} size={20} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={{ flexShrink: 1, fontSize: 16, fontWeight: '700' }}>{order.item}</Text>
                  <StatusPill delivered={isFinished(status)} label={status} />
                </View>
                <Text style={{ fontSize: 14, color: colors.muted }}>
                  {ship.consignee}, {to?.city ?? ship.toPin}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  AWB {ship.awb}
                  {ship.cod ? ` · COD ${formatMoney(ship.cod)}` : ' · Prepaid'}
                </Text>
              </View>
            </Press>
            </Animated.View>
          );
        })}
        </LayoutAnimationConfig>
      </View>

      {/* Moves with the list above so it never jumps over rows that are still sliding. */}
      <Animated.View layout={listItem.layout}>
        <Press label="Reset demo data" onPress={resetDemo} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 15, color: colors.muted, textDecorationLine: 'underline' }}>Reset demo data</Text>
        </Press>
      </Animated.View>
    </ScrollView>
  );
}
