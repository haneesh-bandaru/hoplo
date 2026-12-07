import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

export function Wordmark() {
  return (
    <Svg width={34} height={34} viewBox="0 0 34 34">
      <Rect x={3} y={10} width={28} height={21} rx={5} fill={colors.ink} />
      <Path d="M3 14 L17 4 L31 14 Z" fill={"#4A4A4A"} />
      <Path d="M10 22 l5 5 l9 -10" stroke="#FFF" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Scooter seen from above, facing up. */
export function Scooter({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size * 0.6} height={size} viewBox="0 0 60 100">
      <Rect x={26} y={2} width={8} height={24} rx={4} fill={colors.ink} />
      <Path d="M8 24 Q30 12 52 24" stroke={colors.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Rect x={20} y={20} width={20} height={56} rx={10} fill={colors.accent} />
      <Path d="M18 44 L12 26 M42 44 L48 26" stroke="#F2B27A" strokeWidth={6} strokeLinecap="round" />
      <Ellipse cx={30} cy={48} rx={16} ry={10} fill="#2F5D62" />
      <Circle cx={30} cy={42} r={9} fill="#FFFFFF" stroke={colors.ink} strokeWidth={2} />
      <Rect x={14} y={60} width={32} height={30} rx={5} fill="#D9A066" stroke={colors.ink} strokeWidth={2} />
      <Rect x={27} y={60} width={6} height={30} fill={colors.ink} />
    </Svg>
  );
}

export function Van({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 0.6} viewBox="0 0 120 72">
      <Rect x={4} y={12} width={70} height={42} rx={6} fill={colors.accent} />
      <Path d="M74 24 H94 L112 40 V54 H74 Z" fill="#2F5D62" />
      <Path d="M82 30 H92 L101 40 H82 Z" fill="#DCEFF0" />
      <Circle cx={28} cy={56} r={10} fill={colors.ink} />
      <Circle cx={28} cy={56} r={4} fill="#FFF" />
      <Circle cx={92} cy={56} r={10} fill={colors.ink} />
      <Circle cx={92} cy={56} r={4} fill="#FFF" />
    </Svg>
  );
}

export function Courier() {
  return (
    <Svg width={190} height={190} viewBox="0 0 190 190">
      <Rect x={48} y={96} width={94} height={94} rx={34} fill="#2F5D62" />
      <Rect x={80} y={78} width={30} height={30} rx={12} fill="#C98552" />
      <Circle cx={95} cy={62} r={32} fill="#DD9A68" />
      <Path d="M62 54 Q64 24 95 24 Q126 24 128 54 Z" fill={colors.ink} />
      <Path d="M100 50 H146 Q148 60 136 60 H100 Z" fill={"#4A4A4A"} />
      <Circle cx={88} cy={68} r={3.5} fill={colors.ink} />
      <Circle cx={108} cy={68} r={3.5} fill={colors.ink} />
      <Path d="M88 79 Q98 87 108 79" stroke={colors.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Rect x={52} y={118} width={88} height={66} rx={8} fill="#D9A066" />
      <Rect x={88} y={118} width={16} height={66} fill="#B97B3F" />
      <Circle cx={52} cy={148} r={12} fill="#DD9A68" />
      <Circle cx={140} cy={148} r={12} fill="#DD9A68" />
    </Svg>
  );
}

/** Isometric cardboard box for the delivery card. */
export function Parcel({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Path d="M60 20 L108 44 L60 68 L12 44 Z" fill="#E8C48E" />
      <Path d="M12 44 L60 68 L60 116 L12 92 Z" fill="#C9965A" />
      <Path d="M108 44 L60 68 L60 116 L108 92 Z" fill="#B07D45" />
      <Path d="M36 32 L84 56 L84 70 L74 66 L74 52 L26 28 Z" fill="#F4E2C2" />
      <Rect x={72} y={86} width={20} height={10} rx={2} fill="#E8C48E" transform="skewY(-26)" />
    </Svg>
  );
}

export type ArtName = 'cake' | 'documents' | 'sofa' | 'fireworks' | 'bike' | 'car' | 'truck';

export function ItemArt({ name, size = 56 }: { name: ArtName; size?: number }) {
  if (name === 'truck') return <Van size={size * 1.2} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      {name === 'cake' && (
        <G>
          <Rect x={8} y={28} width={44} height={22} rx={5} fill="#F4C7B0" />
          <Path d="M8 34 Q14 42 20 34 Q26 42 32 34 Q38 42 44 34 Q49 41 52 34 V28 H8 Z" fill="#FFF3E6" />
          <Rect x={28} y={14} width={4} height={14} fill={colors.accent} />
          <Circle cx={30} cy={10} r={4} fill="#F2B233" />
        </G>
      )}
      {name === 'documents' && (
        <G>
          <Rect x={14} y={8} width={32} height={44} rx={4} fill="#FFFFFF" stroke="#2F5D62" strokeWidth={2} />
          <Path d="M21 20 H39 M21 28 H39 M21 36 H32" stroke="#2F5D62" strokeWidth={3} strokeLinecap="round" />
        </G>
      )}
      {name === 'sofa' && (
        <G>
          <Rect x={10} y={16} width={40} height={24} rx={7} fill="#4C8288" />
          <Rect x={4} y={28} width={52} height={20} rx={7} fill="#2F5D62" />
          <Path d="M12 48 v5 M48 48 v5" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
        </G>
      )}
      {name === 'fireworks' && (
        <G>
          <Rect x={24} y={22} width={14} height={30} rx={3} fill={colors.red} />
          <Path d="M24 22 L31 8 L38 22 Z" fill="#F2B233" />
          <Path d="M10 14 l6 5 M50 14 l-6 5 M8 30 h8 M52 30 h-8" stroke="#F2B233" strokeWidth={3} strokeLinecap="round" />
        </G>
      )}
      {name === 'bike' && (
        <G>
          <Circle cx={15} cy={44} r={9} stroke={colors.ink} strokeWidth={4} fill="none" />
          <Circle cx={46} cy={44} r={9} stroke={colors.ink} strokeWidth={4} fill="none" />
          <Path d="M15 44 L26 26 H40 L46 44 M40 26 L38 16 H46" stroke={colors.accent} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Rect x={6} y={18} width={16} height={14} rx={3} fill="#D9A066" />
        </G>
      )}
      {name === 'car' && (
        <G>
          <Path d="M12 30 L18 18 H42 L48 30 Z" fill="#DCEFF0" stroke="#2F5D62" strokeWidth={3} />
          <Rect x={5} y={29} width={50} height={16} rx={6} fill="#2F5D62" />
          <Circle cx={17} cy={46} r={6} fill={colors.ink} />
          <Circle cx={43} cy={46} r={6} fill={colors.ink} />
        </G>
      )}
    </Svg>
  );
}
