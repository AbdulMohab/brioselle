import type { Metadata } from 'next';
import { Card } from '@/components/Buy';
import MessageForm from '@/components/Forms';
import { Wedding } from '@/components/Home';
import { inCat } from '@/lib/cakes';
export const metadata: Metadata = { title: 'Wedding cakes', description: 'Two and three tier wedding cakes, delivered and set up at the venue.' };
export default function Page() { return <main className="weds"><h1 className="sr">Wedding cakes</h1><Wedding /><section className="all"><div className="grid3">{inCat('wedding').map((c) => <Card key={c.id} c={c} />)}</div></section><section className="page two" id="tasting"><div><h2 className="h1">Come and taste.</h2><p className="lead">Four flavors, one hour, no hurry. Bring your mother, she will come anyway.</p><ol className="plan"><li><b>Three months before</b>Tasting, and a first drawing.</li><li><b>One month before</b>Final number of guests and flavors.</li><li><b>The day before</b>We bake the sponges and pipe the roses.</li><li><b>The day</b>We bring it, build it and leave quietly.</li></ol></div><MessageForm kind="wedding" /></section></main>; }
