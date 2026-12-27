import { cake, cat, type Recipe } from './cakes';
import { design, designPrice, designText, recipeOf, sizeOf, type Design } from './design';
import { FEE, FREE, PROMO } from './shop';
/** One line in the cart. A designed cake has id "custom" and carries its choices. */
export type Line = { id: string; size: string; qty: number; msg?: string; design?: Design };
export const EXTRAS = [{ id: 'x-candles', name: 'Candles', about: 'Twelve striped candles', price: 400 }, { id: 'x-card', name: 'Card', about: 'We write it by hand', price: 300 }, { id: 'x-knife', name: 'Cake knife', about: 'Birch wood, yours to keep', price: 600 }];
export const MAX = 12, MSG = 24;
export const keyOf = (l: Line) => [l.id, l.size, l.msg ?? '', l.design ? JSON.stringify(l.design) : ''].join('|');
export const canWrite = (r: Recipe) => (r.body === 'frost' || r.body === 'naked') && r.shape !== 'heart';
export const cleanMsg = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MSG) : '');
export function info(l: Line) {
  if (l.id === 'custom') { const d = l.design!, s = sizeOf(d)!; return { name: 'Your own cake', about: designText(d), size: s.name, price: designPrice(d), days: 3, img: '/img/custom.webp', recipe: recipeOf(d, l.msg), kind: 'cake', extra: false }; }
  const x = EXTRAS.find((e) => e.id === l.id); if (x) return { name: x.name, about: x.about, size: '', price: x.price, days: 0, img: `/img/${x.id}.webp`, recipe: null, kind: 'extra', extra: true };
  const c = cake(l.id)!, s = c.sizes.find((z) => z.id === l.size)!;
  return { name: c.name, about: cat(c.cat).name, size: s.name, price: s.price, days: c.days, img: `/img/${c.id}.webp`, recipe: l.msg && canWrite(c.recipe) ? { ...c.recipe, text: l.msg, dark: ['midnight', 'black-forest', 'red-velvet'].includes(c.id) } : c.recipe, kind: l.size === 'slice' ? 'slice' : c.recipe.body === 'cup' ? 'cups' : 'cake', extra: false };
}
/** Checks a cart that came from a browser. Nothing about price is taken from there. */
export function lines(v: unknown): Line[] | null {
  if (!Array.isArray(v) || !v.length || v.length > 20) return null; const out: Line[] = [];
  for (const o of v as Record<string, unknown>[]) {
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !Number.isInteger(o.qty) || (o.qty as number) < 1 || (o.qty as number) > MAX) return null;
    const qty = o.qty as number, msg = cleanMsg(o.msg) || undefined;
    if (o.id === 'custom') { const d = design(o.design); if (!d) return null; out.push({ id: 'custom', size: d.size, qty, msg, design: d }); }
    else if (EXTRAS.some((e) => e.id === o.id)) out.push({ id: o.id, size: '', qty });
    else { const c = cake(o.id), s = c?.sizes.find((z) => z.id === o.size); if (!c || !s) return null; out.push({ id: c.id, size: s.id, qty, msg: canWrite(c.recipe) && s.id !== 'slice' ? msg : undefined }); }
  }
  return out;
}
export const count = (l: Line[]) => l.reduce((n, x) => n + x.qty, 0);
export type Way = 'delivery' | 'pickup';
export function sums(l: Line[], way: Way, promo = '') {
  const sub = l.reduce((n, x) => n + info(x).price * x.qty, 0), off = promo.trim().toUpperCase() === PROMO.code ? Math.round(sub * PROMO.off) : 0, fee = way === 'delivery' && sub < FREE && sub > 0 ? FEE : 0;
  return { sub, off, fee, total: sub - off + fee };
}
export const notice = (l: Line[]) => Math.max(1, ...l.map((x) => info(x).days));
export const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plus = (n: number, d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const nice = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
/** We are closed on Mondays. */
export const closed = (s: string) => new Date(s + 'T12:00:00').getDay() === 1;
