import Link from 'next/link';
import { l5 } from '@/data/l5';
import { BIG, Img, LABEL, LINE, MONO, S } from './kit';

/** The open envelope in Say hi: handwriting, the email (click to copy), phone and LinkedIn. */
export function EmailCard() {
  return (
    <div style={S('position:relative;width:300px')}>
      <Img name="env-dark" alt="" style={S('display:block;width:300px;height:auto')} />
      <div style={S('position:absolute;left:19px;width:262px;top:135px;text-align:center;color:#2B2622')}>
        <Img name="say-hi" alt="Say hi" style={S('display:block;width:150px;height:auto;margin:0 auto 2px')} />
        <div style={S("font-family:'Instrument Serif',serif;font-size:16px;margin-top:6px")}>
          <button type="button" className="lnk" data-copy="1" aria-label="Copy email address">
            emilysfilsoof@icloud.com
          </button>
          <span data-copied="1" aria-live="polite" style={S(`display:block;${MONO}font-size:10px;letter-spacing:0.12em;height:12px;margin-top:2px`)} />
        </div>
        <div style={S(`${MONO}font-size:9px;letter-spacing:0.1em;margin-top:8px;line-height:1.8`)}>
          {l5.phone}
          <br />
          <a href="https://www.linkedin.com/in/emilyrosefilsoof">LinkedIn ↗</a>
        </div>
      </div>
    </div>
  );
}

/** Bottom of a subpage: the next item as a big word, and the way back. */
export function DeskNext({
  kind,
  href,
  word,
  size,
  backHref,
  backLabel,
}: {
  kind: string;
  href: string;
  word: string;
  size: number;
  backHref: string;
  backLabel: string;
}) {
  return (
    <section style={S(`position:relative;height:760px;border-top:1px solid ${LINE}`)}>
      <div style={S(`position:absolute;left:0;right:0;top:150px;text-align:center;${LABEL}`)}>Next {kind}</div>
      <Link href={href} className="next" style={S(`position:absolute;left:0;right:0;top:220px;${BIG(size)};text-align:center`)}>
        {word} →
      </Link>
      <div style={S(`position:absolute;left:0;right:0;top:500px;display:flex;justify-content:center;gap:48px;${LABEL}`)}>
        <Link href={backHref} className="lnk u">
          ← {backLabel}
        </Link>
      </div>
    </section>
  );
}
