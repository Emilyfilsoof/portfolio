import { BIG, Img, INK, LINE, Lines, MONO, MUTE, S, SANS, STATE, pad2, size, type ProjectView, type SiteView } from './kit';
import { PCard } from './DeskHome';
import { DeskNext } from './DeskParts';
import { resolvePlan } from './plan';

// Subpages are read, not glanced at, so their text is larger than on the home page.
const LABEL = `${MONO}font-size:15px;line-height:1.6;`;
const CAP = `${MONO}font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:${MUTE};line-height:1.5`;
const H2 = `${SANS}font-size:42px;font-weight:500;line-height:1.08;letter-spacing:-0.015em`;
const P = `${SANS}font-size:21px;line-height:1.55`;

function BImg({ name, ratio, cap, alt, shadow }: { name: string; ratio?: string; cap?: string; alt?: string; shadow?: boolean }) {
  return (
    <figure style={S('margin:0')}>
      <div style={S(`${ratio ? `aspect-ratio:${ratio};` : ''}overflow:hidden;${shadow ? 'box-shadow:0 18px 44px rgba(28,26,24,.14)' : ''}`)}>
        <Img
          name={name}
          alt={alt ?? cap ?? ''}
          style={S(`display:block;width:100%;${ratio ? 'object-fit:cover;height:100%;' : 'height:auto;'}`)}
        />
      </div>
      {cap && <figcaption style={S(`margin-top:14px;${CAP}`)}>{cap}</figcaption>}
    </figure>
  );
}

