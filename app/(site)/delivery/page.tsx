import type { Metadata } from 'next';
import Link from 'next/link';
import { Packing } from '@/components/Home';
import { FEE, FREE, SHOP, SLOTS } from '@/lib/shop';
import { usd } from '@/lib/cakes';
export const metadata: Metadata = { title: 'Delivery and pickup', description: 'How your cake gets to you, what it costs and when.' };
export default function Page() { return <main className="deliv"><h1 className="sr">Delivery and pickup</h1><Packing /><section className="page ways2"><article><h2>Delivery</h2><p className="lead">{usd(FEE)} within ten miles. Free when your order is {usd(FREE)} or more.</p><h3>Times</h3><ul>{Object.values(SLOTS).map((s) => <li key={s}>{s}</li>)}</ul><p>Tuesday to Sunday. The van is kept at fridge temperature, and the driver calls when they are close.</p></article><article><h2>Pickup</h2><p className="lead">{SHOP.street}</p><h3>Opening times</h3><dl>{SHOP.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl><p>Give your code or your name at the counter. We carry it to the car if you like.</p></article></section><section className="cta"><h2>Hungry now?</h2><div className="row"><Link className="btn red" href="/cakes">Order a cake</Link><Link className="btn line" href="/track">Find my order</Link></div></section></main>; }
