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

### Adding a product photo

1. Generate a 4:5 front shot of the colourway on the paper-grey backdrop (#E4E1D8); reuse the prompt in `CREDITS.md`.
2. `ffmpeg -i shot.jpg -vf "scale=1200:-2" -c:v libwebp -quality 82 public/products/<id>-<colour>.webp`
3. Add `"<productId>:<Colour name>": "/products/<file>.webp"` to `src/data/productPhotos.json`.
   Every card, quick view, bag line and product page picks it up; the detail view is a crop of it.
4. Add a row to `CREDITS.md`.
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

1. Generate one short walk-toward-camera clip per look (4 looks, see `LOOKS` in
   `scripts/make-placeholder-runway.mjs` for which products each look wears).
2. Extract frames, e.g. `ffmpeg -i look-01.mp4 -vf "fps=16,scale=1600:-2" -c:v libwebp -quality 78 public/runway/look-01/%04d.webp`
3. In `src/data/runway.json` set `"placeholder": false`, and per look set `"ext": "webp"` and
   `"frames"` to the frame count. Adjust the hotspot keyframes (normalised x/y/w/h per frame)
   so the shop dots sit on each garment.
4. Add the tool, date and prompts to a `CREDITS.md`. The on-page label switches from
   "Placeholder frames" to "AI-generated runway footage" automatically.

To regenerate the placeholders: `node scripts/make-placeholder-runway.mjs`.

## Deploy

Static site. On Vercel: framework preset **Vite**, build `npm run build`, output `dist`.
`vercel.json` rewrites client-side routes (`/product/...`, `/checkout`) to `index.html`.
