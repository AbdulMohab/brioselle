import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';
import { closed, day, lines, notice, plus, sums } from '@/lib/order';
import { newCode, orders, state, type OrderDoc } from '@/lib/orders';
import { PROMO, SLOTS, type Slot } from '@/lib/shop';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req), requestId = str(b?.requestId, 60);
  if (!b || requestId.length < 16) return fail(400, 'We could not read that order.');
  const col = await orders();
  // the same click sent twice gives the same order back
  const before = await col.findOne({ requestId });
  if (before) return Response.json({ code: before.code });

  const items = lines(b.items), name = str(b.name, 80), phone = str(b.phone, 30), note = str(b.note, 300), way = b.way === 'pickup' ? 'pickup' : 'delivery', date = str(b.date, 10), slot = str(b.slot, 20), promo = str(b.promo, 20);
  const address = way === 'delivery' ? str(b.address, 200) : '';
  if (!items) return fail(400, 'Your cart is empty, or something in it is no longer sold.');
  const fields: Record<string, string> = {}, first = day(plus(notice(items) - 1)), last = day(plus(91)); // one day of slack, because the visitor may be in another time zone
  if (name.length < 2) fields.name = 'Add your name.';
  if (phone.replace(/\D/g, '').length < 7) fields.phone = 'Add a phone number with at least 7 digits.';
  if (way === 'delivery' && address.length < 6) fields.address = 'Add the street, city and ZIP code.';
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || Number.isNaN(Date.parse(date)) || date < first || date > last) fields.date = `Choose a day. This order needs ${notice(items)} ${notice(items) === 1 ? 'day' : 'days'} of notice.`;
  else if (closed(date)) fields.date = 'We are closed on Mondays. Choose another day.';
  if (!Object.hasOwn(SLOTS, slot)) fields.slot = 'Choose a time.';
  if (promo && promo.toUpperCase() !== PROMO.code) fields.promo = 'That code is not one of ours.';
  if (Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });

  // the price is always worked out here, never taken from the browser
  const sum = sums(items, way, promo);
  if (b.expected !== sum.total) return fail(409, 'The price has changed. Please reload the page and check the new total.');
  if (await tooMany(req, 'order', 8, 10)) return fail(429, 'That is a lot of orders. Please wait ten minutes and try again.');
  const now = await state(), gone = items.find((l) => now.off.includes(l.id));
  if (!now.open) return fail(409, 'The kitchen is full, so online orders are paused. Please call us.');
  if (gone) return fail(409, 'One of these cakes has just sold out. Please take it out of your cart.');

  const at = new Date(), doc: OrderDoc = { code: newCode(), requestId, status: 'placed', items, ...sum, way, date, slot: slot as Slot, name, phone, address, note, steps: [{ status: 'placed', at }], createdAt: at };
  try { await col.insertOne(doc); } catch (e) {
    const twin = (e as { code?: number }).code === 11000 ? await col.findOne({ requestId }) : null;
    if (twin) return Response.json({ code: twin.code });
    throw e;
  }
  return Response.json({ code: doc.code }, { status: 201 });
});
