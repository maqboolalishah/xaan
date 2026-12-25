# XAAN

Online store and admin for XAAN bags. Next.js 16, Tailwind 4, Motion. No database yet: everything is saved in the `.data` folder on this computer.

## Run it

```bash
npm install
npm run dev -- -p 4500
```

- Store: http://localhost:4500
- Admin: http://localhost:4500/admin. The password is `ADMIN_PASSWORD` in `.env.local`. Change it there and restart.

`npm test` runs the shop rules (stock, orders, drops, sign-in).

## Everyday jobs, all in the admin

| Job | Where |
| --- | --- |
| Add a bag or charm, photos, colours, stock, price | Products |
| Plan a launch with a countdown | Drops, then pick the drop on the product |
| Move an order along, mark it paid, message the customer | Orders |
| See who joined the email list | Email list |
| Homepage bag and headline, delivery fee, bank details, WhatsApp, socials | Settings |

Photos: PNG with a transparent background looks best. To start again with the sample shop, stop the server and delete `.data`.

## Volume 1

The shop opens with one bag, The Night Pack. The other six sample bags are hidden, not deleted: open one in Products and tick "Show in the shop" to bring it back. With one bag, the grids show close-ups from `public/details` (listed in `components/store/bag-grid.tsx`). With two or more they go back to normal by themselves.

The hero film is `public/hero/skate.mp4`, with its first frame in `skate.webp`. Swap both files to change it. It is a free clip from Mixkit.

The "Live your life." film is `public/film/live.mp4`, cut from the brand's Instagram reel without its music (`components/home/film-feature.tsx`). It shows while The Night Pack is in the shop.

"Made in Pakistan" is the swing tag in `components/made-in.tsx`, and it is also in the footer and on every bag's page.

## Before going live

1. **Connect a database.** Hosts like Vercel don't keep local files. Until there is one, the site runs there as a showcase: every page works, but online orders, sign-ups and admin edits are politely refused, and the cart sends orders to WhatsApp instead (`SHOWCASE` in `lib/data/index.ts`, make it false once the database is in). Write one file that implements `lib/data/source.ts` (copy the rules in `lib/data/local.ts`, and make `createOrder` a single database transaction) and swap it in `lib/data/index.ts`. Uploaded photos go through `saveUpload` in the same file.
2. Set `ADMIN_PASSWORD` (long) and `NEXT_PUBLIC_SITE_URL` on the host.
3. Replace the sample products, prices, sizes, stock and photos.
4. Read the pages in `content/pages.ts`. Have the privacy page and terms checked.
5. Fill in Settings: WhatsApp, email, socials, bank details.
6. Emails and SMS are not sent yet (order confirmations, drop alerts).

## Where things are

- `app/(store)`, `components/store`, `components/home`, `components/heroes`: the shop
- `app/admin`, `components/admin`, `app/actions/admin.ts`: the admin, kept apart so it can become its own app
- `components/wordmark.tsx`: the logo. `lib/looks.ts` and `public/lookbook`: the lookbook
- `components/home/charm-bar.tsx`: charm positions are matched to each bag photo. Adjust `hooks` in `FITS` if you change The Night Pack's front photo.
- `design-source`: original cut-outs and the scripts that recoloured them

The hidden sample bags are from Unsplash (free licence), edited. The Night Pack, the film and the lookbook are the brand's own photos.
