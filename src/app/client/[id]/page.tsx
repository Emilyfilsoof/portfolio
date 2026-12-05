import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import L5Page from '@/components/l5/L5Page';
import { DeskSite } from '@/components/l5/DeskCase';
import { MobSite } from '@/components/l5/MobCase';
import { pad2, siteViews } from '@/components/l5/kit';

type Params = { params: { id: string } };

export function generateStaticParams() {
  return siteViews().map((sv) => ({ id: sv.s.id }));
}

export function generateMetadata({ params }: Params): Metadata {
  const sv = siteViews().find((x) => x.s.id === params.id);
  if (!sv) return {};
  const path = `/client/${sv.s.id}`;
  return {
    title: sv.s.title,
    description: sv.s.summary,
    alternates: { canonical: path },
    openGraph: { title: `${sv.s.title} · Emily Rose Filsoof`, description: sv.s.summary, url: path, type: 'article', images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }] },
  };
}

export default function SitePage({ params }: Params) {
  const all = siteViews();
  const i = all.findIndex((x) => x.s.id === params.id);
  if (i < 0) notFound();
  const sv = all[i];
  const next = all[(i + 1) % all.length];
  return (
    <L5Page
      crumb={`Index / Websites / ${pad2(i + 1)} ${sv.s.title}`}
      desk={<DeskSite sv={sv} next={next} />}
      mob={<MobSite sv={sv} next={next} />}
    />
  );
}
