import { loadFont } from '@remotion/google-fonts/Karla';
import type { CSSProperties, ReactNode } from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export const { fontFamily } = loadFont('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });

export const C = {
  ink: '#1C1C1C',
  ink2: '#2A2A2A',
  yellow: '#FFC72C',
  yellowSoft: '#FFF3C4',
  grey: '#F2F3F4',
  white: '#FFFFFF',
  muted: '#6B6F73',
  green: '#5FD38D',
};

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 → 1 over `len` frames starting at `start`, with a soft ease-out. */
export function useIn(start: number, len = 18) {
  const frame = useCurrentFrame();
  return interpolate(frame, [start, start + len], [0, 1], { ...clamp, easing: EASE });
}

export function Logo({ size = 120, dark = true }: { size?: number; dark?: boolean }) {
  const body = dark ? C.ink : C.yellow;
  const tick = dark ? C.white : C.ink;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <path d="M16 3 26 9H6Z" fill={body} />
      <rect x="4" y="9" width="24" height="20" rx="5" fill={body} />
      <path d="m10 19 4 4 8-8" stroke={tick} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A phone outline around an app screenshot from public/screens. */
export function Phone({ screen, width = 430, style }: { screen: string; width?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        width,
        padding: width * 0.034,
        borderRadius: width * 0.16,
        background: C.ink,
        boxShadow: '0 60px 120px -40px rgba(0,0,0,0.55), inset 0 0 0 3px #3a3a3a',
        ...style,
      }}
    >
      <div style={{ borderRadius: width * 0.13, overflow: 'hidden', aspectRatio: '720 / 1565', background: C.white }}>
        <Img src={staticFile(`screens/${screen}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    </div>
  );
}

/** Text that rises and fades in. */
export function Rise({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) {
  const p = useIn(at, 20);
  return <div style={{ opacity: p, translate: `0 ${(1 - p) * 40}px`, ...style }}>{children}</div>;
}

export function Pill({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '10px 26px',
        borderRadius: 999,
        background: dark ? C.ink : C.yellow,
        color: dark ? C.yellow : C.ink,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 1,
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

/** A floating card that pops in, like a notification. */
export function Chip({ at, children, style, dark }: { at: number; children: ReactNode; style?: CSSProperties; dark?: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at, at + 0.5 * fps], [0, 1], { ...clamp, easing: Easing.spring({ damping: 14 }) });
  return (
    <div
      style={{
        position: 'absolute',
        opacity: Math.min(1, p * 2),
        scale: String(0.7 + 0.3 * p),
        padding: '22px 30px',
        borderRadius: 26,
        background: dark ? C.ink : C.white,
        color: dark ? C.white : C.ink,
        fontSize: 32,
        fontWeight: 700,
        boxShadow: '0 30px 60px -20px rgba(0,0,0,0.35)',
        whiteSpace: 'nowrap',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
