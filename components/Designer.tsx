'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usd } from '@/lib/cakes';
import { add } from '@/lib/cart';
import { design, designPrice, designText, IDEAS, PARTS, recipeOf, SIZES, START, type Design, type Part, type Pick } from '@/lib/design';
import { MSG } from '@/lib/order';
import { CakeScene } from './Scene';
import { useShop } from './Shop';

const KEY = 'brioselle-design', keep = (d: Design) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private window */ } };
const same = (a: Design, b: Design) => JSON.stringify(a) === JSON.stringify(b);
function Swatches({ part, d, set }: { part: Part; d: Design; set: (d: Design) => void }) {
  const p = PARTS[part], list = p.list as readonly Pick[], colors = part !== 'finish' && part !== 'top';
  return <fieldset className={colors ? 'sw' : 'sw text'}><legend>{p.name} <span>{list.find((x) => x.id === d[part])!.name}</span></legend>{list.map((x) => <label key={x.id} title={x.name}><input type="radio" name={part} checked={d[part] === x.id} onChange={() => set({ ...d, [part]: x.id })} /><i style={x.color ? { background: x.color } : undefined}>{!colors && x.name}</i><span className="sr">{x.name}</span>{!!x.add && !colors && <small>+{usd(x.add)}</small>}</label>)}</fieldset>;
}
const wash = (d: Design) => ({ cream: '#EAD9F4', blush: '#FBD3DB', berry: '#F9C4CF', lilac: '#E3D6F6', sky: '#CBE8F5', sage: '#DCEBD0', butter: '#FFEDB5', cocoa: '#EACBAE' })[d.frost];

/** The full page where people design a cake. */
export default function Designer() {
  const [d, set0] = useState<Design>(START), [msg, setMsg] = useState(''), { open } = useShop(), set = (x: Design) => { set0(x); keep(x); };
  useEffect(() => { try { const x = design(JSON.parse(localStorage.getItem(KEY) ?? 'null')); if (x) set0(x); } catch { /* start fresh */ } }, []);
  const recipe = useMemo(() => recipeOf(d, msg.trim()), [d, msg]);
  return (
    <main className="design" style={{ background: `radial-gradient(circle at 30% 45%, #fffb, transparent 55%), ${wash(d)}` }}>
      <div className="design-art"><CakeScene recipe={recipe} face={!!msg.trim()} /><div className="ideas" role="group" aria-label="Start from an idea">{IDEAS.map((x) => <button type="button" key={x.name} aria-pressed={same(x.d, d)} onClick={() => set(x.d)}>{x.name}</button>)}</div></div>
      <div className="design-form">
        <h1>Design a cake</h1>
        <fieldset className="pick two2"><legend>Size</legend>{SIZES.map((s) => <label key={s.id}><input type="radio" name="size" checked={d.size === s.id} onChange={() => set({ ...d, size: s.id })} /><span>{s.name}<small>serves {s.serves}</small></span><b>{usd(s.price)}</b></label>)}</fieldset>
        {(['sponge', 'fill', 'finish', 'frost', 'drip', 'top'] as Part[]).map((p) => <Swatches key={p} part={p} d={d} set={set} />)}
        <label className="field">Write on it <span className="free">Free, {MSG - msg.length} letters left</span><input value={msg} maxLength={MSG} placeholder="Happy birthday, Sam" onChange={(e) => setMsg(e.target.value)} /></label>
        <p className="hint">{designText(d)}. We need three days to make it.</p>
        <div className="design-pay"><strong>{usd(designPrice(d))}</strong><button type="button" className="btn red" disabled={!open} onClick={() => add({ id: 'custom', size: d.size, qty: 1, msg: msg.trim() || undefined, design: d })}>{open ? 'Add to cart' : 'Orders are paused'}</button></div>
      </div>
    </main>
  );
}
/** The smaller version on the home page. */
export function DesignTeaser() {
  const [d, set] = useState<Design>(START);
  return (
    <section className="tease" style={{ background: `radial-gradient(circle at 68% 50%, #fffb, transparent 55%), ${wash(d)}` }}>
      <div className="tease-text"><h2>Dream it up.<br />We bake it.</h2><p className="lead">Pick a look, change the colors and see your cake before we make it.</p>
        <div className="ideas" role="group" aria-label="Start from an idea">{IDEAS.map((x) => <button type="button" key={x.name} aria-pressed={same(x.d, d)} onClick={() => set(x.d)}>{x.name}</button>)}</div>
        <Swatches part="frost" d={d} set={set} /><Swatches part="top" d={d} set={set} />
        <div className="row"><Link className="btn red" href="/design" onClick={() => keep(d)}>Finish this cake</Link><p className="price">{usd(designPrice(d))}</p></div></div>
      <div className="tease-art"><CakeScene recipe={recipeOf(d)} /></div>
    </section>
  );
}
