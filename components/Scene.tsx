'use client';
import { useEffect, useRef, type RefObject } from 'react';
import type { Recipe } from '@/lib/cakes';
import { info, keyOf, type Line } from '@/lib/order';

/** Runs `start` once the element is close to the screen, and its clean-up when the page goes. */
export function useNear(host: RefObject<HTMLElement | null>, start: (el: HTMLElement) => Promise<() => void>) {
  const run = useRef(start); run.current = start;
  useEffect(() => {
    const el = host.current!; let end = () => {}, gone = false;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); run.current(el).then((f) => { if (gone) f(); else end = f; }).catch((e) => { console.warn('3D is off here, the page works without it.', e); }); }, { rootMargin: '500px' });
    io.observe(el); return () => { gone = true; io.disconnect(); end(); };
  }, [host]);
}
export function CakeScene({ recipe, cut = false, face = false }: { recipe: Recipe; cut?: boolean; face?: boolean }) {
  const host = useRef<HTMLDivElement>(null), state = useRef({ recipe, cut, face }); Object.assign(state.current, { recipe, cut, face });
  useNear(host, async (el) => (await import('@/scene/small')).mountCake(el, state.current)); return <div className="scene grab" ref={host} aria-hidden="true" />;
}
export function CounterScene({ recipes, i, id }: { recipes: Recipe[]; i: number; id: string }) {
  const host = useRef<HTMLDivElement>(null), state = useRef({ recipes, i, id }); Object.assign(state.current, { recipes, i, id });
  useNear(host, async (el) => (await import('@/scene/small')).mountCounter(el, state.current)); return <div className="scene" ref={host} aria-hidden="true" />;
}
/** The boxes always follow the cart. `fresh` packs the last one in front of the visitor. */
export function BoxScene({ list, sent = false, fresh = '' }: { list: Line[]; sent?: boolean; fresh?: string }) {
  const units = list.flatMap((l) => { const x = info(l); return x.recipe ? Array.from({ length: Math.min(l.qty, 6) }, (_, n) => ({ key: keyOf(l) + '#' + n, kind: x.kind, recipe: x.recipe })) : []; }), mine = (u: { key: string }) => !!fresh && u.key.startsWith(fresh + '#'); units.sort((a, b) => +mine(a) - +mine(b)); // the newest box stands in front
  const host = useRef<HTMLDivElement>(null), state = useRef({ units, sent, fresh: '' }); Object.assign(state.current, { units, sent }); if (fresh) state.current.fresh = units.filter(mine).at(-1)?.key ?? '';
  useNear(host, async (el) => (await import('@/scene/box')).mountBox(el, state.current)); return <div className="scene" ref={host} aria-hidden="true" />;
}
export function PartyScene({ recipe, out, onOut }: { recipe: Recipe; out: boolean; onOut: () => void }) {
  const host = useRef<HTMLDivElement>(null), state = useRef({ recipe, out, onOut }); Object.assign(state.current, { recipe, out, onOut });
  useNear(host, async (el) => (await import('@/scene/party')).mountParty(el, state.current)); return <div className="scene" ref={host} aria-hidden="true" />;
}
