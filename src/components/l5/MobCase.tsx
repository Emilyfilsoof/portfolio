import Link from 'next/link';
import { INK, Img, LABEL, LINE, Lines, MONO, MUTE, S, SANS, pad2, type ProjectView, type SiteView } from './kit';
import { PhoneFrame, PhoneScreen } from './MobHome';
import { resolvePlan } from './plan';

const CAP = `${MONO}font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:${MUTE};line-height:1.5`;
const H2 = `${SANS}font-size:27px;font-weight:500;line-height:1.1;letter-spacing:-0.012em`;
const P = `${SANS}font-size:16px;line-height:1.55`;
const LAB = `${LABEL}font-size:11px;text-transform:uppercase`;
const PAD = 'padding-left:22px;padding-right:22px';

/** Big word sized to fit the 390 canvas. */
const bigfit = (word: string, maxf = 96, k = 0.64) => {
  const f = Math.min(maxf, Math.round(346 / (Math.max(word.length, 1) * k)));
  return `${SANS}font-size:${f}px;font-weight:500;letter-spacing:-0.015em;line-height:.98;text-transform:uppercase;text-align:center;margin:0`;
};

function MImg({ name, ratio, alt }: { name: string; ratio?: string; alt: string }) {
  return (
    <div style={S(`${ratio ? `aspect-ratio:${ratio};` : ''}overflow:hidden`)}>
      <Img name={name} alt={alt} style={S(`display:block;width:100%;${ratio ? 'object-fit:cover;height:100%;' : 'height:auto;'}`)} />
    </div>
  );
}

function Ground({ G, children, cap }: { G: string; children: React.ReactNode; cap?: string }) {
  return (
    <section style={S('margin-top:56px')}>
      <div style={S(`background:${G};padding:28px 22px`)}>{children}</div>
      {cap && (
        <div style={S(PAD)}>
          <div style={S(`margin-top:12px;${CAP}`)}>{cap}</div>
        </div>
      )}
    </section>
  );
}

