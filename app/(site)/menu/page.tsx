/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import Book from '@/components/Book';
import { Card } from '@/components/Buy';
import { CATS, inCat } from '@/lib/cakes';
export const metadata: Metadata = { title: 'Menu', description: 'The cake book: seven kinds of cake, with prices. Turn the pages and add what you like.' };
export default function Page() { return <main><Book page /><div id="all" className="rows">{CATS.map((c) => <section key={c.id} id={c.id} style={{ background: c.bg }}><header><h2>{c.name}</h2><p>{c.line}</p><Link className="btn line" href={`/cakes?for=${c.id}`}>See them in 3D</Link></header><div className="slide" tabIndex={0} aria-label={c.name}>{inCat(c.id).map((x) => <Card key={x.id} c={x} />)}</div></section>)}</div></main>; }
