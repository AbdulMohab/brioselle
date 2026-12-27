'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cake, from, usd } from '@/lib/cakes';
import { SLIDES } from '@/lib/hero';
import { Buy, Quick } from './Buy';

const bg = (s: (typeof SLIDES)[0]) => ({ background: `radial-gradient(circle at 50% 50%, ${s.light}, ${s.deep} 72%)` }), sig = cake('raspberry-cocoa')!;
const TAGS: [number, 'l' | 'r', string, string][] = [[5, 'r', 'Dark chocolate', 'poured, never spread'], [4, 'l', 'Vanilla sponge', 'baked this morning'], [3, 'r', 'Raspberry cream', 'jam on top'], [0, 'r', 'Butter sponge', 'holds it all up']];
export default function Story() {
  const root = useRef<HTMLElement>(null), go = useRef<(i: number, d?: number) => void>(() => {}), [i, set] = useState(0), [auto, setAuto] = useState(true), s = SLIDES[i], c = cake(s.id)!;
  useEffect(() => { let end = () => {}, gone = false; import('@/scene/main').then((m) => { if (gone) return; const x = m.mount(root.current!, SLIDES, SLIDES.map((z) => cake(z.id)!.recipe), set); go.current = x.go; end = x.end; }).catch((e) => console.warn('3D is off here, the page works without it.', e)); return () => { gone = true; end(); }; }, []);
  useEffect(() => { if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setTimeout(() => { if (scrollY < innerHeight * .1 && !document.hidden && !document.querySelector('dialog[open]')) go.current(i + 1, 1); }, 6200); return () => clearTimeout(t); }, [i, auto]);
  const move = (n: number, d?: number) => { setAuto(false); go.current(n, d); };
  return (
    <section className="story" ref={root} style={{ '--ink': s.ink } as CSSProperties}>
      <h1 className="sr">Brioselle: layer cakes, birthday cakes and wedding cakes, baked to order</h1>
      <div className="hold"><div className="stage" aria-hidden="true"><div className="tags">{TAGS.map(([l, side, t, d]) => <div key={t} className={'tag ' + side} data-l={l}>{t}<small>{d}</small><i /></div>)}</div></div></div>
      <div className="sc s1"><div className="in">
        {SLIDES.map((z, n) => <div key={z.id} className="face" style={{ ...bg(z), visibility: n ? 'hidden' : undefined, zIndex: n ? 0 : 2 }}><p className="big" style={{ color: z.word }} aria-hidden="true"><span>{z.words[0]}</span><span>{z.words[1]}</span></p></div>)}
        <div className="wash" />
        <div className="hero-note" key={s.id}><h2>{c.name}</h2><p>{s.line}</p><div className="row"><Quick c={c} label={`Add to cart, ${usd(c.sizes.find((x) => x.id !== 'slice')!.price)}`} /><Link className="btn line" href={`/cake/${c.id}`}>See inside</Link></div></div>
        <div className="picker" role="group" aria-label="Choose a cake">
          <button type="button" className="arrow" onClick={() => move(i - 1, -1)} aria-label="Previous cake"><svg viewBox="0 0 24 24"><path d="M20 12H5m7-7-7 7 7 7" /></svg></button>
          <ul>{SLIDES.map((z, n) => <li key={z.id}><button type="button" aria-label={cake(z.id)!.name} aria-pressed={n === i} onClick={() => move(n)}><img src={`/img/${z.id}.webp`} alt="" width={120} height={120} /></button></li>)}</ul>
          <button type="button" className="arrow" onClick={() => move(i + 1, 1)} aria-label="Next cake"><svg viewBox="0 0 24 24"><path d="M4 12h15m-7-7 7 7-7 7" /></svg></button>
          <button type="button" className="arrow play" onClick={() => setAuto(!auto)} aria-label={auto ? 'Stop the slides' : 'Play the slides'}><svg viewBox="0 0 24 24"><path d={auto ? 'M9 6v12M15 6v12' : 'M8 5.500v13l10-6.500z'} /></svg></button>
        </div>
      </div></div>
      <div className="sc s2"><div className="in"><div className="say"><h2>Nothing<br />to hide.</h2><p>Every layer is baked on its own, then stacked by hand.</p></div></div></div>
      <div className="sc s3"><div className="in"><p className="word" aria-hidden="true">pour</p><div className="say"><h2>Poured<br />while warm.</h2><p>Dark chocolate and cream. It finds its own way down.</p></div></div></div>
      <div className="sc s4"><div className="in"><p className="word" aria-hidden="true">berry</p><div className="say"><h2>Crowned<br />by hand.</h2><p>Eight swirls, eight raspberries, one for every slice.</p></div></div></div>
      <div className="sc s5"><div className="in" /></div>
      <div className="over"><div className="in"><div className="pcard"><h2>{sig.name}</h2><p>{sig.blurb} From {usd(from(sig))}.</p><Buy c={sig} small /><Link className="link" href={`/cake/${sig.id}`}>All sizes, and a message on top</Link></div></div></div>
    </section>
  );
}
