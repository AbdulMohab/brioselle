import type { Metadata } from 'next';
import MessageForm from '@/components/Forms';
import { CO, SHOP } from '@/lib/shop';
export const metadata: Metadata = { title: 'Contact', description: 'Call, email or visit Brioselle.' };
export default function Page() { return <main className="page two"><div><h1>Talk to a baker</h1><p className="reach"><a href={`tel:${CO.tel}`}>{CO.phone}</a><a href={`mailto:${CO.email}`}>{CO.email}</a><span>{SHOP.street}</span></p><dl className="hours">{SHOP.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl></div><MessageForm kind="contact" /></main>; }
