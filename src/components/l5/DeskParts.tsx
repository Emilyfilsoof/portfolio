import Link from 'next/link';
import { BIG, LABEL, LINE, S } from './kit';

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
