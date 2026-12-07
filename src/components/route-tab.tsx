import { router } from 'expo-router';
import { View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';

import { HOME_CITY } from '@/config/market';
import { CSS_EASE_OUT, listItem, NumericText } from '@/components/motion';
import { Text } from '@/components/text';
import { Icon, icons, Press } from '@/components/ui';
import { colors, radius } from '@/theme';
import { formatMoney } from '@/utils/money';
import { nextStop, OUTCOME_COPY, PAY_PER_DROP, routeSummary, type Stop } from '@/utils/route';

const shortAddress = (address: string) => address.split(',').slice(-2).join(',').trim();

function StopTag({ stop }: { stop: Stop }) {
  if (stop.status === 'pending') {
    return <Text style={{ fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{stop.cod ? `COD ${formatMoney(stop.cod)}` : 'Prepaid'}</Text>;
  }
  const good = stop.status === 'delivered';
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: good ? '#E3F1E8' : colors.grey }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: good ? colors.green : colors.ink }}>{OUTCOME_COPY[stop.status]}</Text>
    </View>
  );
}

/** The delivery agent's list of drops for the day, with cash and pay so far. */
export function RouteTab({ stops }: { stops: Stop[] }) {
  const summary = routeSummary(stops);
  const next = nextStop(stops);

  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, padding: 20, borderRadius: radius.large, backgroundColor: colors.ink }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ fontSize: 21, fontWeight: '700', color: '#FFFFFF' }}>Today’s route</Text>
          <Text style={{ fontSize: 15, color: '#C9CBCE', fontVariant: ['tabular-nums'] }}>
            {summary.done} of {summary.total} done
          </Text>
        </View>
        <View accessibilityLabel={`${summary.done} of ${summary.total} drops done`} style={{ height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.18)' }}>
          <Animated.View style={{ height: 6, width: `${summary.total ? (summary.done / summary.total) * 100 : 0}%`, backgroundColor: colors.accent, transitionProperty: 'width', transitionDuration: 500, transitionTimingFunction: CSS_EASE_OUT }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[
            ['Delivered', String(summary.delivered)],
            ['Failed', String(summary.failed)],
            ['Cash', formatMoney(summary.cash)],
            ['Pay', formatMoney(summary.pay)],
          ].map(([label, value]) => (
            <View key={label} style={{ gap: 2 }}>
              <Text style={{ fontSize: 13, color: '#C9CBCE' }}>{label}</Text>
              <NumericText value={value} style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF' }} />
            </View>
          ))}
        </View>
      </View>

      {next ? (
        <Press label={`Next drop: ${next.consignee}`} onPress={() => router.push(`/driver/stop/${next.id}`)} style={{ gap: 6, padding: 20, borderRadius: radius.large, backgroundColor: colors.accent }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 15, fontWeight: '700' }}>Next drop</Text>
            <Icon name={icons.chevron} size={15} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{next.consignee}</Text>
          <Text style={{ fontSize: 15, color: colors.accentInk }}>{next.address}</Text>
          <Text style={{ fontSize: 15, fontWeight: '600' }}>{next.cod ? `Collect ${formatMoney(next.cod)} cash` : 'Prepaid, nothing to collect'}</Text>
        </Press>
      ) : (
        <View style={{ gap: 4, padding: 20, borderRadius: radius.large, borderWidth: 1, borderColor: colors.line }}>
          <Text style={{ fontSize: 19, fontWeight: '700' }}>Route finished</Text>
          <Text style={{ fontSize: 15, color: colors.muted }}>
            Deposit {formatMoney(summary.cash)} cash at the {HOME_CITY.hub} before you sign off.
          </Text>
        </View>
      )}

      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 21, fontWeight: '700', marginBottom: 6 }}>All drops</Text>
        <LayoutAnimationConfig skipEntering>
        {stops.map((stop, i) => (
          <Animated.View key={stop.id} {...listItem}>
          <Press label={`Drop ${i + 1}, ${stop.consignee}, ${stop.status === 'pending' ? 'to do' : OUTCOME_COPY[stop.status]}`} onPress={() => router.push(`/driver/stop/${stop.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: stop.status === 'pending' ? colors.grey : colors.ink }}>
              {stop.status === 'pending' ? <Text style={{ fontSize: 15, fontWeight: '700' }}>{i + 1}</Text> : <Icon name={icons.check} size={16} color={colors.accent} />}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: '700' }}>
                {stop.consignee}
                {stop.orderId ? ' · in app' : ''}
              </Text>
              <Text style={{ fontSize: 14, color: colors.muted }}>
                {stop.item}, {shortAddress(stop.address)}
              </Text>
            </View>
            <StopTag stop={stop} />
          </Press>
          </Animated.View>
        ))}
        </LayoutAnimationConfig>
      </View>
      <Text style={{ fontSize: 14, color: colors.muted }}>You earn {formatMoney(PAY_PER_DROP)} for each delivered drop. Drops marked “in app” are real shipments booked in this demo.</Text>
    </View>
  );
}
