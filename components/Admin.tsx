'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CAKES, cat, usd } from '@/lib/cakes';
import { info, keyOf, nice } from '@/lib/order';
import { SLOTS } from '@/lib/shop';
import { LABEL, type AdminOrder, type Message, type Status } from '@/lib/types';
import Logo from './Logo';
import Pic from './Pic';

type Call = <T>(path: string, method?: string, data?: object) => Promise<T | null>;
type Data = { orders: AdminOrder[]; open: boolean; off: string[]; stats: { live: number; week: number; sales: number } };
export default function Admin({ signedIn }: { signedIn: boolean }) {
  const [inside, setInside] = useState(signedIn), [error, setError] = useState('');
  const call: Call = useCallback(async (path, method = 'GET', data) => {
    try { const r = await fetch('/api/admin/' + path, { method, headers: data ? { 'content-type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined }), j = await r.json(); if (r.ok) { setError(''); return j; } if (r.status === 401 && path !== 'login') setInside(false); setError(j.error); } catch { setError('No connection to the server. Trying again.'); } return null;
  }, []);
  return inside ? <Kitchen call={call} error={error} leave={async () => { if (await call('logout', 'POST')) setInside(false); }} /> : <Login call={call} error={error} enter={() => setInside(true)} />;
}
function Login({ call, error, enter }: { call: Call; error: string; enter: () => void }) {
  const [busy, setBusy] = useState(false);
  async function go(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); if (await call('login', 'POST', { password: new FormData(e.currentTarget).get('password') })) enter(); setBusy(false); }
  return <main className="page login"><form className="form" onSubmit={go}><Logo /><h1>Kitchen</h1><label className="field">Password<input type="password" name="password" autoComplete="current-password" required autoFocus /></label>{error && <p className="warn" role="alert">{error}</p>}<button className="btn red" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button></form></main>;
}
const COLS: [Status, string][] = [['placed', 'New'], ['baking', 'In the oven'], ['decorating', 'Decorating'], ['ready', 'Ready']];
function Kitchen({ call, error, leave }: { call: Call; error: string; leave: () => void }) {
  const [tab, setTab] = useState<'now' | 'past' | 'notes' | 'cakes'>('now'), [data, setData] = useState<Data | null>(null);
  const load = useCallback(async () => { const d = await call<Data>(`orders?view=${tab === 'past' ? 'past' : 'now'}`); if (d) setData(d); }, [call, tab]);
  useEffect(() => { load(); const i = setInterval(() => { if (!document.hidden) load(); }, 5000); return () => clearInterval(i); }, [load]);
  const move = async (id: string, status: Status) => { await call(`orders/${id}`, 'PATCH', { status }); await load(); };
  return (
    <main className="admin">
      <header><a href="/" aria-label="Brioselle website"><Logo /></a><div className="tabs">{([['now', 'Live orders'], ['past', 'Finished'], ['notes', 'Messages'], ['cakes', 'Cakes']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => { if (k !== tab) { setData((d) => d && { ...d, orders: [] }); setTab(k); } }}>{l}</button>)}</div><button type="button" className="link" onClick={leave}>Sign out</button></header>
      <div className="stats"><p><b>{data?.stats.live ?? 0}</b>live now</p><p><b>{data?.stats.week ?? 0}</b>orders this week</p><p><b>{usd(data?.stats.sales ?? 0)}</b>demo sales this week</p>
        {data && <label className="switch"><input type="checkbox" role="switch" checked={data.open} onChange={async (e) => { if (await call('settings', 'PATCH', { open: e.target.checked })) load(); }} />{data.open ? 'Taking orders' : 'Orders paused'}</label>}</div>
      {error && <p className="warn" role="alert">{error}</p>}
      {tab === 'cakes' ? <ul className="stock">{CAKES.map((c) => { const off = !!data?.off.includes(c.id); return <li key={c.id}><img src={`/img/${c.id}.webp`} alt="" width={64} height={64} loading="lazy" /><span><b>{c.name}</b>{cat(c.cat).name}</span><label className="switch"><input type="checkbox" role="switch" checked={!off} disabled={!data} onChange={async (e) => { if (await call('settings', 'PATCH', { cake: c.id, sold: !e.target.checked })) load(); }} />{off ? 'Sold out' : 'On sale'}</label></li>; })}</ul> : tab === 'notes' ? <Notes call={call} /> : tab === 'past' ? <div className="cards wrap">{data?.orders.map((o) => <Card key={o.id} o={o} move={move} />)}{data && !data.orders.length && <p className="empty">Nothing finished yet.</p>}</div>
        : <div className="board">{COLS.map(([s, l]) => { const list = data?.orders.filter((o) => o.status === s) ?? []; return <section key={s}><h2>{l} <span>{list.length}</span></h2><div className="cards">{list.map((o) => <Card key={o.id} o={o} move={move} />)}{data && !list.length && <p className="empty">Nothing here.</p>}</div></section>; })}</div>}
    </main>
  );
}
const NEXT: Partial<Record<Status, [Status, string]>> = { placed: ['baking', 'Start baking'], baking: ['decorating', 'Decorate'], decorating: ['ready', 'Mark ready'], ready: ['done', 'Done'] };
function Card({ o, move }: { o: AdminOrder; move: (id: string, s: Status) => Promise<void> }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), next = NEXT[o.status], go = async (s: Status) => { setBusy(true); await move(o.id, s); setBusy(false); setSure(false); };
  return <article className="card"><h3>{o.name}</h3><p><b>{nice(o.date)}</b><br />{SLOTS[o.slot]}, {o.way}<br />{o.address && <>{o.address}<br /></>}{o.phone}<br />{o.code}</p><ul className="items">{o.items.map((l) => { const x = info(l); return <li key={keyOf(l)}><Pic l={l} w={60} /><span><b>{l.qty} × {x.name}</b>{x.size}{l.design && <><br />{x.about}</>}{l.msg && <><br />Write: “{l.msg}”</>}</span></li>; })}</ul>{o.note && <p className="note">{o.note}</p>}<footer><strong>{usd(o.total)}</strong>{!next ? <span>{LABEL(o.status, o.way)}</span> : sure ? <><button type="button" className="link" onClick={() => setSure(false)}>Keep it</button><button type="button" className="btn dark" disabled={busy} onClick={() => go('cancelled')}>Yes, cancel</button></> : <><button type="button" className="link" onClick={() => setSure(true)}>Cancel</button><button type="button" className="btn red" disabled={busy} onClick={() => go(next[0])}>{next[1]}</button></>}</footer></article>;
}
function Notes({ call }: { call: Call }) {
  const [list, setList] = useState<Message[] | null>(null), load = useCallback(async () => { const m = await call<Message[]>('messages'); if (m) setList(m); }, [call]);
  useEffect(() => { load(); }, [load]);
  return <div className="cards wrap">{list?.map((m) => <article className="card" key={m.id} data-done={m.handled}><h3>{m.kind === 'wedding' ? 'Wedding tasting' : m.kind === 'news' ? 'News sign-up' : 'Message'}</h3>{m.detail && <p><b>{m.detail}</b></p>}{m.text && <p className="note">{m.text}</p>}<p>{m.name}<br />{m.email}</p><footer><span>{m.handled ? 'Done' : 'Waiting'}</span><button type="button" className={m.handled ? 'link' : 'btn'} onClick={async () => { if (await call(`messages/${m.id}`, 'PATCH', { handled: !m.handled })) load(); }}>{m.handled ? 'Open again' : 'Mark as done'}</button></footer></article>)}{list && !list.length && <p className="empty">No messages yet.</p>}</div>;
}
