/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import Logo from '@/components/Logo';
export default function NotFound() { return <main className="page lost"><Link href="/" aria-label="Brioselle, home"><Logo /></Link><img src="/img/raspberry-cocoa-cut.webp" alt="" width={420} height={420} /><h1>Somebody ate this page.</h1><p className="lead">That page or order code does not exist. Demo orders are removed after 30 days.</p><div className="row"><Link className="btn red" href="/">Go home</Link><Link className="btn line" href="/track">Try another code</Link></div></main>; }
