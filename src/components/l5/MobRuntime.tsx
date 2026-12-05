'use client';

import { useEffect } from 'react';
import { attachScramble, reduced, startClocks } from './runtime';

/**
 * Phone behaviour: the menu, the pile of project sheets you flick away, the
 * phone you scroll with your thumb (it scrolls itself while you watch), and
 * the line in About that draws itself as you scroll.
 */
export default function MobRuntime() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.mb-in');
    if (!root) return;
    const noMotion = reduced();
    const off: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Document | Window, type: K | string, fn: (ev: never) => void, opt?: AddEventListenerOptions) => {
      el.addEventListener(type, fn as EventListener, opt);
      off.push(() => el.removeEventListener(type, fn as EventListener, opt));
    };
    const visible = () => root.getClientRects().length > 0;

    const show = (sec: Element, i: number) => {
      sec.querySelectorAll<HTMLElement>('.minfo').forEach((el, k) => {
        el.style.display = k === i ? '' : 'none';
      });
      const c = sec.querySelector('[data-count]');
      if (c) c.textContent = String(i + 1).padStart(2, '0') + ' / 04';
    };

    // ---- menu ----
    const mb = root.querySelector<HTMLElement>('.mmenu');
    const nav = root.querySelector<HTMLElement>('.mnav');
    if (mb && nav) {
      const set = (o: boolean) => {
        nav.classList.toggle('open', o);
        mb.setAttribute('aria-expanded', String(o));
        mb.textContent = o ? 'Close' : 'Menu';
      };
      on(mb, 'click', () => set(!nav.classList.contains('open')));
      on(nav, 'click', (ev: MouseEvent) => {
        if ((ev.target as Element).closest('a')) set(false);
      });
    }

    // ---- projects: a pile of sheets you drag ----
    root.querySelectorAll<HTMLElement>('.mpile').forEach((pile) => {
      const sec = pile.closest('.msec')!;
      const tabs = [...sec.querySelectorAll<HTMLElement>('.mtab')];
      const cards = [...pile.querySelectorAll<HTMLElement>('.mcard')];
      const n = cards.length;
      const POSE = [
        [0, 0, -1.5],
        [6, 8, 3],
        [-6, 14, -4],
        [3, 18, 5],
      ];
      let cur = 0;
      let busy = false;
      const T = noMotion ? 'none' : 'transform .45s cubic-bezier(.2,.8,.2,1), opacity .3s ease';
      const layout = (instant: boolean) => {
        cards.forEach((c, i) => {
          const pos = (i - cur + n) % n;
          const p = POSE[pos];
          c.style.transition = instant ? 'none' : T;
          c.style.zIndex = String(10 - pos);
          c.style.opacity = '1';
          c.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg)`;
          c.style.pointerEvents = pos === 0 ? 'auto' : 'none';
        });
        tabs.forEach((t, k) => {
          t.classList.toggle('on', k === cur);
          t.setAttribute('aria-pressed', String(k === cur));
        });
        show(sec, cur);
      };
      layout(true);
      tabs.forEach((t, k) =>
        on(t, 'click', () => {
          if (busy) return;
          cur = (k + n) % n;
          layout(false);
        }),
      );
      cards.forEach((c) => {
        let sx = 0;
        let sy = 0;
        let dx = 0;
        let t0 = 0;
        let drag = false;
        let id = -1;
        let axis = '';
        on(c, 'pointerdown', (ev: PointerEvent) => {
          if (busy) return;
          drag = true;
          axis = '';
          id = ev.pointerId;
          sx = ev.clientX;
          sy = ev.clientY;
          dx = 0;
          t0 = performance.now();
          c.style.transition = 'none';
        });
        on(c, 'pointermove', (ev: PointerEvent) => {
          if (!drag || ev.pointerId !== id) return;
          const mx = ev.clientX - sx;
          const my = ev.clientY - sy;
          if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
            axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
            if (axis === 'x') {
              try {
                c.setPointerCapture(id);
              } catch {
                /* ignore */
              }
            }
          }
          if (axis !== 'x') return;
          dx = mx;
          c.style.transform = `translate(${dx}px,${Math.abs(dx) * 0.06}px) rotate(${-1.5 + dx * 0.06}deg)`;
        });
        const end = () => {
          if (!drag) return;
          drag = false;
          if (axis !== 'x') {
            layout(false);
            return;
          }
          const v = dx / Math.max(1, performance.now() - t0);
          if (Math.abs(dx) > 90 || Math.abs(v) > 0.6) {
            busy = true;
            const dir = dx < 0 ? -1 : 1;
            c.style.transition = noMotion ? 'none' : 'transform .38s cubic-bezier(.3,.6,.4,1), opacity .38s ease';
            c.style.transform = `translate(${dir * 460}px,40px) rotate(${dir * 24}deg)`;
            c.style.opacity = '0';
            window.setTimeout(
              () => {
                cur = (cur + 1) % n;
                layout(true);
                requestAnimationFrame(() => {
                  layout(false);
                  busy = false;
                });
              },
              noMotion ? 0 : 380,
            );
          } else layout(false);
        };
        on(c, 'pointerup', end);
        on(c, 'pointercancel', end);
      });
    });

    // ---- websites: a phone you scroll with your thumb ----
    const ios: IntersectionObserver[] = [];
    const rafs: number[] = [];
    root.querySelectorAll<HTMLElement>('.mphone').forEach((ph, pi) => {
      const sec = ph.closest('.msec');
      const scr = [...ph.querySelectorAll<HTMLElement>('.mscr')];
      let act = 0;
      const st = scr.map((x) => {
        const img = x.querySelector<HTMLElement>('.mtall')!;
        return { img, y: 0, min: +(img.getAttribute('data-d') ?? 0) };
      });
      const put = (k: number) => {
        const s = st[k];
        s.img.style.transform = `translate3d(0,${s.y.toFixed(1)}px,0)`;
      };
      let dragging = false;
      let py = 0;
      let vy = 0;
      let lastT = 0;
      let idleUntil = 0;
      let dirn = -1;
      let hold = 0;
      let seen = false;
      let prev = 0;
      const loop = (t: number) => {
        rafs[pi] = 0;
        const dt = Math.min(50, t - (prev || t));
        prev = t;
        const s = st[act];
        if (!dragging) {
          if (Math.abs(vy) > 0.02) {
            s.y += vy * dt;
            vy *= 0.94;
          } else if (!noMotion && t > idleUntil) {
            if (hold > 0) hold -= dt;
            else {
              s.y += dirn * 0.045 * dt;
              if (s.y <= s.min) {
                s.y = s.min;
                dirn = 1;
                hold = 1400;
              }
              if (s.y >= 0) {
                s.y = 0;
                dirn = -1;
                hold = 1400;
              }
            }
          }
          s.y = Math.max(s.min, Math.min(0, s.y));
          put(act);
        }
        if (seen) rafs[pi] = requestAnimationFrame(loop);
      };
      const start = () => {
        if (!rafs[pi] && seen) {
          prev = 0;
          rafs[pi] = requestAnimationFrame(loop);
        }
      };
      on(ph, 'pointerdown', (ev: PointerEvent) => {
        dragging = true;
        py = ev.clientY;
        vy = 0;
        lastT = performance.now();
        try {
          ph.setPointerCapture(ev.pointerId);
        } catch {
          /* ignore */
        }
      });
      on(ph, 'pointermove', (ev: PointerEvent) => {
        if (!dragging) return;
        const s = st[act];
        const z = parseFloat(getComputedStyle(root).zoom || '1') || 1;
        const d = (ev.clientY - py) / z;
        py = ev.clientY;
        const now = performance.now();
        vy = d / Math.max(1, now - lastT);
        lastT = now;
        s.y = Math.max(s.min, Math.min(0, s.y + d));
        put(act);
      });
      const up = () => {
        if (!dragging) return;
        dragging = false;
        idleUntil = performance.now() + 2500;
        start();
      };
      on(ph, 'pointerup', up);
      on(ph, 'pointercancel', up);
      if (sec)
        sec.querySelectorAll<HTMLElement>('.mlogo').forEach((b) =>
          on(b, 'click', () => {
            const i = +b.getAttribute('data-i')!;
            act = i;
            sec.querySelectorAll('.mlogo').forEach((x, k) => {
              x.classList.toggle('on', k === i);
              x.setAttribute('aria-pressed', String(k === i));
            });
            scr.forEach((x, k) => x.classList.toggle('on', k === i));
            const im = st[i].img;
            if (!im.getAttribute('src') && im.dataset.src) im.setAttribute('src', im.dataset.src);
            st[i].y = 0;
            vy = 0;
            dirn = -1;
            hold = 900;
            put(i);
            show(sec, i);
          }),
        );
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (es) =>
            es.forEach((en) => {
              seen = en.isIntersecting;
              if (seen) start();
            }),
          { threshold: 0.2 },
        );
        io.observe(ph);
        ios.push(io);
      } else {
        seen = true;
        start();
      }
    });

    // ---- about: the line draws itself, one step at a time ----
    const pen = root.querySelector<HTMLElement>('.pen');
    let praf = 0;
    if (pen && !noMotion) {
      pen.classList.add('anim');
      const img = pen.querySelector<HTMLElement>('.pen-img')!;
      const steps = [...pen.querySelectorAll<HTMLElement>('.pen-step')];
      const nums = [...pen.querySelectorAll<HTMLElement>('.pen-num')];
      const turns = [0.2, 0.29, 0.53, 0.76];
      const draw = () => {
        praf = 0;
        if (!visible()) return;
        const r = pen.getBoundingClientRect();
        const vh = window.innerHeight || 844;
        // Start drawing while the line scrolls into view, not only once it is pinned,
        // so there is never a long empty screen before the first stroke.
        const lead = vh * 0.75;
        const p = Math.max(0, Math.min(1, (lead - r.top) / Math.max(1, r.height - vh + lead)));
        const rev = Math.min(1, p * 1.12);
        img.style.clipPath = `inset(0 0 ${((1 - rev) * 100).toFixed(2)}% 0)`;
        let k = 0;
        turns.forEach((t, i) => {
          if (rev >= t) k = i;
        });
        steps.forEach((el, i) => el.classList.toggle('on', i === k));
        nums.forEach((el, i) => el.classList.toggle('on', rev >= turns[i] || i === 0));
      };
      const kick = () => {
        if (!praf) praf = requestAnimationFrame(draw);
      };
      on(document, 'scroll', kick, { passive: true, capture: true });
      on(window, 'resize', kick);
      draw();
    }

    const stopClock = startClocks(root, 20000);
    const stopScramble = attachScramble(root, true);
    return () => {
      off.forEach((f) => f());
      ios.forEach((o) => o.disconnect());
      rafs.forEach((r) => r && cancelAnimationFrame(r));
      cancelAnimationFrame(praf);
      stopClock();
      stopScramble();
    };
  }, []);
  return null;
}
