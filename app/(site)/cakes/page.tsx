import type { Metadata } from 'next';
import { Suspense } from 'react';
import Catalog from '@/components/Catalog';
export const metadata: Metadata = { title: 'Order cakes online', description: 'Layer cakes, birthday cakes, cheesecakes, cupcakes and more, baked to order.' };
export default function Page() { return <Suspense fallback={<main className="page" />}><Catalog /></Suspense>; }
