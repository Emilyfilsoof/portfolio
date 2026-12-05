import Link from 'next/link';
import { l5 } from '@/data/l5';
import {
  BIG,
  BODY,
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
  type ProjectView,
} from './kit';
import { EmailCard } from './DeskParts';

const CY = 430;

export function DeskHeader({ crumb }: { crumb?: string }) {
  const menu: [string, string][] = [
    ['/#about', 'About'],
    ['/#projects', 'Projects'],
    ['/#websites', 'Websites'],
    ['/#cvx', 'CV'],
    ['/#sayhi', 'Say hi'],
  ];
  return (
    <header
      data-hdr="1"
      className="hdr"
      style={S(
        `position:sticky;top:0;z-index:40;height:64px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 56px;background:rgba(250,250,248,0.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);${LABEL}`,
      )}
    >
      <Link href="/#top" className="lnk" style={S('justify-self:start')}>
        Emily Filsoof
      </Link>
      <div style={S(`color:${MUTE}`)}>
        {crumb ? <span>{crumb}</span> : <span data-crumb="1">Index</span>}
      </div>
      <nav aria-label="Main" style={S('justify-self:end;display:flex;gap:26px')}>
        {menu.map(([h, t]) => (
          <Link key={h} href={h} className="lnk">
            {t}
          </Link>
        ))}
      </nav>
      <span
        data-bar="1"
        aria-hidden="true"
        style={S(
          `position:absolute;left:0;bottom:0;height:1px;width:100%;background:${INK};transform-origin:0 50%;transform:scaleX(0)`,
        )}
      />
    </header>
  );
}

