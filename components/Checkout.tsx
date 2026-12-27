'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usd } from '@/lib/cakes';
import { empty, useCart } from '@/lib/cart';
import { closed, day, info, keyOf, nice, notice, plus, sums, type Way } from '@/lib/order';
import { FEE, FREE, PROMO, SHOP, SLOTS } from '@/lib/shop';
import { LABEL, type PublicOrder, type Status } from '@/lib/types';
import { Row } from './Cart';
import { Field, useForm } from './Form';
import Pic from './Pic';
import { BoxScene, CakeScene } from './Scene';
import { useShop } from './Shop';
import type { Recipe } from '@/lib/cakes';

export default function Checkout() {
  const list = useCart(), router = useRouter(), { open } = useShop(), id = useRef(''), [ready, setReady] = useState(false), [way, setWay] = useState<Way>('delivery'), [date, setDate] = useState(''), [slot, setSlot] = useState('noon'), [promo, setPromo] = useState(''), [sent, setSent] = useState<typeof list | null>(null);
  const need = list.length ? notice(list) : 1, days = useMemo(() => { const out: string[] = []; for (let i = need; out.length < 10; i++) { const d = day(plus(i)); if (!closed(d)) out.push(d); } return out; }, [need]);
  const s = sums(list, way, promo), good = promo.trim().toUpperCase() === PROMO.code;
  const f = useForm<{ code: string }>('/api/orders', ({ code }) => { setSent(list); scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => { empty(); router.push('/order/' + code); }, 2100); });
  useEffect(() => setReady(true), []);
  useEffect(() => { if (!date || !days.length || date < days[0]) setDate(days[0]); }, [days, date]);
  useEffect(() => { id.current = crypto.randomUUID(); }, [list, way, date, slot, promo]); // a changed order is a new order
  if (!ready) return <main className="page" />;
  if (!list.length && !sent) return <main className="page lost"><img src="/img/x-box.webp" alt="" width={460} height={460} /><h1>An empty box.</h1><p className="lead">Put a cake in it and come back.</p><div className="row"><Link className="btn red" href="/cakes">See the cakes</Link><Link className="btn line" href="/design">Design one</Link></div></main>;
  const show = sent ?? list;
  return (
    <main className="check">
      <form className="check-form" noValidate onSubmit={(e) => { if (sent) { e.preventDefault(); return; } f.send(e, { items: list, way, date, slot, promo: good ? PROMO.code : promo.trim(), expected: sums(list, way, promo).total, requestId: id.current }); }}>
        <h1>Checkout</h1>
        <fieldset className="block"><legend>How should you get it?</legend><div className="ways">{([['delivery', 'Bring it to me', s.sub >= FREE ? 'Free on this order' : `${usd(FEE)}, free from ${usd(FREE)}`], ['pickup', 'I will collect it', SHOP.street]] as const).map(([k, t, d]) => <label key={k}><input type="radio" name="way" value={k} checked={way === k} onChange={() => setWay(k)} /><b>{t}</b><span>{d}</span></label>)}</div>{way === 'delivery' && <Field label="Address" autoComplete="street-address" maxLength={200} placeholder="Street, city and ZIP code" {...f.bind('address')} />}</fieldset>
        <fieldset className="block"><legend>Which day?</legend><p className="hint">Your order needs {need} {need === 1 ? 'day' : 'days'} of notice. We are closed on Mondays.</p><div className="days">{days.map((d) => { const x = new Date(d + 'T12:00:00'); return <label key={d}><input type="radio" name="day" checked={date === d} onChange={() => setDate(d)} /><span>{x.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>{x.getDate()}</b><span>{x.toLocaleDateString('en-US', { month: 'short' })}</span></label>; })}</div><label className="field later">Or a later day<input type="date" min={days[0]} max={day(plus(90))} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>{f.bind('date').error && <p className="warn">{f.bind('date').error}</p>}<div className="slots">{Object.entries(SLOTS).map(([k, t]) => <label key={k}><input type="radio" name="slot" checked={slot === k} onChange={() => setSlot(k)} />{t}</label>)}</div></fieldset>
        <fieldset className="block"><legend>Who is it for?</legend><div className="half"><Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} /><Field label="Phone" type="tel" autoComplete="tel" maxLength={30} {...f.bind('phone')} /></div><Field label="Note for the baker (optional)" maxLength={300} {...f.bind('note')} /></fieldset>
        <fieldset className="block"><legend>Payment</legend><p>By card or cash when you have the cake in your hands. Nothing is charged on this website.</p></fieldset>
        {f.error && <p className="warn" role="alert">{f.error}</p>}{!open && <p className="warn">The kitchen is full, so online orders are paused. Please call us.</p>}
        <button className="btn red wide-b" disabled={f.busy || !!sent || !open}>{sent ? 'Order sent' : f.busy ? 'Sending' : `Place order, ${usd(s.total)}`}</button><p className="hint">Demo shop: please use made-up details. Nothing is baked and no payment is taken.</p>
      </form>
      <aside className="check-side"><div className="check-art"><BoxScene list={show} sent={!!sent} /></div>
        {sent ? <h2 className="off">Off it goes.</h2> : <><ul>{list.map((l) => <Row key={keyOf(l)} l={l} />)}</ul><div className="promo"><Field label="Discount code" name="code" maxLength={20} autoComplete="off" placeholder="Did you make a wish?" value={promo} onChange={(e) => setPromo(e.target.value)} error={f.bind('promo').error} clear={f.bind('promo').clear} />{good && <p role="status">10% off. Good wish.</p>}</div>
          <dl className="sum"><div><dt>Cakes</dt><dd>{usd(s.sub)}</dd></div>{s.off > 0 && <div><dt>Birthday wish</dt><dd>&minus;{usd(s.off)}</dd></div>}<div><dt>{way === 'delivery' ? 'Delivery' : 'Pickup'}</dt><dd>{s.fee ? usd(s.fee) : 'Free'}</dd></div><div className="tot"><dt>Total</dt><dd>{usd(s.total)}</dd></div></dl></>}</aside>
    </main>
  );
}
const WAY: Status[] = ['placed', 'baking', 'decorating', 'ready', 'done'];
/** What the cake looks like at each step: bare sponge, then frosted, then finished. */
const soFar = (r: Recipe, step: number): Recipe => (step >= 3 || ['cup', 'loaf', 'bundt', 'cheese'].includes(r.body) ? r : step === 2 ? { ...r, top: [], drip: undefined, beads: undefined, text: undefined } : { ...r, body: 'naked', lay: 3, top: [], drip: undefined, cap: undefined, beads: undefined, pearls: undefined, text: undefined });
export function OrderStatus({ first }: { first: PublicOrder }) {
  const [o, setO] = useState(first), step = WAY.indexOf(o.status), over = o.status === 'cancelled' || o.status === 'done', cakes = o.items.filter((l) => !info(l).extra), r = cakes[0] && info(cakes[0]).recipe;
  useEffect(() => { if (over) return; const look = async () => { if (document.hidden) return; try { const x = await fetch('/api/orders/' + o.code); if (x.ok) setO(await x.json()); } catch { /* try again next time */ } }, t = setInterval(look, 5000); document.addEventListener('visibilitychange', look); return () => { clearInterval(t); document.removeEventListener('visibilitychange', look); }; }, [o.code, over]);
  return (
    <main className="status">
      <div className="status-art" style={o.status === 'cancelled' ? { opacity: .4, filter: 'grayscale(.7)' } : undefined}>{!r ? null : o.status === 'cancelled' ? <CakeScene recipe={r} /> : step >= 3 ? <BoxScene key="box" list={cakes} fresh={keyOf(cakes.at(-1)!)} /> : <CakeScene recipe={soFar(r, step)} />}</div>
      <div><h1>{o.status === 'placed' ? 'We have your order.' : LABEL(o.status, o.way) + '.'}</h1><p className="lead">{o.status === 'cancelled' ? 'This order was cancelled. Nothing was charged.' : o.status === 'done' ? 'Enjoy it. The corner piece is yours.' : `${nice(o.date)}, ${SLOTS[o.slot]}, ${o.way === 'delivery' ? 'brought to your door.' : 'at ' + SHOP.street + '.'}`}</p>
        <div className="form"><p className="code">{o.code}</p><p className="hint">Keep this code. It opens this page again.</p>{o.status !== 'cancelled' && <ol className="way">{WAY.map((x, i) => <li key={x} data-on={i <= step} aria-current={i === step ? 'step' : undefined}>{LABEL(x, o.way)}</li>)}</ol>}<ul className="items">{o.items.map((l) => { const x = info(l); return <li key={keyOf(l)}><Pic l={l} w={80} /><span><b>{l.qty} × {x.name}</b>{x.size}{l.msg && `, says “${l.msg}”`}</span><strong>{usd(x.price * l.qty)}</strong></li>; })}</ul><dl className="sum">{o.off > 0 && <div><dt>Birthday wish</dt><dd>&minus;{usd(o.off)}</dd></div>}<div><dt>{o.way === 'delivery' ? 'Delivery' : 'Pickup'}</dt><dd>{o.fee ? usd(o.fee) : 'Free'}</dd></div><div className="tot"><dt>To pay when you get it</dt><dd>{usd(o.total)}</dd></div></dl><div className="row"><Link className="btn red" href="/cakes">Order more</Link><Link className="btn line" href="/contact">Call the bakery</Link></div></div></div>
    </main>
  );
}
export function Find() {
  const router = useRouter(), [bad, setBad] = useState('');
  return <form className="form" noValidate onSubmit={async (e) => { e.preventDefault(); const c = String(new FormData(e.currentTarget).get('code')).trim(); if (!c) { setBad('Type the code from your order.'); return; } try { const r = await fetch('/api/orders/' + encodeURIComponent(c)), j = await r.json(); if (r.ok) router.push('/order/' + j.code); else setBad(j.error); } catch { setBad('No connection. Please try again.'); } }}><Field label="Order code" name="code" autoComplete="off" maxLength={24} placeholder="BRI-7K2MQ-4XW9C" error={bad} clear={() => setBad('')} /><button className="btn red">Find it</button></form>;
}
