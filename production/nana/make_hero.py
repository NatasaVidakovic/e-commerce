"""Compose the phone hero: real studio photos of several pieces standing side by side on one shelf.

Each piece is cut out of its studio photo (the same GrabCut as make_cover.py) and set on a cream and
dune-sand background in the brand colours, with a soft shadow, so the row reads as one calm scene.
Writes client/public/brand/nana/hero-shelf.jpg (1000 x 1500).
"""
import importlib.util
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('make_cover', HERE / 'make_cover.py')
mc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mc)

# Upright for phones: an empty cream wall above for the logo and words, the shelf of pieces below.
W, H = 1000, 1500
BASELINE = int(H * 0.90)
# Piece, its height relative to the tallest, where its centre sits (0..1 of the width), and the box
# (fractions of its studio photo) that holds the piece, so the cut-out takes nothing of the backdrop.
PIECES = [
    ('cumulis-lampa-studio.png', 1.00, 0.15, (0.22, 0.04, 0.78, 0.92)),
    ('zara-vaza-studio.png', 0.72, 0.35, (0.29, 0.12, 0.71, 0.84)),
    ('aurelia-vaza-studio.png', 0.80, 0.54, (0.18, 0.12, 0.90, 0.90)),
    ('duga-saksija-studio.png', 0.30, 0.74, (0.08, 0.30, 0.92, 0.84)),
    ('svijecnjaci-stapici-studio.png', 0.56, 0.91, (0.26, 0.24, 0.74, 0.90)),
]
TALLEST = int(H * 0.33)


def background() -> np.ndarray:
    # BGR. Cream wall above, a slightly deeper sand shelf below, both warm and light.
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    wall_top, wall_bottom = np.array([234, 241, 247], np.float32), np.array([222, 232, 240], np.float32)
    shelf_top, shelf_bottom = np.array([208, 221, 232], np.float32), np.array([200, 214, 227], np.float32)
    img = wall_top + (wall_bottom - wall_top) * y
    shelf = BASELINE - 26
    t = np.clip((np.arange(H)[:, None, None] - shelf) / (H - shelf), 0, 1).astype(np.float32)
    shelf_colour = shelf_top + (shelf_bottom - shelf_top) * t
    img = np.where(np.arange(H)[:, None, None] >= shelf, shelf_colour, img)
    return np.broadcast_to(img, (H, W, 3)).copy()


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else mc.ROOT / 'client/public/brand/nana/hero-shelf.jpg'
    target = out.open('wb')  # opened first: the cut-outs take a while
    canvas = background()
    for name, height, x, rect in PIECES:
        img = cv2.imread(str(mc.DECOR / name))
        img = cv2.resize(img, (720, 720), interpolation=cv2.INTER_AREA)  # smaller is plenty and much faster
        alpha = mc.cut_out(img, rect)
        ys, xs = np.where(alpha > 0.4)
        piece, a = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32), alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        scale = TALLEST * height / piece.shape[0]
        piece = cv2.resize(piece, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        a = cv2.resize(a, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        ph, pw = a.shape
        left = min(max(int(W * x - pw / 2), 12), W - pw - 12)  # keep every piece inside the picture
        top = BASELINE - ph
        shadow = np.zeros((H, W), np.float32)
        cv2.ellipse(shadow, (left + pw // 2, BASELINE - 3), (int(pw * 0.5), max(8, int(pw * 0.07))), 0, 0, 360, 1, -1)
        canvas *= 1 - (cv2.GaussianBlur(shadow, (0, 0), 16) * 0.28)[..., None]
        region = canvas[top:top + ph, left:left + pw]
        canvas[top:top + ph, left:left + pw] = region * (1 - a[..., None]) + piece * a[..., None]
    ok, data = cv2.imencode('.jpg', canvas.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
    with target:
        target.write(data.tobytes())
    print(out)


if __name__ == '__main__':
    main()
