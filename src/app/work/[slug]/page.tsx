import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import L5Page from '@/components/l5/L5Page';
import { DeskProject } from '@/components/l5/DeskCase';
import { MobProject } from '@/components/l5/MobCase';
import { pad2, projectViews } from '@/components/l5/kit';

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return projectViews().map((pv) => ({ slug: pv.p.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const pv = projectViews().find((x) => x.p.slug === params.slug);
  if (!pv) return {};
  const path = `/work/${pv.p.slug}`;
  return {
    title: pv.p.title,
    description: pv.p.summary,
    alternates: { canonical: path },
    openGraph: { title: `${pv.p.title} · Emily Rose Filsoof`, description: pv.p.summary, url: path, type: 'article', images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }] },
  };
}

export default function ProjectPage({ params }: Params) {
  const all = projectViews();
  const i = all.findIndex((x) => x.p.slug === params.slug);
  if (i < 0) notFound();
  const pv = all[i];
  const next = all[(i + 1) % all.length];
  return (
    <L5Page
      crumb={`Index / Projects / ${pad2(i + 1)} ${pv.p.title}`}
      desk={<DeskProject pv={pv} next={next} />}
      mob={<MobProject pv={pv} next={next} />}
    />
  );
}
