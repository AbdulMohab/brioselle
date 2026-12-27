import type { MetadataRoute } from 'next';
import { CAKES } from '@/lib/cakes';
const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY && process.env.URL) || 'http://localhost:3030';
export default function sitemap(): MetadataRoute.Sitemap { return [...['', '/menu', '/cakes', '/design', '/birthdays', '/weddings', '/delivery', '/about', '/faq', '/contact', '/track', '/privacy', '/terms'], ...CAKES.map((c) => '/cake/' + c.id)].map((p) => ({ url: base + p })); }
