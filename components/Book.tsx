'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cat, from, inCat, usd, type CatId } from '@/lib/cakes';
import { Quick } from './Buy';
import Logo from './Logo';
import { clamp, ease, seg, useScreens } from './useScreens';

// The menu as a real book. Scrolling opens the cover, turns the pages and closes it again.
// A resting page is plain flat HTML, so its text stays sharp and its buttons work. Only the
// page that is turning is drawn as a chain of narrow strips, which lets the paper bend.
type Leaf = { front: ReactNode; back: ReactNode; stiff?: boolean };
const DRIFT = [[-6, 14], [-7, -9], [-9, 22], [-3, 12], [-7, 16], [-12, -14], [-14, 11], [-15, 15]]; // how far each berry floats and turns
const START = .45, STRIPS = 8, TAIL = 1.55, STEP = .8;

function Page({ id }: { id: CatId }) {
  const k = cat(id);
  return <div className="paper dishes"><h3>{k.name}</h3><p className="sub">{k.line}</p><ul data-n={inCat(id).length}>{inCat(id).map((c) => <li key={c.id}><Link href={`/cake/${c.id}`} style={{ background: c.bg }}><img src={`/img/${c.id}.webp`} width={160} height={160} alt="" loading="lazy" /></Link><div><strong><Link href={`/cake/${c.id}`}>{c.name}</Link></strong><span>{c.blurb}</span></div><b>{usd(from(c.sizes.length > 1 && c.sizes[0].id === 'slice' ? { ...c, sizes: c.sizes.slice(1) } : c))}</b><Quick c={c} label="+" className="plus" /></li>)}</ul></div>;
}
/** A full picture page. The cake stands up from the paper when the page opens. */
const Photo = ({ id, bg, children }: { id: string; bg: string; children: ReactNode }) => <div className="paper full" style={{ background: `radial-gradient(circle at 50% 42%, #fff8, transparent 60%), ${bg}` }}><p>{children}</p><img src={`/img/${id}.webp`} alt="" loading="lazy" /></div>;
const Front = <div className="cover"><Logo /><p>The cake book</p></div>, Back = <div className="cover back"><Logo /><p>Save room for more.</p></div>, Blank = <div className="paper" />;
const Own = <div className="paper own"><h3>Or make it up.</h3><p>Choose the sponge, the color and what goes on top.</p><img src="/img/custom.webp" alt="" loading="lazy" /><Link className="btn red" href="/design">Design a cake</Link></div>;
const TURNS = [6, 9]; // page turns on a wide and on a narrow screen

