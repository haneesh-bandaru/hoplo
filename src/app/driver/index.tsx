import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HOME_CITY } from '@/config/market';
import { ItemArt } from '@/components/art';
import { useDriver, useRouteStops } from '@/components/driver-context';
import { RouteTab } from '@/components/route-tab';
import { DRIVER_NAME, switchTo } from '@/components/roles';
import { Text } from '@/components/text';
import { Avatar, Button, Icon, icons, Press } from '@/components/ui';
import { colors, radius } from '@/theme';
import { stepNumber, STEP_COPY, totals, type Job } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { routeSummary } from '@/utils/route';

/** Seconds a driver has to answer a request before it goes to someone else. */
const OFFER_SECONDS = 15;
const money = formatMoney;

type Tab = 'on-demand' | 'route';

function Route({ from, to, light }: { from: string; to: string; light?: boolean }) {
  const line = light ? colors.accentInk : colors.muted;
  return (
    <View style={{ gap: 4 }}>
      {[from, to].map((place, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 10, height: 10, borderRadius: i ? 2 : 5, backgroundColor: colors.ink }} />
          <Text style={{ fontSize: 16, color: i ? colors.ink : line }}>{place}</Text>
        </View>
      ))}
    </View>
  );
}

function Offer({ job, onAccept, onSkip }: { job: Job; onAccept: () => void; onSkip: () => void }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (process.env.EXPO_OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    const timer = setTimeout(onSkip, OFFER_SECONDS * 1000);
    return () => clearTimeout(timer);
    // A new timer per request; onSkip changes identity every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.id]);

  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)} style={{ gap: 16, padding: 20, borderRadius: radius.large, borderCurve: 'continuous', backgroundColor: colors.accent }}>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, fontWeight: '700' }}>New request</Text>
          <Text style={{ fontSize: 15, color: colors.accentInk }}>{job.customer}</Text>
        </View>
        <View accessibilityLabel={`${OFFER_SECONDS} seconds to answer`} style={{ height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(28,28,28,0.15)' }}>
          <Animated.View
            style={[
              { height: 6, borderRadius: 3, backgroundColor: colors.ink, width: '100%' },
              !reduced && {
                animationName: { from: { width: '100%' }, to: { width: '0%' } },
                animationDuration: `${OFFER_SECONDS}s`,
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards',
              },
            ]}
          />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          <ItemArt name={job.vehicle} size={40} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{job.item}</Text>
          <Text style={{ fontSize: 15, color: colors.accentInk }}>{job.km} km, by {job.vehicle}{job.handling.length ? `, ${job.handling.join(', ')}` : ''}</Text>
        </View>
        <Text style={{ fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{money(job.payout)}</Text>
      </View>

      <Route from={job.pickup} to={job.dropoff} light />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button title="Decline" tone="quiet" onPress={onSkip} />
        </View>
        <View style={{ flex: 2 }}>
          <Button title="Accept" onPress={onAccept} />
        </View>
      </View>
    </Animated.View>
  );
}

function Waiting() {
  const reduced = useReducedMotion();
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20, borderRadius: radius.large, borderWidth: 1, borderColor: colors.line }}>
      <Animated.View
        style={[
          { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.green },
          !reduced && { animationName: { from: { opacity: 0.25 }, to: { opacity: 1 } }, animationDuration: '800ms', animationIterationCount: 'infinite', animationDirection: 'alternate' },
        ]}
      />
      <Text style={{ fontSize: 16, color: colors.muted }}>Looking for requests nearby…</Text>
    </View>
  );
}

