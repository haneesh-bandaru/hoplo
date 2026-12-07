import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/config/brand';
import { Parcel } from '@/components/art';
import { emptyDraft, useBooking, useNow, type Order } from '@/components/booking-context';
import { useDriver, useRouteStops } from '@/components/driver-context';
import { listItem } from '@/components/motion';
import { CUSTOMER_NAME, switchTo } from '@/components/roles';
import { formatMoney } from '@/utils/money';
import { Text } from '@/components/text';
import { Avatar, Icon, icons, Press, StatusPill, type IconName } from '@/components/ui';
import { colors, fonts, radius } from '@/theme';
import { nearestOrder, orderProgress, orderStatus } from '@/utils/orders';
import { dropProgress } from '@/utils/route';
import { placeFor } from '@/utils/shipping';
import { stageAt, stageTitle } from '@/utils/tracking';

const formatDay = (time: number) =>
  new Date(time).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

function statusOf(order: Order, now: number) {
  const status = orderStatus(order, now);
  if (order.ship) return { delivered: status.finished, title: status.label, label: status.label };
  return { delivered: status.finished, title: stageTitle(stageAt(orderProgress(order, now))), label: status.label };
}

function subtitle(order: Order, delivered: boolean) {
  if (order.ship) {
    const to = placeFor(order.ship.toPin);
    const incoming = order.ship.consignee === CUSTOMER_NAME;
    return `${order.item}, ${incoming ? `to you${order.ship.cod ? `, COD ${formatMoney(order.ship.cod)}` : ''}` : `to ${order.ship.consignee}, ${to?.city}`}`;
  }
  return delivered ? `${order.item}, received ${formatDay(order.bookedAt + order.tripMs)}` : `${order.item}, ${order.pickup} to ${order.dropoff}`;
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { orders: allOrders, setDraft } = useBooking();
  // The seller's shipments live in business mode.
  const orders = allOrders.filter((o) => !o.ship?.seller);
  const { resetDemo } = useDriver();
  const [query, setQuery] = useState('');
  const [notFound, setNotFound] = useState(false);
  const latest = nearestOrder(orders, now);
  const latestStatus = statusOf(latest, now);
  const routeStops = useRouteStops();
  // Live map: a same-day ride on its way, else a parcel out for delivery on today's route.
  const mapOrder =
    orders.find((o) => !o.ship && !orderStatus(o, now).finished) ??
    orders.find((o) => o.ship && dropProgress(routeStops, o.id)?.status === 'pending') ??
    orders.find((o) => !o.ship) ??
    latest;

  const track = () => {
    const wanted = query.trim().replace(/^#/, '').toUpperCase();
    const match = orders.find((o) => o.id === wanted || o.id === `HP-${wanted}`);
    setNotFound(!match);
    if (match) router.push(`/package/${match.id}`);
  };

  const actions: { label: string; icon: IconName; onPress: () => void }[] = [
    {
      label: 'Ask AI',
      icon: icons.sparkles,
      onPress: () => router.push('/assistant'),
    },
    {
      label: 'Send',
      icon: icons.send,
      onPress: () => {
        setDraft(emptyDraft);
        router.push('/booking');
      },
    },
    {
      label: 'Ship',
      icon: icons.truck,
      onPress: () => router.push({ pathname: '/booking', params: { mode: 'standard' } }),
    },
    {
      label: 'Live map',
      icon: icons.map,
      onPress: () => router.push(`/track/${mapOrder.id}`),
    },
  ];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 96,
          paddingHorizontal: 20,
          gap: 20,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={CUSTOMER_NAME} size={40} />
          <Text style={{ flex: 1, fontSize: 19, fontWeight: '600' }}>{CUSTOMER_NAME}</Text>
          <Press
            label="Switch to driver mode"
            onPress={() => switchTo('/driver')}
            style={{
              minHeight: 40,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              borderRadius: 20,
              backgroundColor: colors.grey,
            }}>
            <Icon name={icons.swap} size={15} />
            <Text style={{ fontSize: 14, fontWeight: '600' }}>Driver</Text>
          </Press>
        </View>

        <View style={{ gap: 6 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              minHeight: 52,
              paddingHorizontal: 16,
              borderRadius: radius.medium,
              borderCurve: 'continuous',
              backgroundColor: colors.grey,
            }}>
            <Icon name={icons.search} color={colors.muted} />
            <TextInput
              accessibilityLabel="Track a package by number"
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                setNotFound(false);
              }}
              onSubmitEditing={track}
              returnKeyType="search"
              autoCapitalize="characters"
              placeholder="Track package, e.g. HP-4822"
              placeholderTextColor={colors.muted}
              style={{
                flex: 1,
                fontSize: 17,
                fontFamily: fonts.regular,
                color: colors.ink,
              }}
            />
          </View>
          {notFound && <Text style={{ fontSize: 15, color: colors.red }}>No parcel with that number.</Text>}
        </View>

        <Press
          label={`Nearest delivery ${latest.id}, ${latestStatus.title}`}
          onPress={() => router.push(`/package/${latest.id}`)}
          style={{
            minHeight: 190,
            overflow: 'hidden',
            padding: 22,
            justifyContent: 'space-between',
            borderRadius: radius.large,
            backgroundColor: colors.accent,
          }}>
          <View style={{ gap: 4 }}>
            <Text style={{ fontSize: 15 }}>Nearest delivery</Text>
            <Text
              selectable
              style={{
                fontSize: 26,
                fontWeight: '700',
                fontVariant: ['tabular-nums'],
              }}>
              #{latest.id}
            </Text>
          </View>
          <View style={{ gap: 2, paddingRight: 110 }}>
            <Text style={{ fontSize: 17, fontWeight: '700' }}>{latestStatus.title}</Text>
            <Text style={{ fontSize: 15, color: colors.accentInk }}>
              {latest.ship ? subtitle(latest, latestStatus.delivered) : `${latest.item} to ${latest.dropoff}`}
            </Text>
          </View>
          <View style={{ position: 'absolute', right: -14, bottom: -18 }}>
            <Parcel size={140} />
          </View>
        </Press>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {actions.map((a) => (
            <Press
              key={a.label}
              label={a.label}
              onPress={a.onPress}
              style={{
                flex: 1,
                minHeight: 92,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderRadius: radius.medium,
                borderWidth: 1,
                borderColor: colors.line,
              }}>
              <Icon name={a.icon} size={22} />
              <Text style={{ fontSize: 15 }}>{a.label}</Text>
            </Press>
          ))}
        </View>

        <Press
          label={`${BRAND.businessName}: ship your customers' orders`}
          onPress={() => switchTo('/business')}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: radius.large, backgroundColor: colors.ink }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#FFFFFF' }}>Selling online?</Text>
            <Text style={{ fontSize: 15, color: '#C9CBCE' }}>Bulk shipping, cash on delivery and returns with {BRAND.businessName}</Text>
          </View>
          <Icon name={icons.chevron} size={16} color={colors.accent} />
        </Press>

        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 21, fontWeight: '700' }}>Shipping history</Text>
          <LayoutAnimationConfig skipEntering>
          {orders.map((order) => {
            const status = statusOf(order, now);
            return (
              <Animated.View key={order.id} {...listItem}>
              <Press
                label={`${order.id}, ${order.item}, ${status.title}`}
                onPress={() => router.push(`/package/${order.id}`)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  paddingVertical: 10,
                }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: colors.grey,
                  }}>
                  <Icon name={icons.box} size={22} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: 17,
                      fontWeight: '700',
                      fontVariant: ['tabular-nums'],
                    }}>
                    #{order.id}
                  </Text>
                  <Text style={{ fontSize: 15, color: colors.muted }}>
                    {subtitle(order, status.delivered)}
                  </Text>
                </View>
                <StatusPill delivered={status.delivered} label={status.label} />
              </Press>
              </Animated.View>
            );
          })}
          </LayoutAnimationConfig>
        </View>

        {/* Moves with the list above so it never jumps over rows that are still sliding. */}
        <Animated.View layout={listItem.layout} style={{ alignSelf: 'flex-start' }}>
          <Press label="Reset demo data" onPress={resetDemo} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontSize: 15, color: colors.muted, textDecorationLine: 'underline' }}>Reset demo data</Text>
          </Press>
        </Animated.View>
      </ScrollView>
      <View style={{ position: 'absolute', right: 20, bottom: insets.bottom + 16 }}>
        <Press
          label="Chat with the assistant"
          onPress={() => router.push('/chat')}
          style={{
            minHeight: 56,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingHorizontal: 22,
            borderRadius: 28,
            backgroundColor: colors.ink,
            boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
          }}>
          <Icon name={icons.chat} color={colors.accent} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#FFFFFF' }}>Chat</Text>
        </Press>
      </View>
    </View>
  );
}
