// Shared motion for the whole app, so every screen moves with the same curves and timing.
// Rules: only transform and opacity move (plus childless fills), springs settle without bounce unless noted,
// nothing animates on screens people open many times a day, and every piece respects Reduce Motion.
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View, type TextStyle } from 'react-native';
import Animated, {
  cubicBezier,
  Easing,
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  LinearTransition,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Text } from '@/components/text';
import { colors, EASE_OUT } from '@/theme';

/** On-screen movement (things already visible changing place). */
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
/** The same ease-out for Reanimated CSS transitions and animations (they take cubicBezier(), not a CSS string). */
export const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

// ---------------------------------------------------------------------------
// Lists

/**
 * Props for a row in a list that changes: new rows fade in, removed rows fade out and the rest slide into place.
 * Wrap the list in <LayoutAnimationConfig skipEntering> so rows don't animate when the screen opens.
 */
export const listItem = {
  layout: LinearTransition.duration(320).easing(EASE_IN_OUT),
  entering: FadeIn.duration(240).easing(EASE_OUT),
  exiting: FadeOut.duration(160),
};

/** Fades a row up into place, `delay` ms after it mounts. For content the person opened the screen to see. */
export function riseIn(delay = 0) {
  return () => {
    'worklet';
    const timing = { duration: 340, easing: EASE_OUT };
    return {
      initialValues: { opacity: 0, transform: [{ translateY: 10 }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, timing)),
        transform: [{ translateY: withDelay(delay, withTiming(0, timing)) }],
      },
    };
  };
}

// ---------------------------------------------------------------------------
// Numbers

function roll(distance: number, entering: boolean) {
  return () => {
    'worklet';
    const timing = { duration: 280, easing: EASE_OUT };
    return entering
      ? {
          initialValues: { opacity: 0, transform: [{ translateY: distance }] },
          animations: { opacity: withTiming(1, timing), transform: [{ translateY: withTiming(0, timing) }] },
        }
      : {
          initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
          animations: { opacity: withTiming(0, { duration: 180 }), transform: [{ translateY: withTiming(-distance, timing) }] },
        };
  };
}

const numberOf = (text: string) => Number(text.replace(/[^\d.-]/g, '')) || 0;

/**
 * Text for a number that changes, such as a price or a total. When it changes, only the characters that changed
 * roll: up when the number grows, down when it shrinks. Nothing moves when the screen first shows it.
 */
export function NumericText({ value, style }: { value: string; style?: TextStyle }) {
  const reduced = useReducedMotion();
  // Remember the last value to know which way to roll (setState during render is React's pattern for this).
  const [last, setLast] = useState({ value, up: true });
  if (last.value !== value) setLast({ value, up: numberOf(value) >= numberOf(last.value) });

  const fontSize = style?.fontSize ?? 17;
  const distance = Math.round(fontSize * 0.55) * (last.up ? 1 : -1);
  const chars = value.split('');
  return (
    <View accessible accessibilityLabel={value} style={{ flexDirection: 'row' }}>
      <LayoutAnimationConfig skipEntering>
        {chars.map((ch, i) => (
          // Keyed from the right, so the ones digit keeps its key when the number gets longer. Proportional digits
          // keep their natural spacing; the layout transition glides the row when its width changes.
          <Animated.View
            key={`${chars.length - i}-${ch}`}
            entering={reduced ? undefined : roll(distance, true)}
            exiting={reduced ? undefined : roll(distance, false)}
            layout={reduced ? undefined : LinearTransition.duration(280).easing(EASE_OUT)}>
            <Text style={style}>{ch}</Text>
          </Animated.View>
        ))}
      </LayoutAnimationConfig>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Success

const CHECK_LENGTH = 20;
const AnimatedPath = Animated.createAnimatedComponent(Path);

function popIn() {
  'worklet';
  // A small, quick settle: this is a rare moment the person caused, so a touch of overshoot is welcome.
  const spring = { duration: 420, dampingRatio: 0.72 };
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.82 }] },
    animations: { opacity: withTiming(1, { duration: 160 }), transform: [{ scale: withSpring(1, spring) }] },
  };
}

/** A yellow disc with a check that draws itself. Plays once when it mounts. */
export function SuccessMark({ size = 72, delay = 90, pop = true }: { size?: number; delay?: number; pop?: boolean }) {
  const reduced = useReducedMotion();
  const drawn = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!reduced) drawn.set(withDelay(delay, withTiming(1, { duration: 420, easing: EASE_OUT })));
  }, [reduced, delay, drawn]);
  const checkProps = useAnimatedProps(() => ({ strokeDashoffset: CHECK_LENGTH * (1 - drawn.get()) }));
  return (
    <Animated.View
      entering={reduced || !pop ? undefined : popIn}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent }}>
      <Svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24">
        <AnimatedPath
          d="M5.5 12.5 10 17 18.5 7.5"
          stroke={colors.ink}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={CHECK_LENGTH}
          animatedProps={checkProps}
        />
      </Svg>
    </Animated.View>
  );
}

let showHud: ((title: string) => void) | null = null;

/**
 * Confirms something the person just did, with a success haptic and a check over the screen (like Apple Pay's
 * "Done"). Call it in the same tap that does the work, even if the app navigates right after.
 */
export function celebrate(title: string) {
  if (process.env.EXPO_OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  AccessibilityInfo.announceForAccessibility(title);
  showHud?.(title);
}

/** The overlay that celebrate() shows. Mounted once, above the navigator, in app/_layout.tsx. */
export function SuccessHUD() {
  const reduced = useReducedMotion();
  const [hud, setHud] = useState<{ title: string; n: number } | null>(null);
  useEffect(() => {
    showHud = (title) => setHud((h) => ({ title, n: (h?.n ?? 0) + 1 }));
    return () => {
      showHud = null;
    };
  }, []);
  useEffect(() => {
    if (!hud) return;
    const timer = setTimeout(() => setHud(null), 1500);
    return () => clearTimeout(timer);
  }, [hud]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {hud && (
        <Animated.View
          key={hud.n}
          entering={reduced ? FadeIn.duration(150) : popIn}
          exiting={FadeOut.duration(220)}
          style={{
            minWidth: 176,
            maxWidth: 260,
            alignItems: 'center',
            gap: 14,
            paddingVertical: 26,
            paddingHorizontal: 24,
            borderRadius: 28,
            borderCurve: 'continuous',
            backgroundColor: colors.ink,
            boxShadow: '0 18px 50px rgba(0,0,0,0.28)',
          }}>
          <SuccessMark size={64} delay={140} pop={false} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' }}>{hud.title}</Text>
        </Animated.View>
      )}
    </View>
  );
}
