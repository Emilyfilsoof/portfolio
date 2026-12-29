/**
 * Behaviour for the L5 pages. Everything here writes to the DOM directly from
 * one requestAnimationFrame loop per tree, runs only while something moves,
 * and stands still under prefers-reduced-motion.
 */

export const reduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const fmt = (opts: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', ...opts }).format(new Date());
  } catch {
    return '';
  }
};

/** Copenhagen time in [data-clock] elements. */
export function startClocks(root: Element, every: number) {
  const tick = () => {
    const hm = fmt({ hour: '2-digit', minute: '2-digit' });
    root.querySelectorAll('[data-clock]').forEach((c) => {
      c.textContent = hm ? 'Copenhagen ' + hm : 'Copenhagen';
    });
  };
  tick();
  const id = window.setInterval(tick, every);
  return () => window.clearInterval(id);
}

/** Small mono labels resolve from random characters, as on the earlier site. */
export function attachScramble(root: HTMLElement, mobile: boolean) {
  if (reduced()) return () => {};
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const ALNUM = /[A-Za-z0-9ÆØÅæøåÄÖÜäöü]/;
  const orig = new WeakMap<Element, string>();
  const running = new Map<Element, number>();
  let raf = 0;
  const ok = (el: EventTarget | null): el is HTMLElement => {
    if (!(el instanceof HTMLElement)) return false;
    if (el.childNodes.length !== 1 || el.firstChild!.nodeType !== 3) return false;
    if (el.closest('[data-clock],[data-crumb],[data-count],[data-copied],[data-noscramble],[aria-hidden="true"]')) return false;
    const t = el.firstChild!.nodeValue;
    if (!t || t.trim().length < 2 || t.length > 64) return false;
    return /Courier Prime/.test(getComputedStyle(el).fontFamily);
  };
  const tick = (now: number) => {
    raf = 0;
    running.forEach((st, el) => {
      const text = orig.get(el)!;
      // The frame time can be a little earlier than the moment the run started; a
      // negative frame made keep negative and doubled the text for one frame.
      const f = Math.max(0, Math.min(14, Math.floor((now - st) / 32)));
      if (f >= 14) {
        el.firstChild!.nodeValue = text;
        running.delete(el);
        return;
      }
      const keep = Math.floor((f / 14) * text.length);
      let out = text.slice(0, keep);
      // Only letters and digits flicker. Spaces, punctuation and arrows stay put, so the
      // label keeps its width (arrows are drawn from a fallback font of another width).
      for (let i = keep; i < text.length; i++) out += ALNUM.test(text[i]) ? CH[Math.floor(Math.random() * CH.length)] : text[i];
      el.firstChild!.nodeValue = out;
    });
    if (running.size) raf = requestAnimationFrame(tick);
  };
  const run = (el: EventTarget | null) => {
    if (!ok(el) || running.has(el)) return;
    if (!orig.has(el)) orig.set(el, el.firstChild!.nodeValue!);
    running.set(el, performance.now());
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const over = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse') run(ev.target);
  };
  const down = (ev: PointerEvent) => run(ev.target);
  root.addEventListener('pointerover', over);
  let io: IntersectionObserver | null = null;
  if (mobile && 'IntersectionObserver' in window) {
    const seen = new WeakSet<Element>();
    io = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (en.isIntersecting && !seen.has(en.target)) {
            seen.add(en.target);
            run(en.target);
          }
        }),
      { threshold: 1 },
    );
    root.querySelectorAll('span,div,a,button,p,figcaption,footer').forEach((el) => {
      if (ok(el)) io!.observe(el);
    });
    root.addEventListener('pointerdown', down);
  }
  return () => {
    root.removeEventListener('pointerover', over);
    root.removeEventListener('pointerdown', down);
    io?.disconnect();
    cancelAnimationFrame(raf);
    running.forEach((_, el) => {
      el.firstChild!.nodeValue = orig.get(el)!;
    });
  };
}

/** Click on [data-copy] copies the email and says so in the [data-copied] next to it. */
export function attachCopy(root: HTMLElement) {
  const mail = 'emilysfilsoof@icloud.com';
  let t = 0;
  const onClick = (ev: MouseEvent) => {
    const b = (ev.target as Element).closest?.('[data-copy]');
    if (!b || !root.contains(b)) return;
    const note = b.parentElement?.querySelector('[data-copied]');
    const done = () => {
      if (!note) return;
      note.textContent = 'COPIED';
      window.clearTimeout(t);
      t = window.setTimeout(() => (note.textContent = ''), 1600);
    };
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = mail;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } catch {
        /* nothing to do */
      }
      done();
    };
    try {
      navigator.clipboard.writeText(mail).then(done, fallback);
    } catch {
      fallback();
    }
  };
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('click', onClick);
    window.clearTimeout(t);
  };
}

