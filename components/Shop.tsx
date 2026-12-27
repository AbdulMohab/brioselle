'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
type Now = { open: boolean; off: string[] };
const Ctx = createContext<Now>({ open: true, off: [] });
export const useShop = () => useContext(Ctx);
/** Knows whether orders are open and what has sold out. */
export default function ShopState({ children }: { children: ReactNode }) {
  const [now, set] = useState<Now>({ open: true, off: [] });
  useEffect(() => { fetch('/api/shop').then((r) => (r.ok ? r.json() : null)).then((j) => j && set(j)).catch(() => { /* the order itself is checked again on the server */ }); }, []);
  return <Ctx.Provider value={now}>{children}</Ctx.Provider>;
}
