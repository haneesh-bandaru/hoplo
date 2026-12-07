import * as Haptics from 'expo-haptics';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image, KeyboardAvoidingView, Linking, TextInput, View } from 'react-native';
import Animated, { Easing, FadeIn, ReduceMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDriver, type ActiveJob } from '@/components/driver-context';
import { SuccessMark } from '@/components/motion';
import { RouteMap } from '@/components/route-map';
import { Text } from '@/components/text';
import { Button, Icon, icons, Press } from '@/components/ui';
import { colors, fonts, radius } from '@/theme';
import { addressFor, checkCode, deliveryCode, mapsUrl, stepNumber, STEP_COPY, type JobStep } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';

// Where the vehicle sits on the map for each step, and how long the drive takes.
const MAP_AT: Record<JobStep, { from: number; to: number; ms: number }> = {
  'to-pickup': { from: 0.15, to: 0.35, ms: 6000 },
  'at-pickup': { from: 0.35, to: 0.35, ms: 0 },
  'to-dropoff': { from: 0.5, to: 1, ms: 9000 },
  'at-dropoff': { from: 1, to: 1, ms: 0 },
  done: { from: 1, to: 1, ms: 0 },
};

function Steps({ step }: { step: JobStep }) {
  const n = stepNumber(step);
  return (
    <View accessibilityLabel={`Step ${Math.min(n, 4)} of 4`} style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= n ? colors.ink : colors.line }} />
      ))}
    </View>
  );
}

function Place({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
        <Icon name={icons.pin} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, color: colors.muted }}>{label}</Text>
        <Text style={{ fontSize: 19, fontWeight: '700' }}>{value}</Text>
        <Text selectable style={{ fontSize: 14, color: colors.muted }}>{addressFor(value)}</Text>
      </View>
      <Press
        label={`Directions to ${value}`}
        onPress={() => Linking.openURL(mapsUrl(value, process.env.EXPO_OS))}
        style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 22, backgroundColor: colors.accent }}>
        <Icon name={icons.directions} size={16} />
        <Text style={{ fontSize: 15, fontWeight: '700' }}>Navigate</Text>
      </Press>
    </View>
  );
}

/** Take a photo, or pick one where there is no camera (like the iOS Simulator). */
async function getPhoto(): Promise<string | null> {
  try {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted) {
      const shot = await ImagePicker.launchCameraAsync({ quality: 0.6 });
      return shot.canceled ? null : shot.assets[0].uri;
    }
  } catch {
    // No camera available: fall through to the photo library.
  }
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  return picked.canceled ? null : picked.assets[0].uri;
}

function ProofPhoto({ uri, onPick }: { uri?: string; onPick: (uri: string) => void }) {
  const pick = async () => {
    const next = await getPhoto();
    if (next) onPick(next);
  };
  return (
    <Press label={uri ? 'Retake the delivery photo' : 'Add a delivery photo'} onPress={pick} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 14, borderRadius: radius.medium, borderWidth: 1, borderStyle: uri ? 'solid' : 'dashed', borderColor: colors.line }}>
      {uri ? (
        <Image source={{ uri }} accessibilityLabel="Delivery photo" style={{ width: 48, height: 48, borderRadius: 10 }} />
      ) : (
        <View style={{ width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
          <Icon name={icons.camera} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>{uri ? 'Photo added' : 'Photo of the parcel'}</Text>
        <Text style={{ fontSize: 14, color: colors.muted }}>{uri ? 'Tap to retake. The customer sees it.' : 'Optional proof of delivery'}</Text>
      </View>
    </Press>
  );
}

function Checklist({ items, checked, onToggle }: { items: string[]; checked: string[]; onToggle: (item: string) => void }) {
  return (
    <View style={{ gap: 8 }}>
      {items.map((item) => {
        const on = checked.includes(item);
        return (
          <Press key={item} label={item} selected={on} onPress={() => onToggle(item)} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: radius.medium, backgroundColor: colors.grey }}>
            <View style={{ width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink, backgroundColor: on ? colors.accent : colors.surface }}>
              {on && <Icon name={icons.check} size={13} />}
            </View>
            <Text style={{ fontSize: 16 }}>{item}</Text>
          </Press>
        );
      })}
    </View>
  );
}

