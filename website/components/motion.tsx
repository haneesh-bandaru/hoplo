'use client';

import { useEffect, useRef, type ReactNode } from 'react';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Page-wide motion, mounted once. Renders nothing.
 * - Adds `.in` to every `[data-reveal]` element as it scrolls into view (CSS in globals.css animates it).
 * - Gives the nav a shadow once the page scrolls, and fills the progress bar under it.
 * - Marks the nav link of the section on screen with aria-current.
 * Styles and DOM are updated directly, so React never re-renders on scroll.
 */
export function SiteMotion() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add('in');
            reveal.unobserve(e.target);
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      items.forEach((el) => reveal.observe(el));
      cleanups.push(() => reveal.disconnect());
    } else {
      items.forEach((el) => el.classList.add('in'));
    }

    const nav = document.querySelector('.nav');
    const bar = document.querySelector<HTMLElement>('.progress');
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        nav?.classList.toggle('scrolled', y > 8);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    });

    const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav-links a')];
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const link of links) {
            if (link.hash === `#${e.target.id}`) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const link of links) {
      const section = link.hash ? document.getElementById(link.hash.slice(1)) : null;
      if (section) spy.observe(section);
    }
    cleanups.push(() => spy.disconnect());

    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}

/**
 * Moves its `[data-depth]` children a few pixels with the pointer, for depth.
 * Only with a mouse or trackpad, and never when the person asks for reduced motion.
 */
export function Parallax({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    const area = root?.closest('section') ?? root;
    if (!root || !area) return;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || reducedMotion()) return;

    const layers = [...root.querySelectorAll<HTMLElement>('[data-depth]')];
    let target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const tick = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth);
        layer.style.transform = `translate3d(${(now.x * depth).toFixed(2)}px, ${(now.y * depth).toFixed(2)}px, 0)`;
      }
      const settled = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      target = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
      kick();
    };
    const leave = () => {
      target = { x: 0, y: 0 };
      kick();
    };
    area.addEventListener('pointermove', move as EventListener);
    area.addEventListener('pointerleave', leave);
    return () => {
      area.removeEventListener('pointermove', move as EventListener);
      area.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Counts up to `to` when it scrolls into view. Renders the final number first, so it reads right without JavaScript. */
export function CountUp({ to, duration = 1200 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !('IntersectionObserver' in window)) return;
    el.textContent = '0';
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = String(Math.round(eased * to));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = String(to);
    };
  }, [to, duration]);
  return (
    <span ref={ref} className="count">
      {to}
    </span>
  );
}