export default function DriverHome() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === 'route' ? 'route' : 'on-demand');
  const { online, setOnline, offers, job, done, accept, skip, resetDemo } = useDriver();
  const stops = useRouteStops();
  const route = routeSummary(stops);
  const today = totals(done);
  const offer = offers[0];
  const active = job && job.step !== 'done' ? job : null;

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={DRIVER_NAME} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 19, fontWeight: '600' }}>{DRIVER_NAME}</Text>
          <Text style={{ fontSize: 14, color: colors.muted }}>Delivery partner, {HOME_CITY.hub}</Text>
        </View>
        <Press label="Switch to customer mode" onPress={() => switchTo('/home')} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.grey }}>
          <Icon name={icons.swap} size={15} />
          <Text style={{ fontSize: 14, fontWeight: '600' }}>Customer</Text>
        </Press>
      </View>

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: colors.grey }}>
        {(
          [
            ['on-demand', 'On-demand'],
            ['route', `Delivery route (${route.total - route.done})`],
          ] as const
        ).map(([value, title]) => (
          <Press key={value} label={title} selected={tab === value} onPress={() => setTab(value)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: tab === value ? colors.surface : 'transparent' }}>
            <Text style={{ fontSize: 15, fontWeight: tab === value ? '700' : '500' }}>{title}</Text>
          </Press>
        ))}
      </View>

      {tab === 'route' ? (
        <RouteTab stops={stops} />
      ) : (
      <>
      <Press
        label={online ? 'Go offline' : 'Go online'}
        onPress={() => setOnline(!online)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, borderRadius: radius.large, backgroundColor: online ? colors.ink : colors.grey, transitionProperty: 'backgroundColor', transitionDuration: 200 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 21, fontWeight: '700', color: online ? '#FFFFFF' : colors.ink }}>{online ? 'You’re online' : 'You’re offline'}</Text>
          <Text style={{ fontSize: 15, color: online ? '#C9CBCE' : colors.muted }}>{online ? 'New requests appear below' : 'Go online to get delivery requests'}</Text>
        </View>
        <Switch
          accessibilityLabel="Online"
          value={online}
          onValueChange={setOnline}
          trackColor={{ true: colors.accent, false: '#D5D8DB' }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="#D5D8DB"
        />
      </Press>

      <Press label={`Earnings: ${money(today.earned + route.pay)} today. See the week`} onPress={() => router.push('/driver/earnings')} style={{ flexDirection: 'row', gap: 10 }}>
        {[
          ['Today', money(today.earned + route.pay)],
          ['Jobs', String(today.jobs)],
          ['Distance', `${today.km} km`],
        ].map(([label, value]) => (
          <View key={label} style={{ flex: 1, gap: 4, padding: 14, borderRadius: radius.medium, backgroundColor: colors.grey }}>
            <Text style={{ fontSize: 14, color: colors.muted }}>{label}</Text>
            <Text style={{ fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{value}</Text>
          </View>
        ))}
      </Press>

      {active ? (
        <Press label="Open current job" onPress={() => router.push('/driver/job')} style={{ gap: 12, padding: 20, borderRadius: radius.large, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.accentSoft }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 15, fontWeight: '700' }}>Current job, step {stepNumber(active.step)} of 4</Text>
            <Icon name={icons.chevron} size={15} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{STEP_COPY[active.step as keyof typeof STEP_COPY].title}</Text>
          <Route from={active.pickup} to={active.dropoff} />
        </Press>
      ) : online && offer ? (
        <Offer
          key={offer.id}
          job={offer}
          onSkip={() => skip(offer.id)}
          onAccept={() => {
            accept(offer);
            router.push('/driver/job');
          }}
        />
      ) : online ? (
        <Waiting />
      ) : null}

      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 21, fontWeight: '700' }}>Completed today</Text>
        {done.map((j) => (
          <View key={j.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
              <Icon name={icons.check} size={20} color={colors.green} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 17, fontWeight: '700' }}>{j.item}</Text>
              <Text style={{ fontSize: 15, color: colors.muted }}>{j.pickup} to {j.dropoff}</Text>
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.green, fontVariant: ['tabular-nums'] }}>+{money(j.payout)}</Text>
          </View>
        ))}
      </View>
      </>
      )}

      <Press label="Reset demo data" onPress={resetDemo} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 15, color: colors.muted, textDecorationLine: 'underline' }}>Reset demo data</Text>
      </Press>
    </ScrollView>
  );
}
