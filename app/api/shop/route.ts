import { guard } from '@/lib/http';
import { state } from '@/lib/orders';
export const dynamic = 'force-dynamic';
/** Tells the shop pages whether orders are open and what has sold out. */
export const GET = () => guard(async () => Response.json(await state(), { headers: { 'cache-control': 'no-store' } }));
