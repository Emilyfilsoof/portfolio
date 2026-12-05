import type { Block, Project } from '@/data/types';
import { casePlans, extraAlts, extraParagraphs, type CaseStep } from '@/data/l5';
import { altsOf } from './kit';

type Of<K extends Block['kind']> = Extract<Block, { kind: K }>;

/** A step of the case plan with the block it shows. */
export type Resolved =
  | { k: 'chapter'; n: number; label: string; heading: string; paragraphs: string[]; img?: string; ratio?: string; alt: string }
  | { k: 'quote'; b: Of<'quote'> }
  | { k: 'statement'; b: Of<'statement'> }
  | { k: 'split'; b: Of<'split'> }
  | { k: 'list'; b: Of<'list'> }
  | { k: 'wide'; img: string; caption: string }
  | { k: 'pair'; imgs: string[]; caption: string; alts: string[] }
  | { k: 'row'; imgs: string[]; ratio: string; caption?: string; alts: string[] }
  | { k: 'table'; b: Of<'table'> }
  | { k: 'code'; b: Of<'code'> }
  | { k: 'link'; b: Of<'link'> }
  | { k: 'credits'; b: Of<'credits'> };

export function resolvePlan(p: Project): { ground: string; steps: Resolved[] } {
  const plan = casePlans[p.slug];
  const alts = { ...altsOf(p.blocks), ...extraAlts };
  const all = <K extends Block['kind']>(k: K) => p.blocks.filter((b): b is Of<K> => b.kind === k);
  const prose = all('prose');
  // Where two prose blocks share a label, the later one is the chapter.
  const proseBy = (label: string) => [...prose].reverse().find((b) => b.label === label)!;
  let n = 0;
  const steps = plan.steps.map((st: CaseStep): Resolved => {
    switch (st.k) {
      case 'chapter': {
        const b = proseBy(st.label);
        n += 1;
        const extra = extraParagraphs[p.slug]?.[st.label];
        const paragraphs = [b.paragraphs[0], ...(extra ? b.paragraphs.slice(extra[0], extra[1]) : [])];
        return {
          k: 'chapter',
          n,
          label: b.label ?? st.label,
          heading: b.heading ?? '',
          paragraphs,
          img: st.img,
          ratio: st.ratio,
          alt: st.img ? alts[st.img] ?? '' : '',
        };
      }
      case 'quote':
        return { k: 'quote', b: all('quote')[st.i] };
      case 'statement':
        return { k: 'statement', b: all('statement')[st.i] };
      case 'split':
        return { k: 'split', b: all('split').find((b) => b.label === st.label)! };
      case 'list':
        return { k: 'list', b: all('list').find((b) => b.label === st.label)! };
      case 'wide':
        return { k: 'wide', img: st.img, caption: st.caption ?? alts[st.img] ?? '' };
      case 'pair':
        return {
          k: 'pair',
          imgs: st.imgs,
          alts: st.imgs.map((x) => alts[x] ?? ''),
          caption: st.caption ?? st.imgs.map((x) => alts[x] ?? '').join(' / '),
        };
      case 'row':
        return { k: 'row', imgs: st.imgs, ratio: st.ratio, caption: st.caption, alts: st.imgs.map((x) => alts[x] ?? '') };
      case 'table':
        return { k: 'table', b: all('table')[0] };
      case 'code':
        return { k: 'code', b: all('code')[0] };
      case 'link':
        return { k: 'link', b: all('link')[0] };
      case 'credits':
        return { k: 'credits', b: all('credits')[0] };
    }
  });
  return { ground: plan.ground, steps };
}
