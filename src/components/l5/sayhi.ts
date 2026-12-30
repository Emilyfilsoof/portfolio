/**
 * The flower in Say hi. It grows from one pixel, like the one on Emily's
 * LinkedIn cover, and turns back to pixels under the mouse. A click beside it
 * plants another, a click on a flower changes its colour. Drawn on one canvas
 * in design units, by one loop that only runs while something moves and the
 * section is on screen. Under prefers-reduced-motion the flowers stand
 * finished and still.
 */
import { l5 } from '@/data/l5';
import { reduced } from './runtime';

const CREAM = '#EDE8DE';
const RED = '#E2341D';
const YELLOW = '#F5E146';
const GREEN = '#C3F5A4';
const BLUE = '#4F6BFF';
const PINK = '#F8A9CF';
/** Petals and middle. The first is the flower from Emily's LinkedIn cover. */
const PAIRS = [
  [RED, YELLOW],
  [PINK, RED],
  [GREEN, BLUE],
  [YELLOW, RED],
  [BLUE, GREEN],
  [CREAM, YELLOW],
];

type Point = { x: number; y: number };
type Stage = { g: CanvasRenderingContext2D; w: number; h: number; scale: number; phone: boolean; still: boolean };
type Scene = {
  /** Draws one frame and says whether there is more to come. */
  draw: (now: number, dt: number, mouse: Point | null) => boolean;
  click: (p: Point) => void;
  /** Whether a click here lands on a flower. */
  over: (p: Point) => boolean;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const FINE = 48;
const BLOCK = 8;
const SIDE = FINE / BLOCK;
const MAX = 24;

type Flower = Point & {
  size: number;
  pair: number;
  turn: number;
  born: number;
  gone: number;
  cells: Uint8Array;
  heat: Float32Array;
};

const petal = (t: number, turn: number) => 0.355 + 0.115 * Math.cos(5 * (t - turn) + 0.3) + 0.012 * Math.sin(3 * t + 1) + 0.008 * Math.sin(8 * t);

function flowers(s: Stage): Scene {
  const make = (x: number, y: number, size: number, pair: number, turn: number, born: number): Flower => {
    const cells = new Uint8Array(FINE * FINE);
    for (let j = 0; j < FINE; j++)
      for (let i = 0; i < FINE; i++) {
        const a = (i + 0.5) / FINE - 0.5;
        const b = (j + 0.5) / FINE - 0.5;
        cells[j * FINE + i] = Math.hypot(a, b) < 0.13 ? 2 : Math.hypot(a, b) < petal(Math.atan2(a, -b), turn) ? 1 : 0;
      }
    return { x, y, size, pair, turn, born, gone: 0, cells, heat: new Float32Array(SIDE * SIDE) };
  };
  const main = make(s.w / 2, s.phone ? 185 : 400, s.phone ? 270 : 350, 0, 0, performance.now());
  const all = [main];
  let next = 1;
  const off = document.createElement('canvas');
  const o = off.getContext('2d')!;

  /** 0 is one pixel, then 6, 12 and 24 pixels across, then 4 is the drawn flower. */
  const step = (ms: number) => (ms < 420 ? 0 : ms < 680 ? 1 : ms < 900 ? 2 : ms < 1100 ? 3 : 4);

  const one = (f: Flower, now: number) => {
    const at = s.still ? 4 : f.gone ? 4 - step(now - f.gone + 420) : step((now - f.born) * (f === main ? 1 : 1.5));
    const n = Math.ceil(f.size * s.scale);
    off.width = off.height = n;
    const c = PAIRS[f.pair].map(rgb);
    const u = n / FINE;
    if (at === 0) {
      o.fillStyle = `rgb(${c[0].map((v, i) => Math.round((v + c[1][i]) / 2)).join()})`;
      o.fillRect(n / 3, n / 3, n / 3, n / 3);
    } else {
      if (at === 4) {
        o.fillStyle = PAIRS[f.pair][0];
        o.beginPath();
        for (let i = 0; i < 180; i++) {
          const t = (i / 180) * 2 * Math.PI;
          const r = petal(t, f.turn) * n;
          o.lineTo(n / 2 + r * Math.sin(t), n / 2 - r * Math.cos(t));
        }
        o.fill();
        o.fillStyle = PAIRS[f.pair][1];
        o.beginPath();
        o.arc(n / 2, n / 2, n * 0.13, 0, 7);
        o.fill();
      }
      for (let b = 0; b < SIDE; b++)
        for (let a = 0; a < SIDE; a++) {
          const e = f.heat[b * SIDE + a];
          const hot = e > 0.55 ? 8 : e > 0.25 ? 4 : e > 0 ? 2 : 0;
          const k = Math.max(hot, at === 1 ? 8 : at === 2 ? 4 : at === 3 ? 2 : 0);
          if (!k) continue;
          const px = (v: number) => Math.round(v * u);
          const x0 = a * BLOCK;
          const y0 = b * BLOCK;
          o.clearRect(px(x0), px(y0), px(x0 + BLOCK) - px(x0), px(y0 + BLOCK) - px(y0));
          for (let y = y0; y < y0 + BLOCK; y += k)
            for (let x = x0; x < x0 + BLOCK; x += k) {
              let petals = 0;
              let middle = 0;
              for (let j = y; j < y + k; j++)
                for (let i = x; i < x + k; i++) {
                  const v = f.cells[j * FINE + i];
                  if (v === 1) petals++;
                  if (v === 2) middle++;
                }
              const sum = petals + middle;
              if (sum < k * k * 0.5) continue;
              o.fillStyle = `rgb(${c[0].map((v, i) => Math.round((v * petals + c[1][i] * middle) / sum)).join()})`;
              const gap = k > 2 ? Math.max(1, Math.round(n / 170)) : 0;
              o.fillRect(px(x), px(y), px(x + k) - px(x) - gap, px(y + k) - px(y) - gap);
            }
        }
    }
    s.g.drawImage(off, Math.round((f.x - f.size / 2) * s.scale), Math.round((f.y - f.size / 2) * s.scale));
    return at < 4;
  };

  /** The flower on top at this point, by its drawn outline. */
  const hit = (p: Point) => {
    for (let i = all.length - 1; i >= 0; i--) {
      const f = all[i];
      const dx = p.x - f.x;
      const dy = p.y - f.y;
      if (!f.gone && Math.hypot(dx, dy) < petal(Math.atan2(dx, -dy), f.turn) * f.size + 3) return f;
    }
    return null;
  };

  return {
    over: (p) => !!hit(p),
    draw(now, dt, mouse) {
      let more = false;
      for (let i = all.length - 1; i >= 0; i--) if (all[i].gone && now - all[i].gone > 900) all.splice(i, 1);
      all.forEach((f) => {
        f.heat.forEach((e, i) => {
          let v = Math.max(0, e - dt / 800);
          if (mouse && !s.still) {
            const dx = f.x + (((i % SIDE) + 0.5) / SIDE - 0.5) * f.size - mouse.x;
            const dy = f.y + ((Math.floor(i / SIDE) + 0.5) / SIDE - 0.5) * f.size - mouse.y;
            v = Math.max(v, Math.min(1, 1.15 - Math.hypot(dx, dy) / 90));
          }
          f.heat[i] = v;
          if (v > 0) more = true;
        });
        if (one(f, now) || f.gone) more = true;
      });
      return more;
    },
    click(p) {
      const now = performance.now();
      const f = hit(p);
      if (f) {
        f.pair = (f.pair + 1) % PAIRS.length;
        f.born = now;
        f.heat.fill(0);
        return;
      }
      const size = (s.phone ? 56 : 80) + Math.random() * (s.phone ? 50 : 90);
      const keep = (v: number, max: number) => Math.max(size / 2, Math.min(max - size / 2, v));
      all.push(make(keep(p.x, s.w), keep(p.y, s.h), size, next++ % PAIRS.length, Math.random() * 1.2, now));
      const live = all.filter((f) => !f.gone);
      if (live.length > MAX) live[1].gone = now;
    },
  };
}

export function attachSayHi(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-hi]');
  const cv = box?.querySelector('canvas');
  const g = cv?.getContext('2d');
  if (!box || !cv || !g) return () => {};
  const phone = box.dataset.hi === 'phone';
  const s: Stage = { g, w: box.offsetWidth, h: box.offsetHeight, scale: 1, phone, still: reduced() };
  let scene: Scene | null = null;
  let seen = false;
  let mouse: Point | null = null;
  let raf = 0;
  let last = 0;

  const frame = (now: number) => {
    raf = 0;
    const r = box.getBoundingClientRect();
    if (!seen || !scene || !r.width) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(40, now - last) : 16;
    last = now;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    s.scale = w / s.w;
    g.clearRect(0, 0, w, h);
    if (scene.draw(now, dt, mouse)) kick();
    else last = 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const at = (e: MouseEvent) => {
    const r = box.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * s.w, y: ((e.clientY - r.top) / r.height) * s.h };
  };
  /** The words by the mouse say what a click will do. DeskRuntime shows them. */
  const label = (p: Point) => {
    if (phone) return;
    box.dataset.view = scene?.over(p) ? l5.sayHi.clickFlower : l5.sayHi.click;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    mouse = at(e);
    label(mouse);
    kick();
  };
  const onLeave = () => {
    mouse = null;
    kick();
  };
  const onClick = (e: MouseEvent) => {
    const p = at(e);
    scene?.click(p);
    label(p);
    kick();
  };
  const io = new IntersectionObserver(
    (es) => {
      seen = es[es.length - 1].isIntersecting;
      if (!seen) return;
      scene ??= flowers(s);
      kick();
    },
    { threshold: 0.45 },
  );
  io.observe(box);
  box.addEventListener('pointermove', onMove);
  box.addEventListener('pointerleave', onLeave);
  box.addEventListener('click', onClick);
  window.addEventListener('resize', kick);
  return () => {
    io.disconnect();
    box.removeEventListener('pointermove', onMove);
    box.removeEventListener('pointerleave', onLeave);
    box.removeEventListener('click', onClick);
    window.removeEventListener('resize', kick);
    cancelAnimationFrame(raf);
  };
}
