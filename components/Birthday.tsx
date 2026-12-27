'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useState } from 'react';
import { cake, inCat, usd } from '@/lib/cakes';
import { PROMO } from '@/lib/shop';
import { main, Quick } from './Buy';
import { PartyScene } from './Scene';

const FLAGS = ['#ff5d8f', '#ffc233', '#4bb8e8', '#fff3e6', '#a77be0', '#ff7a3d'];
/** Bunting drawn along a hanging string. */
const Bunting = () => { const n = 22, at = (x: number) => 26 + 74 * Math.sin(Math.PI * ((x * 2) % 1)) ** .9; return <svg className="bunting" viewBox="0 0 1440 170" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d={'M' + Array.from({ length: 97 }, (_, i) => `${(i / 96 * 1440).toFixed(0)} ${at(i / 96).toFixed(1)}`).join('L')} fill="none" stroke="#ffe3d6" strokeWidth="2.500" />{Array.from({ length: n }, (_, i) => { const x = (i + .5) / n, y = at(x), r = Math.atan2(at(x + .01) - at(x - .01), 28.8) * 57.3; return <g key={i} transform={`translate(${(x * 1440).toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`}><path className="flag" style={{ animationDelay: `${-i * .37}s` }} d="M-20 0h40L0 52z" fill={FLAGS[i % 6]}/></g>; })}</svg>; };
export default function Birthday({ page = false }: { page?: boolean }) {
  const [out, setOut] = useState(false), [won, setWon] = useState(false), H = page ? 'h1' : 'h2';
  return (
    <section className="party" id="birthday">
      <Bunting />
      <div className="party-top">
        <PartyScene recipe={cake('confetti')!.recipe} out={out} onOut={() => setWon(true)} />
        <div className="party-say" aria-live="polite">
          {won ? <><H>Hooray!</H><p className="lead">Your wish is worth 10% off. Type <b className="code">{PROMO.code}</b> at the checkout.</p><div className="row"><Link className="btn" href={page ? '#cakes' : '/birthdays'}>Pick a birthday cake</Link><button type="button" className="btn line" onClick={() => { setOut(false); setWon(false); }}>Light them again</button></div></>
            : <><H>Make a wish.</H><p className="lead">Go on, blow out the candles. There is a present in it for you.</p><button type="button" className="btn gold" disabled={out} onClick={() => setOut(true)}>Blow out the candles</button></>}
        </div>
      </div>
      <ul className="party-row" id="cakes">{inCat('birthday').map((c) => <li key={c.id}><Link href={`/cake/${c.id}`} style={{ background: c.bg === '#D3193F' ? '#F6A9B8' : c.bg }}><img src={`/img/${c.id}.webp`} alt={c.name} width={500} height={500} loading="lazy" /></Link><div><h3><Link href={`/cake/${c.id}`}>{c.name}</Link></h3><p>{c.blurb}</p><footer><b>{usd(main(c).price)}</b><Quick c={c} /></footer></div></li>)}</ul>
    </section>
  );
}
