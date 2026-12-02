# Off Hours — Drop 01

A **demo** streetwear store built as a portfolio piece: hoodies, crewnecks, cargos and caps
presented as a zine-style "drop", with a scroll-driven runway where each look walks toward you.

> **Showcase only.** Off Hours is a made-up brand. There are no payments of any kind, nothing
> ships, and no personal data is collected. Checkout is a front-end demo that ends in a
> made-up order number.

## Honesty notes

- **Runway imagery:** the runway is built to show **AI-generated** walk footage, labelled as such
  on the site. Right now it uses **code-generated placeholder frames**, each stamped
  "PLACEHOLDER — AI RUNWAY FOOTAGE PENDING", and the page says so too.
- **Product images:** being replaced one colourway at a time with **AI-generated** product photos
  (Creative Claw), each tagged "AI-generated" on the site and listed in `CREDITS.md`. The rest are
  still code-drawn placeholders, stamped "PLACEHOLDER".

### Adding product photos

1. `PROMPTS.md` has a ready-to-paste prompt for every colourway, front and back (66 in all), each
   with the file name to save it under. Designs live in `scripts/designs.mjs`; after editing them,
   run `npm run photos:prompts` to rewrite `PROMPTS.md`.
2. Save the images into `incoming/` (git-ignored) under those names, e.g. `night-shift-hoodie--toner--front.png`.
3. `npm run photos:import` crops each to 4:5, writes `public/products/<id>-<colour>-<view>.webp`,
   maps it in `src/data/productPhotos.json`, adds a row to `CREDITS.md` and moves the original to
   `incoming/done/`. Set `PHOTO_SOURCE` to credit a different tool. Every card, quick view, bag line
   and product page picks the photos up; the detail view is a crop of the front.
- No real models, brands, customers, reviews or press. Product names and copy are invented.

## Run it

```bash
npm install
npm run dev      # http://localhost:5180
npm run lint
npm run build    # static output in dist/
npm run preview  # serve the production build
```

No environment variables, API keys or server code are needed.

## What's inside

| Part | Where |
|---|---|
| Catalogue (16 products, 4 tracks) | `src/data/products.json`, `src/data/sizeGuides.json` |
| Bag (Zustand, saved to `localStorage`) | `src/store/bag.js` |
| Runway: pinned canvas image sequence scrubbed by scroll | `src/components/Runway.jsx`, `src/data/runway.json` |
| Quick view from the runway | `src/components/QuickView.jsx` |
| Zine kit (grain, stickers, tape, label strips, price tags, scribbles) | `src/components/zine/Zine.jsx`, `src/styles/zine.css` |
| Smooth scroll (Lenis on the GSAP ticker: one render loop) | `src/lib/smoothScroll.js` |
| Demo checkout | `src/pages/Checkout.jsx`, `src/pages/Success.jsx` |

**Tracklist:** Side A — A1 Hoodies, A2 Crewnecks. Side B — B1 Cargos, B2 Caps.

### Motion and accessibility

- All GSAP work lives in `gsap.context()` and is reverted on unmount.
- The runway draws a canvas frame only when the frame index changes, inside GSAP's ticker;
  no React state updates in the scroll loop. Frames load progressively (first frames, then
  every 8th, 4th, 2nd, then the rest).
- `prefers-reduced-motion`: no Lenis, no pinning, no countdown opener; the runway becomes four
  still looks with shop buttons, and wipes and tilts are static.
- Bag, quick view and size guide use native `<dialog>` (focus trap, Esc to close).

## Swapping in the AI runway footage

1. `npm run runway:prompts` writes `RUNWAY-PROMPTS.md` (a start-frame image prompt and a Veo walk
   prompt per look, a faceless mannequin wearing that look's products) and copies each look's
   product photos as JPG references into `incoming/runway-refs/look-0N/`.
2. Save each walk clip as `incoming/look-0N.mp4` and run `npm run runway:import`. It cuts the clip
   into 12 fps webp frames (`RUNWAY_FPS` to change), marks that look `placeholder: false`, stretches
   its hotspot keyframes to the new length, adds a row to `CREDITS.md`, and saves a contact sheet
   in `incoming/done/` for checking where the shop dots should sit.
3. `npm run runway:keys` (Python with Pillow + NumPy) finds the mannequin against the plain studio
   background and re-keys the cap / top / bottom shop dots for every real look. Add
   `-- --preview <folder>` to write frames with the boxes drawn. Fine-tune by hand in
   `src/data/runway.json` (normalised x/y/w/h per frame) if needed. The on-page label follows how
   many looks are real footage.

To regenerate the placeholders: `node scripts/make-placeholder-runway.mjs`.

## Deploy

Static site. On Vercel: framework preset **Vite**, build `npm run build`, output `dist`.
`vercel.json` rewrites client-side routes (`/product/...`, `/checkout`) to `index.html`.
