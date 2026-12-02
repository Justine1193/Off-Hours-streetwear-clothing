"""Cut the garment out of each product's opener photo (plain studio backdrop -> transparent).

Picks one colourway per product (the brightest, so it reads on the dark track openers),
flood-fills the backdrop from the image edges by colour distance, feathers the edge and
writes public/products/cutouts/<productId>.webp plus src/data/cutouts.json.
Usage: python scripts/make-cutouts.py [--preview DIR]
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'products' / 'cutouts'
products = json.loads((ROOT / 'src/data/products.json').read_text(encoding='utf8'))
photos = json.loads((ROOT / 'src/data/productPhotos.json').read_text(encoding='utf8'))
LIGHT = {'Photocopy', 'Ash'}
# photos with a known flaw, left out of the openers until regenerated
SKIP = {'oh-b2-04': 'Toner front photo has stray prompt text printed on it'}
TOL = 26  # colour distance that still counts as backdrop (incl. soft floor shadow)


def lum(hexc):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + (max(r, g, b) - min(r, g, b))  # bright or colourful


def flood(cand, seed=None):
    """Connected region of `cand` reachable from `seed` (default: the border), via iterative dilation."""
    if seed is None:
        seed = np.zeros_like(cand)
        seed[0, :], seed[-1, :], seed[:, 0], seed[:, -1] = cand[0, :], cand[-1, :], cand[:, 0], cand[:, -1]
    reg = seed & cand
    while True:
        grow = reg.copy()
        grow[1:] |= reg[:-1]; grow[:-1] |= reg[1:]; grow[:, 1:] |= reg[:, :-1]; grow[:, :-1] |= reg[:, 1:]
        grow &= cand
        if (grow == reg).all():
            return reg
        reg = grow


def cut(path, shadow=False):
    img = Image.open(path).convert('RGB')
    a = np.asarray(img, dtype=np.int16)
    h, w, _ = a.shape
    edge = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    # backdrop brightness drifts top to bottom: compare each row with its own edge colour
    row_bg = np.median(np.concatenate([a[:, :12], a[:, -12:]], axis=1), axis=1)  # (h, 3)
    dist = np.abs(a - row_bg[:, None, :]).max(axis=2)
    cand = dist < TOL
    if shadow:
        # the soft floor shadow under a cap brim: warm, greyish, fairly light. Only reachable from the
        # backdrop, so enclosed light panels on the cap itself stay.
        sat = a.max(axis=2) - a.min(axis=2)
        warm = a[..., 0] >= a[..., 2]  # backdrop shadow is warm grey; navy caps are not
        cand |= (sat < 45) & warm & (a.mean(axis=2) > 55)
    fg = ~flood(cand)
    # keep only the garment: the part connected to the middle of the picture (drops stray specks)
    seed = np.zeros_like(fg)
    seed[h * 2 // 5: h * 3 // 5, w * 2 // 5: w * 3 // 5] = True
    fg = flood(fg, seed)
    alpha = Image.fromarray(np.where(fg, 255, 0).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = img.convert('RGBA')
    out.putalpha(alpha)
    return out.crop(out.getbbox())


def main():
    preview = None
    if '--preview' in sys.argv:
        preview = Path(sys.argv[sys.argv.index('--preview') + 1])
        preview.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for p in products:
        options = [c for c in p['colors'] if photos.get(f"{p['id']}:{c['name']}", {}).get('front')]
        if not options or p['id'] in SKIP:
            continue
        # light colourways sit too close to the backdrop to cut out cleanly; avoid them when possible
        usable = [c for c in options if c['name'] not in LIGHT] or options
        c = max(usable, key=lambda c: lum(c['hex']))
        src = ROOT / ('public' + photos[f"{p['id']}:{c['name']}"]['front'])
        img = cut(src, shadow=p['kind'] == 'cap')
        name = f"{p['id']}.webp"
        img.save(OUT / name, quality=85)
        manifest[p['id']] = {'src': f'/products/cutouts/{name}', 'color': c['name'], 'w': img.width, 'h': img.height}
        if preview:
            board = Image.new('RGB', img.size, (20, 20, 20))
            board.paste(img, (0, 0), img)
            board.thumbnail((300, 300))
            board.save(preview / f"{p['id']}.jpg")
        print(f"{p['id']} {c['name']:<15} {img.width}x{img.height}")
    (ROOT / 'src/data/cutouts.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')


if __name__ == '__main__':
    main()
