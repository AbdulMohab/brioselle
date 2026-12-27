'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { usd, type Cake } from '@/lib/cakes';
import { add } from '@/lib/cart';
import { canWrite, MSG } from '@/lib/order';
import { useShop } from './Shop';

export const main = (c: Cake) => c.sizes.find((s) => s.id !== 'slice')!;
/** Adds the usual size with one press. */
export function Quick({ c, label = 'Add to cart', className = 'btn' }: { c: Cake; label?: string; className?: string }) {
  const { open, off } = useShop(), gone = off.includes(c.id);
  return <button type="button" className={className} disabled={!open || gone} onClick={() => add({ id: c.id, size: main(c).id, qty: 1 })} aria-label={gone ? `${c.name} is sold out` : `Add ${c.name}, ${main(c).name}, to the cart`}>{gone ? 'Sold out' : label}</button>;
}
export function Card({ c }: { c: Cake }) {
  const cut = c.sizes.some((s) => s.id === 'slice');
  return <article className="card3" style={{ '--bg': c.bg } as CSSProperties}><Link href={`/cake/${c.id}`} data-cut={cut}><img src={`/img/${c.id}.webp`} alt={c.name} width={700} height={700} loading="lazy" />{cut && <img src={`/img/${c.id}-cut.webp`} alt="" width={700} height={700} loading="lazy" />}{c.tag && <em>{c.tag}</em>}</Link><div><h3><Link href={`/cake/${c.id}`}>{c.name}</Link></h3><p>{c.blurb}</p></div><footer><b>{usd(main(c).price)}<small>{main(c).name}</small></b><Quick c={c} /></footer></article>;
}
/** Sizes, message and quantity. Used on the home page card and on every cake page. */
export function Buy({ c, onMsg, small = false }: { c: Cake; onMsg?: (s: string) => void; small?: boolean }) {
  const { open, off } = useShop(), gone = off.includes(c.id), list = small ? c.sizes.slice(0, 2) : c.sizes, [size, setSize] = useState(small ? list[1].id : main(c).id), [qty, setQty] = useState(1), [msg, setMsg] = useState(''), s = c.sizes.find((x) => x.id === size)!, write = !small && canWrite(c.recipe) && size !== 'slice';
  return (
    <div className="buy">
      <fieldset className="pick"><legend className="sr">Size</legend>{list.map((x) => <label key={x.id}><input type="radio" name={'size-' + c.id} checked={size === x.id} onChange={() => setSize(x.id)} /><span>{x.name}{x.serves !== '1' && !x.name.startsWith('Serves') && <small>serves {x.serves}</small>}</span><b>{usd(x.price)}</b></label>)}</fieldset>
      {write && <label className="field">Write on it <span className="free">Free, {MSG - msg.length} letters left</span><input value={msg} maxLength={MSG} placeholder="Happy birthday, Sam" onChange={(e) => { setMsg(e.target.value); onMsg?.(e.target.value); }} /></label>}
      <div className="buy-row"><div className="step"><button type="button" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty < 2} aria-label="One less">&minus;</button><output aria-label="How many">{qty}</output><button type="button" onClick={() => setQty(Math.min(12, qty + 1))} disabled={qty > 11} aria-label="One more">+</button></div>
        <button type="button" className="btn red" disabled={!open || gone} onClick={() => add({ id: c.id, size, qty, msg: write && msg.trim() ? msg.trim() : undefined })}>{gone ? 'Sold out' : !open ? 'Orders are paused' : <>Add to cart <em>{usd(s.price * qty)}</em></>}</button></div>
    </div>
  );
}
