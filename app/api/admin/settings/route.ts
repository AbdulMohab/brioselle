import { adminOnly } from '@/lib/auth';
import { cake } from '@/lib/cakes';
import { body, fail } from '@/lib/http';
import { settings, state } from '@/lib/orders';

/** Opens or pauses ordering, or marks one cake as sold out or back. */
export const PATCH = (req: Request) => adminOnly(req, async () => {
  const b = await body(req), col = await settings();
  if (typeof b?.open === 'boolean') await col.updateOne({ _id: 'shop' }, { $set: { open: b.open } }, { upsert: true });
  else if (typeof b?.cake === 'string' && cake(b.cake) && typeof b.sold === 'boolean') await col.updateOne({ _id: 'shop' }, b.sold ? { $addToSet: { off: b.cake } } : { $pull: { off: b.cake } }, { upsert: true });
  else return fail(400, 'That change is not possible.');
  return Response.json(await state());
});
