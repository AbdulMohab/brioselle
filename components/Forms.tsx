'use client';
import { useState } from 'react';
import { inCat } from '@/lib/cakes';
import { Field, useForm } from './Form';
export default function MessageForm({ kind }: { kind: 'contact' | 'wedding' }) {
  const [ok, setOk] = useState(false), f = useForm('/api/messages', () => setOk(true)), wed = kind === 'wedding';
  if (ok) return <div className="form" role="status"><h2>{wed ? 'Request sent.' : 'Message sent.'}</h2><p>It is waiting on the kitchen page. This is a demo, so nobody will reply.</p></div>;
  return (
    <form className="form" onSubmit={(e) => f.send(e, { kind })} noValidate>
      <h2>{wed ? 'Book a tasting' : 'Send a message'}</h2>
      <Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} /><Field label="Email" type="email" autoComplete="email" maxLength={120} {...f.bind('email')} />
      {wed && <><Field label="Wedding date" type="date" {...f.bind('date')} /><div className="half"><label className="field">Guests<select name="guests">{['Up to 40', '40 to 80', '80 to 120', 'More than 120'].map((o) => <option key={o}>{o}</option>)}</select></label><label className="field">Cake you like<select name="cake">{[...inCat('wedding').map((c) => c.name), 'Something else'].map((o) => <option key={o}>{o}</option>)}</select></label></div></>}
      <Field label={wed ? 'Anything else? (optional)' : 'Message'} area maxLength={1000} {...f.bind('text')} />
      {f.error && <p className="warn" role="alert">{f.error}</p>}<button className="btn red" disabled={f.busy}>{f.busy ? 'Sending' : wed ? 'Ask for a tasting' : 'Send message'}</button>
      <p className="hint">Demo form: please use made-up details. They are deleted after 30 days.</p>
    </form>
  );
}
