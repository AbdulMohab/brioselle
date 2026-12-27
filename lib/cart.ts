'use client';
import { useSyncExternalStore } from 'react';
import { keyOf, lines as check, MAX, type Line } from './order';
// The cart lives in this browser only, until the order is sent.
const KEY = 'brioselle-cart', NONE: Line[] = [], subs = new Set<() => void>(); let cart: Line[] | null = null;
const read = () => { if (!cart) { try { cart = check(JSON.parse(localStorage.getItem(KEY) ?? '[]')) ?? NONE; } catch { cart = NONE; } } return cart; };
const save = (next: Line[]) => { cart = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private window: keep it for this visit */ } subs.forEach((f) => f()); };
if (typeof window !== 'undefined') addEventListener('storage', (e) => { if (e.key === KEY) { cart = null; subs.forEach((f) => f()); } });
export const setQty = (key: string, qty: number) => save(read().map((l) => (keyOf(l) === key ? { ...l, qty: Math.min(MAX, qty) } : l)).filter((l) => l.qty > 0));
/** Adds a cake. `show` opens the cart so the customer sees it go into its box. */
export const add = (l: Line, show = true) => { const k = keyOf(l), now = read(), has = now.find((x) => keyOf(x) === k); if (has) setQty(k, has.qty + l.qty); else if (now.length < 20) save([...now, l]); if (show) openCart(k); };
export const empty = () => save(NONE);
export const useCart = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => NONE);
/** Opens the cart. With the key of a cake, that cake is packed while you watch. */
export const openCart = (fresh = '') => dispatchEvent(new CustomEvent('open-cart', { detail: fresh }));
