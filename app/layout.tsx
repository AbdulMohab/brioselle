import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY && process.env.URL) || 'http://localhost:3030';
export const metadata: Metadata = {
  metadataBase: new URL(base), title: { default: 'Brioselle | Cakes, layer by layer', template: '%s | Brioselle' },
  description: 'Layer cakes, birthday cakes and wedding cakes baked to order. Turn the menu book, design your own in 3D and watch it get boxed. An example cake shop website by Progriso.',
  openGraph: { images: ['/img/share.jpg'], siteName: 'Brioselle' }, twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#F3C4BC' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><head><link rel="preload" href="/fonts/gloock.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fonts/instrument.woff2" as="font" type="font/woff2" crossOrigin="" /></head><body>{children}</body></html>;
}
