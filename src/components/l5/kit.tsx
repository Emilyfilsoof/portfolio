import type { CSSProperties, ReactNode } from 'react';
import { Fragment } from 'react';
import { l5ImageSize } from '@/data/l5-images';
import { projects } from '@/data/projects';
import { clientWork } from '@/data/client-work';
import { l5 } from '@/data/l5';
import type { Block, Project } from '@/data/types';

/**
 * Inline style from a CSS declaration string. The L5 layout is drawn with
 * absolute positions on a fixed canvas, so most elements carry their own
 * coordinates; writing them as CSS keeps them readable next to the design.
 */
export function S(css: string): CSSProperties {
  const out: Record<string, string> = {};
  for (const part of css.split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const key = part.slice(0, i).trim();
    const value = part.slice(i + 1).trim();
    if (!key || !value) continue;
    const prop = key.startsWith('--')
      ? key
      : key.replace(/^-webkit-/, 'Webkit-').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    out[prop] = value;
  }
  return out as CSSProperties;
}

export const INK = '#141414';
export const BG = '#FAFAF8';
export const MUTE = '#6B6760';
export const LINE = 'rgba(20,20,20,0.14)';
export const CREAM = '#EDE8DE';
export const MONO =
  "font-family:'Courier Prime',monospace;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;";
export const SANS = "font-family:'Archivo',sans-serif;";
export const LABEL = `${MONO}font-size:13px;line-height:1.6;`;
export const BODY = `${SANS}font-size:16px;line-height:1.55;`;
export const STATE = `${SANS}font-size:22px;line-height:1.25;text-transform:uppercase;text-align:center;`;
export const BIG = (f: number) =>
  `${SANS}font-size:${f}px;font-weight:500;letter-spacing:-0.015em;line-height:1;white-space:nowrap;`;

export const src = (name: string) => `/images/l5/${name}.webp`;
export const size = (name: string) => l5ImageSize[name] ?? [1200, 800];

/** Emily's handwriting, traced from her own note. SVG, so it stays sharp at any size. */
export function Handwriting({ name, alt = '', style }: { name: 'welcome-to' | 'my-portfolio' | 'heart'; alt?: string; style: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/images/l5/write-${name}.svg`} alt={alt} style={S(`position:absolute;height:auto;pointer-events:none;${style}`)} />;
}

/** Emily's <3 in the size and colour of the text around it. The file is dark, so it is used as a mask, cropped to the ink (l5.css). */
function Heart() {
  return <span aria-hidden="true" className="heart" />;
}

/** The big last line of the page. The <3 stays on the same line as the last word. */
export function SignOff({ text }: { text: string }) {
  const cut = text.lastIndexOf(' ') + 1;
  return (
    <p className="signoff">
      {text.slice(0, cut)}
      <span style={S('white-space:nowrap')}>
        {text.slice(cut)}
        <Heart />
      </span>
    </p>
  );
}

/** The portrait. Opens as pixels (l5.css) and breaks into pixels where you touch it (runtime.ts). */
export function Portrait({ alt }: { alt: string }) {
  return (
    <div className="pxbox" data-pixels="1" style={S('position:relative;width:100%;height:100%')}>
      <Img name="portrait" alt={alt} eager style={S('display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%')} />
      <canvas aria-hidden="true" />
      <span aria-hidden="true" className="px px-32" />
      <span aria-hidden="true" className="px px-16" />
      <span aria-hidden="true" className="px px-8" />
    </div>
  );
}

/** Sketch: the portrait six times, from a few pixels to the photo. The last one still breaks into pixels where you touch it. */
export function PortraitRow({ alt, box }: { alt: string; box: (i: number) => string }) {
  return (
    <>
      {[4, 8, 14, 24, 44].map((n, i) => (
        <span key={n} aria-hidden="true" className={`pf pf-${n}`} style={S(box(i))} />
      ))}
      <div className="pxbox" data-pixels="1" style={S(`position:absolute;${box(5)}`)}>
        <Img name="portrait" alt={alt} eager style={S('display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%')} />
        <canvas aria-hidden="true" />
      </div>
    </>
  );
}

/** An image from /public/images/l5 with its real width and height. */
export function Img({
  name,
  alt,
  style,
  className,
  eager,
  data,
  defer,
}: {
  name: string;
  alt: string;
  style?: CSSProperties;
  className?: string;
  eager?: boolean;
  /** data-* attributes, without the prefix. */
  data?: Record<string, string | number>;
  /** Leave src empty until the page asks for it (data-src). */
  defer?: boolean;
}) {
  const extra = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, String(v)]));
  const [w, h] = size(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={defer ? undefined : src(name)}
      data-src={defer ? src(name) : undefined}
      alt={alt}
      width={w}
      height={h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      style={style}
      {...extra}
    />
  );
}

/** Lines joined with line breaks. */
export function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((t, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {t}
        </Fragment>
      ))}
    </>
  );
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/* ---------- reading the case data ---------- */

export type ProjectView = {
  p: Project;
  v: (typeof l5.projects)[number];
  i: number;
  meta: Record<string, string>;
  lead: string;
  role: string;
  alts: Record<string, string>;
};

const stem = (path: string) => path.split('/').pop()!.replace(/\.[a-z]+$/, '');

export function altsOf(blocks: Block[]): Record<string, string> {
  const alts: Record<string, string> = {};
  for (const b of blocks) {
    const list = 'asset' in b && b.asset ? [b.asset] : 'assets' in b ? b.assets : [];
    for (const a of list) if (a.src) alts[stem(a.src)] = a.alt;
  }
  return alts;
}

export function projectViews(): ProjectView[] {
  return l5.projects.map((v, i) => {
    const p = projects.find((x) => x.slug === v.slug)!;
    const meta = Object.fromEntries(p.meta.map((m) => [m.term, m.detail]));
    const lead = (p.blocks.find((b) => b.kind === 'lead') as { text: string } | undefined)?.text ?? '';
    const role = (p.blocks.find((b) => b.kind === 'credits') as { role: string } | undefined)?.role ?? '';
    return { p, v, i, meta, lead, role, alts: altsOf(p.blocks) };
  });
}

export type SiteView = {
  s: (typeof clientWork)[number];
  v: (typeof l5.sites)[number];
  i: number;
};

export function siteViews(): SiteView[] {
  return l5.sites.map((v, i) => ({ s: clientWork.find((x) => x.id === v.id)!, v, i }));
}

/** Small list under each item on the home page: chapter numbers, or the link and roles of a site. */
export function SubList({ rows, col = 30 }: { rows: [string, string][]; col?: number }) {
  return (
    <>
      {rows.map(([a, b], k) => (
        <span key={k} style={S(`display:grid;grid-template-columns:${col}px minmax(0,1fr)`)}>
          <span>{a}</span>
          <span>{b}</span>
        </span>
      ))}
    </>
  );
}

export function projectSub(pv: ProjectView): [string, string][] {
  return pv.v.chapters.map((c, j) => [pad2(j + 1), c]);
}

export function siteSub(sv: SiteView): [string, string][] {
  return [['↗', sv.s.linkLabel] as [string, string]].concat(
    sv.s.roles.split(', ').map((r) => ['·', r] as [string, string]),
  );
}

export function Wrap({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
