import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDriver, useRouteStops } from '@/components/driver-context';
import { riseIn, SuccessMark } from '@/components/motion';
import { Text } from '@/components/text';
import { Button, Icon, icons, Press } from '@/components/ui';
import { colors, fonts, radius } from '@/theme';
import { checkCode, deliveryCode, mapsUrl } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { FAIL_REASONS, nextStop, outcomeFor, OUTCOME_COPY, type FailReason } from '@/utils/route';
import { MAX_ATTEMPTS } from '@/utils/shipping';

const CONSEQUENCE = {
  attempted: 'We’ll try again on the next working day.',
  rescheduled: 'The parcel comes off today’s route and goes out again on the new day.',
  rto: 'The parcel goes back to the seller (return to origin).',
};

export default function StopScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const stops = useRouteStops();
  const { completeStop } = useDriver();
  const [code, setCode] = useState('');
  const [cashTaken, setCashTaken] = useState(false);
  const [failing, setFailing] = useState(false);
  const [reason, setReason] = useState<FailReason | null>(null);

  const index = stops.findIndex((s) => s.id === id);
  const stop = stops[index];
  if (!stop) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 17 }}>This drop isn’t on today’s route.</Text>
      </View>
    );
  }

  const codeOk = checkCode(stop.id, code);
  const canDeliver = codeOk && (!stop.cod || cashTaken);
  const attempts = stop.attempts ?? 0;
  const failOutcome = reason ? outcomeFor(reason.id, attempts) : null;
  const next = nextStop(stops.filter((s) => s.id !== stop.id));

  const finish = (delivered: boolean) => {
    if (process.env.EXPO_OS === 'ios') Haptics.notificationAsync(delivered ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    completeStop(stop, delivered ? { delivered: true } : { delivered: false, reason: reason! });
    setFailing(false);
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 18 }}>
      <Stack.Screen options={{ title: `Drop ${index + 1} of ${stops.length}` }} />

      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 28, fontWeight: '700' }}>{stop.consignee}</Text>
        <Text selectable style={{ fontSize: 16, color: colors.muted }}>
          {stop.address}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, gap: 2, padding: 14, borderRadius: radius.medium, backgroundColor: colors.grey }}>
          <Text style={{ fontSize: 13, color: colors.muted }}>Parcel</Text>
          <Text style={{ fontSize: 16, fontWeight: '600' }}>{stop.item}</Text>
          <Text selectable style={{ fontSize: 13, color: colors.muted, fontVariant: ['tabular-nums'] }}>
            AWB {stop.awb}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 2, padding: 14, borderRadius: radius.medium, backgroundColor: stop.cod ? colors.accentSoft : colors.grey }}>
          <Text style={{ fontSize: 13, color: colors.muted }}>Payment</Text>
          <Text style={{ fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{stop.cod ? formatMoney(stop.cod) : 'Prepaid'}</Text>
          <Text style={{ fontSize: 13, color: colors.muted }}>{stop.cod ? 'Collect in cash' : 'Nothing to collect'}</Text>
        </View>
      </View>

      <Press label="Navigate to this address" onPress={() => Linking.openURL(mapsUrl(stop.address, process.env.EXPO_OS))} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.medium, backgroundColor: colors.accent }}>
        <Icon name={icons.directions} size={18} />
        <Text style={{ fontSize: 17, fontWeight: '700' }}>Navigate</Text>
      </Press>

      {stop.status !== 'pending' ? (
        <Animated.View entering={riseIn()} style={{ gap: 14, padding: 20, borderRadius: radius.large, borderWidth: 1, borderColor: colors.line }}>
          {stop.status === 'delivered' && <SuccessMark size={56} />}
          <Text style={{ fontSize: 21, fontWeight: '700', color: stop.status === 'delivered' ? colors.green : colors.ink }}>{OUTCOME_COPY[stop.status]}</Text>
          {stop.status !== 'delivered' && <Text style={{ fontSize: 15, color: colors.muted }}>{CONSEQUENCE[stop.status]}</Text>}
          {next ? <Button title={`Next: ${next.consignee}`} onPress={() => router.replace(`/driver/stop/${next.id}`)} /> : <Button title="Back to route" onPress={() => router.back()} />}
        </Animated.View>
      ) : failing ? (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 19, fontWeight: '700' }}>What happened?</Text>
          {FAIL_REASONS.map((r) => (
            <Press key={r.id} label={r.label} selected={reason?.id === r.id} onPress={() => setReason(r)} style={{ minHeight: 52, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.medium, borderWidth: reason?.id === r.id ? 2 : 1, borderColor: reason?.id === r.id ? colors.ink : colors.line, backgroundColor: reason?.id === r.id ? colors.accentSoft : colors.surface }}>
              <Text style={{ fontSize: 16 }}>{r.label}</Text>
            </Press>
          ))}
          {failOutcome && (
            <Text style={{ fontSize: 15, color: colors.muted }}>
              {failOutcome === 'rto' && reason?.id !== 'refused' ? `This is attempt ${MAX_ATTEMPTS} of ${MAX_ATTEMPTS}. ` : ''}
              {CONSEQUENCE[failOutcome]}
            </Text>
          )}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button title="Cancel" tone="quiet" onPress={() => setFailing(false)} />
            </View>
            <View style={{ flex: 2 }}>
              <Button title={failOutcome ? 'Save' : 'Pick a reason'} disabled={!reason} onPress={() => finish(false)} />
            </View>
          </View>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>Delivery OTP from {stop.consignee.split(' ')[0]}</Text>
            <TextInput
              accessibilityLabel="Delivery OTP"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              placeholder="0000"
              placeholderTextColor={colors.muted}
              style={{ minHeight: 60, textAlign: 'center', fontSize: 30, fontFamily: fonts.bold, color: colors.ink, backgroundColor: colors.grey, borderRadius: radius.medium, borderWidth: 2, borderColor: code.length === 4 ? (codeOk ? colors.green : colors.red) : 'transparent' }}
            />
            <Text style={{ fontSize: 14, color: code.length === 4 && !codeOk ? colors.red : colors.muted }}>
              {code.length === 4 && !codeOk ? 'That OTP doesn’t match. Ask again.' : `Demo: the OTP is ${deliveryCode(stop.id)}.${stop.orderId ? ' The customer sees it on their shipment screen.' : ''}`}
            </Text>
          </View>

          {stop.cod ? (
            <Press label={`I collected ${formatMoney(stop.cod)} in cash`} selected={cashTaken} onPress={() => setCashTaken(!cashTaken)} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: radius.medium, borderWidth: 1, borderColor: cashTaken ? colors.ink : colors.line }}>
              <View style={{ width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink, backgroundColor: cashTaken ? colors.ink : 'transparent' }}>
                {cashTaken && <Icon name={icons.check} size={14} color={colors.accent} />}
              </View>
              <Text style={{ fontSize: 16 }}>I collected {formatMoney(stop.cod)} in cash</Text>
            </Press>
          ) : null}

          <Button title="Mark delivered" disabled={!canDeliver} onPress={() => finish(true)} />
          <Button title="Couldn’t deliver" tone="quiet" onPress={() => setFailing(true)} />
          {attempts > 0 && <Text style={{ fontSize: 14, color: colors.muted }}>Attempt {attempts + 1} of {MAX_ATTEMPTS}.</Text>}
        </View>
      )}
    </ScrollView>
  );
}
