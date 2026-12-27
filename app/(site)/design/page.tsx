import type { Metadata } from 'next';
import Designer from '@/components/Designer';
export const metadata: Metadata = { title: 'Design a cake', description: 'Choose the size, sponge, filling, color, drip and topping, and see your cake in 3D before we bake it.' };
export default function Page() { return <Designer />; }
