'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usd } from '@/lib/cakes';
import { add, openCart, setQty, useCart } from '@/lib/cart';
import { count, EXTRAS, info, keyOf, MAX, sums, type Line } from '@/lib/order';
import { FREE } from '@/lib/shop';
import Pic from './Pic';
import { BoxScene } from './Scene';

export const Icon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.500l2.400 11h10.200L20.500 7H6.300" /><circle cx="9.500" cy="19.500" r="1.300" /><circle cx="17" cy="19.500" r="1.300" /></svg>;
export function CartButton() { const n = count(useCart()); return <button type="button" className="chip cart-b" onClick={() => openCart()} aria-label={`Your cart, ${n} ${n === 1 ? 'item' : 'items'}`}><Icon /><span>Cart</span><b key={n}>{n}</b></button>; }

export function Row({ l }: { l: Line }) {
  const x = info(l), k = keyOf(l);
  return <li className="cl"><Pic l={l} w={140} /><div><b>{x.name}</b><p>{x.size || x.about}{l.design && <><br />{x.about}</>}{l.msg && <><br />Says “{l.msg}”</>}</p><div className="step"><button type="button" onClick={() => setQty(k, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${x.name}` : `One less ${x.name}`}>&minus;</button><output>{l.qty}</output><button type="button" onClick={() => setQty(k, l.qty + 1)} disabled={l.qty >= MAX} aria-label={`One more ${x.name}`}>+</button></div></div><strong>{usd(x.price * l.qty)}</strong></li>;
}
export function Extras({ list }: { list: Line[] }) {
  const left = EXTRAS.filter((e) => !list.some((l) => l.id === e.id)); if (!left.length) return null;
  return <div className="extras"><h3>Anything with it?</h3><ul>{left.map((e) => <li key={e.id}><button type="button" onClick={() => add({ id: e.id, size: '', qty: 1 }, false)}><img src={`/img/${e.id}.webp`} alt="" width={90} height={90} loading="lazy" /><span><b>{e.name}</b>{usd(e.price)}</span><i aria-hidden="true">+</i></button></li>)}</ul></div>;
}
/** The cart opens from the right. The newest cake goes into its box while you watch. */
export default function Cart() {
  const box = useRef<HTMLDialogElement>(null), list = useCart(), [open, setOpen] = useState(false), [fresh, setFresh] = useState(''), path = usePathname(), n = count(list), { sub } = sums(list, 'pickup'), left = FREE - sub, cakes = list.some((l) => !info(l).extra);
  useEffect(() => { const f = (e: Event) => { setFresh((e as CustomEvent<string>).detail || ''); setOpen(true); if (!box.current?.open) box.current?.showModal(); }; addEventListener('open-cart', f); return () => removeEventListener('open-cart', f); }, []);
  useEffect(() => { box.current?.close(); }, [path]);
  const shut = () => { box.current?.classList.add('bye'); setTimeout(() => { box.current?.classList.remove('bye'); box.current?.close(); }, 260); };
  return (
    <dialog ref={box} className="cart" aria-label="Your cart" onClose={() => { setOpen(false); setFresh(''); }} onCancel={(e) => { e.preventDefault(); shut(); }} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      {open && <div className="cart-in">
        <div className="cart-art" data-empty={!cakes}>{cakes ? <BoxScene list={list} fresh={fresh} /> : <img src="/img/x-box.webp" alt="" width={700} height={700} />}</div>
        <div className="cart-list">
          <header><h2>{n ? 'Your cart' : 'Nothing boxed yet.'}</h2><button type="button" className="x" onClick={shut} aria-label="Close the cart"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
          {n ? <><div className="cart-scroll"><ul>{list.map((l) => <Row key={keyOf(l)} l={l} />)}</ul><Extras list={list} /></div>
            <footer><div className="van"><p>{left > 0 ? <>Add <b>{usd(left)}</b> more and delivery is free.</> : 'Delivery is free on this order.'}</p><i><i style={{ width: `${Math.min(100, sub / FREE * 100)}%` }} /></i></div><p className="tot"><span>Subtotal</span><strong>{usd(sub)}</strong></p><Link className="btn red" href="/checkout">Checkout</Link><button type="button" className="link" onClick={shut}>Keep shopping</button></footer></>
            : <div className="cart-none"><p>Pick a cake and watch it get packed.</p><Link className="btn red" href="/cakes">See the cakes</Link></div>}
        </div>
      </div>}
    </dialog>
  );
}
