"""Make a light studio cover image from a real product photo.

The piece is cut out of the photo (OpenCV GrabCut), recoloured to a warm white or a soft brown
while its own shading and print layers are kept, and set on the same light studio background as
the other covers, with a soft shadow. The original photos stay in the product gallery.

Usage: python make_cover.py <slug> <source image> [white|brown] [--rect x0 y0 x1 y1] [--keep-colour]
The rectangle (fractions of width and height) marks where the piece is; default is the whole photo
minus a small margin. Writes client/public/brand/nana/products/decor/<slug>-studio.png.
"""
import argparse
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
DECOR = ROOT / 'client/public/brand/nana/products/decor'
SIZE = 1254
TONES = {'white': (246, 241, 234), 'brown': (200, 172, 145)}  # RGB


def cut_out(img: np.ndarray, rect: tuple[float, float, float, float]) -> np.ndarray:
    h, w = img.shape[:2]
    x0, y0, x1, y1 = rect
    r = (int(x0 * w), int(y0 * h), int((x1 - x0) * w), int((y1 - y0) * h))
    mask = np.zeros((h, w), np.uint8)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, r, bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(fg)
    if count > 1:
        keep = 1 + np.argsort(stats[1:, cv2.CC_STAT_AREA])[::-1]
        largest = stats[keep[0], cv2.CC_STAT_AREA]
        fg = np.isin(labels, [k for k in keep if stats[k, cv2.CC_STAT_AREA] > largest * 0.08]).astype(np.uint8) * 255
    return cv2.GaussianBlur(fg, (5, 5), 0).astype(np.float32) / 255


def recolour(img: np.ndarray, alpha: np.ndarray, tone: str) -> np.ndarray:
    lum = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    inside = lum[alpha > 0.5]
    lo, hi = np.percentile(inside, 3), np.percentile(inside, 97)
    shade = np.clip((lum - lo) / max(hi - lo, 1), 0, 1)
    # Keep the piece's own light and shadow, lifted into a pale range.
    shade = 0.74 + 0.26 * shade
    base = np.array(TONES[tone][::-1], np.float32)
    return np.clip(shade[..., None] * base[None, None, :], 0, 255)


def studio(piece: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    ys, xs = np.where(alpha > 0.4)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    piece, alpha = piece[y0:y1, x0:x1], alpha[y0:y1, x0:x1]
    scale = min(SIZE * 0.66 / piece.shape[0], SIZE * 0.66 / piece.shape[1])
    piece = cv2.resize(piece, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    alpha = cv2.resize(alpha, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    ph, pw = alpha.shape
    # Warm light background, a touch darker towards the bottom, like the other studio covers.
    grad = np.linspace(0, 1, SIZE, dtype=np.float32)[:, None]
    # BGR: a warm light grey, like the other studio covers.
    top, bottom = np.array([222, 226, 230], np.float32), np.array([204, 210, 216], np.float32)
    bg = (top + (bottom - top) * grad[..., None]) * np.ones((SIZE, SIZE, 1), np.float32)
    left, top_y = (SIZE - pw) // 2, int(SIZE * 0.80) - ph
    shadow = np.zeros((SIZE, SIZE), np.float32)
    cy = top_y + ph
    cv2.ellipse(shadow, (left + pw // 2, cy - 4), (int(pw * 0.46), max(10, int(pw * 0.06))), 0, 0, 360, 1, -1)
    shadow = cv2.GaussianBlur(shadow, (0, 0), 22) * 0.32
    bg *= (1 - shadow[..., None])
    region = bg[top_y:top_y + ph, left:left + pw]
    a = alpha[..., None]
    bg[top_y:top_y + ph, left:left + pw] = region * (1 - a) + piece * a
    return bg.astype(np.uint8)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('slug')
    ap.add_argument('source')
    ap.add_argument('tone', nargs='?', default='white', choices=list(TONES))
    ap.add_argument('--rect', nargs=4, type=float, default=[0.04, 0.04, 0.96, 0.96])
    ap.add_argument('--keep-colour', action='store_true')
    args = ap.parse_args()
    img = cv2.imread(str(DECOR / args.source))
    if img is None:
        raise SystemExit(f'Cannot read {args.source}')
    if max(img.shape[:2]) > 1400:
        f = 1400 / max(img.shape[:2])
        img = cv2.resize(img, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
    alpha = cut_out(img, tuple(args.rect))
    piece = img.astype(np.float32) if args.keep_colour else recolour(img, alpha, args.tone)
    out = DECOR / f'{args.slug}-studio.png'
    cv2.imwrite(str(out), studio(piece, alpha))
    print(out.name)


if __name__ == '__main__':
    main()
