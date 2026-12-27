'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CATS, inCat } from '@/lib/cakes';
import { CO, SHOP } from '@/lib/shop';
import Cart, { CartButton } from './Cart';
import { Field, useForm } from './Form';
import Logo from './Logo';
import ShopState from './Shop';

const NAV = [['/menu', 'Menu'], ['/cakes', 'Order online'], ['/birthdays', 'Birthdays'], ['/weddings', 'Weddings'], ['/design', 'Design a cake']];
function News() {
  const [ok, set] = useState(false), f = useForm('/api/messages', () => set(true));
  return ok ? <p role="status">Thank you. This is a demo, so nothing will be sent.</p> : <form className="news" noValidate onSubmit={(e) => f.send(e, { kind: 'news' })}><Field label="New cakes, once a month" type="email" placeholder="Your email" autoComplete="email" maxLength={120} {...f.bind('email')} /><button className="btn" disabled={f.busy}>Sign up</button>{f.error && !f.bind('email').error && <p role="alert">{f.error}</p>}</form>;
}
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), nav = useRef<HTMLDialogElement>(null), [drop, setDrop] = useState(false), [solid, setSolid] = useState(false);
  useEffect(() => { nav.current?.close(); setDrop(false); }, [path]);
  useEffect(() => { let y = scrollY; const f = () => { if (Math.abs(scrollY - y) > 6) { setSolid(scrollY > y && scrollY > 500); y = scrollY; } }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return (
    <ShopState>
      <a className="skip" href="#content">Skip to content</a>
      <header className="head" data-away={solid && !drop}>
        <Link className="chip brand" href="/" aria-label="Brioselle, home"><Logo /></Link>
        <div className="navbox" onMouseLeave={() => setDrop(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setDrop(false); }}>
          <nav className="chip" aria-label="Main">{NAV.map(([h, t]) => <span key={h} onMouseEnter={() => setDrop(h === '/cakes')}><Link href={h} aria-current={path.startsWith(h) || (h === '/cakes' && path.startsWith('/cake/')) ? 'page' : undefined}>{t}</Link>{h === '/cakes' && <button type="button" aria-expanded={drop} aria-label="Show all cake types" onClick={() => setDrop(!drop)}><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg></button>}</span>)}</nav>
          <div className="mega" data-on={drop} inert={!drop}><ul>{CATS.map((c) => <li key={c.id}><Link href={`/cakes?for=${c.id}`} style={{ background: c.bg }}><img src={`/img/${inCat(c.id)[0].id}.webp`} alt="" width={300} height={300} loading="lazy" /><b>{c.short}</b></Link></li>)}<li><Link href="/design" style={{ background: '#E4D8F6' }}><img src="/img/custom.webp" alt="" width={300} height={300} loading="lazy" /><b>Your own</b></Link></li></ul></div>
        </div>
        <div className="tools"><CartButton /><button type="button" className="chip burger" onClick={() => nav.current?.showModal()} aria-label="Open the menu"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" /></svg></button></div>
      </header>
      <dialog ref={nav} className="sheet" aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) nav.current?.close(); }}>
        <div><Logo /><button type="button" className="btn line" onClick={() => nav.current?.close()}>Close</button></div>
        <nav>{[['/', 'Home'], ...NAV, ['/delivery', 'Delivery'], ['/about', 'Our bakery'], ['/track', 'Find my order'], ['/contact', 'Contact']].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </dialog>
      <Cart />
      <div id="content">{children}</div>
      <footer className="foot">
        <svg className="drips" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h1440v46c-26 0-30 62-58 62s-26-58-54-58-24 34-50 34-28-30-56-30-26 104-60 104-30-98-60-98-28 44-56 44-28-50-56-50-24 72-54 72-28-66-56-66-26 28-52 28-28-34-56-34-26 118-62 118-32-112-62-112-26 50-54 50-28-44-56-44-26 86-58 86-30-80-58-80-24 30-50 30-28-36-54-36-26 66-56 66-28-60-54-60-26 96-60 96-30-90-58-90-26 40-52 40-24-46-48-46S26 62 0 62z" /></svg>
        <div className="foot-top"><Link href="/" aria-label="Brioselle, home"><Logo /></Link><News /></div>
        <div className="cols">
          <nav aria-label="Cakes"><h3>Cakes</h3>{CATS.map((c) => <Link key={c.id} href={`/cakes?for=${c.id}`}>{c.name}</Link>)}</nav>
          <nav aria-label="Ordering"><h3>Ordering</h3><Link href="/menu">The menu book</Link><Link href="/design">Design a cake</Link><Link href="/delivery">Delivery and pickup</Link><Link href="/track">Find my order</Link><Link href="/faq">Questions</Link></nav>
          <nav aria-label="Brioselle"><h3>Brioselle</h3><Link href="/about">Our bakery</Link><Link href="/birthdays">Birthdays</Link><Link href="/weddings">Weddings</Link><Link href="/contact">Contact</Link></nav>
          <div><h3>Come by</h3><p>{SHOP.street}</p><dl>{SHOP.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl><p><a href={`tel:${CO.tel}`}>{CO.phone}</a><br /><a href={`mailto:${CO.email}`}>{CO.email}</a></p></div>
        </div>
        <p className="legal"><span>Brioselle is an example brand. The bakery, prices and address are made up.</span><span><Link href="/privacy">Privacy</Link> <Link href="/terms">Terms</Link> Designed and built by <a href="https://progriso.com">Progriso</a>.</span></p>
      </footer>
    </ShopState>
  );
}
