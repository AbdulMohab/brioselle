'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { CAKES, cat, CATS, from, inCat, usd, type CatId } from '@/lib/cakes';
import { Card, Quick } from './Buy';
import { CounterScene } from './Scene';
import { useShop } from './Shop';

/** The order page: a 3D counter for each kind of cake, then every cake with search and filters. */
export default function Catalog() {
  const q = useSearchParams().get('for'), start = CATS.find((c) => c.id === q)?.id ?? 'layer', [k, setK] = useState<CatId>(start), [i, setI] = useState(0), [show, setShow] = useState<CatId | 'all'>(q ? start : 'all'), [find, setFind] = useState(''), [sort, setSort] = useState('ours'), { open } = useShop();
  const list = inCat(k), c = list[Math.min(i, list.length - 1)], pick = (id: CatId) => { setK(id); setI(0); setShow(id); }, step = (d: number) => setI((n) => (n + d + list.length) % list.length);
  useEffect(() => { pick(start); if (!q) setShow('all'); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => { const w = find.trim().toLowerCase(), l = CAKES.filter((x) => (show === 'all' || w ? true : x.cat === show) && (!w || `${x.name} ${x.blurb} ${x.inside} ${cat(x.cat).name}`.toLowerCase().includes(w))); return sort === 'low' ? [...l].sort((a, b) => from(a) - from(b)) : sort === 'high' ? [...l].sort((a, b) => from(b) - from(a)) : l; }, [show, find, sort]);
  return (
    <main>
      <section className="counter" style={{ background: `radial-gradient(circle at 50% 46%, #fffc, transparent 62%), ${c.bg === '#D3193F' ? '#F6A9B8' : c.bg}` }}>
        <p className="mark" aria-hidden="true" key={k}>{cat(k).short}</p>
        <CounterScene recipes={list.map((x) => x.recipe)} i={i} id={k} />
        <h1 className="sr">Order cakes online</h1>
        <nav className="tabs3" aria-label="Kinds of cake">{CATS.map((x) => <button type="button" key={x.id} aria-pressed={k === x.id} onClick={() => pick(x.id)}><img src={`/img/${inCat(x.id)[0].id}.webp`} alt="" width={90} height={90} /><span>{x.short}</span></button>)}</nav>
        <div className="counter-info" key={c.id} aria-live="polite"><h2>{c.name}</h2><p>{c.blurb}</p><div className="row"><Quick c={c} label={`Add to cart, ${usd(c.sizes.find((s) => s.id !== 'slice')!.price)}`} className="btn red" /><Link className="btn line" href={`/cake/${c.id}`}>Sizes and details</Link></div></div>
        <div className="counter-go"><button type="button" className="arrow" onClick={() => step(-1)} aria-label="Previous cake"><svg viewBox="0 0 24 24"><path d="M20 12H5m7-7-7 7 7 7" /></svg></button><span>{i + 1} of {list.length}</span><button type="button" className="arrow" onClick={() => step(1)} aria-label="Next cake"><svg viewBox="0 0 24 24"><path d="M4 12h15m-7-7 7 7-7 7" /></svg></button></div>
      </section>
      <section className="all" id="all">
        {!open && <p className="warn">The kitchen is full, so online orders are paused. Please call us.</p>}
        <div className="bar"><div className="chips" role="group" aria-label="Show">{[{ id: 'all', short: 'All cakes' }, ...CATS].map((x) => <button type="button" key={x.id} aria-pressed={show === x.id} onClick={() => { setShow(x.id as CatId); setFind(''); }}>{x.short}</button>)}</div>
          <label className="search"><span className="sr">Search cakes</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="m16 16 5 5" /></svg><input type="search" placeholder="Lemon, walnut, candles" value={find} onChange={(e) => setFind(e.target.value)} /></label>
          <label className="sort"><span className="sr">Sort</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="ours">Our order</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></label></div>
        <div className="grid3">{shown.map((x) => <Card key={x.id} c={x} />)}</div>
        {!shown.length && <p className="lead">Nothing with that in it. <Link href="/design">Design it yourself</Link> and we will bake it.</p>}
      </section>
    </main>
  );
}
