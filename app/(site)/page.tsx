import Link from 'next/link';
import Birthday from '@/components/Birthday';
import Book from '@/components/Book';
import { DesignTeaser } from '@/components/Designer';
import Faq from '@/components/Faq';
import { Kinds, Packing, Wedding } from '@/components/Home';
import Story from '@/components/Story';
import { ASKS } from '@/lib/questions';
export default function Page() { return <main><Story /><Kinds /><Book /><Birthday /><DesignTeaser /><Wedding /><Packing /><section className="ask"><div><h2>Before you ask.</h2><Link className="btn line" href="/faq">All questions</Link></div><Faq list={ASKS.slice(0, 4)} /></section></main>; }
