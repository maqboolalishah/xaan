# XAAN: design

Status: approved and built 2026-12-26. The owner picked hero A (swipe). Hero B lives on as the charm bar section.

**Intent.** A store for a new bag brand, for Gen Z and Gen Alpha. Louder and more polished than wearagain, with smooth, light animation, and an admin for adding products.

**Goals.** Shop, product, wishlist, cart and checkout (cash on delivery, bank transfer; Rs). Admin at /admin: products, photos, colours, stock, drops, orders, settings.
**Non-goals.** Auctions, "sell to us", condition reports, card payments. No database or third-party API until the owner asks, just before launch.
**Anti-goals.** Anything that looks like a template. Data that vanishes on restart. An open admin on a public URL.

## Look
- Chocolate `#2a1610`, white, acid lime `#d6ff3f`. Lime is a fill only, never text on white.
- Bricolage Grotesque (headlines), Geist (text, prices).
- Wordmark: both A's are tote bags. Stand-in until the owner supplies a logo.
- Motion: one idea per screen, springs, `prefers-reduced-motion` respected.

## Approaches
1. **One Next.js app, admin in its own route group and folders, data behind one interface (chosen).** Works without a database and can be split later.
2. Two apps from day one (as planned for wearagain): needless setup while there is no shared database.
3. Copy wearagain and restyle: brings along auctions and second-hand logic.

## Data
A `DataSource` interface with a local version (JSON file plus uploaded photos on disk, survives restarts) and later a Supabase/Cloudinary version. Local files do not persist on Vercel, so the database must be connected before deployment. Real admin sign-in must exist before deployment too.

## Images
Bag photos are from Unsplash (free licence), cut out and recoloured as stand-ins. Names and prices are samples.
