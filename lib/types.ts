import type { Line, Way } from './order';
import type { Slot } from './shop';
export type Status = 'placed' | 'baking' | 'decorating' | 'ready' | 'done' | 'cancelled';
/** What anyone holding the order code may see. No name, phone number or address. */
export type PublicOrder = { code: string; status: Status; items: Line[]; sub: number; off: number; fee: number; total: number; way: Way; date: string; slot: Slot; steps: { status: Status; at: string }[]; createdAt: string };
/** What the kitchen page sees. */
export type AdminOrder = PublicOrder & { id: string; name: string; phone: string; address: string; note: string };
export type MessageKind = 'contact' | 'wedding' | 'news';
export type Message = { id: string; kind: MessageKind; name: string; email: string; detail: string; text: string; handled: boolean; createdAt: string };
export const LABEL = (s: Status, way: Way) => ({ placed: 'Order in', baking: 'In the oven', decorating: 'Being decorated', ready: way === 'delivery' ? 'In the van' : 'Ready to collect', done: way === 'delivery' ? 'Delivered' : 'Collected', cancelled: 'Cancelled' })[s];
