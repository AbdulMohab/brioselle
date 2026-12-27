'use client';
import Link from 'next/link';
import { useState } from 'react';
import { cat, inCat, type Cake } from '@/lib/cakes';
import { canWrite } from '@/lib/order';
import { Buy, Card } from './Buy';
import { CakeScene } from './Scene';

export default function Product({ c }: { c: Cake }) {
  const slice = c.sizes.some((s) => s.id === 'slice'), [cut, setCut] = useState(false), [msg, setMsg] = useState(''), text = canWrite(c.recipe) && msg.trim() ? msg.trim() : undefined;
  return (
    <main>
      <section className="product" style={{ background: `radial-gradient(circle at 30% 45%, #fffa, transparent 55%), ${c.bg === '#D3193F' ? '#F6A9B8' : c.bg}` }}>
        <div className="product-art"><CakeScene recipe={text ? { ...c.recipe, text, dark: ['midnight', 'black-forest', 'red-velvet'].includes(c.id) } : c.recipe} cut={cut} face={!!text && !cut} />{slice && <div className="seg" role="group" aria-label="View"><button type="button" aria-pressed={!cut} onClick={() => setCut(false)}>Whole</button><button type="button" aria-pressed={cut} onClick={() => setCut(true)}>Cut it</button></div>}</div>
        <div className="product-info">
          <p className="crumb"><Link href="/cakes">Cakes</Link> / <Link href={`/cakes?for=${c.cat}`}>{cat(c.cat).name}</Link></p>
          <h1>{c.name}</h1><p className="lead">{c.blurb}</p>
          <Buy c={c} onMsg={setMsg} />
          <div className="faq"><details open name="p"><summary>What is inside</summary><p>{c.inside}</p></details><details name="p"><summary>Allergens</summary><p>Contains {c.contains.toLowerCase()}. Made in a kitchen that uses nuts.</p></details><details name="p"><summary>When you can have it</summary><p>We need {c.days} {c.days === 1 ? 'day' : 'days'} of notice. {c.cat === 'wedding' ? 'We bring wedding cakes ourselves and build them at the venue.' : 'Collect it from us, or have it brought over in a cold van.'}</p></details></div>
        </div>
      </section>
      <section className="all"><h2>More {cat(c.cat).name.toLowerCase()}</h2><div className="grid3">{inCat(c.cat).filter((x) => x.id !== c.id).slice(0, 4).map((x) => <Card key={x.id} c={x} />)}</div></section>
    </main>
  );
}
