'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { info, type Line } from '@/lib/order';
/** The picture of a cart line. A designed cake gets its own picture, drawn from its choices. */
export default function Pic({ l, w }: { l: Line; w: number }) {
  const x = info(l), [src, set] = useState(''), id = l.design ? JSON.stringify(x.recipe) : '';
  useEffect(() => { let on = true; if (id) import('@/scene/thumb').then((m) => { const u = m.thumb(id); if (on) set(u); }).catch(() => { /* the plain picture stays */ }); return () => { on = false; }; }, [id]);
  return <img src={(id && src) || x.img} alt="" width={w} height={w} />;
}
