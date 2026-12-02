# Off Hours — Drop 01 · Build Plan

A **demo** streetwear store (hoodies, crewnecks, cargos, caps) for the Field Notebook portfolio.
It replaces the "Vell Lookbook" sample. Nothing ships. Payments are Stripe **test mode** only.
Runway imagery is **AI-generated** and labelled as such.

---

## 1. Creative direction

A real store shown as a streetwear zine "drop". The reference is the *principle* behind an
editorial product launch (a numbered edition, chapters, huge type, scroll as story). We take
only that principle and none of the look.

| Principle | Off Hours version |
|---|---|
| Numbered edition | **Drop 01**, stamped like a rubber stamp / label-maker strip |
| Chapters | Vinyl-style **tracklist**: A1 Hoodies · A2 Crewnecks · B1 Cargos · B2 Caps (Side A / Side B) |
| Full-bleed art + giant title | Full-screen runway shot + giant **condensed** grotesk title |
| Collage | Photocopy grain, halftone dots, stickers, masking tape, marker scribbles, price-gun tags |
| Transitions | **Halftone wipes** (dot-size ramp mask) and zine **page turns** |
| Frame expansion | Models **walk toward the viewer** on scroll (canvas image sequence) |

**Never used:** golden-ratio frames, Roman numerals, torn paper, serif drop caps, Renaissance art,
Shopify branding or any real brand, client or review.

**Palette:** off-white photocopy paper `#EDEBE4`, toner black `#111`, one hi-vis accent
(safety orange `#FF5A1F`), plus sticker yellow `#F4E04D` used sparingly.
**Type:** condensed display (Anton or Bebas Neue, free/OFL) for giant titles; a mono
(JetBrains Mono / Space Mono, OFL) for tracklist, prices, labels. Self-hosted via `@fontsource`.

**Honesty labels (always visible somewhere on screen):** "DEMO STORE" sticker in the header,
"AI-GENERATED RUNWAY" tag on every runway frame / chapter shot, and a footer note:
*"Demo store — nothing ships, test payments only."* No fake reviews, ratings or "as seen in".

---

## 2. Page structure

```
/                       Home (one long scroll)
  ├─ Intro              "OFF HOURS — DROP 01" mark, countdown-style opener (03…02…01 → DROP)
  ├─ Runway (signature) pinned canvas stage, 4 looks walk toward you; tap garment → quick view
  ├─ Tracklist index    A1 / A2 / B1 / B2 with durations-as-item-counts (e.g. "A1 Hoodies ……… 06")
  ├─ Chapter A1…B2      full-screen runway shot + giant title → halftone wipe → zine product grid
  └─ Footer             demo note, AI note, credits, link back to portfolio
/product/:slug          Product page
/success, /cancel       Stripe return pages
Bag drawer              global, slides in from right
Bag pill                small floating pill (count + total) that follows down the page
```

---

## 3. Tech stack

- **Vite + React** (JS, no TS, matching the portfolio), React Router for `/product/:slug`.
- **GSAP + ScrollTrigger**, **Lenis** driven from `gsap.ticker` (one render loop) — adapted from
  the portfolio's `smoothScroll.js`. All animation in `gsap.context()` with `ctx.revert()` cleanup.
- **Zustand** cart store with `persist` middleware → `localStorage` (`offhours-bag-v1`).
- **Stripe Checkout Session** created by one Vercel serverless function `api/checkout.js`.
  - Server re-prices every line from `products.json` (client sends only `{ id, color, size, qty }`),
    so the browser can't set its own prices.
  - Uses `price_data` inline (no Stripe dashboard products needed).
  - Refuses to run unless the key starts with `sk_test_` — a hard guard against live keys.
  - Keys from env vars only: `STRIPE_SECRET_KEY`, `SITE_URL`. `.env.example` committed, `.env*` ignored.
- Local dev: `vercel dev` runs Vite + `/api` together. Fallback if the user doesn't want the Vercel CLI:
  a tiny Vite dev-server middleware that mounts the same `api/checkout.js` handler.
- **ESLint** (flat config, react-hooks plugin). `npm run lint` and `npm run build` must pass.

```
off-hours/
  api/checkout.js
  public/runway/look-01/0001.webp …     image sequences
  public/products/…                     product shots
  src/
    data/products.json
    lib/smoothScroll.js  lib/money.js  lib/motion.js (reduced-motion helper)
    store/bag.js
    components/  Intro, Runway, Tracklist, Chapter, ProductGrid, ProductCard,
                 BagDrawer, BagPill, QuickView, SizeGuide, Sticker, Tape, HalftoneWipe, Footer
    pages/  Home, Product, Success, Cancel
    styles/  tokens.css, zine.css (grain, halftone, sticker, tape utilities)
  .env.example  .claude/launch.json  README.md  PLAN.md
```

---

## 4. Data — `products.json`

~16 made-up products (4–6 per chapter). Shape:

