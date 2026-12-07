'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Phone } from './bits';
import type { Role } from '@/site.config';

export function RoleTabs({ roles }: { roles: Role[] }) {
  const [active, setActive] = useState(roles[0].id);
  const role = roles.find((r) => r.id === active) ?? roles[0];
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  // Slide the yellow pill under the selected tab. Measured in an effect and set on the DOM, so nothing re-renders.
  useEffect(() => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) return;
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      list.classList.add('tabs-ready');
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  // Arrow keys, Home and End move between tabs, as screen reader users expect from a tablist.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = roles.findIndex((r) => r.id === active);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: roles.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = roles[(next + roles.length) % roles.length];
    setActive(target.id);
    document.getElementById(`tab-${target.id}`)?.focus();
  };

  return (
    <div className="roles">
      <div className="roles-copy">
        <div className="tabs" role="tablist" aria-label="Roles" ref={listRef} onKeyDown={onKeyDown}>
          <span className="tab-pill" ref={pillRef} aria-hidden="true" />
          {roles.map((r) => (
            <button
              key={r.id}
              role="tab"
              id={`tab-${r.id}`}
              aria-selected={r.id === active}
              aria-controls="role-panel"
              tabIndex={r.id === active ? 0 : -1}
              className={r.id === active ? 'tab tab-on' : 'tab'}
              onClick={() => setActive(r.id)}
            >
              {r.name}
            </button>
          ))}
        </div>
        <div id="role-panel" role="tabpanel" aria-labelledby={`tab-${role.id}`} key={role.id} className="fade-in">
          <h3 className="roles-title">{role.tagline}</h3>
          <ul className="checks">
            {role.points.map((p, i) => (
              <li key={p} style={{ '--i': i } as CSSProperties}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="roles-phone">
        <Phone key={role.id} src={role.screen} alt={`${role.name} screen in the Hoplo app`} className="swap-in" />
      </div>
    </div>
  );
}

export function CopyButton({ text, label = 'Copy prompt' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className={copied ? 'copy copied' : 'copy'}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      aria-label={label}
    >
      {copied ? (
        <span className="copy-done">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Copied
        </span>
      ) : (
        'Copy'
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </button>
  );
}

export function HighlightVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="video">
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls={playing}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
      />
      {!playing && (
        <button className="video-play" onClick={() => ref.current?.play()} aria-label="Play the Hoplo video">
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** The real app (its web build) inside a phone. Loads only when asked, to keep the page fast. */
export function LiveDemo({ url }: { url: string }) {
  const [on, setOn] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <div className="demo">
      <Phone className="phone-demo">
        {on ? (
          <>
            <div className="demo-bar" />
            <iframe key={round} src={url} title="Hoplo live demo" className="demo-frame" />
          </>
        ) : (
          <button className="demo-start" onClick={() => setOn(true)}>
            <span className="demo-start-dot" />
            Start the live demo
            <small>Runs in your browser. Nothing is sent anywhere.</small>
          </button>
        )}
      </Phone>
      {on && (
        <button className="link-button" onClick={() => setRound((n) => n + 1)}>
          Restart demo
        </button>
      )}
    </div>
  );
}