function Body({ job, onNext, onPhoto }: { job: ActiveJob; onNext: () => void; onPhoto: (uri: string) => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const { step } = job;

  if (step === 'to-pickup' || step === 'to-dropoff') {
    const pickup = step === 'to-pickup';
    return (
      <>
        <Place label={pickup ? `Pick up from ${job.customer}` : `Deliver to ${job.customer}`} value={pickup ? job.pickup : job.dropoff} />
        <Button title={STEP_COPY[step].action} onPress={onNext} />
      </>
    );
  }

  if (step === 'at-pickup') {
    const ready = job.handling.every((h) => checked.includes(h));
    return (
      <>
        <Text style={{ fontSize: 16, color: colors.muted }}>
          {job.item}, order #{job.id}.{job.handling.length ? ' Check each note before you leave:' : ''}
        </Text>
        <Checklist items={job.handling} checked={checked} onToggle={(item) => setChecked((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]))} />
        <Button title={STEP_COPY[step].action} onPress={onNext} disabled={!ready} />
      </>
    );
  }

  // at-dropoff: the customer reads out their code.
  const confirm = (value = code) => {
    if (checkCode(job.id, value)) onNext();
    else {
      setWrong(true);
      if (process.env.EXPO_OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };
  return (
    <>
      <ProofPhoto uri={job.photo} onPick={onPhoto} />
      <Text style={{ fontSize: 16, color: colors.muted }}>Ask {job.customer} for the 4-digit delivery code.</Text>
      <TextInput
        accessibilityLabel="Delivery code"
        value={code}
        onChangeText={(value) => {
          const digits = value.replace(/\D/g, '').slice(0, 4);
          setCode(digits);
          setWrong(false);
          if (digits.length === 4) confirm(digits);
        }}
        onSubmitEditing={(e) => confirm(e.nativeEvent.text)}
        keyboardType="number-pad"
        maxLength={4}
        placeholder="0000"
        placeholderTextColor="#B8BBBF"
        style={{ height: 64, textAlign: 'center', fontVariant: ['tabular-nums'], fontSize: 30, fontFamily: fonts.bold, color: colors.ink, borderRadius: radius.medium, borderCurve: 'continuous', borderWidth: 1.5, borderColor: wrong ? colors.red : colors.line, backgroundColor: colors.grey }}
      />
      <Text style={{ fontSize: 14, color: wrong ? colors.red : colors.muted }}>
        {wrong ? 'That code doesn’t match. Check it with the customer.' : `Demo: the code is ${deliveryCode(job.id)}. Customers see it on their parcel screen.`}
      </Text>
      <Button title={STEP_COPY['at-dropoff'].action} onPress={() => confirm()} disabled={code.length < 4} />
    </>
  );
}

export default function DriverJob() {
  const insets = useSafeAreaInsets();
  const { job, advance, attachPhoto, finish } = useDriver();
  const progress = useSharedValue(job ? MAP_AT[job.step].from : 0.15);
  const step = job?.step;

  useEffect(() => {
    if (!step) return;
    const { from, to, ms } = MAP_AT[step];
    progress.set(from);
    // The drive is trip data, so it plays even with reduced motion.
    if (ms) progress.set(withTiming(to, { duration: ms, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never }));
  }, [step, progress]);

  if (!job) return <Redirect href="/driver" />;

  const next = () => {
    if (process.env.EXPO_OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    advance();
  };

  return (
    <KeyboardAvoidingView behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
      <RouteMap progress={progress} />

      <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center' }}>
        <Press label="Back to driver home" onPress={() => (router.canGoBack() ? router.back() : router.replace('/driver'))} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          <Icon name={icons.back} />
        </Press>
        <Text style={{ flex: 1, textAlign: 'center', marginRight: 44, fontSize: 17, fontWeight: '600' }}>#{job.id}</Text>
      </View>

      <View style={{ marginHorizontal: 14, marginBottom: insets.bottom + 8, gap: 16, padding: 20, borderRadius: radius.large, borderCurve: 'continuous', backgroundColor: colors.surface, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}>
        {job.step === 'done' ? (
          <Animated.View entering={FadeIn.duration(250)} style={{ gap: 16, alignItems: 'center' }}>
            <SuccessMark />
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 26, fontWeight: '700' }}>Delivered</Text>
              <Text style={{ fontSize: 16, color: colors.muted, textAlign: 'center' }}>{job.item} handed to {job.customer} at {job.dropoff}.</Text>
            </View>
            <Text style={{ fontSize: 34, fontWeight: '800', color: colors.green, fontVariant: ['tabular-nums'] }}>+{formatMoney(job.payout)}</Text>
            <View style={{ alignSelf: 'stretch' }}>
              <Button
                title="Back to requests"
                onPress={() => {
                  finish();
                  if (router.canGoBack()) router.back();
                  else router.replace('/driver');
                }}
              />
            </View>
          </Animated.View>
        ) : (
          <Animated.View key={job.step} entering={FadeIn.duration(200)} style={{ gap: 16 }}>
            <Steps step={job.step} />
            <View style={{ gap: 2 }}>
              <Text style={{ fontSize: 14, color: colors.muted }}>Step {stepNumber(job.step)} of 4</Text>
              <Text style={{ fontSize: 24, fontWeight: '700' }}>{STEP_COPY[job.step].title}</Text>
            </View>
            <Body job={job} onNext={next} onPhoto={attachPhoto} />
          </Animated.View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
