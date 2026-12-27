import type { Metadata } from 'next';
import Link from 'next/link';
import Birthday from '@/components/Birthday';
import { DesignTeaser } from '@/components/Designer';
import Faq from '@/components/Faq';
export const metadata: Metadata = { title: 'Birthday cakes', description: 'Birthday cakes with candles in the box and a name piped on top.' };
export default function Page() { return <main><Birthday page /><section className="trio"><div><h2>Candles are in the box.</h2><p>Six with every birthday cake. Ask for more, we do not judge.</p></div><div><h2>The name is free.</h2><p>Up to 24 letters, piped by hand. You see it on the cake as you type.</p></div><div><h2>Two days is enough.</h2><p>Forgot until yesterday? <Link href="/cakes?for=layer">Layer cakes</Link> need only one.</p></div></section><DesignTeaser /><section className="ask"><div><h2>Party questions</h2></div><Faq list={[['How big should it be?', 'Count one slice each and two for the birthday person. Six inch serves 8, eight inch serves 14 and ten inch serves 22.'], ['Can you match a theme?', 'Send us a picture through the contact page, or start with the cake designer and choose the closest colors.'], ['Will it survive the car?', 'Yes. It sits on a firm board in a tall box. Put it flat on the floor of the car, not on a seat.']]} /></section></main>; }
