import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, Chip, Logo, Phone, Pill, Rise, fontFamily, useIn } from './parts';

const base = { fontFamily, color: C.ink } as const;
const h1 = { fontSize: 120, fontWeight: 800, letterSpacing: -4, lineHeight: 1.0 } as const;
const h2 = { fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02 } as const;
const body = { fontSize: 44, fontWeight: 500, lineHeight: 1.35 } as const;

/** Slow push-in for the whole scene, so nothing ever sits perfectly still. */
function useDrift() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [0, durationInFrames], [1, 1.04]);
}

export const Intro = () => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const logo = interpolate(frame, [0, 0.7 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.spring({ damping: 12 }),
  });
  return (
    <AbsoluteFill style={{ ...base, background: C.yellow, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36, scale: String(logo), opacity: Math.min(1, logo * 2) }}>
        <Logo size={170} />
        <span style={{ fontSize: 190, fontWeight: 800, letterSpacing: -7 }}>Hoplo</span>
      </div>
      <Rise at={0.8 * fps} style={{ ...body, fontSize: 56, marginTop: 40, fontWeight: 700 }}>
        The delivery app you can make your own.
      </Rise>
    </AbsoluteFill>
  );
};

type FeatureProps = {
  kicker: string;
  title: string;
  line: string;
  screens: [string, string?];
  bg: string;
  chips?: { text: string; dark?: boolean; x: number; y: number }[];
};

/** Text on the left, one or two phones on the right sliding up. */
export const Feature = ({ kicker, title, line, screens, bg, chips = [] }: FeatureProps) => {
  const { fps } = useVideoConfig();
  const drift = useDrift();
  const front = useIn(4, 26);
  const back = useIn(12, 26);
  return (
    <AbsoluteFill style={{ ...base, background: bg }}>
      <div style={{ position: 'absolute', left: 140, top: 0, bottom: 0, width: 820, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Rise at={0}>
          <Pill dark={bg === C.yellow}>{kicker}</Pill>
        </Rise>
        <Rise at={6} style={{ ...h2, marginTop: 36 }}>
          {title}
        </Rise>
        <Rise at={14} style={{ ...body, color: '#3d3d3d', marginTop: 32, maxWidth: 760 }}>
          {line}
        </Rise>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 0, bottom: 0, width: 820, scale: String(drift) }}>
        {screens[1] && (
          <Phone
            screen={screens[1]}
            width={400}
            style={{ position: 'absolute', left: 40, top: 170, rotate: '-6deg', opacity: back, translate: `0 ${(1 - back) * 500}px` }}
          />
        )}
        <Phone
          screen={screens[0]}
          width={440}
          style={{ position: 'absolute', left: screens[1] ? 340 : 190, top: 90, rotate: screens[1] ? '4deg' : '0deg', opacity: front, translate: `0 ${(1 - front) * 600}px` }}
        />
        {chips.map((c, i) => (
          <Chip key={c.text} at={0.9 * fps + i * 10} dark={c.dark} style={{ left: c.x, top: c.y }}>
            {c.text}
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const PROMPT = 'Rebrand this app as "Parcelo" and move it to Nairobi.';

export const Agents = () => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const typed = Math.floor(interpolate(frame, [0.6 * fps, 2.4 * fps], [0, PROMPT.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const files = ['brand.ts', 'market.ts', 'rates.ts', 'samples.ts'];
  return (
    <AbsoluteFill style={{ ...base, background: C.ink, color: C.white }}>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 800 }}>
        <Rise at={0}>
          <Pill>Built for AI agents</Pill>
        </Rise>
        <Rise at={6} style={{ ...h2, marginTop: 36 }}>
          Ask your agent. Get your app.
        </Rise>
        <Rise at={14} style={{ ...body, color: '#b9bcbf', marginTop: 32 }}>
          Four config files, an AGENTS.md map and one check command. Claude Code, Codex, Cursor or Copilot do the rest.
        </Rise>
      </div>
      <div style={{ position: 'absolute', right: 140, top: 170, width: 760, fontFamily: 'ui-monospace, Menlo, monospace' }}>
        <Rise at={10} style={{ background: '#111', borderRadius: 32, padding: '40px 44px', fontSize: 34, lineHeight: 1.6, border: '2px solid #333' }}>
          <div style={{ color: C.yellow }}>you › </div>
          <div style={{ minHeight: 110 }}>
            {PROMPT.slice(0, typed)}
            <span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: C.yellow }}>▍</span>
          </div>
        </Rise>
        <div style={{ marginTop: 28, display: 'grid', gap: 16 }}>
          {files.map((f, i) => (
            <FileRow key={f} file={f} at={2.6 * fps + i * 8} />
          ))}
          <FileRow file="npm run check  ·  81 tests passed" at={2.6 * fps + 40} highlight />
        </div>
      </div>
    </AbsoluteFill>
  );
};

function FileRow({ file, at, highlight }: { file: string; at: number; highlight?: boolean }) {
  const p = useIn(at, 14);
  return (
    <div
      style={{
        opacity: p,
        translate: `${(1 - p) * 40}px 0`,
        display: 'flex',
        gap: 22,
        alignItems: 'center',
        fontSize: 32,
        padding: '18px 28px',
        borderRadius: 20,
        background: highlight ? 'rgba(95,211,141,0.12)' : C.ink2,
        color: highlight ? C.green : '#e8e8e8',
      }}
    >
      <span style={{ color: C.green }}>✔</span>
      {highlight ? file : `src/config/${file}`}
    </div>
  );
}

export const Outro = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...base, background: C.yellow, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <Rise at={0}>
        <Logo size={130} />
      </Rise>
      <Rise at={6} style={{ ...h1, marginTop: 40 }}>
        Free and open source.
      </Rise>
      <Rise at={14} style={{ ...body, marginTop: 30, fontWeight: 700 }}>
        iOS, Android and web · MIT license
      </Rise>
      <Rise at={0.9 * fps} style={{ marginTop: 60 }}>
        <span style={{ display: 'inline-block', padding: '28px 56px', borderRadius: 999, background: C.ink, color: C.white, fontSize: 44, fontWeight: 700 }}>
          Fork it. Make it yours.
        </span>
      </Rise>
    </AbsoluteFill>
  );
};