```json
{
  "id": "oh-hd-01",
  "slug": "night-shift-hoodie",
  "chapter": "A1",
  "name": "Night Shift Hoodie",
  "price": 8800,                         // cents
  "currency": "usd",
  "colors": [{ "name": "Toner", "hex": "#151515", "images": ["…"] }],
  "sizes": ["XS","S","M","L","XL","XXL"],
  "soldOut": ["XXL"],
  "fit": "Boxy, dropped shoulder",
  "details": ["450gsm brushed fleece", "…"],
  "sizeGuide": "tops",                   // → shared size tables (tops / bottoms / caps)
  "look": 1                              // which runway look wears it (for quick view)
}
```

Product names/copy are invented and clearly part of a fictional brand.

---

## 5. Build order (each step checked in the browser via `.claude/launch.json`)

### Step 1 — Shop works
- `products.json`, Home with a plain grid (no zine styling yet).
- Product page: image gallery (thumbs + swipe on mobile), colour swatches (swap gallery),
  size picker (sold-out sizes disabled), size-guide modal (cm/in toggle), **sticky add-to-bag** bar.
- Bag drawer: line items, qty +/-, remove, subtotal, "Checkout (test)" button; focus trap, Esc to close.
- `api/checkout.js` → Stripe Checkout Session → redirect → `/success` clears bag, `/cancel` keeps it.
- **Check:** browse → add → checkout with `4242 4242 4242 4242` → success page.

### Step 2 — Zine look
- Tokens, fonts, photocopy grain (SVG `feTurbulence` overlay, static, cheap), halftone utility
  (CSS radial-gradient dot screen), stickers (rotated, die-cut shadow), tape strips, marker
  scribbles (hand-drawn SVG paths, stroke-draw on enter).
- Giant condensed type, price-gun price tags, label-maker strips for "DROP 01".
- Tracklist nav: sticky side/top index A1·A2·B1·B2 with the active track highlighted while scrolling,
  click = Lenis `scrollTo`.

### Step 3 — Runway (signature)
- Pinned stage (`pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true`).
- Canvas renders an **image sequence** per look (~48–72 frames each, WebP, ~1280px; ~720px on mobile).
  Scroll progress → frame index; drawn in the GSAP ticker only when the index changes (no React state
  in the scrub loop). Smooth in both directions because every frame is a pre-decoded `ImageBitmap`.
- Progressive loading: first frame of each look + every 4th frame first, then fill in; draw nearest loaded frame.
- Between looks: a halftone wipe + look number ("LOOK 02 / 04") on a label-maker strip.
- **Tap the garment** → Quick View (hit-area rectangle per look/frame range in `runway.json`) with
  colour/size + add to bag without leaving the runway.
- **Bag pill** follows down the page (fixed, springs in once the bag has items, pulses on add).

### Step 4 — Polish
- Mobile: shorter pin distance, smaller frame set, thumb-reachable add-to-bag and pill.
- `prefers-reduced-motion`: no Lenis, no pinning, runway becomes a static grid of four looks
  (one still each), wipes become instant cuts.
- Loading states: intro countdown doubles as the preloader (first frames); skeletons for product images;
  disabled/"redirecting…" state on checkout.
- Deploy-ready: `vercel.json` SPA rewrite (excluding `/api`), env docs in README.
- `npm run lint` + `npm run build` clean.

---

## 6. Runway footage — dependency

**Creative Claw is now authorised** (2026-12-02), so the runway uses **real AI-generated frames**:

- First a model/outfit reference still per look, so each look stays consistent. Then a short
  walk-toward-camera clip per look (4 looks, ~3–4 s each), extracted with ffmpeg to ~48–72 WebP frames.
  Also one hero still per chapter (4) and product flats per colourway.
- One shared style prompt: studio grey backdrop, hard flash, high contrast, so the photocopy and
  halftone treatment reads well. Only invented garments, no real logos or brands, no likeness of real people.
- Every generated file gets a line in `CREDITS.md` (tool, date, prompt), and the site shows the
  "AI-generated" tag on it.
- I'll give you a credit-cost estimate and check with you before running the generation batch.
- Step 1 (shop) doesn't need the footage, so I'll build it on labelled placeholder frames drawn in code.
  The real frames are a drop-in folder swap when they're ready.

---

## 7. Done when

- Store runs locally end to end: browse → add to bag → Stripe test checkout succeeds with a test card.
- Runway scroll works on desktop and mobile (both scroll directions).
- `npm run lint` and `npm run build` pass.
- You've reviewed it in the browser.
- `git init` done with local commits. **No push and no deploy** without your OK.

## 8. Things I need from you

1. OK on this plan (or changes).
2. A Stripe **test** secret key (`sk_test_…`) in `E:\PROJECT\off-hours\.env.local` — you paste it
   yourself; I never see or commit it. (Until then I can build and test everything except the
   final redirect.)
3. A go-ahead on the AI generation cost estimate when we reach Step 3.
4. Whether `vercel dev` (needs the Vercel CLI) is fine for local runs, or you'd rather use the
   plain Vite middleware fallback.
