'use client';

import { useEffect } from 'react';
import { attachCopy, attachPixels, attachScramble, reduced, startClocks } from './runtime';
import { attachSayHi } from './sayhi';

/**
 * Desktop behaviour: SAY HI opens as you scroll to it, the header line shows
 * how far down the page you are, the header turns dark over Say hi, the
 * crumb follows the section, and a small label follows the mouse over sheets.
 * One rAF loop, started by scroll, resize or mouse movement.
 */
export default function DeskRuntime() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.dk-in');
    const cursor = document.querySelector<HTMLElement>('[data-cursor]');
    if (!root) return;
    const noMotion = reduced();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    const mouse = { x: 0, y: 0, label: '' };
    let raf = 0;
    let t0 = performance.now();
    let dark: boolean | null = null;

    type Word = { sec: HTMLElement; l: HTMLElement; r: HTMLElement; img: HTMLElement | null; gap: number; off: number };
    let words: Word[] = [];
    let secs: HTMLElement[] = [];
    const crumb = document.querySelector<HTMLElement>('[data-crumb]');
    const bar = document.querySelector<HTMLElement>('[data-bar]');
    const hdr = document.querySelector<HTMLElement>('[data-hdr]');

    const bind = () => {
      words = [...root.querySelectorAll<HTMLElement>('[data-kopen]')].map((sec) => {
        const l = sec.querySelector<HTMLElement>('[data-kl]')!;
        const r = sec.querySelector<HTMLElement>('[data-kr]')!;
        const lw = l.offsetWidth;
        const rw = r.offsetWidth;
        return { sec, l, r, img: sec.querySelector<HTMLElement>('[data-kimg]'), gap: +sec.getAttribute('data-kopen')!, off: lw - (lw + rw) / 2 };
      });
      secs = [...root.querySelectorAll<HTMLElement>('[data-sec]')];
      kick();
    };

    const frame = () => {
      raf = 0;
      if (root.getClientRects().length === 0) return; // phone layout is showing
      const vh = window.innerHeight || 900;
      const lp = clamp((performance.now() - t0 - 300) / 1100);
      words.forEach((w) => {
        const top = w.sec.getBoundingClientRect().top;
        const p = noMotion ? 1 : ease(Math.min(clamp(1 - top / (vh * 0.6)), lp));
        w.l.style.transform = `translate3d(${((-(w.gap / 2) - w.off) * p).toFixed(1)}px,0,0)`;
        w.r.style.transform = `translate3d(${((w.gap / 2 - w.off) * p).toFixed(1)}px,0,0)`;
        if (w.img) {
          w.img.style.opacity = p.toFixed(3);
          w.img.style.transform = `translate3d(0,${((1 - p) * 36).toFixed(1)}px,0) scale(${(0.94 + 0.06 * p).toFixed(3)})`;
        }
      });
      if (lp < 1 && !noMotion) kick();
      const rr = root.getBoundingClientRect();
      if (bar) bar.style.transform = `scaleX(${clamp(-rr.top / Math.max(1, rr.height - vh)).toFixed(4)})`;
      if (secs.length) {
        let cur = secs[0];
        secs.forEach((s) => {
          if (s.getBoundingClientRect().top < vh * 0.45) cur = s;
        });
        const name = cur.getAttribute('data-sec');
        if (hdr) {
          const hb = hdr.getBoundingClientRect().bottom;
          const dk = cur.hasAttribute("data-dark") && cur.getBoundingClientRect().top <= hb + 1;
          if (dk !== dark) {
            dark = dk;
            hdr.classList.toggle('hdr-dark', dk);
          }
        }
        if (crumb) {
          const t = name === 'Index' ? 'Index' : 'Index / ' + name;
          if (crumb.textContent !== t) crumb.textContent = t;
        }
      }
      if (cursor) {
        cursor.style.opacity = mouse.label ? '1' : '0';
        if (mouse.label && cursor.textContent !== mouse.label) cursor.textContent = mouse.label;
        cursor.style.transform = `translate3d(${mouse.x + 14}px,${mouse.y + 14}px,0)`;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      const t = (e.target as Element).closest?.('[data-view]');
      mouse.label = t ? t.getAttribute('data-view') ?? '' : '';
      kick();
    };
    const onClick = (e: MouseEvent) => {
      if (e.detail) onMove(e); // not for the keyboard, which has no position
    };
    const onLeave = () => {
      mouse.label = '';
      kick();
    };
    const onResize = () => bind();

    document.addEventListener('scroll', kick, { passive: true, capture: true });
    window.addEventListener('resize', onResize);
    root.addEventListener('mousemove', onMove);
    root.addEventListener('click', onClick); // a click can change what the label should say
    root.addEventListener('mouseleave', onLeave);
    t0 = performance.now();
    bind();
    if (document.fonts?.ready) document.fonts.ready.then(bind);
    const stopClock = startClocks(root, 15000);
    const stopScramble = attachScramble(root, false);
    const stopCopy = attachCopy(root);
    const stopPixels = attachPixels(root);
    const stopHi = attachSayHi(root);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('scroll', kick, { capture: true });
      window.removeEventListener('resize', onResize);
      root.removeEventListener('mousemove', onMove);
      root.removeEventListener('click', onClick);
      root.removeEventListener('mouseleave', onLeave);
      stopClock();
      stopScramble();
      stopCopy();
      stopPixels();
      stopHi();
    };
  }, []);
  return null;
}
