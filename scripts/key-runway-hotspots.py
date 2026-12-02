"""Re-key runway hotspots from real footage on a plain light background.

Finds the mannequin in every 6th frame (anything clearly darker or more colourful than the
studio), estimates its full height (from the feet while they are in frame, then from shoulder
width once they leave it) and places the cap / top / bottom boxes by body proportion.
Writes the keys into src/data/runway.json. Usage: python scripts/key-runway-hotspots.py [look-01 ...]
Optional: --preview DIR writes frames with the boxes drawn, for checking.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'src' / 'data' / 'runway.json'
STEP = 6
SCALE = 4  # analyse at 1/4 size

# body proportions, fraction of full height measured from the top of the cap
BOX = {
    'cap': (0.000, 0.075, 0.12),   # y0, y1, width
    'top': (0.150, 0.470, 0.30),
    'bottom': (0.520, 0.900, 0.20),
}


def mask_of(img):
    a = np.asarray(img.convert('RGB'), dtype=np.int16)
    h, w, _ = a.shape
    corners = np.concatenate([a[:h // 8, :w // 8].reshape(-1, 3), a[:h // 8, -w // 8:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    diff = np.abs(a - bg).max(axis=2)
    return diff > 38


def measure(mask, H_prev, k):
    h, w = mask.shape
    rows = np.where(mask[:, w // 5: 4 * w // 5].sum(axis=1) >= 2)[0]
    top = rows.min()
    bottom = rows.max()
    feet_in = bottom < h * 0.96

    def body_width(H):
        # widest point of the body (shoulders + arms) between chest and hips
        y0, y1 = int(top + 0.15 * H), int(min(h, top + 0.45 * H))
        band = mask[y0:max(y0 + 1, y1)]
        widths = [(np.where(r)[0].max() - np.where(r)[0].min()) for r in band if r.any()]
        return float(np.percentile(widths, 90)) if widths else 0.0

    if feet_in:
        H = bottom - top
    else:
        H = H_prev
        for _ in range(5):
            H = max(H_prev, k * body_width(H))  # walking toward camera: never shrinks
    cx = float(np.median(np.where(mask[top: min(h, top + int(0.5 * H))])[1]))
    return top, H, cx, feet_in, body_width(H)


def key_look(look, preview=None):
    folder = ROOT / ('public' + look['path'])
    n = look['frames']
    frames = sorted(set(list(range(0, n, STEP)) + [n - 1]))
    out = {k: [] for k in BOX}
    H_prev, ks = None, []
    W = Hh = None
    for f in frames:
        img = Image.open(folder / f'{f + 1:04d}.webp')
        W, Hh = img.size
        small = img.resize((W // SCALE, Hh // SCALE))
        m = mask_of(small)
        k = float(np.median(ks)) if ks else 3.6
        top, H, cx, feet_in, sw = measure(m, H_prev, k)
        if feet_in and sw:
            ks.append(H / sw)
        H_prev = H
        sh, sw_ = m.shape
        for kind, (y0, y1, bw) in BOX.items():
            ya = (top + y0 * H) / sh
            yb = min(1.0, (top + y1 * H) / sh)
            ww = bw * H / sw_
            out[kind].append({'f': f, 'x': round(cx / sw_ - ww / 2, 3), 'y': round(ya, 3),
                              'w': round(ww, 3), 'h': round(max(0.01, yb - ya), 3)})
        if preview:
            d = ImageDraw.Draw(img)
            for kind in BOX:
                b = out[kind][-1]
                d.rectangle([b['x'] * W, b['y'] * Hh, (b['x'] + b['w']) * W, (b['y'] + b['h']) * Hh], outline='red', width=4)
            img.convert('RGB').resize((W // 4, Hh // 4)).save(Path(preview) / f"{look['id']}-{f:03d}.jpg")
    return out


def main():
    args = sys.argv[1:]
    preview = None
    if '--preview' in args:
        i = args.index('--preview')
        preview = args[i + 1]
        Path(preview).mkdir(parents=True, exist_ok=True)
        del args[i:i + 2]
    runway = json.loads(MANIFEST.read_text(encoding='utf8'))
    for look in runway['looks']:
        if look.get('placeholder') is not False or (args and look['id'] not in args):
            continue
        keys = key_look(look, preview)
        for h, kind in zip(look['hotspots'], ['top', 'bottom', 'cap']):
            h['keys'] = keys[kind]
        print(f"{look['id']}: {len(keys['top'])} keys per garment")
    MANIFEST.write_text(json.dumps(runway, indent=2) + '\n', encoding='utf8')


if __name__ == '__main__':
    main()
