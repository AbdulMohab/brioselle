# Brioselle

Live: https://brioselle.netlify.app

A complete cake shop website with real-time 3D: a cake slider, a menu that opens like a book, a cake designer, a box that packs each cake as you add it, ordering, live order tracking and a kitchen page.

Brioselle is an example brand. The bakery, prices and address are made up, and no payment is taken.

## Run it on your computer

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first run makes `.env.local` with a random password for `/admin`, and starts a small local MongoDB, so you need no accounts.

## Put it online

1. Make a free database at mongodb.com and copy its connection link.
2. Push this folder to GitHub and import it on Netlify (or Vercel).
3. Add three settings there: `MONGODB_URI`, `ADMIN_PASSWORD` and `SESSION_SECRET` (a long random text). Never put them in the code.

## Make it yours

| What | Where |
|---|---|
| Name, address, hours, delivery price, discount code | `lib/shop.ts` |
| Cakes, sizes and prices | `lib/cakes.ts` |
| Designer choices | `lib/design.ts` |
| Hero slides | `lib/hero.ts` |
| Logo | `components/Logo.tsx`, `app/icon.svg` |
| Colors and layout | `app/globals.css` |

Every cake is described by a short recipe in `lib/cakes.ts`. The 3D models and the pictures come from that recipe. To draw the pictures again you need Google Chrome and a folder that has `puppeteer-core` installed:

```bash
node scripts/bake.mjs /path/to/that/folder
```

## Built with

Next.js, React, three.js, TypeScript and MongoDB. Fonts: Gloock and Instrument Sans (SIL Open Font License).

Designed and built by [Progriso](https://progriso.com).
