import Link from 'next/link';
import { l5 } from '@/data/l5';
import {
  BIG,
  CREAM,
  Img,
  INK,
  LABEL,
  LINE,
  Lines,
  MONO,
  MUTE,
  S,
  SANS,
  SubList,
  pad2,
  projectSub,
  projectViews,
  siteSub,
  siteViews,
  size,
} from './kit';

export const MOB_BTN = `appearance:none;background:none;margin:0;color:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:8px;border:1.5px solid ${INK};padding:10px 16px;${LABEL}`;

export function MobHeader() {
  const plain = 'appearance:none;background:none;border:0;padding:10px 0;margin:0;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer';
  const links: [string, string][] = [
    ['m-about', 'About'],
    ['m-projects', 'Projects'],
    ['m-websites', 'Websites'],
    ['m-cv', 'CV'],
    ['m-sayhi', 'Say hi'],
  ];
  return (
    <header
      style={S(
        `position:sticky;top:0;z-index:40;height:52px;display:flex;justify-content:space-between;align-items:center;padding:0 20px;background:rgba(250,250,248,0.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);${LABEL}font-size:12px`,
      )}
    >
      <Link href="/#m-top" style={S(plain)}>
        Emily Filsoof
      </Link>
      <button type="button" className="mmenu" data-noscramble="1" aria-expanded="false" aria-controls="mnav" style={S(plain)}>
        Menu
      </button>
      <nav
        id="mnav"
        aria-label="Main"
        className="mnav"
        style={S(`position:absolute;left:0;right:0;top:52px;overflow:hidden;background:#FAFAF8;box-shadow:0 12px 20px -14px rgba(20,20,20,.25)`)}
      >
        <div style={S(`padding:8px 20px 22px;display:grid;gap:4px;${SANS}font-size:30px;font-weight:500;text-transform:uppercase;line-height:1.15`)}>
          {links.map(([h, t]) => (
            <Link key={h} href={`/#${h}`} style={S('color:inherit;text-decoration:none')}>
              {t}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  const h = l5.hero;
  return (
    <section id="m-top" style={S('position:relative;height:800px;overflow:hidden')}>
      <h1 aria-label="Emily Rose Shereen Filsoof" style={S('margin:0')}>
        <span aria-hidden="true" style={S(`position:absolute;left:16px;top:112px;z-index:1;${BIG(136)}`)}>
          FILS
        </span>
        <span aria-hidden="true" style={S(`position:absolute;right:16px;top:468px;z-index:1;${BIG(136)}`)}>
          OOF
        </span>
      </h1>
      <div style={S('position:absolute;left:50%;top:206px;z-index:2;width:232px;height:300px;margin-left:-116px')}>
        <Img
          name="portrait"
          alt={h.portraitAlt}
          eager
          style={S('display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%')}
        />
      </div>
      <Img
        name="welcome"
        alt={h.welcomeAlt}
        eager
        style={S('position:absolute;left:176px;top:70px;width:190px;height:auto;transform:rotate(-4deg)')}
      />
      <div
        style={S(
          `position:absolute;right:20px;top:628px;width:250px;${SANS}font-weight:600;font-size:16px;line-height:1.3;letter-spacing:0.02em`,
        )}
      >
        <div style={S('text-align:justify;text-align-last:justify')}>{h.name}</div>
        <div>{h.kicker}</div>
        <div style={S('text-align:justify;text-align-last:justify')}>
          <span data-clock="time" style={S('font-variant-numeric:tabular-nums')}>
            00:00
          </span>{' '}
          / <span data-clock="year">2026</span>
        </div>
      </div>
      <div style={S(`position:absolute;left:0;right:0;top:748px;text-align:center;${SANS}font-weight:600;font-size:15px;letter-spacing:0.08em`)}>
        {h.role}
      </div>
    </section>
  );
}

function About() {
  const a = l5.about;
  const CWm = 312;
  const s = CWm / 700;
  const CHm = Math.round(760 * s);
  const turns = [
    [70, 153],
    [690, 218],
    [9, 401],
    [601, 581],
  ];
  return (
    <section id="m-about" style={S('position:relative;padding:40px 0 70px;scroll-margin-top:52px')}>
      <h2 style={S('margin:0')}>
        <Img name="about-mobile" alt={`About me. ${a.selfieAlt}`} style={S('display:block;width:390px;height:auto')} />
      </h2>
      <p style={S(`margin:34px 24px 0;text-align:center;${SANS}font-size:22px;line-height:1.08;letter-spacing:-0.012em`)}>{a.statement}</p>
      <div style={S(`margin:22px 20px 0;${SANS}font-size:14px;line-height:1.25;letter-spacing:-0.005em;white-space:nowrap`)}>
        {a.smallMobile.map(([p, t]) => (
          <div key={t} style={{ paddingLeft: p }}>
            {t}
          </div>
        ))}
      </div>
      <div className="pen" style={S('position:relative;margin-top:40px')}>
        <div className="pen-stick">
          <div style={S(`position:relative;width:${CWm}px;height:${CHm}px;margin:0 auto`)}>
            <Img name="curve" alt="" className="pen-img" style={S('position:absolute;inset:0;width:100%;height:100%')} />
            {turns.map(([x, y], i) => (
              <span
                key={i}
                aria-hidden="true"
                className="pen-num"
                style={S(`position:absolute;left:${Math.round(x * s) + (i % 2 === 0 ? -30 : 10)}px;top:${Math.round(y * s) - 8}px;${LABEL}font-size:12px`)}
              >
                {pad2(i + 1)}
              </span>
            ))}
          </div>
          <ol className="pen-steps" style={S('list-style:none;margin:28px 24px 0;padding:0')}>
            {a.steps.map((t, i) => (
              <li
                key={t}
                className="pen-step"
                style={S(`display:grid;grid-template-columns:40px minmax(0,1fr);padding:12px 0;border-top:1px solid ${LINE}`)}
              >
                <span style={S(`${LABEL}font-size:12px;padding-top:3px`)}>{pad2(i + 1)}</span>
                <span style={S(`${SANS}font-size:19px;line-height:1.25`)}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Info({ i, kind, title, meta, rows, href }: { i: number; kind: 'project' | 'website'; title: string; meta: string; rows: [string, string][]; href: string }) {
  return (
    <div className="minfo" style={i === 0 ? undefined : { display: 'none' }}>
      {kind === 'website' && (
        <div style={S(`${SANS}font-size:22px;font-weight:500;text-transform:uppercase;line-height:1.15;margin-bottom:6px`)}>{title}</div>
      )}
      <div style={S(`${LABEL};color:${MUTE}`)}>{meta}</div>
      <div style={S(`margin-top:12px;${LABEL}`)}>
        <SubList rows={rows} col={26} />
      </div>
      <div style={S('margin-top:16px')}>
        <Link href={href} style={S(MOB_BTN)}>
          Open {kind}
        </Link>
      </div>
    </div>
  );
}

function Tabs({ titles }: { titles: string[] }) {
  return (
    <>
      {titles.map((t, i) => (
        <button
          key={t}
          type="button"
          className="mtab"
          data-i={i}
          aria-label={`Show ${t}`}
          style={S(
            `appearance:none;background:none;border:0;margin:0;color:inherit;cursor:pointer;flex:1;padding:10px 0 0;border-top:1.5px solid ${INK};${MONO}font-size:15px;letter-spacing:.04em;text-align:left`,
          )}
        >
          {pad2(i + 1)}
        </button>
      ))}
    </>
  );
}

const CW = 300;
const CH = 372;

function Projects() {
  const pvs = projectViews();
  return (
    <section id="m-projects" className="msec" style={S('position:relative;height:1030px;overflow:hidden;scroll-margin-top:52px')}>
      <h2 style={S(`position:absolute;left:0;right:0;top:44px;margin:0;text-align:center;${BIG(62)}`)}>PROJECTS</h2>
      <div className="mpile" style={S(`position:absolute;left:0;right:0;top:130px;height:${CH + 60}px`)}>
        {pvs.map((pv, i) => (
          <div
            key={pv.p.slug}
            className="mcard"
            data-i={i}
            style={S(
              `position:absolute;left:50%;top:22px;width:${CW}px;height:${CH}px;margin-left:-${CW / 2}px;touch-action:pan-y;user-select:none;-webkit-user-select:none;box-shadow:0 1px 0 rgba(28,26,24,.06),0 12px 26px rgba(28,26,24,.16);will-change:transform`,
            )}
          >
            <div
              className="paper"
              style={S(`position:relative;width:${CW}px;height:${CH}px;box-sizing:border-box;padding:18px 18px 16px;display:flex;flex-direction:column`)}
            >
              <div style={S(`position:relative;display:flex;justify-content:space-between;${MONO}font-size:11px`)}>
                <span>File {pad2(i + 1)} / 04</span>
                <span>{pv.p.year}</span>
              </div>
              <div style={S('position:relative;margin-top:12px;height:170px;overflow:hidden')}>
                <Img
                  name={pv.v.card}
                  alt=""
                  style={S(`display:block;width:100%;height:100%;object-fit:${pv.v.card === 'dr-logo' ? 'contain;background:#fff' : 'cover'}`)}
                />
              </div>
              <div style={S(`position:relative;margin-top:14px;${SANS}font-size:25px;font-weight:500;text-transform:uppercase;line-height:1.05`)}>
                {pv.p.title}
              </div>
              <p style={S("position:relative;margin:10px 0 0;font-family:'Instrument Serif',serif;font-style:italic;font-size:20px;line-height:1.15")}>
                {pv.v.ghost.join(' ')}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div style={S(`position:absolute;left:24px;right:24px;top:${130 + CH + 72}px;display:flex;justify-content:space-between;${LABEL}`)}>
        <span data-count="1">01 / 04</span>
        <span style={S(`color:${MUTE}`)}>Drag the sheet →</span>
      </div>
      <div style={S(`position:absolute;left:24px;right:24px;top:${130 + CH + 112}px;display:flex;gap:10px`)}>
        <Tabs titles={pvs.map((pv) => pv.p.title)} />
      </div>
      <div style={S(`position:absolute;left:24px;right:24px;top:${130 + CH + 176}px`)}>
        {pvs.map((pv, i) => (
          <Info key={pv.p.slug} i={i} kind="project" title={pv.p.title} meta={pv.v.homeMeta} rows={projectSub(pv)} href={`/work/${pv.p.slug}`} />
        ))}
      </div>
    </section>
  );
}

export const PW = 232;
export const PHH = 478;
export const PBZ = 9;
export const PVW = PW - 2 * PBZ;
export const PVH = PHH - 2 * PBZ;
export const phoneTravel = (name: string) => {
  const [w, h] = size(name);
  return Math.round(-((PVW * h) / w - PVH));
};

export function PhoneFrame({ children, style }: { children: React.ReactNode; style: string }) {
  return (
    <div
      className="mphone"
      style={S(
        `${style};touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;width:${PW}px;height:${PHH}px;background:#0E0E0E;border-radius:36px;box-shadow:inset 0 0 0 1.5px #3A3A3A,0 18px 34px -14px rgba(28,26,24,.4)`,
      )}
    >
      <div style={S(`position:absolute;left:${PBZ}px;top:${PBZ}px;width:${PVW}px;height:${PVH}px`)}>{children}</div>
      <div style={S(`position:absolute;left:50%;top:${PBZ + 8}px;width:66px;height:18px;margin-left:-33px;background:#0E0E0E;border-radius:10px;z-index:3`)} />
    </div>
  );
}

export function PhoneScreen({ name, alt, on, i }: { name: string; alt: string; on: boolean; i: number }) {
  return (
    <div className={`mscr sc${i}${on ? ' on' : ''}`} style={S('position:absolute;inset:0;overflow:hidden;border-radius:26px;background:#fff')}>
      <Img
        name={name}
        alt={alt}
        className="mtall"
        defer={!on}
        data={{ d: phoneTravel(name) }}
        style={{ ...S('display:block;width:100%;height:auto;will-change:transform'), pointerEvents: 'none' }}
      />
    </div>
  );
}

function Websites() {
  const svs = siteViews();
  return (
    <section id="m-websites" className="msec" style={S('position:relative;height:1100px;overflow:hidden;scroll-margin-top:52px')}>
      <h2 style={S(`position:absolute;left:0;right:0;top:44px;margin:0;text-align:center;${BIG(62)}`)}>WEBSITES</h2>
      <PhoneFrame style={`position:absolute;left:50%;top:130px;margin-left:-${PW / 2}px`}>
        {svs.map((sv, i) => (
          <PhoneScreen key={sv.s.id} i={i} name={sv.v.phone} alt={`Screenshot of ${sv.s.title} on a phone`} on={i === 0} />
        ))}
      </PhoneFrame>
      <div style={S(`position:absolute;left:0;right:0;top:${130 + PHH + 12}px;text-align:center;${LABEL}font-size:11px;color:${MUTE}`)}>
        Drag inside the phone to scroll
      </div>
      <div style={S(`position:absolute;left:24px;right:24px;top:${130 + PHH + 44}px;display:grid;grid-template-columns:1fr 1fr`)}>
        {svs.map((sv, i) => (
          <button
            key={sv.s.id}
            type="button"
            className={`mlogo${i === 0 ? ' on' : ''}`}
            data-i={i}
            aria-label={`Show ${sv.s.title}`}
            style={S(
              `appearance:none;background:none;margin:0;padding:0 6px;color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:92px;border-color:${LINE};border-style:solid;border-width:0 ${i % 2 === 0 ? 1 : 0}px ${i < 2 ? 1 : 0}px 0`,
            )}
          >
            <Img
              name={sv.v.logo.src}
              alt=""
              style={S(`display:block;max-height:${sv.v.logo.mh}px;max-width:${sv.v.logo.mw}px;width:auto;height:auto`)}
            />
            <span style={S(`${MONO}font-size:10px;letter-spacing:.06em;color:${MUTE};text-transform:uppercase;text-align:center;line-height:1.35`)}>
              {pad2(i + 1)} · {sv.s.title}
            </span>
          </button>
        ))}
      </div>
      <div style={S(`position:absolute;left:24px;right:24px;top:${130 + PHH + 44 + 196}px`)}>
        {svs.map((sv, i) => (
          <Info key={sv.s.id} i={i} kind="website" title={sv.s.title} meta={sv.v.homeMeta} rows={siteSub(sv)} href={`/client/${sv.s.id}`} />
        ))}
      </div>
    </section>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={S(`padding:12px 0 14px;border-top:1px solid ${LINE}`)}>
      <div style={S(`${LABEL}font-size:11px;color:${MUTE}`)}>{label || ' '}</div>
      <div style={S(`margin-top:5px;${SANS}font-size:15px;line-height:1.5`)}>{children}</div>
    </div>
  );
}

function Cv() {
  const c = l5.cv;
  return (
    <section id="m-cv" style={S('position:relative;padding:80px 24px 90px;scroll-margin-top:52px')}>
      <h2 style={S(`margin:0;text-align:center;${BIG(50)}`)}>
        CURRICULUM
        <br />
        VITAE
      </h2>
      <div style={S(`margin-top:16px;text-align:center;${LABEL}font-size:11px`)}>{c.note}</div>
      <div style={S('margin-top:44px;display:grid;grid-template-columns:1fr 1fr;column-gap:20px')}>
        {c.fields.map(([l, v]) => (
          <F key={v} label={l}>
            {v}
          </F>
        ))}
      </div>
      <F label="Contact">
        emilysfilsoof@icloud.com
        <br />
        {l5.phone} ·{' '}
        <a className="u" href="https://www.linkedin.com/in/emilyrosefilsoof">
          LinkedIn ↗
        </a>
      </F>
      <div style={S(`margin-top:44px;${LABEL}font-size:11px`)}>Experience</div>
      <div style={S(`margin-top:10px;border-top:1px solid ${LINE}`)}>
        {c.experience.map(([o, r, d]) => (
          <div key={o} style={S(`display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:10px 0;border-bottom:1px solid ${LINE}`)}>
            <div style={S(`${LABEL}font-size:11px;padding-top:2px`)}>{d}</div>
            <div>
              <div style={S(`${SANS}font-size:15px;font-weight:500`)}>{o}</div>
              <div style={S(`${SANS}font-size:13px;color:${MUTE}`)}>{r}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={S('margin-top:40px;display:grid;grid-template-columns:1fr 1fr;column-gap:20px')}>
        <div>
          <div style={S(`${LABEL}font-size:11px`)}>Skills</div>
          <div style={S(`margin-top:10px;${SANS}font-size:14px;line-height:1.7`)}>
            <Lines lines={c.skills} />
          </div>
        </div>
        <div>
          <div style={S(`${LABEL}font-size:11px`)}>Tools</div>
          <div style={S(`margin-top:10px;${SANS}font-size:14px;line-height:1.7`)}>
            <Lines lines={c.tools} />
          </div>
        </div>
      </div>
      <div style={S('margin-top:48px;display:flex;justify-content:center')}>
        <a className="btn" href={l5.cvPdf} download>
          Download full CV (PDF) ↓
        </a>
      </div>
    </section>
  );
}

function SayHi() {
  return (
    <section id="m-sayhi" data-dark="1" style={S(`position:relative;background:#0A0A0A;color:${CREAM};padding:70px 0 40px;overflow:hidden;scroll-margin-top:52px`)}>
      <h2 aria-label="Say hi" style={S(`margin:0;padding:0 20px;display:flex;justify-content:space-between;${BIG(104)}`)}>
        <span aria-hidden="true">SAY</span>
        <span aria-hidden="true">HI</span>
      </h2>
      <div style={S('margin-top:26px')}>
        <div style={S('position:relative;width:260px;margin:0 auto')}>
          <Img name="env-dark" alt="" style={S('display:block;width:260px;height:auto')} />
          <div style={S('position:absolute;left:16px;width:228px;top:117px;text-align:center;color:#2B2622')}>
            <Img name="say-hi" alt="Say hi" style={S('display:block;width:130px;height:auto;margin:0 auto 2px')} />
            <div style={S("font-family:'Instrument Serif',serif;font-size:15px;margin-top:4px")}>
              <a href="mailto:emilysfilsoof@icloud.com">emilysfilsoof@icloud.com</a>
            </div>
            <div style={S(`${MONO}font-size:8.5px;letter-spacing:0.1em;margin-top:6px;line-height:1.8`)}>
              {l5.phone}
              <br />
              <a href="https://www.linkedin.com/in/emilyrosefilsoof">LinkedIn ↗</a>
            </div>
          </div>
        </div>
      </div>
      <Img name="open-to-work" alt={l5.sayHi.openAlt} style={S('display:block;width:270px;height:auto;margin:-6px 0 0 96px;transform:rotate(-7deg)')} />
      <div style={S(`margin:40px 24px 0;text-align:center;${LABEL}font-size:11px`)}>
        {l5.sayHi.open}
        <br />
        <a className="u" href="https://www.linkedin.com/in/emilyrosefilsoof">
          LinkedIn ↗
        </a>{' '}
        ·{' '}
        <a className="u" href={l5.cvPdf} download>
          CV (PDF) ↓
        </a>
      </div>
      <div style={S('margin:70px 20px 0;display:flex;align-items:flex-end;gap:12px')}>
        <span style={S(`${SANS}font-size:20px;font-weight:500;white-space:nowrap`)}>EMILY FILSOOF</span>
        <svg aria-hidden="true" height="16" style={S('flex:1')}>
          <line x1="0" y1="14" x2="100%" y2="2" stroke={CREAM} strokeWidth="1" />
        </svg>
        <span style={S(`${LABEL}font-size:10px;text-align:right`)}>
          Digital designer
          <br />
          <span data-clock="1">Copenhagen</span>
        </span>
      </div>
    </section>
  );
}

export function MobHome() {
  return (
    <>
      <Hero />
      <About />
      <Projects />
      <Websites />
      <Cv />
      <SayHi />
    </>
  );
}
