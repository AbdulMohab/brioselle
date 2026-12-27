import type { Metadata } from 'next';
import { Find } from '@/components/Checkout';
export const metadata: Metadata = { title: 'Find my order' };
export default function Page() { return <main className="page two"><div><h1>Find my order</h1><p className="lead">Type the code you got when you ordered and see how far your cake is.</p></div><Find /></main>; }