function CaseBody({ pv }: { pv: ProjectView }) {
  const { ground: G, steps } = resolvePlan(pv.p);
  let side = 0;
  return (
    <>
      {steps.map((st, idx) => {
        switch (st.k) {
          case 'chapter': {
            const text = (
              <>
                <div style={S(`${LABEL};text-transform:uppercase`)}>
                  {pad2(st.n)} / {st.label}
                </div>
                <h3 style={S(`margin:22px 0 22px;${H2}`)}>{st.heading}</h3>
                {st.paragraphs.map((x, k) => (
                  <p key={k} style={S(`margin:${k === 0 ? 0 : 14}px 0 0;${P}`)}>
                    {x}
                  </p>
                ))}
              </>
            );
            if (!st.img)
              return (
                <section key={idx} style={S('padding:130px 150px 30px;display:flex;justify-content:center')}>
                  <div style={S('max-width:760px')}>{text}</div>
                </section>
              );
            const portrait = Boolean(st.ratio);
            const pic = (
              <div>
                <div style={S(`background:${G};padding:${portrait ? '56px 70px' : '56px'}`)}>
                  <BImg name={st.img} ratio={st.ratio ?? '4 / 3'} alt={st.alt} />
                </div>
                <div style={S(`margin-top:14px;${CAP}`)}>{st.alt}</div>
              </div>
            );
            const tx = <div style={S('padding:0 20px')}>{text}</div>;
            const [a, b] = portrait ? ['0.85fr', '1fr'] : ['1.15fr', '1fr'];
            const even = side % 2 === 0;
            side += 1;
            return (
              <section
                key={idx}
                style={S(`padding:120px 90px 0;display:grid;grid-template-columns:${even ? `${a} ${b}` : `${b} ${a}`};gap:70px;align-items:center`)}
              >
                {even ? pic : tx}
                {even ? tx : pic}
              </section>
            );
          }
          case 'quote':
            return (
              <section key={idx} style={S('padding:110px 150px 20px')}>
                <blockquote style={S('margin:0 auto;max-width:1000px;text-align:center')}>
                  <p style={S(`margin:0;${SANS}font-size:44px;line-height:1.15;letter-spacing:-0.015em`)}>“{st.b.text}”</p>
                  <footer style={S(`margin-top:26px;${LABEL};color:${MUTE};text-transform:uppercase`)}>{st.b.attribution}</footer>
                </blockquote>
              </section>
            );
          case 'statement':
            return (
              <section key={idx} style={S('padding:130px 150px 20px')}>
                <p
                  style={S(
                    `margin:0 auto;max-width:1000px;text-align:center;${SANS}font-size:38px;line-height:1.12;text-transform:uppercase;letter-spacing:-0.01em`,
                  )}
                >
                  {st.b.text}
                </p>
              </section>
            );
          case 'split': {
            const half = (s: { label: string; paragraphs: string[] }) => (
              <div>
                <div style={S(`${LABEL};text-transform:uppercase`)}>{s.label}</div>
                <p style={S(`margin:18px 0 0;${P}`)}>{s.paragraphs[0]}</p>
              </div>
            );
            return (
              <section key={idx} style={S('padding:130px 150px 20px')}>
                <h3 style={S(`margin:0 0 36px;${H2}`)}>{st.b.label}</h3>
                <div style={S(`display:grid;grid-template-columns:1fr 1fr;gap:80px;border-top:1px solid ${INK};padding-top:26px`)}>
                  {half(st.b.left)}
                  {half(st.b.right)}
                </div>
              </section>
            );
          }
          case 'list': {
            const nc = st.b.items.length <= 5 ? st.b.items.length : 3;
            return (
              <section key={idx} style={S('padding:120px 150px 0')}>
                <div style={S(`${LABEL};text-transform:uppercase`)}>{st.b.label}</div>
                <div style={S(`margin-top:30px;display:grid;grid-template-columns:repeat(${nc},minmax(0,1fr));gap:32px 28px`)}>
                  {st.b.items.map((it) => (
                    <div key={it.term} style={S(`border-top:1px solid ${INK};padding-top:16px`)}>
                      <div style={S(`${SANS}font-size:21px;font-weight:500;text-transform:uppercase;line-height:1.2`)}>{it.term}</div>
                      <p style={S(`margin:10px 0 0;${SANS}font-size:18px;line-height:1.5`)}>{it.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          case 'wide':
            return (
              <section key={idx} style={S(`margin:120px 60px 0;background:${G};padding:90px 150px`)}>
                <BImg name={st.img} alt={st.caption} shadow />
                <div style={S(`margin-top:22px;${CAP}`)}>{st.caption}</div>
              </section>
            );
          case 'table': {
            const alarms = pv.p.slug === 'diabetes-alarms';
            return (
              <section
                key={idx}
                style={S(`${alarms ? 'margin:24px 60px 0;padding:0 150px 90px' : 'margin:120px 60px 0;padding:90px 150px'};background:${G}`)}
              >
                {st.b.label && !alarms && <div style={S(`margin-bottom:24px;${LABEL};text-transform:uppercase`)}>{st.b.label}</div>}
                <div className="paper" style={S('position:relative;padding:44px 48px;box-shadow:0 1px 2px rgba(28,26,24,.10)')}>
                  <table style={S(`position:relative;width:100%;border-collapse:collapse;${MONO}font-size:15px;line-height:1.5;text-transform:uppercase`)}>
                    <thead>
                      <tr>
                        {st.b.head.map((h) => (
                          <th key={h} style={S(`text-align:left;font-weight:700;padding:0 0 10px;border-bottom:1px solid ${INK}`)}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {st.b.rows.map((r, ri) => (
                        <tr key={ri}>
                          {r.map((c, ci) => (
                            <td key={ci} style={S(`padding:10px 24px 10px 0;border-bottom:1px solid ${LINE};vertical-align:top`)}>
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          }
          case 'row':
            if (st.caption)
              return (
                <section key={idx} style={S(`margin:90px 60px 0;background:${G};padding:80px 200px`)}>
                  <div style={S(`display:grid;grid-template-columns:repeat(${st.imgs.length},minmax(0,1fr));gap:40px`)}>
                    {st.imgs.map((x, j) => (
                      <BImg key={x} name={x} ratio={st.ratio} alt={st.alts[j]} />
                    ))}
                  </div>
                  <div style={S(`margin-top:20px;${CAP}`)}>{st.caption}</div>
                </section>
              );
            return (
              <section
                key={idx}
                style={S(`padding:90px 90px 0;display:grid;grid-template-columns:repeat(${st.imgs.length},minmax(0,1fr));gap:24px`)}
              >
                {st.imgs.map((x, j) => (
                  <BImg key={x} name={x} ratio={st.ratio} cap={st.alts[j]} />
                ))}
              </section>
            );
          case 'pair':
            return (
              <section key={idx} style={S(`margin:120px 60px 0;background:${G};padding:90px 120px`)}>
                <div style={S('display:flex;gap:40px;align-items:flex-start')}>
                  {st.imgs.map((x, j) => {
                    const [w, h] = size(x);
                    return (
                      <div key={x} style={{ flex: (w / h).toFixed(3), minWidth: 0 }}>
                        <BImg name={x} alt={st.alts[j]} />
                      </div>
                    );
                  })}
                </div>
                <div style={S(`margin-top:22px;${CAP}`)}>{st.caption}</div>
              </section>
            );
          case 'code':
            return (
              <section key={idx} style={S('padding:120px 150px 0;display:grid;grid-template-columns:260px minmax(0,1fr);gap:40px;align-items:start')}>
                <div style={S(`${LABEL};text-transform:uppercase;padding-top:6px`)}>{st.b.label}</div>
                <div>
                  <pre
                    style={S(
                      `margin:0;background:#141414;color:#EDEBE6;padding:34px 38px;${MONO}font-size:16px;line-height:1.7;overflow-x:auto;white-space:pre;text-transform:none`,
                    )}
                  >
                    {st.b.lines.join('\n')}
                  </pre>
                  {st.b.caption && <p style={S(`margin:18px 0 0;${CAP}`)}>{st.b.caption}</p>}
                </div>
              </section>
            );
          case 'link':
            return (
              <section key={idx} style={S('padding:70px 150px 0;display:flex;flex-direction:column;align-items:center;gap:14px')}>
                <a className="btn" href={st.b.href}>
                  {st.b.text} ↗
                </a>
                {st.b.note && <div style={S(CAP)}>{st.b.note}</div>}
              </section>
            );
          case 'credits': {
            const col = (t: string, body: React.ReactNode) => (
              <div style={S(`border-top:1px solid ${INK};padding-top:18px`)}>
                <div style={S(`${LABEL};text-transform:uppercase`)}>{t}</div>
                <div style={S(`margin-top:14px;${SANS}font-size:18px;line-height:1.55`)}>{body}</div>
              </div>
            );
            return (
              <section key={idx} style={S('padding:140px 150px 60px')}>
                <div style={S('display:grid;grid-template-columns:1.3fr 1.3fr 1fr 0.8fr;gap:36px')}>
                  {col('My role', st.b.role)}
                  {col('Context', st.b.context)}
                  {col('Methods', <Lines lines={st.b.methods} />)}
                  {col('Tools', <Lines lines={st.b.tools} />)}
                </div>
              </section>
            );
          }
        }
      })}
    </>
  );
}

export function DeskProject({ pv, next }: { pv: ProjectView; next: ProjectView }) {
  const p = pv.p;
  const [w0, h0] = size(pv.v.cover);
  const IW = w0 / h0 > 1.2 ? 760 : 560;
  const IH = Math.round((IW * h0) / w0);
  const f = pv.v.size;
  const it = 120 + Math.round(f * 0.8);
  const extra = ['Participants', 'Output', 'Case partner', 'Work'].filter((t) => pv.meta[t]);
  return (
    <>
      <section id="top" style={S(`position:relative;height:${it + IH + 230}px`)}>
        <h1 style={S(`position:absolute;left:0;right:0;top:120px;margin:0;text-align:center;${BIG(f)}`)}>{pv.v.word}</h1>
        <div
          style={S(
            `position:absolute;left:50%;top:${it}px;width:${IW}px;margin-left:-${IW / 2}px;height:${IH}px;overflow:hidden;box-shadow:0 18px 50px rgba(28,26,24,.12)`,
          )}
        >
          <Img name={pv.v.cover} alt={p.cover.alt} eager style={S('display:block;width:100%;height:100%;object-fit:cover')} />
        </div>
        <div style={S(`position:absolute;left:0;right:0;top:${it + IH + 48}px;text-align:center;${LABEL};text-transform:uppercase`)}>
          Project {pad2(pv.i + 1)} / 04 · {p.title} · {p.year}
        </div>
        <div style={S(`position:absolute;left:50%;width:640px;margin-left:-320px;top:${it + IH + 88}px;${STATE}`)}>{p.subtitle}</div>
      </section>
      <section style={S('padding:60px 150px 40px;display:grid;grid-template-columns:420px minmax(0,1fr);gap:90px;align-items:center')}>
        <div style={S('width:420px;height:406px;transform:rotate(-1.5deg);box-shadow:0 10px 30px rgba(28,26,24,.12)')}>
          <div style={S('transform:scale(0.7);transform-origin:0 0')}>
            <PCard pv={pv} short />
          </div>
        </div>
        <div>
          <p style={S(`margin:0;${SANS}font-size:32px;line-height:1.22;letter-spacing:-0.01em`)}>{pv.lead}</p>
          {p.disciplines.length > 0 && (
            <div style={S(`margin-top:28px;${LABEL};text-transform:uppercase`)}>{p.disciplines.join(' · ')}</div>
          )}
          <div style={S('margin-top:34px')}>
            {extra.map((t) => (
              <div key={t} style={S(`display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;padding:12px 0;border-top:1px solid ${LINE}`)}>
                <span style={S(`${LABEL};text-transform:uppercase`)}>{t}</span>
                <span style={S(`${SANS}font-size:18px;line-height:1.5`)}>{pv.meta[t]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CaseBody pv={pv} />
      <DeskNext
        kind="project"
        href={`/work/${next.p.slug}`}
        word={next.v.word}
        size={next.v.word.length > 7 ? 120 : 150}
        backHref="/#projects"
        backLabel="All projects"
      />
    </>
  );
}

const dot8 = <span style={S('width:8px;height:8px;border-radius:50%;background:#D2CFC9')} />;

function Shot({ shot, w }: { shot: SiteView['s']['shots'][number]; w: string }) {
  const name = shot.src.split('/').pop()!.replace(/\.[a-z]+$/, '');
  return (
    <figure style={{ ...S('margin:0'), width: w }}>
      <div style={S('box-shadow:0 20px 50px rgba(28,26,24,.16);border-radius:8px;overflow:hidden;background:#fff')}>
        <div style={S('height:30px;background:#ECEAE6;display:flex;align-items:center;gap:6px;padding:0 12px;position:relative')}>
          {dot8}
          {dot8}
          {dot8}
          <span
            style={S(
              `position:absolute;left:50%;transform:translateX(-50%);background:#fff;border-radius:6px;padding:3px 18px;${MONO}font-size:10px;letter-spacing:.04em;color:#6E6A64;text-transform:none`,
            )}
          >
            {shot.url}
          </span>
        </div>
        <Img name={name} alt={shot.alt} style={S('display:block;width:100%;height:auto')} />
      </div>
      {shot.caption && <figcaption style={S(`margin-top:16px;${CAP}`)}>{shot.caption}</figcaption>}
    </figure>
  );
}

export function DeskSite({ sv, next }: { sv: SiteView; next: SiteView }) {
  const s = sv.s;
  const SW = 900;
  const SH = 563;
  const BZ = 14;
  const BR = 26;
  const VW = SW - 2 * BZ;
  const VH = SH - 2 * BZ;
  const f = sv.v.size;
  const top = 120 + Math.round(f * 0.8);
  const H0 = top + SH + 24;
  const rows: [string, string][] = [
    ['Client', s.client],
    ...(s.via ? [['Context', s.via.replace('via ', 'Via ')] as [string, string]] : []),
    ['Year', s.year],
    ...s.meta.map((m) => [m.term, m.detail] as [string, string]),
  ];
  const kvRow = `display:grid;grid-template-columns:140px minmax(0,1fr);gap:16px;padding:12px 0;border-top:1px solid ${LINE}`;
  let shots = s.shots.slice(1);
  const blocks: React.ReactNode[] = [];
  if (shots.length % 2 === 1) {
    blocks.push(
      <section key="one" style={S(`margin:80px 60px 0;background:${s.ground};padding:110px 0;display:flex;justify-content:center`)}>
        <Shot shot={shots[0]} w="1000px" />
      </section>,
    );
    shots = shots.slice(1);
  }
  for (let k = 0; k < shots.length; k += 2) {
    blocks.push(
      <section
        key={k}
        style={S(`margin:${blocks.length ? 24 : 80}px 60px 0;background:${s.ground};padding:110px 90px;display:flex;gap:60px;align-items:flex-start`)}
      >
        {shots.slice(k, k + 2).map((x, j) => (
          <div key={x.src} style={S(`flex:1;min-width:0;${j % 2 ? 'margin-top:120px' : ''}`)}>
            <Shot shot={x} w="100%" />
          </div>
        ))}
      </section>,
    );
  }
  return (
    <>
      <section id="top" style={S(`position:relative;height:${H0 + 230}px`)}>
        <h1 style={S(`position:absolute;left:0;right:0;top:120px;margin:0;text-align:center;${BIG(f)}`)}>{sv.v.word}</h1>
        <div
          className="smac"
          style={S(`position:absolute;left:50%;top:${top}px;width:${SW + 200}px;margin-left:-${(SW + 200) / 2}px;height:${SH + 24}px`)}
        >
          <div
            style={S(
              `position:absolute;left:100px;top:0;width:${SW}px;height:${SH}px;background:#0E0E0E;border-radius:22px 22px 10px 10px;box-shadow:inset 0 0 0 1.5px #3A3A3A`,
            )}
          >
            <div style={S(`position:absolute;left:${BZ}px;top:${BZ}px;width:${VW}px;height:${VH}px;overflow:hidden;border-radius:5px;background:#fff`)}>
              <div
                style={S(
                  `position:absolute;left:0;right:0;top:0;height:${BR}px;background:#ECEAE6;z-index:2;display:flex;align-items:center;padding:0 12px;gap:6px`,
                )}
              >
                {dot8}
                {dot8}
                {dot8}
                <span
                  style={S(
                    `position:absolute;left:64px;background:#fff;border-radius:6px;padding:3px 18px;${MONO}font-size:10px;color:#6E6A64`,
                  )}
                >
                  {s.linkLabel}
                </span>
              </div>
              <div style={S(`position:absolute;left:0;right:0;top:${BR}px;bottom:0;overflow:hidden`)}>
                <Img name={sv.v.tall} alt={`Screenshot of ${s.title}`} eager className="tall" style={S('display:block;width:100%;height:auto')} />
              </div>
            </div>
            <div
              style={S(
                `position:absolute;left:50%;top:${BZ - 1}px;width:96px;height:14px;margin-left:-48px;background:#0E0E0E;border-radius:0 0 8px 8px;z-index:3`,
              )}
            />
          </div>
          <div
            style={S(
              `position:absolute;left:0;top:${SH - 2}px;width:${SW + 200}px;height:20px;border-radius:2px 2px 20px 20px / 2px 2px 14px 14px;background:linear-gradient(#E6E5E2,#CFCDC8 55%,#A9A7A2);box-shadow:0 16px 28px -10px rgba(28,26,24,.35)`,
            )}
          />
          <div
            style={S(
              `position:absolute;left:50%;top:${SH - 2}px;width:150px;height:7px;margin-left:-75px;background:linear-gradient(#BDBBB6,#D4D2CD);border-radius:0 0 9px 9px`,
            )}
          />
        </div>
        <div style={S(`position:absolute;left:0;right:0;top:${H0 + 40}px;text-align:center;${LABEL};text-transform:uppercase`)}>
          Website {pad2(sv.i + 1)} / 04 · {s.title} · {s.year} · hover the screen to scroll
        </div>
        <div style={S(`position:absolute;left:50%;width:640px;margin-left:-320px;top:${H0 + 80}px;${STATE}`)}>
          <Lines lines={sv.v.statement} />
        </div>
      </section>
      <section style={S('padding:60px 150px 40px;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:100px;align-items:start')}>
        <p style={S(`margin:0;${SANS}font-size:32px;line-height:1.22;letter-spacing:-0.01em`)}>{s.summary}</p>
        <div>
          {rows.map(([k, v]) => (
            <div key={k} style={S(kvRow)}>
              <span style={S(`${LABEL};text-transform:uppercase`)}>{k}</span>
              <span style={S(`${SANS}font-size:18px;line-height:1.5`)}>{v}</span>
            </div>
          ))}
          <div style={S(`${kvRow};border-bottom:1px solid ${LINE}`)}>
            <span style={S(`${LABEL};text-transform:uppercase`)}>Live</span>
            <a className="u" href={s.href} style={S(`${SANS}font-size:18px;justify-self:start`)}>
              {s.linkLabel} ↗
            </a>
          </div>
        </div>
      </section>
      <section style={S('padding:120px 150px 60px')}>
        <div style={S(`${LABEL};text-transform:uppercase`)}>What I built</div>
        <div style={S('margin-top:34px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px')}>
          {s.built.map((b, i) => (
            <div key={b.term} style={S(`border-top:1px solid ${INK};padding-top:18px`)}>
              <div style={S(`${MONO}font-size:30px;letter-spacing:.04em`)}>{pad2(i + 1)}</div>
              <div style={S(`margin-top:14px;${SANS}font-size:20px;font-weight:500;text-transform:uppercase;line-height:1.15`)}>{b.term}</div>
              <p style={S(`margin:12px 0 0;${SANS}font-size:19px;line-height:1.55`)}>{b.detail}</p>
            </div>
          ))}
        </div>
      </section>
      {blocks}
      <section style={S('padding:110px 150px 60px;display:flex;justify-content:center')}>
        <a className="btn" href={s.href}>
          Visit {s.linkLabel} ↗
        </a>
      </section>
      <DeskNext
        kind="website"
        href={`/client/${next.s.id}`}
        word={next.v.word}
        size={150}
        backHref="/#websites"
        backLabel="All websites"
      />
    </>
  );
}

