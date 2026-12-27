import type { Recipe } from './cakes';
/** The cake designer. Each choice changes the 3D cake and the price. */
export type Pick = { id: string; name: string; add?: number; color?: string };
export const SIZES = [{ id: '6', name: '6 inch', serves: '8', price: 6200 }, { id: '8', name: '8 inch', serves: '14', price: 8600 }, { id: 'two', name: 'Two tiers', serves: '30', price: 14800 }, { id: 'three', name: 'Three tiers', serves: '55', price: 24000 }];
export const PARTS = {
  sponge: { name: 'Sponge', list: [{ id: 'vanilla', name: 'Vanilla', color: '#F3CF82' }, { id: 'cocoa', name: 'Dark cocoa', color: '#4B2413' }, { id: 'velvet', name: 'Red velvet', color: '#A5142D', add: 300 }, { id: 'lemon', name: 'Lemon', color: '#FFE58A' }, { id: 'carrot', name: 'Carrot spice', color: '#C67A35', add: 300 }] },
  fill: { name: 'Filling', list: [{ id: 'raspberry', name: 'Raspberry jam', color: '#B30A2F' }, { id: 'lemon', name: 'Lemon curd', color: '#F4B400' }, { id: 'caramel', name: 'Salted caramel', color: '#A85A10' }, { id: 'ganache', name: 'Chocolate', color: '#2C0F06' }, { id: 'blueberry', name: 'Blueberry', color: '#4B3A8E' }] },
  finish: { name: 'Finish', list: [{ id: 'smooth', name: 'Smooth' }, { id: 'ridges', name: 'Ridges' }, { id: 'fade', name: 'Fade to cream' }, { id: 'naked', name: 'Naked' }, { id: 'sprinkles', name: 'Sprinkles', add: 200 }] },
  frost: { name: 'Frosting color', list: [{ id: 'cream', name: 'Cream', color: '#FFF8EE' }, { id: 'blush', name: 'Blush', color: '#FFB9C9' }, { id: 'berry', name: 'Berry', color: '#D8375F' }, { id: 'lilac', name: 'Lilac', color: '#B99BE0' }, { id: 'sky', name: 'Sky', color: '#7CC3E6' }, { id: 'sage', name: 'Sage', color: '#A9CFA0' }, { id: 'butter', name: 'Butter', color: '#FFD968' }, { id: 'cocoa', name: 'Cocoa', color: '#5B2D18' }] },
  drip: { name: 'Drip', list: [{ id: 'none', name: 'No drip' }, { id: 'dark', name: 'Dark chocolate', color: '#2C0F06', add: 400 }, { id: 'white', name: 'White chocolate', color: '#FFF4EA', add: 400 }, { id: 'pink', name: 'Pink', color: '#FF7FA3', add: 400 }, { id: 'caramel', name: 'Caramel', color: '#B5610F', add: 400 }] },
  top: { name: 'On top', list: [{ id: 'rasp', name: 'Raspberries' }, { id: 'straw', name: 'Strawberries', add: 300 }, { id: 'cherry', name: 'Cherries' }, { id: 'macaron', name: 'Macarons', add: 900 }, { id: 'rose', name: 'Sugar roses', add: 1200 }, { id: 'shard', name: 'Chocolate shards', add: 500 }, { id: 'cookie', name: 'Cookies', add: 300 }, { id: 'candle', name: 'Candles', add: 200 }] },
} as const satisfies Record<string, { name: string; list: readonly Pick[] }>;
export type Part = keyof typeof PARTS;
export type Design = { size: string; sponge: string; fill: string; finish: string; frost: string; drip: string; top: string };
export const START: Design = { size: '6', sponge: 'vanilla', fill: 'raspberry', finish: 'fade', frost: 'lilac', drip: 'white', top: 'macaron' };
export const IDEAS: { name: string; d: Design }[] = [
  { name: 'Lilac party', d: START },
  { name: 'Little black dress', d: { size: '6', sponge: 'cocoa', fill: 'ganache', finish: 'ridges', frost: 'cocoa', drip: 'dark', top: 'cherry' } },
  { name: 'Garden wedding', d: { size: 'three', sponge: 'lemon', fill: 'raspberry', finish: 'smooth', frost: 'cream', drip: 'none', top: 'rose' } },
  { name: 'Sprinkle riot', d: { size: '8', sponge: 'vanilla', fill: 'raspberry', finish: 'sprinkles', frost: 'cream', drip: 'pink', top: 'candle' } },
  { name: 'Strawberry field', d: { size: 'two', sponge: 'vanilla', fill: 'raspberry', finish: 'naked', frost: 'blush', drip: 'none', top: 'straw' } },
];
const get = (p: Part, id: string): Pick | undefined => (PARTS[p].list as readonly Pick[]).find((x) => x.id === id);
export const sizeOf = (d: Design) => SIZES.find((s) => s.id === d.size);
export const designPrice = (d: Design) => sizeOf(d)!.price + (Object.keys(PARTS) as Part[]).reduce((n, p) => n + (get(p, d[p])?.add ?? 0), 0);
export const designText = (d: Design) => `${get('sponge', d.sponge)!.name} sponge, ${get('fill', d.fill)!.name.toLowerCase()}, ${d.finish === 'naked' ? 'naked' : get('finish', d.finish)!.name.toLowerCase() + ' in ' + get('frost', d.frost)!.name.toLowerCase()}, ${d.drip === 'none' ? '' : get('drip', d.drip)!.name.toLowerCase() + ' drip, '}${get('top', d.top)!.name.toLowerCase()}`;
/** Checks a design that came from a browser. */
export function design(v: unknown): Design | null {
  if (!v || typeof v !== 'object') return null; const o = v as Record<string, unknown>, d = { size: o.size } as Design;
  if (!SIZES.some((s) => s.id === o.size)) return null;
  for (const p of Object.keys(PARTS) as Part[]) { if (typeof o[p] !== 'string' || !get(p, o[p] as string)) return null; d[p] = o[p] as string; }
  return d;
}
const TIERS: Record<string, number[][]> = { 6: [[1, 1.13]], 8: [[1.18, 1.05]], two: [[1.16, .95], [.76, .86]], three: [[1.25, .85], [.9, .8], [.56, .74]] };
export function recipeOf(d: Design, text = ''): Recipe {
  const color = (p: Part) => get(p, d[p])!.color!, tiers = TIERS[d.size], r = tiers.at(-1)![0], few = (n: number) => Math.max(4, Math.round(n * r)), frost = color('frost'), cream = d.frost === 'cocoa' ? '#6B3720' : frost, pale = d.frost === 'cocoa' ? '#8a5238' : '#fff8ef', k = r < .7 ? .85 : 1;
  const tops: Record<string, object[]> = {
    rasp: [{ k: 'swirl', n: few(8), r: .7, on: 'rasp', s: k }, { k: 'blue', pile: few(10), r: .4 * r }], straw: [{ k: 'straw', n: few(9), r: .7, s: 1.1 * k }, { k: 'straw', pile: few(4), r: .3 * r, s: 1.15 * k }, { k: 'mint', n: 4, r: .5, off: .3, y: .1 }],
    cherry: [{ k: 'swirl', n: few(9), r: .74, on: 'cherry', onk: .2, s: k, c: pale }], macaron: [{ k: 'macaron', n: few(7), r: .66, c: ['#f59ab0', '#ffd368', '#a7d3a0', '#b99be0'], lean: .9, y: .08, face: 1, s: 1.15 * k }, { k: 'pearl', pile: 14, r: .4 * r }],
    rose: [{ k: 'rose', n: 3, r: .3, c: ['#f7a8b8', '#fbd3d3', '#fff1e4'], s: 1.5 * k }, { k: 'rose', n: 5, r: .66, c: ['#fff1e4', '#f7a8b8'], s: 1.15 * k }, { k: 'mint', n: 4, r: .82, y: .03 }], shard: [{ k: 'shard', n: few(7), r: .5, face: 1, lean: -.2, tilt: .3, s: k }, { k: 'swirl', n: few(8), r: .8, s: .8 * k, c: '#6b3720', off: .5 }],
    cookie: [{ k: 'swirl', n: few(8), r: .72, s: k, c: pale }, { k: 'cookie', n: few(8), r: .7, lean: 1.15, y: .2, face: 1, s: k }], candle: [{ k: 'swirl', n: few(10), r: .8, s: .85 * k, c: pale }, { k: 'candle', n: few(6), r: .42, c: ['#ff5d8f', '#4bb8e8', '#ffc233'], tilt: 0 }],
  };
  const top = [...tops[d.top], ...(d.finish === 'sprinkles' ? [{ dust: 'party', n: 640, side: .85, s: 1.25 }] : [])];
  return { body: d.finish === 'naked' ? 'naked' : 'frost', lay: 3, tiers, sponge: { vanilla: '#fff', cocoa: '#5a2a16', velvet: '#c4122f', lemon: '#fff0b8', carrot: '#d58a44' }[d.sponge], crust: d.sponge === 'vanilla' || d.sponge === 'lemon' ? '#b06a22' : '#3a1408', cream, jam: color('fill'), cap: d.finish === 'naked' && d.drip === 'none' ? cream : undefined, frost: d.finish === 'fade' ? [frost, pale] : frost, comb: d.finish === 'ridges' ? 42 : undefined, drip: d.drip === 'none' ? undefined : color('drip'), dripAll: true, top, text: text || undefined, dark: ['berry', 'cocoa'].includes(d.frost) || (d.finish === 'naked' && ['cocoa', 'velvet'].includes(d.sponge)) };
}