export default function Book({ page = false }: { page?: boolean }) {
  const host = useRef<HTMLElement>(null), book = useRef<HTMLDivElement>(null), [narrow, setNarrow] = useState(false), [at, setAt] = useState(0);
  useEffect(() => { const q = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'), f = () => setNarrow(q.matches); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  const p = (id: CatId) => <Page id={id} />;
  const leaves: Leaf[] = narrow
    ? [{ front: Front, back: Blank, stiff: true }, ...[p('layer'), p('chocolate'), p('cheesecake'), p('birthday'), p('wedding'), p('cupcake'), p('bundt'), Own].map((front) => ({ front, back: Blank })), { front: Back, back: Blank, stiff: true }]
    : [{ front: Front, back: <Photo id="red-velvet" bg="#F3A9B4">Start with a tall one.</Photo>, stiff: true }, { front: p('layer'), back: p('chocolate') }, { front: p('cheesecake'), back: <Photo id="confetti" bg="#8FD0E6">Somebody is one year older.</Photo> }, { front: p('birthday'), back: p('wedding') }, { front: p('cupcake'), back: p('bundt') }, { front: Own, back: Back, stiff: true }];
  const turns = TURNS[+narrow];
  const chapters: [string, number][] = narrow ? [['Layer', 1], ['Chocolate', 2], ['Cheesecake', 3], ['Birthday', 4], ['Wedding', 5], ['Cupcakes', 6], ['Bundts', 7], ['Your own', 8]] : [['Layer', 1], ['Chocolate', 2], ['Birthday', 3], ['Wedding and cupcakes', 4], ['Bundts', 5]];

  useScreens(host, (s) => {
    const b = book.current; if (!b) return;
    const p = clamp((s - START) / STEP, 0, turns), T = leaves.map((_, i) => ease(clamp((p - i - .16) / .68)));
    if (narrow) T[turns] = 0;
    const open = T[0] * (1 - (narrow ? T[turns - 1] : T[turns - 1])), shift = narrow ? -.5 : -.5 * (1 - T[0]) + .5 * T[turns - 1], rise = 1 - seg(s, -.75, .1);
    const lie = 1 - open;
    b.style.transform = `translate(calc(var(--W) * ${shift.toFixed(4)}), ${(rise * 46).toFixed(2)}vh) rotateX(${(lie * 34).toFixed(2)}deg) rotateZ(${(lie * (T[0] > .5 ? 7 : -9)).toFixed(2)}deg) scale(${(1 - lie * .1).toFixed(3)})`;
    // Only the moving parts are touched. A shared CSS variable here would restyle every page on every step.
    const [sides, bits, , chips, skip] = b.parentElement!.children as unknown as HTMLElement[];
    [...sides.children].forEach((el, i) => { (el as HTMLElement).style.transform = `translateX(${((i ? 46 : -46) * open).toFixed(2)}vw)`; (el as HTMLElement).style.opacity = clamp(1 - open * 1.4).toFixed(3); });
    [...bits.children].forEach((el, i) => { const [d, turn] = DRIFT[i]; (el as HTMLElement).style.transform = `translate3d(0,${(s * d).toFixed(2)}vh,0) rotate(${(s * turn).toFixed(2)}deg)`; });
    chips.style.opacity = clamp(open * 2 - 1).toFixed(3); chips.style.visibility = open < .5 ? 'hidden' : ''; if (skip) { skip.style.opacity = clamp(1 - open * 3).toFixed(3); skip.style.visibility = open > .33 ? 'hidden' : ''; }
    [...b.children].forEach((node, i) => {
      const el = node as HTMLElement, t = T[i], [front, back, bend] = el.children as unknown as HTMLElement[], moving = t > 0 && t < 1;
      el.style.zIndex = String(moving ? 60 : t ? 20 + i : 40 - i);
      front.hidden = t > 0; back.hidden = t < 1; bend.hidden = !moving;
      // pages deep inside a pile are covered, so they are not drawn
      front.style.visibility = i > Math.floor(p) + 2 ? 'hidden' : ''; back.style.visibility = i < Math.floor(p) - 2 ? 'hidden' : ''; if (narrow) back.style.opacity = p > turns - 1 ? open.toFixed(2) : '1';
      front.inert = i > 0 && T[i - 1] < 1; back.inert = i < turns - 1 && T[i + 1] > 0; // covered pages cannot be clicked or tabbed to
      if (!moving) return;
      let strip = bend.firstElementChild as HTMLElement | null, k = 0, before = 0, was = 0; const n = leaves[i].stiff ? 1 : STRIPS;
      while (strip) { // the free edge leads and the spine follows
        const a = n === 1 ? 180 * t : 180 * ease(clamp(t * 1.42 - .42 * (1 - k / (n - 1)))), rad = a * Math.PI / 180;
        strip.style.transform = `rotateY(${(before - a).toFixed(2)}deg)`; const now = .36 * Math.sin(rad); for (let q = 0; q < 2; q++) (strip.children[q].lastElementChild as HTMLElement).style.background = `linear-gradient(${q ? 270 : 90}deg,rgba(42,10,2,${(k ? was : now).toFixed(3)}),rgba(42,10,2,${now.toFixed(3)}))`; was = now; before = a; k++;
        strip = strip.children[2] as HTMLElement | null;
      }
    });
    setAt(Math.round(p));
  });

  const strips = (l: Leaf, k = 0): ReactNode => { const n = l.stiff ? 1 : STRIPS; return k < n ? (
    <div className="strip" style={{ '--n': n, left: k ? 'calc(var(--W) / var(--n))' : 0 } as CSSProperties}>
      <div className="side"><div style={{ left: `calc(var(--W) / var(--n) * ${-k})` }}>{l.front}</div><i /></div>
      <div className="side rear"><div style={{ left: `calc(var(--W) / var(--n) * ${k + 1 - n})` }}>{l.back}</div><i /></div>
      {strips(l, k + 1)}
    </div>) : null; };
  const go = (p: number) => { const el = host.current!; scrollTo({ top: el.getBoundingClientRect().top + scrollY + (START + STEP * p) * innerHeight, behavior: 'smooth' }); };

  const Title = page ? 'h1' : 'h2';
  return (
    <section className="book-sc" data-page={page} id="book" ref={host} style={{ '--wide': START + STEP * TURNS[0] + TAIL, '--thin': START + STEP * TURNS[1] + TAIL } as CSSProperties} aria-label="Menu book">
      <div className="book-pin">
        <Title className="sides" data-end={at >= turns - 1}><span><i>{page ? 'The cake' : 'Open the'}</i><i aria-hidden="true">Now pick</i></span> <span><i>{page ? 'book.' : 'menu.'}</i><i aria-hidden="true">one.</i></span></Title>
        <div className="bits" aria-hidden="true">{['rasp', 'mint', 'blue', 'lemon', 'cherry', 'macaron', 'fig', 'rasp'].map((n, i) => <img key={i} src={`/img/bit-${n}.webp`} alt="" loading="lazy" />)}</div>
        <div className="book" ref={book}>
          {leaves.map((l, i) => (
            <div className="leaf" key={`${narrow}${i}`} style={{ zIndex: 40 - i }}>
              <div className="face2">{l.front}</div><div className="face2 left" hidden>{l.back}</div>
              <div className="bend" hidden inert aria-hidden="true">{strips(l)}</div>
            </div>))}
        </div>
        <nav className="chapters" aria-label="Menu pages">{chapters.map(([t, n], i) => <button type="button" key={t} aria-current={at >= n && at < (chapters[i + 1]?.[1] ?? turns) ? 'true' : undefined} onClick={() => go(n)}>{t}</button>)}<Link href={page ? '#all' : '/cakes'}>Every cake</Link></nav>
        {page && <a className="btn skip-book" href="#all">Go straight to every cake</a>}
      </div>
    </section>
  );
}
