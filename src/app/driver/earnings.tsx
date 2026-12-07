import { ScrollView, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRIVER_SHARE, PAY_PER_DROP } from '@/config/rates';
import { useDriver, useRouteStops } from '@/components/driver-context';
import { CSS_EASE_OUT, NumericText } from '@/components/motion';
import { Text } from '@/components/text';
import { Icon, icons } from '@/components/ui';
import { colors, radius } from '@/theme';
import { totals } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { routeSummary } from '@/utils/route';

/** Sample earnings for the six days before today. */
const PAST_DAYS = [1240, 980, 1560, 1310, 1720, 890];
const CHART_HEIGHT = 140;
const money = formatMoney;

function dayLabel(daysAgo: number) {
  if (daysAgo === 0) return 'Today';
  const day = new Date(Date.now() - daysAgo * 86_400_000);
  return day.toLocaleDateString(undefined, { weekday: 'short' });
}

export default function Earnings() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { done } = useDriver();
  const today = totals(done);
  const route = routeSummary(useRouteStops());
  const week = [...PAST_DAYS, today.earned + route.pay];
  const weekTotal = week.reduce((a, b) => a + b, 0);
  const highest = Math.max(...week, 1);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 24 }}>
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 15, color: colors.muted }}>Last 7 days</Text>
        <NumericText value={money(weekTotal)} style={{ fontSize: 40, fontWeight: '800' }} />
      </View>

      <View
        accessibilityLabel={`Earnings by day: ${week.map((v, i) => `${dayLabel(week.length - 1 - i)} ${money(v)}`).join(', ')}`}
        style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: CHART_HEIGHT + 28, padding: 16, paddingBottom: 0, borderRadius: radius.large, backgroundColor: colors.grey }}>
        {week.map((value, i) => {
          const isToday = i === week.length - 1;
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <Animated.View
                style={[
                  { width: '100%', height: Math.max(6, (value / highest) * (CHART_HEIGHT - 20)), borderRadius: 8, backgroundColor: isToday ? colors.accent : colors.ink, transformOrigin: 'bottom' },
                  !reduced && {
                    animationName: { from: { transform: [{ scaleY: 0 }] }, to: { transform: [{ scaleY: 1 }] } },
                    animationDuration: '600ms',
                    animationDelay: `${80 + i * 55}ms`,
                    animationTimingFunction: CSS_EASE_OUT,
                    animationFillMode: 'backwards',
                  },
                ]}
              />
              <Text style={{ fontSize: 12, color: isToday ? colors.ink : colors.muted, fontWeight: isToday ? '700' : '400', marginBottom: 8 }}>{dayLabel(week.length - 1 - i)}</Text>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          ['Today', money(today.earned + route.pay)],
          ['Jobs today', String(today.jobs + route.delivered)],
          ['Distance', `${today.km} km`],
        ].map(([label, value]) => (
          <View key={label} style={{ flex: 1, gap: 4, padding: 14, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line }}>
            <Text style={{ fontSize: 14, color: colors.muted }}>{label}</Text>
            <NumericText value={value} style={{ fontSize: 19, fontWeight: '700' }} />
          </View>
        ))}
      </View>

      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 21, fontWeight: '700' }}>Today’s jobs</Text>
        {done.map((j) => (
          <View key={j.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
              <Icon name={icons.check} size={18} color={colors.green} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: '700' }}>
                {j.item}, #{j.id}
              </Text>
              <Text style={{ fontSize: 14, color: colors.muted }}>
                {j.customer}, {j.km} km by {j.vehicle}
              </Text>
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.green, fontVariant: ['tabular-nums'] }}>+{money(j.payout)}</Text>
          </View>
        ))}
      </View>

      <Text style={{ fontSize: 14, color: colors.muted }}>Past days are sample figures. Drivers keep {Math.round(DRIVER_SHARE * 100)}% of each Express price and earn {formatMoney(PAY_PER_DROP)} for each delivered route drop in this demo.</Text>
    </ScrollView>
  );
}
