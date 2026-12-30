import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { l5 } from '@/data/l5';
import './l5.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.emilyfilsoof.com'),
  title: { default: l5.title, template: '%s · Emily Rose Filsoof' },
  description: l5.description,
  openGraph: {
    title: l5.title,
    description: l5.description,
    url: '/',
    siteName: 'Emily Rose Filsoof',
    locale: 'en_GB',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAFAF8' };

/**
 * Sets the scale of the two fixed canvases before the first paint, and on resize.
 * The desktop canvas fills 80% of the window, so there is air on both sides;
 * the header and the black Say hi still run edge to edge. On small laptops
 * (under about 1190px) it keeps the scale it has at 1190 instead of shrinking
 * further, and takes more of the width.
 */
const zoomScript = `(function(){var d=document.documentElement;function s(){var w=d.clientWidth||window.innerWidth;var z=Math.min(Math.max(w*0.8/1440,Math.min(0.661,w*0.96/1440)),1.6);d.style.setProperty('--dz',String(z));d.style.setProperty('--fw',w/z+'px');d.style.setProperty('--mz',String(Math.min(w,585)/390));}s();window.addEventListener('resize',s);})();`;

export default function L5Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: zoomScript }} />
        <link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/courier-prime-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
