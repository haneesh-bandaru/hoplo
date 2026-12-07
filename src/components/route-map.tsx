import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '@/theme';
import { pointAt, type Point } from '@/utils/tracking';

// Demo map drawn in a 400 x 860 space and scaled to cover its container.
const MAP_W = 400;
const MAP_H = 860;
const TO_PICKUP: Point[] = [{ x: 70, y: 470 }, { x: 70, y: 430 }, { x: 160, y: 430 }];
const TO_DROPOFF: Point[] = [{ x: 160, y: 430 }, { x: 228, y: 372 }, { x: 228, y: 262 }, { x: 312, y: 196 }, { x: 312, y: 136 }];
const toPath = (points: Point[]) => points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');

/** Parks, water and streets shared by both demo maps. */
function MapGround() {
  return (
    <>
      <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill="#F1ECDD" />
      <Path d="M250 60 q60 -10 110 30 v90 q-50 20 -90 -10 z" fill="#CBE3BE" />
      <Path d="M20 250 q50 -30 90 10 l-10 70 q-50 20 -80 -20 z" fill="#CBE3BE" />
      <Path d="M270 520 q70 -20 110 30 l-20 90 q-60 10 -95 -40 z" fill="#CBE3BE" />
      <Path d="M300 300 q40 10 50 50 q-30 30 -60 0 z" fill="#B9D9EA" />
        {[70, 160, 228, 312].map((x) => <Rect key={x} x={x - 6} y={0} width={12} height={MAP_H} fill="#FFFFFF" />)}
        {[136, 262, 430, 600].map((y) => <Rect key={y} x={0} y={y - 6} width={MAP_W} height={12} fill="#FFFFFF" />)}
      <Path d="M0 330 C120 300 200 360 400 300" stroke="#F5CF57" strokeWidth={9} fill="none" />
    </>
  );
}

/** Scale the 400 x 860 map to cover its container, and remember how, so dots can be placed on it. */
function useMapFrame() {
  const frame = useSharedValue({ scale: 1, x: 0, y: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const scale = Math.max(width / MAP_W, height / MAP_H);
    frame.set({ scale, x: (width - MAP_W * scale) / 2, y: (height - MAP_H * scale) / 2 });
  };
  return { frame, onLayout };
}

/** Full-bleed demo map. The vehicle dot follows `progress` on the trip scale used by stageAt. */
export function RouteMap({ progress }: { progress: SharedValue<number> }) {
  const { frame, onLayout } = useMapFrame();

  const vehicle = useAnimatedStyle(() => {
    const p = progress.get();
    const point = p < 0.5 ? pointAt(TO_PICKUP, (p - 0.15) / 0.2) : pointAt(TO_DROPOFF, (p - 0.5) / 0.5);
    const f = frame.get();
    return { transform: [{ translateX: f.x + point.x * f.scale - 20 }, { translateY: f.y + point.y * f.scale - 20 }] };
  });

  return (
    <View
      style={{ position: 'absolute', inset: 0, backgroundColor: '#F1ECDD' }}
      onLayout={onLayout}>
      <Svg accessibilityLabel="Demo map of the delivery route" width="100%" height="100%" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice">
        <MapGround />
        <Path d="M160 430 L228 372 M228 262 L312 196" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
        <Path d={toPath(TO_PICKUP)} stroke={colors.muted} strokeWidth={3} strokeDasharray="5 6" fill="none" />
        <Path d={toPath(TO_DROPOFF)} stroke={colors.ink} strokeWidth={4} fill="none" strokeLinejoin="round" />
        <Circle cx={160} cy={430} r={7} fill={colors.surface} stroke={colors.ink} strokeWidth={4} />
        <Circle cx={312} cy={136} r={22} fill={colors.accent} opacity={0.35} />
        <Path d="M312 136 c-12 -14 -14 -20 -14 -26 a14 14 0 0 1 28 0 c0 6 -2 12 -14 26 z" fill={colors.ink} />
        <Circle cx={312} cy={110} r={5} fill={colors.surface} />
      </Svg>

      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,199,44,0.45)' }, vehicle]}>
        <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: colors.ink, borderWidth: 3, borderColor: colors.surface }} />
      </Animated.View>
    </View>
  );
}

// Hub at the bottom left, the customer's door at the top right, along the streets.
// Kept in the top part of the map so the card at the bottom of the screen doesn't cover it.
const DROP_PATH: Point[] = [{ x: 70, y: 470 }, { x: 70, y: 430 }, { x: 160, y: 430 }, { x: 160, y: 262 }, { x: 228, y: 262 }, { x: 228, y: 136 }, { x: 312, y: 136 }];

/**
 * Demo map of a delivery route: hub, the drops before yours, then your door.
 * `position` runs from 0 (hub) to 1 (your door); each leg between drops is 1 / legs of it.
 * The first `done` drops are filled in as finished.
 */
export function DropsMap({ legs, done, position }: { legs: number; done: number; position: SharedValue<number> }) {
  const { frame, onLayout } = useMapFrame();
  const stops = Array.from({ length: legs - 1 }, (_, i) => pointAt(DROP_PATH, (i + 1) / legs));

  const van = useAnimatedStyle(() => {
    const point = pointAt(DROP_PATH, position.get());
    const f = frame.get();
    return { transform: [{ translateX: f.x + point.x * f.scale - 22 }, { translateY: f.y + point.y * f.scale - 22 }] };
  });

  const hub = DROP_PATH[0];
  const door = DROP_PATH[DROP_PATH.length - 1];
  return (
    <View style={{ position: 'absolute', inset: 0, backgroundColor: '#F1ECDD' }} onLayout={onLayout}>
      <Svg accessibilityLabel={`Demo map of the delivery route with ${legs - 1} drops before yours`} width="100%" height="100%" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice">
        <MapGround />
        <Path d={toPath(DROP_PATH)} stroke={colors.ink} strokeWidth={4} fill="none" strokeLinejoin="round" />
        <Rect x={hub.x - 16} y={hub.y - 16} width={32} height={32} rx={8} fill={colors.ink} />
        <SvgText x={hub.x} y={hub.y + 5} fontSize={13} fontWeight="700" fill={colors.accent} textAnchor="middle">HUB</SvgText>
        {stops.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={8} fill={i < done ? colors.ink : colors.surface} stroke={colors.ink} strokeWidth={3} />
        ))}
        <Circle cx={door.x} cy={door.y} r={22} fill={colors.accent} opacity={0.35} />
        <Path d={`M${door.x} ${door.y} c-12 -14 -14 -20 -14 -26 a14 14 0 0 1 28 0 c0 6 -2 12 -14 26 z`} fill={colors.ink} />
        <Circle cx={door.x} cy={door.y - 26} r={5} fill={colors.surface} />
      </Svg>

      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,199,44,0.5)' }, van]}>
        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.ink, borderWidth: 3, borderColor: colors.surface }} />
      </Animated.View>
    </View>
  );
}
