import { randomInt } from 'node:crypto';
import type { ObjectId, WithId } from 'mongodb';
import { getDb } from './db';
import type { Line, Way } from './order';
import type { Slot } from './shop';
import type { AdminOrder, PublicOrder, Status } from './types';

export type OrderDoc = { _id?: ObjectId; code: string; requestId: string; status: Status; items: Line[]; sub: number; off: number; fee: number; total: number; way: Way; date: string; slot: Slot; name: string; phone: string; address: string; note: string; steps: { status: Status; at: Date }[]; createdAt: Date };
export const orders = async () => (await getDb()).collection<OrderDoc>('orders');
export const settings = async () => (await getDb()).collection<{ _id: string; open: boolean; off?: string[] }>('settings');
/** Whether the shop takes orders, and which cakes are sold out. */
export const state = async () => { const s = await (await settings()).findOne({ _id: 'shop' }); return { open: s?.open ?? true, off: s?.off ?? [] }; };

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0, 1, I or O, so a code is easy to read out
export const newCode = () => { const c = Array.from({ length: 10 }, () => ABC[randomInt(ABC.length)]).join(''); return `BRI-${c.slice(0, 5)}-${c.slice(5)}`; };
export const tidyCode = (s: string) => { const c = s.toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^BRI[2-9A-HJ-NP-Z]{10}$/.test(c) ? `BRI-${c.slice(3, 8)}-${c.slice(8)}` : ''; };
export const toPublic = (o: OrderDoc): PublicOrder => ({ code: o.code, status: o.status, items: o.items, sub: o.sub, off: o.off, fee: o.fee, total: o.total, way: o.way, date: o.date, slot: o.slot, steps: o.steps.map((s) => ({ status: s.status, at: s.at.toISOString() })), createdAt: o.createdAt.toISOString() });
export const toAdmin = (o: WithId<OrderDoc>): AdminOrder => ({ ...toPublic(o), id: o._id.toHexString(), name: o.name, phone: o.phone, address: o.address, note: o.note });
