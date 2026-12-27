import { adminOnly } from '@/lib/auth';
import { orders, state, toAdmin } from '@/lib/orders';
import type { Status } from '@/lib/types';

const LIVE: Status[] = ['placed', 'baking', 'decorating', 'ready'];
export const GET = (req: Request) => adminOnly(req, async () => {
  const col = await orders(), past = new URL(req.url).searchParams.get('view') === 'past', since = new Date(Date.now() - 7 * 86400_000);
  const [list, week, live, now] = await Promise.all([
    col.find({ status: { $in: past ? ['done', 'cancelled'] : LIVE } }).sort(past ? { createdAt: -1 } : { date: 1, createdAt: 1 }).limit(100).toArray(),
    col.aggregate<{ n: number; sum: number }>([{ $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, n: { $sum: 1 }, sum: { $sum: '$total' } } }]).toArray(),
    col.countDocuments({ status: { $in: LIVE } }), state(),
  ]);
  return Response.json({ orders: list.map(toAdmin), ...now, stats: { live, week: week[0]?.n ?? 0, sales: week[0]?.sum ?? 0 } }, { headers: { 'cache-control': 'no-store' } });
});
