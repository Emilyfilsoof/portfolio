/**
 * The pixels in Say hi. Drawn on one canvas in design units, by one loop that
 * only runs while something moves and the section is on screen. Under
 * prefers-reduced-motion everything stands finished and still.
 *
 * Three proposals, chosen with ?hi=1, 2 or 3 or the numbers in the section.
 */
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
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/* 1. A flower that grows from one pixel. Click to plant more. */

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

  return {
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
      if (Math.hypot(p.x - main.x, p.y - main.y) < main.size * 0.3) {
        main.pair = (main.pair + 1) % PAIRS.length;
        main.born = now;
        main.heat.fill(0);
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

/* Loose pixels, used by the envelope. */
type Bit = Point & { vx: number; vy: number; c: string; t: number };

/* 2. An envelope in pixels. It opens on its own; click and it sends a hi. */

const HI = ['1010111', '1010010', '1110010', '1010010', '1010111'];

function envelope(s: Stage): Scene {
  const W = 30;
  const H = 19;
  const FLAP = 11;
  const u = s.phone ? 8 : 11;
  const left = Math.round(s.w / 2 - (W * u) / 2);
  const top = s.phone ? 205 : 372;
  const born = performance.now();
  let sent = 0;
  let lift = 0;
  let bits: Bit[] = [];
  const cell = (x: number, y: number, w: number, h: number, c: string) => {
    const p = (v: number) => Math.round(v * s.scale);
    s.g.fillStyle = c;
    s.g.fillRect(p(left + x * u), p(top + y * u), p(left + (x + w) * u) - p(left + x * u), p(top + (y + h) * u) - p(top + y * u));
  };
  /** Half width of the flap, row by row from the fold to the tip. */
  const flap = (rows: number, up: boolean, c: string, edge: string) => {
    for (let r = 0; r < rows; r++) {
      const inset = Math.round((r / rows) * (W / 2 - 1));
      const y = up ? -r - 1 : r;
      cell(inset, y, W - inset * 2, 1, c);
      const e = Math.min(2, W / 2 - inset);
      cell(inset, y, e, 1, edge);
      cell(W - inset - e, y, e, 1, edge);
    }
  };
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  return {
    draw(now, dt, mouse) {
      const age = s.still ? 9999 : sent ? now - sent : now - born - 350;
      // Sent: the letter goes down and the flap shuts, then it all opens again.
      const open = sent ? (age < 700 ? 1 - clamp((age - 250) / 300) : clamp((age - 900) / 350)) : clamp(age / 350);
      const rise = sent ? (age < 700 ? 1 - clamp(age / 250) : clamp((age - 1250) / 450)) : clamp((age - 350) / 450);
      const near = !!mouse && !s.still && Math.abs(mouse.x - s.w / 2) < W * u * 0.6 && Math.abs(mouse.y - top - 40) < 260;
      const want = near ? 1 : 0;
      lift += (want - lift) * Math.min(1, dt / 90);
      if (Math.abs(want - lift) < 0.02) lift = want;
      cell(0, 0, W, H, '#8E1D0E');
      const f = Math.round((open * 2 - 1) * FLAP);
      if (f > 0) flap(f, true, '#8E1D0E', RED);
      const y = Math.round(3 - rise * 11 - rise * lift * 3);
      if (rise > 0) {
        cell(3, y, W - 6, H - y - 2, CREAM);
        HI.forEach((row, j) => [...row].forEach((on, i) => on === '1' && cell(8 + i * 2, y + 3 + j * 1.5, 2, 1.5, i < 3 ? RED : BLUE)));
      }
      // The pocket: two sides that meet in the middle, and the bottom fold.
      for (let r = 0; r < H; r++) {
        const side = Math.min(W / 2, Math.round((r / 11) * (W / 2)));
        cell(0, r, side, 1, RED);
        cell(W - side, r, side, 1, RED);
        if (r > 10) {
          const d = Math.round(((r - 10) / 9) * (W / 2 - 1));
          cell(W / 2 - d - 1, r, 1, 1, '#B3260F');
          cell(W / 2 + d, r, 1, 1, '#B3260F');
        }
      }
      if (f < 0) flap(-f, false, '#F04A32', '#B3260F');
      bits = bits.filter((b) => now - b.t < 1500);
      bits.forEach((b) => {
        const d = dt / 1000;
        b.vy += 900 * d;
        b.x += b.vx * d;
        b.y += b.vy * d;
        const k = now - b.t > 1100 ? 0.5 : 1;
        s.g.fillStyle = b.c;
        const q = Math.round(u * k * s.scale);
        s.g.fillRect(Math.round(b.x / u) * u * s.scale, Math.round(b.y / u) * u * s.scale, q, q);
      });
      return !s.still && (age < 1800 || bits.length > 0 || lift !== want);
    },
    click() {
      if (s.still) return;
      const now = performance.now();
      if (sent && now - sent < 1700) return;
      sent = now;
      for (let i = 0; i < 70; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = 250 + Math.random() * 550;
        bits.push({ x: s.w / 2, y: top - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: PAIRS[i % PAIRS.length][0], t: now });
      }
    },
  };
}

/* 3. SAY HI built of pixels that scatter from the mouse and gather again. */

function word(s: Stage): Scene {
  const u = s.phone ? 7 : 11;
  const cols = Math.floor(s.w / u);
  const rows = Math.floor(s.h / u);
  const c = document.createElement('canvas');
  c.width = cols * 4;
  c.height = rows * 4;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.scale(4 / u, 4 / u);
  x.textAlign = 'center';
  x.font = `600 ${s.phone ? 178 : 350}px Archivo, sans-serif`;
  if (s.phone) {
    x.fillText('SAY', s.w / 2, 180);
    x.fillText('HI', s.w / 2, 335);
  } else x.fillText('SAY HI', s.w / 2, 480);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const dots: (Bit & { hx: number; hy: number })[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      let sum = 0;
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) sum += d[((j * 4 + b) * c.width + i * 4 + a) * 4 + 3];
      if (sum < 16 * 127) continue;
      const hx = i * u;
      const hy = j * u;
      dots.push({ hx, hy, x: s.still ? hx : Math.random() * s.w, y: s.still ? hy : Math.random() * s.h, vx: 0, vy: 0, c: PAIRS[Math.floor(Math.random() * 5)][0], t: 0 });
    }
  const reach = s.phone ? 70 : 120;
  const push = (p: Point, r: number, f: number) =>
    dots.forEach((q) => {
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const l = Math.hypot(dx, dy) || 1;
      if (l > r) return;
      q.vx += (dx / l) * (1 - l / r) * f;
      q.vy += (dy / l) * (1 - l / r) * f;
    });
  return {
    draw(_now, dt, mouse) {
      const k = dt / 1000;
      if (mouse && !s.still) push(mouse, reach, 9000 * k);
      let more = false;
      const drag = Math.exp(-7 * k);
      const q = Math.round((u - 1) * s.scale);
      dots.forEach((b) => {
        b.vx = (b.vx + (b.hx - b.x) * 60 * k) * drag;
        b.vy = (b.vy + (b.hy - b.y) * 60 * k) * drag;
        b.x += b.vx * k;
        b.y += b.vy * k;
        const away = Math.abs(b.x - b.hx) + Math.abs(b.y - b.hy);
        if (away < 0.4 && Math.abs(b.vx) + Math.abs(b.vy) < 4) {
          b.x = b.hx;
          b.y = b.hy;
          b.vx = b.vy = 0;
        } else more = true;
        s.g.fillStyle = away > u ? b.c : CREAM;
        s.g.fillRect(Math.round(b.x * s.scale), Math.round(b.y * s.scale), q, q);
      });
      return more;
    },
    click(p) {
      if (!s.still) push(p, s.phone ? 260 : 520, s.phone ? 1500 : 2800);
    },
  };
}

const SCENES = [flowers, envelope, word];

export function attachSayHi(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-hi]');
  const cv = box?.querySelector('canvas');
  const g = cv?.getContext('2d');
  if (!box || !cv || !g) return () => {};
  const phone = box.dataset.hi === 'phone';
  const sec = box.parentElement!;
  const s: Stage = { g, w: box.offsetWidth, h: box.offsetHeight, scale: 1, phone, still: reduced() };
  let which = Math.max(1, Math.min(3, Number(new URLSearchParams(window.location.search).get('hi')) || 1));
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
  const show = () => {
    sec.dataset.show = String(which);
    sec.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-pick') === String(which))));
    const what = ['plant', 'say hi', 'scatter'][which - 1];
    box.setAttribute('data-view', `Click to ${what}`);
    const hint = box.querySelector('[data-hint]');
    if (hint) hint.textContent = `Tap to ${what}`;
    scene = null;
    if (!seen) return;
    const go = which;
    // The word is drawn from the font, so it waits for it.
    const ready = which === 3 && document.fonts?.load ? document.fonts.load('600 100px Archivo') : Promise.resolve();
    Promise.resolve(ready).then(() => {
      if (go !== which || scene) return;
      scene = SCENES[which - 1](s);
      kick();
    });
  };
  const at = (e: MouseEvent) => {
    const r = box.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * s.w, y: ((e.clientY - r.top) / r.height) * s.h };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    mouse = at(e);
    kick();
  };
  const onLeave = () => {
    mouse = null;
    kick();
  };
  const onClick = (e: MouseEvent) => {
    scene?.click(at(e));
    kick();
  };
  const onPick = (e: MouseEvent) => {
    const b = (e.target as Element).closest?.('[data-pick]');
    if (!b) return;
    which = Number(b.getAttribute('data-pick'));
    show();
  };
  const io = new IntersectionObserver(
    (es) => {
      seen = es[es.length - 1].isIntersecting;
      if (seen && !scene) show();
      else if (seen) kick();
    },
    { threshold: 0.45 },
  );
  show();
  io.observe(box);
  box.addEventListener('pointermove', onMove);
  box.addEventListener('pointerleave', onLeave);
  box.addEventListener('click', onClick);
  sec.addEventListener('click', onPick);
  window.addEventListener('resize', kick);
  return () => {
    io.disconnect();
    box.removeEventListener('pointermove', onMove);
    box.removeEventListener('pointerleave', onLeave);
    box.removeEventListener('click', onClick);
    sec.removeEventListener('click', onPick);
    window.removeEventListener('resize', kick);
    cancelAnimationFrame(raf);
  };
}