/**
 * Pixels in the portrait: big squares where the mouse is, smaller ones around
 * it, and then the photo gathers itself again. A tap on a phone sends one ring
 * of pixels out from the finger. Drawn on a canvas over the photo, and the loop
 * only runs while there are pixels to draw.
 */
export function attachPixels(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-pixels]');
  const img = box?.querySelector('img');
  const cv = box?.querySelector('canvas');
  const g = cv?.getContext('2d');
  if (!box || !img || !cv || !g || reduced()) return () => {};
  const N = 12; // big squares from top to bottom of the photo
  const FINE = N * 4;
  const HOLD = 750; // ms from big squares back to the photo
  const energy = new Float32Array(N * N);
  let rgb: Uint8ClampedArray | null = null;
  let ring: { x: number; y: number; t: number } | null = null;
  let raf = 0;
  let last = 0;

  const read = () => {
    if (rgb) return true;
    if (!img.complete || !img.naturalWidth) return false;
    const c = document.createElement('canvas');
    c.width = c.height = FINE;
    const x = c.getContext('2d');
    if (!x) return false;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, FINE, FINE);
    rgb = x.getImageData(0, 0, FINE, FINE).data;
    return true;
  };
  /** Mean colour of a block of k by k fine cells. */
  const colour = (i: number, j: number, k: number) => {
    let r = 0;
    let gr = 0;
    let b = 0;
    for (let y = j; y < j + k; y++)
      for (let x = i; x < i + k; x++) {
        const p = (y * FINE + x) * 4;
        r += rgb![p];
        gr += rgb![p + 1];
        b += rgb![p + 2];
      }
    const n = k * k;
    return `rgb(${Math.round(r / n)},${Math.round(gr / n)},${Math.round(b / n)})`;
  };
  /** The photo is square and fills the height; the sides are cut evenly. */
  const at = (e: PointerEvent | MouseEvent) => {
    const r = box.getBoundingClientRect();
    return { x: (e.clientX - r.left - r.width / 2) / r.height + 0.5, y: (e.clientY - r.top) / r.height };
  };
  const heat = (hit: (d: number) => number, x: number, y: number) => {
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const v = hit(Math.hypot((i + 0.5) / N - x, (j + 0.5) / N - y));
        if (v > energy[j * N + i]) energy[j * N + i] = Math.min(1, v);
      }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(50, now - last) : 16;
    last = now;
    const r = box.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    for (let i = 0; i < energy.length; i++) energy[i] = Math.max(0, energy[i] - dt / HOLD);
    if (ring) {
      const reach = (now - ring.t) / 650;
      heat((d) => (Math.abs(d - reach) < 0.09 ? 1 : 0), ring.x, ring.y);
      if (reach > 1.2) ring = null;
    }
    g.clearRect(0, 0, w, h);
    const left = (w - h) / 2;
    const px = (v: number) => Math.round((v / FINE) * h);
    let alive = !!ring;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const e = energy[j * N + i];
        if (e <= 0) continue;
        alive = true;
        const k = e > 0.6 ? 4 : e > 0.3 ? 2 : 1;
        for (let b = 0; b < 4; b += k)
          for (let a = 0; a < 4; a += k) {
            const x = i * 4 + a;
            const y = j * 4 + b;
            g.fillStyle = colour(x, y, k);
            g.fillRect(left + px(x), px(y), px(x + k) - px(x), px(y + k) - px(y));
          }
      }
    if (alive) kick();
    else last = 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !read()) return;
    const p = at(e);
    heat((d) => 1.15 - d / 0.26, p.x, p.y);
    kick();
  };
  const onClick = (e: MouseEvent) => {
    if (!read()) return;
    ring = { ...at(e), t: performance.now() };
    kick();
  };
  box.addEventListener('pointermove', onMove);
  box.addEventListener('click', onClick);
  return () => {
    box.removeEventListener('pointermove', onMove);
    box.removeEventListener('click', onClick);
    cancelAnimationFrame(raf);
  };
}
