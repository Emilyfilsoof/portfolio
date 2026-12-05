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
    const yr = fmt({ year: 'numeric' });
    root.querySelectorAll('[data-clock]').forEach((c) => {
      const k = c.getAttribute('data-clock');
      if (k === 'time') {
        if (hm) c.textContent = hm;
      } else if (k === 'year') {
        if (yr) c.textContent = yr;
      } else c.textContent = hm ? 'Copenhagen ' + hm : 'Copenhagen';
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
