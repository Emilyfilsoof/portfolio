import type { Metadata } from 'next';
import L5Page from '@/components/l5/L5Page';
import { DeskHome } from '@/components/l5/DeskHome';
import { MobHome } from '@/components/l5/MobHome';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return <L5Page desk={<DeskHome />} mob={<MobHome />} />;
}