function MobCaseBody({ pv }: { pv: ProjectView }) {
  const { ground: G, steps } = resolvePlan(pv.p);
  return (
    <>
      {steps.map((st, idx) => {
        switch (st.k) {
          case 'chapter':
            return (
              <div key={idx}>
                <section style={S(`margin-top:64px;${PAD}`)}>
                  <div style={S(LAB)}>
                    {pad2(st.n)} / {st.label}
                  </div>
                  <h3 style={S(`margin:14px 0 14px;${H2}`)}>{st.heading}</h3>
                  {st.paragraphs.map((x, k) => (
                    <p key={k} style={S(`margin:${k === 0 ? 0 : 12}px 0 0;${P}`)}>
                      {x}
                    </p>
                  ))}
                </section>
                {st.img && (
                  <Ground G={G} cap={st.alt}>
                    <MImg name={st.img} ratio={st.ratio ?? '4 / 3'} alt={st.alt} />
                  </Ground>
                )}
              </div>
            );
          case 'quote':
            return (
              <section key={idx} style={S(`margin-top:64px;${PAD}`)}>
                <blockquote style={S('margin:0;text-align:center')}>
                  <p style={S(`margin:0;${SANS}font-size:25px;line-height:1.18;letter-spacing:-0.012em`)}>“{st.b.text}”</p>
                  {st.b.attribution && <footer style={S(`margin-top:14px;${LAB};color:${MUTE}`)}>{st.b.attribution}</footer>}
                </blockquote>
              </section>
            );
          case 'statement':
            return (
              <section key={idx} style={S(`margin-top:64px;${PAD}`)}>
                <p style={S(`margin:0;text-align:center;${SANS}font-size:23px;line-height:1.14;text-transform:uppercase;letter-spacing:-0.008em`)}>
                  {st.b.text}
                </p>
              </section>
            );
          case 'split': {
            const half = (s: { label: string; paragraphs: string[] }) => (
              <div style={S(`border-top:1px solid ${INK};padding-top:14px;margin-top:22px`)}>
                <div style={S(LAB)}>{s.label}</div>
                <p style={S(`margin:10px 0 0;${P}`)}>{s.paragraphs[0]}</p>
              </div>
            );
            return (
              <section key={idx} style={S(`margin-top:64px;${PAD}`)}>
                <h3 style={S(`margin:0;${H2}`)}>{st.b.label}</h3>
                {half(st.b.left)}
                {half(st.b.right)}
              </section>
            );
          }
          case 'list':
            return (
              <section key={idx} style={S(`margin-top:64px;${PAD}`)}>
                <div style={S(LAB)}>{st.b.label}</div>
                <div style={S('margin-top:16px;display:grid;gap:14px')}>
                  {st.b.items.map((it) => (
                    <div key={it.term} style={S(`border-top:1px solid ${INK};padding:14px 0 4px`)}>
                      <div style={S(`${SANS}font-size:17px;font-weight:500;text-transform:uppercase;line-height:1.2`)}>{it.term}</div>
                      <p style={S(`margin:8px 0 0;${SANS}font-size:15px;line-height:1.5`)}>{it.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'wide':
            return (
              <Ground key={idx} G={G} cap={st.caption}>
                <MImg name={st.img} alt={st.caption} />
              </Ground>
            );
          case 'table':
            return (
              <section key={idx} style={S(`margin-top:56px;background:${G};padding:28px 22px`)}>
                {st.b.label && <div style={S(LAB)}>{st.b.label}</div>}
                {st.b.rows.map((r, ri) => (
                  <div key={ri} className="paper" style={S('position:relative;padding:16px 16px 10px;margin-top:10px;box-shadow:0 1px 2px rgba(28,26,24,.10)')}>
                    {st.b.head.map((h, hi) => (
                      <div
                        key={h}
                        style={S(
                          `position:relative;display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;padding:5px 0;${MONO}font-size:11px;line-height:1.45;text-transform:uppercase`,
                        )}
                      >
                        <span style={S(`color:${MUTE}`)}>{h}</span>
                        <span>{r[hi]}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </section>
            );
          case 'row':
            return (
              <Ground key={idx} G={G} cap={st.caption}>
                {st.imgs.map((x, j) => (
                  <div key={x} style={S(`margin-top:${j === 0 ? 0 : 14}px`)}>
                    <MImg name={x} ratio={st.ratio} alt={st.alts[j]} />
                  </div>
                ))}
              </Ground>
            );
          case 'pair':
            return (
              <Ground key={idx} G={G} cap={st.caption}>
                {st.imgs.map((x, j) => (
                  <div key={x} style={S(`margin-top:${j === 0 ? 0 : 14}px`)}>
                    <MImg name={x} alt={st.alts[j]} />
                  </div>
                ))}
              </Ground>
            );
          case 'code':
            return (
              <section key={idx} style={S(`margin-top:64px;${PAD}`)}>
                <div style={S(LAB)}>{st.b.label}</div>
                <pre
                  style={S(
                    `margin:14px 0 0;background:#141414;color:#EDEBE6;padding:20px 18px;${MONO}font-size:11px;line-height:1.6;white-space:pre-wrap;word-break:break-word;text-transform:none`,
                  )}
                >
                  {st.b.lines.join('\n')}
                </pre>
                {st.b.caption && <div style={S(`margin-top:10px;${CAP}`)}>{st.b.caption}</div>}
              </section>
            );
          case 'link':
            return (
              <section key={idx} style={S(`margin-top:44px;${PAD};display:flex;flex-direction:column;align-items:center;gap:10px`)}>
                <a className="btn" href={st.b.href}>
                  {st.b.text} ↗
                </a>
                {st.b.note && <div style={S(`${CAP};text-align:center`)}>{st.b.note}</div>}
              </section>
            );
          case 'credits': {
            const col = (t: string, body: React.ReactNode) => (
              <div style={S(`border-top:1px solid ${INK};padding:14px 0 18px`)}>
                <div style={S(LAB)}>{t}</div>
                <div style={S(`margin-top:10px;${SANS}font-size:15px;line-height:1.55`)}>{body}</div>
              </div>
            );
            return (
              <section key={idx} style={S(`margin-top:80px;${PAD}`)}>
                {col('My role', st.b.role)}
                {col('Context', st.b.context)}
                <div style={S('display:grid;grid-template-columns:1fr 1fr;column-gap:20px')}>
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

function MobNext({ kind, href, word, back, backLabel }: { kind: string; href: string; word: string; back: string; backLabel: string }) {
  return (
    <section style={S(`margin-top:90px;padding:70px 22px 80px;border-top:1px solid ${LINE};text-align:center`)}>
      <div style={S(LAB)}>Next {kind}</div>
      <Link href={href} style={S(`display:block;margin:22px 0 0;${bigfit(word + ' →', 72, 0.7)};white-space:nowrap`)}>
        {word} →
      </Link>
      <div style={S('margin-top:40px')}>
        <Link href={back} className="u" style={S(LAB)}>
          ← {backLabel}
        </Link>
      </div>
    </section>
  );
}

export function MobProject({ pv, next }: { pv: ProjectView; next: ProjectView }) {
  const p = pv.p;
  const extra = ['Participants', 'Output', 'Case partner', 'Workshop', 'Duration', 'Team'].filter((t) => pv.meta[t]);
  return (
    <>
      <section style={S('padding:40px 0 0')}>
        <h1 style={S(`${bigfit(pv.v.word)};padding:0 14px`)}>{pv.v.word}</h1>
        <div style={S('margin:22px 22px 0;box-shadow:0 14px 36px rgba(28,26,24,.12)')}>
          <Img name={pv.v.cover} alt={p.cover.alt} eager style={S('display:block;width:100%;height:auto')} />
        </div>
        <div style={S(`margin:22px 22px 0;text-align:center;${LAB}`)}>
          Project {pad2(pv.i + 1)} / 04 · {p.year}
        </div>
        <p style={S(`margin:14px 22px 0;text-align:center;${SANS}font-size:19px;line-height:1.2;text-transform:uppercase`)}>
          <Lines lines={pv.v.statement} />
        </p>
      </section>
      <section style={S(`margin-top:56px;${PAD}`)}>
        <p style={S(`margin:0;${SANS}font-size:21px;line-height:1.28;letter-spacing:-0.008em`)}>{pv.lead}</p>
        {p.disciplines.length > 0 && <div style={S(`margin-top:18px;${LAB}`)}>{p.disciplines.join(' · ')}</div>}
        <div style={S(`margin-top:22px;border-bottom:1px solid ${LINE}`)}>
          {extra.map((t) => (
            <div key={t} style={S(`display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;padding:11px 0;border-top:1px solid ${LINE}`)}>
              <span style={S(LAB)}>{t}</span>
              <span style={S(`${SANS}font-size:14.5px;line-height:1.45`)}>{pv.meta[t]}</span>
            </div>
          ))}
        </div>
      </section>
      <MobCaseBody pv={pv} />
      <MobNext kind="project" href={`/work/${next.p.slug}`} word={next.v.word} back="/#m-projects" backLabel="All projects" />
    </>
  );
}

export function MobSite({ sv, next }: { sv: SiteView; next: SiteView }) {
  const s = sv.s;
  const rows: [string, string][] = [
    ['Client', s.client],
    ...(s.via ? [['Context', s.via.replace('via ', 'Via ')] as [string, string]] : []),
    ['Year', s.year],
    ...s.meta.map((m) => [m.term, m.detail] as [string, string]),
  ];
  const kv = `display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:11px 0;border-top:1px solid ${LINE}`;
  const dot = <span style={S('width:6px;height:6px;border-radius:50%;background:#D2CFC9')} />;
  return (
    <>
      <section style={S('padding:40px 0 0')}>
        <h1 style={S(`${bigfit(sv.v.word)};padding:0 14px`)}>{sv.v.word}</h1>
        <PhoneFrame style="position:relative;margin:28px auto 0">
          <PhoneScreen i={0} name={sv.v.phone} alt={`Screenshot of ${s.title} on a phone`} on />
        </PhoneFrame>
        <div style={S(`margin-top:12px;text-align:center;${LABEL}font-size:11px;color:${MUTE}`)}>Drag inside the phone to scroll</div>
        <div style={S(`margin:28px 22px 0;text-align:center;${LAB}`)}>
          Website {pad2(sv.i + 1)} / 04 · {s.year}
        </div>
        <p style={S(`margin:14px 22px 0;text-align:center;${SANS}font-size:19px;line-height:1.2;text-transform:uppercase`)}>
          <Lines lines={sv.v.statement} />
        </p>
      </section>
      <section style={S(`margin-top:56px;${PAD}`)}>
        <p style={S(`margin:0;${SANS}font-size:21px;line-height:1.28;letter-spacing:-0.008em`)}>{s.summary}</p>
        <div style={S('margin-top:24px')}>
          {rows.map(([k, v]) => (
            <div key={k} style={S(kv)}>
              <span style={S(LAB)}>{k}</span>
              <span style={S(`${SANS}font-size:14.5px;line-height:1.45`)}>{v}</span>
            </div>
          ))}
          <div style={S(`${kv};border-bottom:1px solid ${LINE}`)}>
            <span style={S(LAB)}>Live</span>
            <a className="u" href={s.href} style={S(`${SANS}font-size:14.5px;justify-self:start`)}>
              {s.linkLabel} ↗
            </a>
          </div>
        </div>
      </section>
      <section style={S(`margin-top:64px;${PAD}`)}>
        <div style={S(LAB)}>What I built</div>
        <div style={S('margin-top:16px;display:grid;gap:14px')}>
          {s.built.map((b, i) => (
            <div key={b.term} style={S(`border-top:1px solid ${INK};padding:14px 0 6px`)}>
              <div style={S(`${MONO}font-size:20px;letter-spacing:.04em`)}>{pad2(i + 1)}</div>
              <div style={S(`margin-top:8px;${SANS}font-size:17px;font-weight:500;text-transform:uppercase;line-height:1.15`)}>{b.term}</div>
              <p style={S(`margin:8px 0 0;${SANS}font-size:15px;line-height:1.5`)}>{b.detail}</p>
            </div>
          ))}
        </div>
      </section>
      <section style={S(`margin-top:56px;background:${s.ground};padding:28px 22px 6px`)}>
        {s.shots.slice(1).map((x) => {
          const name = x.src.split('/').pop()!.replace(/\.[a-z]+$/, '');
          return (
            <figure key={x.src} style={S('margin:0 0 22px')}>
              <div style={S('border-radius:6px;overflow:hidden;background:#fff;box-shadow:0 12px 30px rgba(28,26,24,.14)')}>
                <div style={S('height:20px;background:#ECEAE6;display:flex;align-items:center;gap:4px;padding:0 8px')}>
                  {dot}
                  {dot}
                  {dot}
                </div>
                <Img name={name} alt={x.alt} style={S('display:block;width:100%;height:auto')} />
              </div>
              {x.caption && <div style={S(`margin-top:10px;${CAP}`)}>{x.caption}</div>}
            </figure>
          );
        })}
      </section>
      <section style={S(`margin-top:40px;${PAD};display:flex;justify-content:center`)}>
        <a className="btn" href={s.href}>
          Visit {s.linkLabel} ↗
        </a>
      </section>
      <MobNext kind="website" href={`/client/${next.s.id}`} word={next.v.word} back="/#m-websites" backLabel="All websites" />
    </>
  );
}
