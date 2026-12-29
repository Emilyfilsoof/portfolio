'use client';

import { useEffect } from 'react';
import { attachPixels, attachScramble, reduced, startClocks } from './runtime';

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

    /** A tap that turned into a drag must not also open the link. */
    const blockClickAfterDrag = (el: HTMLElement, moved: () => boolean) =>
      on(el, 'click', (ev: MouseEvent) => {
        if (moved()) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      });
    const zoomOf = () => parseFloat(getComputedStyle(root).zoom || '1') || 1;
    /** Once, when it first comes into view: a small nudge that says "this moves". */
    const nudgeOnce = (target: () => HTMLElement | undefined, frames: (base: string) => Keyframe[]) => {
      if (noMotion || !('IntersectionObserver' in window)) return;
      const el0 = target();
      if (!el0) return;
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          const el = target();
          if (!el || typeof el.animate !== 'function') return;
          el.animate(frames(el.style.transform || ''), { duration: 1100, delay: 450, easing: 'cubic-bezier(.45,0,.3,1)' });
        },
        { threshold: 0.6 },
      );
      io.observe(el0);
      ios.push(io);
    };
    const ios: IntersectionObserver[] = [];

    // ---- projects: a pile of sheets; drag one away, tap the top one to open it ----
    root.querySelectorAll<HTMLElement>('.mpile').forEach((pile) => {
      const sec = pile.closest('.msec')!;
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
          c.tabIndex = pos === 0 ? 0 : -1;
          c.setAttribute('aria-hidden', String(pos !== 0));
        });
        show(sec, cur);
      };
      layout(true);
      cards.forEach((c) => {
        let sx = 0;
        let sy = 0;
        let dx = 0;
        let t0 = 0;
        let drag = false;
        let id = -1;
        let axis = '';
        let movedFlag = false;
        blockClickAfterDrag(c, () => movedFlag || busy);
        on(c, 'pointerdown', (ev: PointerEvent) => {
          if (busy) return;
          drag = true;
          axis = '';
          movedFlag = false;
          id = ev.pointerId;
          sx = ev.clientX;
          sy = ev.clientY;
          dx = 0;
          t0 = performance.now();
          c.style.transition = 'none';
        });
        on(c, 'pointermove', (ev: PointerEvent) => {
          if (!drag || ev.pointerId !== id) return;
          const z = zoomOf();
          const mx = (ev.clientX - sx) / z;
          const my = (ev.clientY - sy) / z;
          if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
            axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
            movedFlag = true;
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
      nudgeOnce(
        () => cards[cur],
        (base) => [
          { transform: base },
          { transform: `translate(-34px,3px) rotate(-5deg)` },
          { transform: `translate(10px,1px) rotate(0deg)` },
          { transform: base },
        ],
      );
    });

    // ---- websites: a phone you scroll with your thumb; swipe for the next site, tap to open ----
    const rafs: number[] = [];
    root.querySelectorAll<HTMLElement>('.mphone').forEach((ph, pi) => {
      if (ph.closest('.mstack')) return; // the home page stack has its own handler below
      const sec = ph.closest('.msec');
      const scr = [...ph.querySelectorAll<HTMLElement>('.mscr')];
      const n = scr.length;
      const title = sec?.querySelector('[data-stitle]');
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
      let axis = '';
      let movedFlag = false;
      let pid = -1;
      let swapping = false;
      const stacked = !!ph.closest('.mstack');
      let sx = 0;
      let sy = 0;
      let py = 0;
      let vy = 0;
      let lastT = 0;
      let idleUntil = 0;
      let dirn = -1;
      let hold = 0;
      let seen = false;
      let prev = 0;
      const select = (i: number) => {
        act = (i + n) % n;
        scr.forEach((x, k) => {
          x.classList.toggle('on', k === act);
          x.style.transform = '';
          if (x.tagName === 'A') {
            (x as HTMLAnchorElement).tabIndex = k === act ? 0 : -1;
            x.setAttribute('aria-hidden', String(k !== act));
          }
        });
        const im = st[act].img;
        if (!im.getAttribute('src') && im.dataset.src) im.setAttribute('src', im.dataset.src);
        st[act].y = 0;
        vy = 0;
        dirn = -1;
        hold = 900;
        put(act);
        if (sec) {
          const c = sec.querySelector('[data-count]');
          if (c) c.textContent = String(act + 1).padStart(2, '0') + ' / 04';
        }
        if (title) title.textContent = scr[act].getAttribute('data-title') ?? '';
        // load the next one ahead, so a swipe never shows an empty screen
        const nx = st[(act + 1) % n].img;
        if (!nx.getAttribute('src') && nx.dataset.src) nx.setAttribute('src', nx.dataset.src);
      };
      scr.forEach((x) => blockClickAfterDrag(x, () => movedFlag));
      const loop = (t: number) => {
        rafs[pi] = 0;
        const dt = Math.min(50, t - (prev || t));
        prev = t;
        const s = st[act];
        if (!dragging || axis === 'x') {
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
        if (swapping) return;
        dragging = true;
        axis = '';
        movedFlag = false;
        sx = ev.clientX;
        sy = ev.clientY;
        py = ev.clientY;
        vy = 0;
        lastT = performance.now();
        pid = ev.pointerId;
      });
      on(ph, 'pointermove', (ev: PointerEvent) => {
        if (!dragging) return;
        const z = zoomOf();
        const mx = (ev.clientX - sx) / z;
        const my = (ev.clientY - sy) / z;
        if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
          axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
          movedFlag = true;
          // Capture only once it is a drag, so a plain tap still reaches the link.
          try {
            ph.setPointerCapture(pid);
          } catch {
            /* ignore */
          }
        }
        if (axis === 'x') {
          if (!stacked) return;
          ph.style.transition = 'none';
          ph.style.transform = `translate3d(${mx.toFixed(1)}px,${(Math.abs(mx) * 0.05).toFixed(1)}px,0) rotate(${(mx * 0.05).toFixed(2)}deg)`;
          return;
        }
        if (axis !== 'y') return;
        const s = st[act];
        const d = (ev.clientY - py) / z;
        py = ev.clientY;
        const now = performance.now();
        vy = d / Math.max(1, now - lastT);
        lastT = now;
        s.y = Math.max(s.min, Math.min(0, s.y + d));
        put(act);
      });
      const up = (ev: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        if (axis === 'x' && stacked) {
          const mx = (ev.clientX - sx) / zoomOf();
          if (Math.abs(mx) > 60) {
            // The phone flies off like a sheet, and the next site arrives in a new phone.
            const dir = mx < 0 ? -1 : 1;
            swapping = true;
            ph.style.transition = noMotion ? 'none' : 'transform .32s cubic-bezier(.3,.6,.4,1), opacity .32s ease';
            ph.style.transform = `translate3d(${dir * 430}px,30px,0) rotate(${dir * 18}deg)`;
            ph.style.opacity = '0';
            window.setTimeout(
              () => {
                select(act - dir);
                ph.style.transition = 'none';
                ph.style.transform = 'translate3d(0,26px,0) scale(.94)';
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => {
                    ph.style.transition = noMotion ? 'none' : 'transform .42s cubic-bezier(.2,.8,.2,1), opacity .3s ease';
                    ph.style.transform = '';
                    ph.style.opacity = '1';
                    swapping = false;
                  }),
                );
              },
              noMotion ? 0 : 320,
            );
          } else {
            ph.style.transition = noMotion ? 'none' : 'transform .35s cubic-bezier(.2,.8,.2,1)';
            ph.style.transform = '';
          }
        }
        idleUntil = performance.now() + 2500;
        start();
      };
      on(ph, 'pointerup', up);
      on(ph, 'pointercancel', up);
      if (scr.length > 1) {
        select(0);
        nudgeOnce(
          () => ph,
          () => [
            { transform: 'none' },
            { transform: 'translate3d(-30px,2px,0) rotate(-4deg)' },
            { transform: 'translate3d(8px,0,0) rotate(.5deg)' },
            { transform: 'none' },
          ],
        );
      }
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

    // ---- websites on the home page: a stack of phones, one site each ----
    // Drag the front phone up and down to scroll it (it also scrolls itself),
    // throw it sideways for the next site, tap the screen to open the site.
    root.querySelectorAll<HTMLElement>('.mstack').forEach((stack) => {
      const sec = stack.closest('.msec');
      const phones = [...stack.querySelectorAll<HTMLElement>('.mphone')];
      const n = phones.length;
      const title = sec?.querySelector('[data-stitle]');
      const POSE = [
        [0, 0, 0],
        [10, 12, 5],
        [-10, 18, -4],
        [4, 24, 2],
      ];
      const st = phones.map((ph) => {
        const scr = ph.querySelector<HTMLElement>('.mscr')!;
        const img = ph.querySelector<HTMLElement>('.mtall')!;
        return { ph, scr, img, y: 0, min: +(img.getAttribute('data-d') ?? 0) };
      });
      let cur = 0;
      let busy = false;
      const T = noMotion ? 'none' : 'transform .5s cubic-bezier(.2,.8,.2,1), opacity .3s ease';
      const put = (k: number) => {
        st[k].img.style.transform = `translate3d(0,${st[k].y.toFixed(1)}px,0)`;
      };
      const layout = (skip = -1) => {
        st.forEach((s, i) => {
          const pos = (i - cur + n) % n;
          const p = POSE[pos];
          if (i !== skip) {
            s.ph.style.transition = T;
            s.ph.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg)`;
          }
          s.ph.style.zIndex = String(10 - pos);
          s.ph.style.pointerEvents = pos === 0 ? 'auto' : 'none';
          s.scr.tabIndex = pos === 0 ? 0 : -1;
          s.ph.setAttribute('aria-hidden', String(pos !== 0));
        });
        if (sec) {
          const c = sec.querySelector('[data-count]');
          if (c) c.textContent = String(cur + 1).padStart(2, '0') + ' / 04';
        }
        if (title) title.textContent = st[cur].scr.getAttribute('data-title') ?? '';
      };
      layout();
      st.forEach((s) => blockClickAfterDrag(s.scr, () => moved || busy));

      // the front phone scrolls itself while the section is on screen
      let seen = false;
      let raf = 0;
      let prev = 0;
      let vy = 0;
      let idleUntil = 0;
      let dirn = -1;
      let hold = 600;
      let dragging = false;
      let axis = '';
      let moved = false;
      let sx = 0;
      let sy = 0;
      let py = 0;
      let lastT = 0;
      let pid = -1;
      const loop = (t: number) => {
        raf = 0;
        const dt = Math.min(50, t - (prev || t));
        prev = t;
        const s = st[cur];
        if (!(dragging && axis === 'y') && !busy) {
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
          put(cur);
        }
        if (seen) raf = requestAnimationFrame(loop);
      };
      const start = () => {
        if (!raf && seen) {
          prev = 0;
          raf = requestAnimationFrame(loop);
        }
      };
      off.push(() => cancelAnimationFrame(raf));

      st.forEach((s) => {
        const ph = s.ph;
        on(ph, 'pointerdown', (ev: PointerEvent) => {
          if (busy) return;
          dragging = true;
          axis = '';
          moved = false;
          sx = ev.clientX;
          sy = ev.clientY;
          py = ev.clientY;
          vy = 0;
          lastT = performance.now();
          pid = ev.pointerId;
        });
        on(ph, 'pointermove', (ev: PointerEvent) => {
          if (!dragging) return;
          const z = zoomOf();
          const mx = (ev.clientX - sx) / z;
          const my = (ev.clientY - sy) / z;
          if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
            axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
            moved = true;
            try {
              ph.setPointerCapture(pid);
            } catch {
              /* ignore */
            }
          }
          if (axis === 'x') {
            ph.style.transition = 'none';
            ph.style.transform = `translate(${mx.toFixed(1)}px,${(Math.abs(mx) * 0.05).toFixed(1)}px) rotate(${(mx * 0.05).toFixed(2)}deg)`;
            return;
          }
          if (axis !== 'y') return;
          const d = (ev.clientY - py) / z;
          py = ev.clientY;
          const now = performance.now();
          vy = d / Math.max(1, now - lastT);
          lastT = now;
          s.y = Math.max(s.min, Math.min(0, s.y + d));
          put(cur);
        });
        const up = (ev: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          idleUntil = performance.now() + 2500;
          if (axis === 'x') {
            const mx = (ev.clientX - sx) / zoomOf();
            if (Math.abs(mx) > 60) {
              // Throw the front phone off; the next one is already showing its site and moves up.
              busy = true;
              const dir = mx < 0 ? -1 : 1;
              const flown = cur;
              ph.style.transition = noMotion ? 'none' : 'transform .34s cubic-bezier(.3,.6,.4,1), opacity .34s ease';
              ph.style.transform = `translate(${dir * 440}px,36px) rotate(${dir * 20}deg)`;
              ph.style.opacity = '0';
              cur = (cur + 1) % n;
              st[cur].y = 0;
              put(cur);
              vy = 0;
              dirn = -1;
              hold = 900;
              layout(flown);
              window.setTimeout(
                () => {
                  const back = POSE[n - 1];
                  ph.style.transition = 'none';
                  ph.style.transform = `translate(${back[0]}px,${back[1]}px) rotate(${back[2]}deg)`;
                  requestAnimationFrame(() =>
                    requestAnimationFrame(() => {
                      ph.style.transition = noMotion ? 'none' : 'opacity .35s ease';
                      ph.style.opacity = '1';
                      busy = false;
                    }),
                  );
                },
                noMotion ? 0 : 340,
              );
            } else layout();
          }
          start();
        };
        on(ph, 'pointerup', up);
        on(ph, 'pointercancel', up);
      });

      nudgeOnce(
        () => st[cur].ph,
        (base) => [
          { transform: base },
          { transform: 'translate(-30px,2px) rotate(-4deg)' },
          { transform: 'translate(8px,0) rotate(.5deg)' },
          { transform: base },
        ],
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
        io.observe(stack);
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
    const stopPixels = attachPixels(root);
    return () => {
      off.forEach((f) => f());
      ios.forEach((o) => o.disconnect());
      rafs.forEach((r) => r && cancelAnimationFrame(r));
      cancelAnimationFrame(praf);
      stopClock();
      stopScramble();
      stopPixels();
    };
  }, []);
  return null;
}
