'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRef, useState } from 'react';
import { CATS, inCat, usd, from } from '@/lib/cakes';
import { keyOf } from '@/lib/order';
import { BoxScene, CakeScene } from './Scene';

/** Kinds of cake as tall panels you slide sideways. */
export function Kinds() {
  const row = useRef<HTMLUListElement>(null), go = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * .6, behavior: 'smooth' });
  return (
    <section className="kinds">
      <header><h2>What are we celebrating?</h2><div className="row"><button type="button" className="arrow" onClick={() => go(-1)} aria-label="Back"><svg viewBox="0 0 24 24"><path d="M20 12H5m7-7-7 7 7 7" /></svg></button><button type="button" className="arrow" onClick={() => go(1)} aria-label="More"><svg viewBox="0 0 24 24"><path d="M4 12h15m-7-7 7 7-7 7" /></svg></button></div></header>
      <ul ref={row} tabIndex={0} aria-label="Kinds of cake">{CATS.map((c, i) => <li key={c.id}><Link href={`/cakes?for=${c.id}`} style={{ background: c.bg }}><h3>{c.name}</h3><p>{c.line}</p><img src={`/img/${inCat(c.id)[[1, 0, 1, 1, 0, 0, 1][i]].id}.webp`} alt="" width={700} height={700} loading="lazy" /><span>From {usd(Math.min(...inCat(c.id).map(from)))}</span></Link></li>)}</ul>
    </section>
  );
}
export function Wedding() {
  const [i, set] = useState(0), list = inCat('wedding'), c = list[i];
  return <section className="wed"><div className="wed-art"><CakeScene recipe={c.recipe} /></div><div><h2>For the two of you, and the other ninety.</h2><p className="lead">We bake it that morning, drive it over and build it at the venue. You taste four flavors before you choose.</p><div className="ideas" role="group" aria-label="Wedding cakes">{list.map((x, n) => <button type="button" key={x.id} aria-pressed={n === i} onClick={() => set(n)}>{x.name}</button>)}</div><p className="price">{c.name}, from {usd(from(c))}</p><Link className="btn dark" href="/weddings">Plan a wedding cake</Link></div></section>;
}
const HOW = [['Baked that morning', 'Nothing waits in a freezer. We start your cake on the day you want it.'], ['Boxed so it cannot slide', 'A firm board, tall walls, a clear window and a proper ribbon.'], ['Brought cold to the door', 'Free over $80 within ten miles, or collect it from us.']];
const PACK = [{ id: 'strawberry-cloud', size: '6', qty: 1 }];
export function Packing() { return <section className="pack"><div className="pack-art"><BoxScene list={PACK} fresh={keyOf(PACK[0])} /></div><div><h2>It arrives the way it left.</h2><ol>{HOW.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol><Link className="btn dark" href="/delivery">Delivery and pickup</Link></div></section>; }
