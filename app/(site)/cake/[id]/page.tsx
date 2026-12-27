import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Product from '@/components/Product';
import { cake, CAKES } from '@/lib/cakes';
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CAKES.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const c = cake((await params).id); return c ? { title: c.name, description: `${c.blurb} ${c.inside}`, openGraph: { images: [`/img/${c.id}.webp`] } } : {}; }
export default async function Page({ params }: P) { const c = cake((await params).id); if (!c) notFound(); return <Product c={c} />; }