/** The project sheet: file info, a small picture over a faint tagline, and on the home page the description. */
export function PCard({ pv, short = false }: { pv: ProjectView; short?: boolean }) {
  const m = pv.meta;
  const rows: [string, string][] = [
    ['File', `${pad2(pv.i + 1)} / 04`],
    ['Project', pv.p.title],
    ['Context', m['Context'] ?? ''],
    ['Team', m['Team'] ?? m['Work'] ?? ''],
    ['Year', pv.p.year],
  ];
  if (m['Case partner']) rows.splice(3, 0, ['Partner', m['Case partner']]);
  return (
    <div
      className="paper"
      style={S(
        `position:relative;width:600px;height:${short ? 580 : 780}px;box-sizing:border-box;padding:56px 60px 60px;overflow:hidden`,
      )}
    >
      <div style={S(`position:relative;${MONO}font-size:13px;line-height:1.7`)}>
        {rows.map(([k, v]) => (
          <div key={k} style={S('display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;padding:3px 0')}>
            <span>{k}:</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div style={S('position:relative;height:290px;margin:24px 0 10px')}>
        <div
          aria-hidden="true"
          style={S(
            `position:absolute;left:-80px;right:-80px;top:178px;text-align:center;${SANS}font-size:42px;font-weight:500;line-height:1.05;text-transform:uppercase;color:${INK};opacity:0.13`,
          )}
        >
          <Lines lines={pv.v.ghost} />
        </div>
        <div style={S('position:absolute;left:50%;top:30px;width:170px;height:120px;margin-left:-85px;overflow:hidden')}>
          <Img name={pv.v.card} alt="" style={S('display:block;width:100%;height:100%;object-fit:cover')} />
        </div>
      </div>
      {!short && (
        <>
          <div style={S(`position:relative;${MONO}font-size:13px`)}>Description:</div>
          <p style={S(`position:relative;margin:8px 0 0;${BODY}font-size:15px`)}>{pv.lead}</p>
          <div style={S(`position:relative;margin-top:24px;${MONO}font-size:13px`)}>My role:</div>
          <p style={S(`position:relative;margin:8px 0 0;${BODY}font-size:15px`)}>{pv.role}</p>
        </>
      )}
    </div>
  );
}

function Hero() {
  const h = l5.hero;
  return (
    <section id="top" data-sec="Index" style={S('position:relative;height:900px;overflow:hidden')}>
      <h1 aria-label="Emily Rose Shereen Filsoof" style={S(`position:absolute;left:0;right:0;top:${CY - 164}px;margin:0;${BIG(200)}`)}>
        <span aria-hidden="true" style={S('position:absolute;right:calc(50% + 149px);top:0;white-space:pre')}>
          FILS
        </span>
        <span aria-hidden="true" style={S('position:absolute;left:calc(50% + 149px);top:0;white-space:pre')}>
          OOF
        </span>
        <span aria-hidden="true" style={S('visibility:hidden')}>
          F
        </span>
      </h1>
      <Img
        name="welcome"
        alt={h.welcomeAlt}
        eager
        style={S(`position:absolute;left:268px;top:${CY - 206}px;width:300px;height:auto;transform:rotate(-2deg)`)}
      />
      <div style={S(`position:absolute;left:595px;top:${CY - 234}px;width:250px;height:340px`)}>
        <Img
          name="portrait"
          alt={h.portraitAlt}
          eager
          style={S('display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%')}
        />
      </div>
      <div
        style={S(
          `position:absolute;left:875px;top:${CY + 150}px;width:415px;${SANS}font-weight:600;font-size:24px;line-height:1.3;letter-spacing:0.02em`,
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
      <div style={S(`position:absolute;left:0;right:0;top:810px;text-align:center;${SANS}font-weight:600;font-size:19px;letter-spacing:0.08em`)}>
        {h.role}
      </div>
    </section>
  );
}

function About() {
  const a = l5.about;
  const CW = 700;
  const CH = 760;
  const CX = 370;
  const turns: [number, number, 'L' | 'R'][] = [
    [70, 153, 'L'],
    [690, 218, 'R'],
    [9, 401, 'L'],
    [601, 581, 'R'],
  ];
  return (
    <section id="about" data-sec="About" style={S(`position:relative;scroll-margin-top:64px;height:${800 + CH + 40}px`)}>
      <Img
        name="mirror"
        alt={a.selfieAlt}
        style={S('position:absolute;left:555px;top:20px;width:330px;height:443px;object-fit:cover')}
      />
      <h2 style={S('position:absolute;left:0;right:0;top:250px;margin:0;display:flex;justify-content:center')}>
        <Img name="about-me" alt="About me" style={S('display:block;width:1060px;height:auto')} />
      </h2>
      <Img
        name="about-overlay"
        alt=""
        style={S('position:absolute;left:555px;top:20px;width:330px;height:443px;pointer-events:none')}
      />
      <div style={S('position:absolute;left:310px;width:820px;top:530px')}>
        <p style={S(`margin:0;text-align:center;${SANS}font-size:31px;line-height:1.0;letter-spacing:-0.012em`)}>{a.statement}</p>
        <div style={S(`margin-top:12px;${SANS}font-size:13px;line-height:1.08;letter-spacing:-0.01em;white-space:nowrap`)}>
          {a.smallDesktop.map(([p, t]) => (
            <div key={t} style={{ paddingLeft: p }}>
              {t}
            </div>
          ))}
        </div>
      </div>
      <div style={S(`position:absolute;left:0;top:800px;width:1440px;height:${CH}px`)}>
        <Img name="curve" alt="" style={S(`position:absolute;left:${CX}px;top:0;width:${CW}px;height:${CH}px`)} />
        <ol style={S('list-style:none;margin:0;padding:0')}>
          {turns.map(([x0, y, side], i) => {
            const x = CX + x0;
            const box = side === 'L' ? `right:${1440 - x + 22}px;text-align:right` : `left:${x + 22}px`;
            return (
              <li key={i} style={S(`position:absolute;${box};top:${y - 14}px;width:300px`)}>
                <div style={S(`${SANS}font-size:22px;line-height:1.2`)}>{a.steps[i]}</div>
                <div style={S(`margin-top:6px;${SANS}font-size:13px;color:${MUTE}`)}>{pad2(i + 1)}</div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Projects() {
  const pvs = projectViews();
  const pose = [
    [0, 0, -5, 4],
    [0, 0, 3.5, 3],
    [0, 0, -2, 2],
    [0, 0, 1.5, 1],
  ];
  return (
    <section id="projects" data-sec="Projects" className="ppile" style={S('position:relative;height:1180px;scroll-margin-top:64px')}>
      <h2 style={S(`position:absolute;left:0;right:0;top:110px;margin:0;text-align:center;${BIG(200)}`)}>PROJECTS</h2>
      {pvs.map((pv, i) => {
        const [x, y, r, z] = pose[i];
        return (
          <Link
            key={pv.p.slug}
            href={`/work/${pv.p.slug}`}
            tabIndex={-1}
            aria-hidden="true"
            data-view="View"
            className={`pcard pc${i}`}
            style={S(
              `position:absolute;left:50%;top:270px;width:300px;height:390px;margin-left:-150px;--x:${x}px;--y:${y}px;--r:${r}deg;--z:${z}`,
            )}
          >
            <div style={S('transform:scale(0.5);transform-origin:0 0')}>
              <PCard pv={pv} />
            </div>
          </Link>
        );
      })}
      <div style={S('position:absolute;left:150px;right:150px;top:780px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px')}>
        {pvs.map((pv, i) => (
          <div key={pv.p.slug} className={`pcol pk${i}`}>
            <Link href={`/work/${pv.p.slug}`} className="toc-item">
              <span style={S(`display:block;${MONO}font-size:30px;font-weight:400;letter-spacing:0.04em`)}>{pad2(i + 1)}</span>
              <span style={S(`display:block;margin-top:12px;${SANS}font-size:20px;font-weight:500;text-transform:uppercase;line-height:1.15`)}>
                {pv.p.title}
              </span>
              <span style={S(`display:block;margin-top:8px;${LABEL};color:${MUTE}`)}>{pv.v.homeMeta}</span>
              <span style={S(`display:block;margin-top:16px;${LABEL}`)}>
                <SubList rows={projectSub(pv)} />
              </span>
              <span className="toc-open" style={S(`display:block;margin-top:18px;${LABEL}`)}>
                Open project
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

const SW = 660;
const SH = 413;
const BZ = 11;
const BAR = 22;
const VW = SW - 2 * BZ;
const VH = SH - 2 * BZ;

function Websites() {
  const svs = siteViews();
  const dot = <span style={S('width:7px;height:7px;border-radius:50%;background:#D2CFC9')} />;
  return (
    <section id="websites" data-sec="Websites" className="wsec" style={S('position:relative;height:1180px;scroll-margin-top:64px')}>
      <h2 style={S(`position:absolute;left:0;right:0;top:110px;margin:0;text-align:center;${BIG(200)}`)}>WEBSITES</h2>
      <div
        aria-hidden="true"
        style={S(`position:absolute;left:50%;top:250px;width:${SW + 160}px;margin-left:-${(SW + 160) / 2}px;height:${SH + 20}px`)}
      >
        <div
          style={S(
            `position:absolute;left:80px;top:0;width:${SW}px;height:${SH}px;background:#0E0E0E;border-radius:18px 18px 8px 8px;box-shadow:inset 0 0 0 1.5px #3A3A3A`,
          )}
        >
          <div style={S(`position:absolute;left:${BZ}px;top:${BZ}px;width:${VW}px;height:${VH}px;overflow:hidden;border-radius:4px;background:#fff`)}>
            {svs.map((sv, i) => (
              <div key={sv.s.id} className={`scr sc${i}`} style={S('position:absolute;inset:0')}>
                <div
                  style={S(
                    `position:absolute;left:0;right:0;top:0;height:${BAR}px;background:#ECEAE6;display:flex;align-items:center;padding:0 10px;gap:5px;z-index:2`,
                  )}
                >
                  {dot}
                  {dot}
                  {dot}
                  <span
                    style={S(
                      `position:absolute;left:58px;background:#fff;border-radius:5px;padding:2px 14px;${MONO}font-size:9px;letter-spacing:.04em;color:#6E6A64`,
                    )}
                  >
                    {sv.s.linkLabel}
                  </span>
                </div>
                <div style={S(`position:absolute;left:0;right:0;top:${BAR}px;bottom:0;overflow:hidden;background:#fff`)}>
                  <Img name={sv.v.tall} alt="" className="tall" style={S('display:block;width:100%;height:auto')} />
                </div>
              </div>
            ))}
            <div
              className="sby"
              style={S(
                'position:absolute;inset:0;background:#fff;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;padding:28px 36px;box-sizing:border-box',
              )}
            >
              {svs.map((sv, i) => (
                <div
                  key={sv.s.id}
                  style={S(
                    `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border-color:${LINE};border-style:solid;border-width:0 ${i % 2 === 0 ? 1 : 0}px ${i < 2 ? 1 : 0}px 0`,
                  )}
                >
                  <div style={S('height:92px;display:flex;align-items:center')}>
                    <Img
                      name={sv.v.logo.src}
                      alt=""
                      style={S(`display:block;max-height:${sv.v.logo.h}px;max-width:${sv.v.logo.w}px;width:auto;height:auto`)}
                    />
                  </div>
                  <span style={S(`${MONO}font-size:9px;letter-spacing:.12em;color:${MUTE};text-transform:uppercase`)}>
                    {pad2(i + 1)} · {sv.s.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div
            style={S(
              `position:absolute;left:50%;top:${BZ - 1}px;width:74px;height:11px;margin-left:-37px;background:#0E0E0E;border-radius:0 0 6px 6px;z-index:3`,
            )}
          />
        </div>
        <div
          style={S(
            `position:absolute;left:0;top:${SH - 2}px;width:${SW + 160}px;height:16px;border-radius:2px 2px 16px 16px / 2px 2px 12px 12px;background:linear-gradient(#E6E5E2,#CFCDC8 55%,#A9A7A2);box-shadow:0 14px 24px -10px rgba(28,26,24,.35)`,
          )}
        />
        <div
          style={S(
            `position:absolute;left:50%;top:${SH - 2}px;width:120px;height:6px;margin-left:-60px;background:linear-gradient(#BDBBB6,#D4D2CD);border-radius:0 0 8px 8px`,
          )}
        />
      </div>
      <div style={S('position:absolute;left:150px;right:150px;top:780px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px')}>
        {svs.map((sv, i) => (
          <div key={sv.s.id} className={`wcol wk${i}`}>
            <Link href={`/client/${sv.s.id}`} className="toc-item">
              <span style={S(`display:block;${MONO}font-size:30px;font-weight:400;letter-spacing:0.04em`)}>{pad2(i + 1)}</span>
              <span style={S(`display:block;margin-top:12px;${SANS}font-size:20px;font-weight:500;text-transform:uppercase;line-height:1.15`)}>
                {sv.s.title}
              </span>
              <span style={S(`display:block;margin-top:8px;${LABEL};color:${MUTE}`)}>{sv.v.homeMeta}</span>
              <span style={S(`display:block;margin-top:16px;${LABEL}`)}>
                <SubList rows={siteSub(sv)} />
              </span>
              <span className="toc-open" style={S(`display:block;margin-top:18px;${LABEL}`)}>
                Open website
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={S('padding:16px 0 18px')}>
      <div style={S(`${LABEL};color:${MUTE}`)}>{label || ' '}</div>
      <div style={S(`margin-top:8px;${SANS}font-size:17px;line-height:1.45`)}>{children}</div>
    </div>
  );
}

function CvExcerpt() {
  const c = l5.cv;
  const grid = `display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px;border-top:1px solid ${LINE}`;
  return (
    <section id="cvx" data-sec="CV" style={S('position:relative;scroll-margin-top:64px;padding:110px 150px 150px')}>
      <h2 style={S(`margin:0;text-align:center;${BIG(119)}`)}>CURRICULUM VITAE</h2>
      <div style={S(`margin-top:20px;text-align:center;${LABEL}`)}>{c.note}</div>
      <div style={S(`margin-top:90px;${grid}`)}>
        {c.fields.slice(0, 4).map(([l, v]) => (
          <Field key={l} label={l}>
            {v}
          </Field>
        ))}
      </div>
      <div style={S(grid)}>
        {c.fields.slice(4).map(([l, v]) => (
          <Field key={v} label={l}>
            {v}
          </Field>
        ))}
        <Field label="Contact">
          <button type="button" className="lnk" data-copy="1" style={S('text-transform:none;letter-spacing:0;font-size:17px;text-align:left')}>
            emilysfilsoof@icloud.com
          </button>
          <span data-copied="1" aria-live="polite" style={S(`display:block;${MONO}font-size:10px;letter-spacing:0.12em;height:12px;margin-top:2px`)} />
        </Field>
        <Field label="">
          {l5.phone}
          <br />
          <a className="u" href="https://www.linkedin.com/in/emilyrosefilsoof">
            LinkedIn ↗
          </a>
        </Field>
      </div>
      <div style={S('margin-top:90px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px')}>
        <div style={S('grid-column:span 2')}>
          <div style={S(LABEL)}>Experience</div>
          <div style={S('margin-top:18px')}>
            {c.experience.map(([o, r, d]) => (
              <div key={o} style={S(`display:grid;grid-template-columns:140px minmax(0,1fr);gap:20px;padding:12px 0;border-bottom:1px solid ${LINE}`)}>
                <div style={S(LABEL)}>{d}</div>
                <div>
                  <div style={S(`${SANS}font-size:17px;font-weight:500`)}>{o}</div>
                  <div style={S(`${SANS}font-size:15px;color:${MUTE}`)}>{r}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div style={S(LABEL)}>Skills</div>
          <div style={S(`margin-top:18px;${SANS}font-size:16px;line-height:1.75`)}>
            <Lines lines={c.skills} />
          </div>
        </div>
        <div>
          <div style={S(LABEL)}>Tools</div>
          <div style={S(`margin-top:18px;${SANS}font-size:16px;line-height:1.75`)}>
            <Lines lines={c.tools} />
          </div>
        </div>
      </div>
      <div style={S('margin-top:80px;display:flex;justify-content:center;gap:14px')}>
        <a className="btn" href={l5.cvPdf} download>
          Download full CV (PDF) ↓
        </a>
      </div>
    </section>
  );
}

function SayHi() {
  return (
    <section
      id="sayhi"
      data-sec="Say hi"
      data-dark="1"
      data-kopen="380"
      style={S(`position:relative;height:960px;scroll-margin-top:64px;background:#0A0A0A;color:${CREAM}`)}
    >
      <h2 aria-label="Say hi" style={S(`position:absolute;left:0;right:0;top:${CY - 125}px;margin:0;display:flex;justify-content:center;${BIG(190)}`)}>
        <span data-kl="1" aria-hidden="true" style={S('display:inline-block;white-space:pre;will-change:transform')}>
          {'SAY '}
        </span>
        <span data-kr="1" aria-hidden="true" style={S('display:inline-block;white-space:pre;will-change:transform')}>
          HI
        </span>
      </h2>
      <div data-kimg="1" style={S('position:absolute;left:570px;top:120px')}>
        <EmailCard />
      </div>
      <Img
        name="open-to-work"
        alt={l5.sayHi.openAlt}
        style={S('position:absolute;left:800px;top:560px;width:360px;height:auto;transform:rotate(-7deg)')}
      />
      <div style={S(`position:absolute;left:0;right:0;top:720px;text-align:center;${LABEL}`)}>
        {l5.sayHi.open}
        <br />
        {l5.phone} ·{' '}
        <a className="u" href="https://www.linkedin.com/in/emilyrosefilsoof">
          LinkedIn ↗
        </a>{' '}
        ·{' '}
        <a className="u" href={l5.cvPdf} download>
          CV (PDF) ↓
        </a>
      </div>
      <div style={S('position:absolute;left:100px;right:100px;bottom:44px;display:flex;align-items:flex-end;gap:16px')}>
        <span style={S(`${SANS}font-size:28px;font-weight:500;white-space:nowrap`)}>EMILY FILSOOF</span>
        <svg aria-hidden="true" height="20" style={S('flex:1')}>
          <line x1="0" y1="18" x2="100%" y2="2" stroke={CREAM} strokeWidth="1" />
        </svg>
        <span style={S(`${LABEL};text-align:right`)}>
          Digital designer
          <br />
          <span data-clock="1">Copenhagen</span>
        </span>
      </div>
    </section>
  );
}

export function DeskHome() {
  return (
    <>
      <Hero />
      <About />
      <Projects />
      <Websites />
      <CvExcerpt />
      <SayHi />
    </>
  );
}

