"""Home page covers from the real photos: one calm, light, cream tone for every product.

Nothing is cut out or painted in. Each cover is a real photo of the printed piece, cropped square close around it (little wall or floor),
white-balanced, gently lifted towards a light cream and with loud colours softened, so all covers
on the home page read as one set. The original photos stay untouched in the product gallery.

Usage: python make_home_covers.py [slug ...]      (no slugs: every product in COVERS)
Writes client/public/brand/nana/products/decor/<slug>-cover.jpg and sets primaryImage in catalog.json.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DECOR = ROOT / 'client/public/brand/nana/products/decor'
CATALOG = HERE / 'catalog.json'
SIZE = 1000

# slug: (source photo, centre x, centre y, crop side as a fraction of the shorter side, colour)
# colour: 'keep' leaves the piece's colour as it is (already light or neutral), 'soft' tones it
# down, 'mute' takes most of a loud colour out so it sits with the cream pieces.
COVERS = {
    'cumulis-lampa': ('1', .42, .5, 1, 'soft'),
    'tronozac-lampa': ('1', .5, .5, 1, 'keep'),
    'rebrasta-led-lampa': ('1', .5, .5, 1, 'keep'),
    'lisnata-lampa': ('1', .5, .4, 1, 'soft'),
    'valovita-lampa': ('2', .5, .55, 1, 'mute'),
    'origami-lampica': ('1', .5, .5, 1, 'soft'),
    'curved-vaza': ('1', .5, .5, 1, 'soft'),
    'zephyr-vaza': ('1', .5, .5, 1, 'keep'),
    'zara-vaza': ('1', .38, .5, 1, 'keep'),
    'aurelia-vaza': ('1', .5, .55, 1, 'mute'),
    'rebrasta-vaza': ('2', .5, .5, 1, 'mute'),
    'japandi-set': ('1', .5, .55, 1, 'keep'),
    'geometrijska-saksija': ('1', .5, .5, 1, 'keep'),
    'duga-saksija': ('1', .5, .55, 1, 'keep'),
    'macka-saksija': ('2', .5, .5, 1, 'soft'),
    'zidna-saksija': ('1', .5, .5, 1, 'keep'),
    'jastucasta-saksija': ('1', .5, .5, 1, 'keep'),
    'rebrasta-zdjela': ('1', .5, .55, 1, 'keep'),
    'mrezasta-zdjela': ('2', .5, .5, 1, 'mute'),
    'okrugla-posudica': ('1', .5, .5, 1, 'keep'),
    'posudica-srce': ('1', .5, .5, 1, 'soft'),
    'japandi-svijecnjak': ('1', .5, .5, 1, 'soft'),
    'svijecnjaci-stapici': ('1', .5, .5, 1, 'soft'),
    'rebrasta-jelka': ('1', .5, .5, 1, 'keep'),
    'japandi-jelka': ('1', .5, .5, 1, 'soft'),
    'spiralna-jelka': ('1', .5, .5, 1, 'keep'),
    'origami-zvijezde': ('1', .5, .5, 1, 'keep'),
    'cipkasta-pahulja': ('1', .5, .5, 1, 'keep'),
    'zvjezdasta-pahulja': ('1', .5, .5, 1, 'keep'),
    'listic-posudice': ('1', .5, .5, 1, 'keep'),
    'rebrasta-kutija': ('1', .5, .5, 1, 'mute'),
    'kutija-ladice': ('2', .5, .54, .82, 'keep'),
    'stalak-ogrlice': ('1', .5, .5, 1, 'keep'),
    'konus-prstenje': ('2', .5, .5, 1, 'keep'),
    'rebrasta-kutijica': ('1', .5, .5, 1, 'mute'),
    'kutija-uzorak': ('1', .5, .5, 1, 'soft'),
    'kutija-sarka': ('1', .5, .5, 1, 'mute'),
    'rebrasta-casa': ('1', .5, .5, 1, 'mute'),
    'torbica-cetkice': ('1', .5, .5, 1, 'mute'),
    'nordijski-organizer': ('1', .5, .5, 1, 'keep'),
    'organizer-vata': ('2', .5, .5, 1, 'keep'),
    'rebrasti-organizer': ('1', .5, .5, 1, 'keep'),
    'balerina-gumice': ('1', .5, .36, 1, 'soft'),
    'stalak-gumice': ('1', .5, .5, 1, 'mute'),
    'biserni-okvir': ('1', .5, .5, 1, 'soft'),
    'instax-okvir': ('1', .5, .5, 1, 'keep'),
    'srce-polaroid': ('1', .5, .5, 1, 'mute'),
    'kumo-okvir': ('1', .5, .5, 1, 'soft'),
    'stalak-slusalice': ('2', .5, .5, 1, 'mute'),
    'maca-stalak-telefon': ('1', .5, .5, 1, 'keep'),
    'masna-stalak-telefon': ('1', .5, .5, 1, 'mute'),
    'stalak-tablet': ('1', .5, .5, 1, 'soft'),
    'futrola-airpods': ('1', .5, .48, .82, 'keep'),
    'spirala-podmetaci': ('3', .5, .5, 1, 'mute'),
    'monstera-podmetaci': ('1', .5, .5, 1, 'mute'),
    'jelka-podmetaci': ('1', .5, .5, 1, 'mute'),
    'podmetac-zen': ('1', .36, .6, .92, 'keep'),
    'podmetaci-set': ('1', .5, .5, 1, 'mute'),
    'cvjetni-podmetac': ('1', .5, .5, 1, 'mute'),
    'cvjetni-stranicnici': ('1', .5, .5, 1, 'mute'),
    'cipkasti-stranicnik': ('1', .5, .5, 1, 'mute'),
    'ukras-s-imenom': ('1', .5, .5, 1, 'mute'),
    'ovalna-tacna': ('studio.webp', .5, .5, 1, 'keep'),
    'mjesec-posudica': ('studio.webp', .5, .5, 1, 'keep'),
    'rebrasta-kvadratna-posudica': ('studio.webp', .5, .5, 1, 'keep'),
    'rebrasta-okrugla-posudica': ('studio.webp', .5, .5, 1, 'keep'),
    'rebrasta-cvjetna-posudica': ('studio.webp', .5, .5, 1, 'keep'),
    'zidna-saksija-plitica': ('2', .5, .5, 1, 'keep'),
    'saksija-na-sipki': ('1', .5, .5, 1, 'soft'),
    'zidna-vaza': ('1', .5, .5, 1, 'soft'),
    'nosac-sipki': ('1', .5, .5, 1, 'soft'),
    'stanica-reznice': ('1', .5, .5, 1, 'mute'),
    'saksija-uze': ('1', .5, .5, 1, 'keep'),
    'postolje-biljke': ('1', .5, .5, 1, 'soft'),
    'lucni-salvete': ('1', .5, .5, 1, 'mute'),
    'monstera-salvete': ('1', .5, .5, 1, 'soft'),
    'kutija-maramice': ('1', .5, .5, 1, 'soft'),
    'posudica-sapun': ('2', .5, .5, 1, 'keep'),
    'macka-sapun': ('1', .5, .5, 1, 'keep'),
    'pladanj-aura': ('1', .5, .5, 1, 'keep'),
    'pladanj-mjehurici': ('1', .5, .5, 1, 'keep'),
    'pladanj-japandi': ('1', .5, .5, 1, 'mute'),
    'pladanj-ovalni': ('2', .5, .5, 1, 'keep'),
    'rebrasti-pladanj': ('1', .5, .5, 1, 'mute'),
    'bloom-zdjelica': ('1', .5, .5, 1, 'keep'),
    'svjetleca-kugla': ('1', .5, .5, 1, 'soft'),
    'rebrasti-cajni-svijecnjak': ('1', .5, .5, 1, 'keep'),
    'void-drop': ('1', .5, .62, 1, 'soft'),
    'polica-kljucevi': ('1', .5, .5, 1, 'keep'),
    'odlagaliste-kljucevi': ('2', .5, .5, 1, 'soft'),
    'zidna-kuka': ('1', .5, .5, 1, 'mute'),
    'rebrasti-organizer-kozmetika': ('2', .5, .5, 1, 'keep'),
    'mrezasta-casa': ('1', .5, .5, 1, 'keep'),
}
# Crops set by hand where finding the piece by itself does not frame it well: (centre x, centre y, side).
CROPS: dict[str, tuple[float, float, float]] = {
    'zephyr-vaza': (.5, .58, .8),
    'origami-lampica': (.5, .52, .9),
    'japandi-set': (.51, .46, .9),
    'biserni-okvir': (.6, .45, 1),
    'kumo-okvir': (.5, .5, 1),
    'void-drop': (.5, .56, 1),
    'zidna-kuka': (.48, .5, .95),
    'rebrasta-okrugla-posudica': (.5, .52, .85),
    'podmetac-zen': (.34, .7, .62),
}
# Pieces whose edited cover looked worse than the photo itself (for example blocky shadows on a dark
# backdrop): the original photo is the cover, unchanged.
ORIGINALS = {'spiralna-jelka': '1'}
# How far loud colour may go (Lab chroma) and how much of it is kept, per colour setting.
CHROMA = {'keep': (34, .85), 'soft': (22, .7), 'mute': (11, .5)}


def find_piece(img: np.ndarray) -> tuple[float, float, float]:
    """Where the piece is: a square (centre x, centre y, side as a fraction of the shorter side)
    around everything that differs from the backdrop at the photo's edges (wall, table, floor)."""
    h0, w0 = img.shape[:2]
    f = 320 / max(h0, w0)
    small = cv2.resize(img, (round(w0 * f), round(h0 * f)), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (5, 5), 0)
    lab = cv2.cvtColor(small.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    lab[..., 0] *= .55  # light and shadow on the backdrop count less than colour
    h, w = lab.shape[:2]
    e = max(4, round(min(h, w) * .05))
    edge = np.concatenate([lab[:e].reshape(-1, 3), lab[-e:].reshape(-1, 3),
                           lab[:, :e].reshape(-1, 3), lab[:, -e:].reshape(-1, 3)])
    _, _, centres = cv2.kmeans(edge, 5, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, .5),
                               3, cv2.KMEANS_PP_CENTERS)
    dist = np.min(np.linalg.norm(lab[:, :, None, :] - centres[None, None], axis=-1), axis=-1)
    edge_dist = np.concatenate([dist[:e].ravel(), dist[-e:].ravel(), dist[:, :e].ravel(), dist[:, -e:].ravel()])
    mask = (dist > max(9, np.percentile(edge_dist, 97))).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    count, labels, stats, cents = cv2.connectedComponentsWithStats(mask)
    keep = [k for k in range(1, count)
            if stats[k, cv2.CC_STAT_AREA] > h * w * .006
            and .1 * w < cents[k][0] < .9 * w and .08 * h < cents[k][1] < .95 * h]
    if not keep:
        return .5, .5, 1
    x0 = min(stats[k, cv2.CC_STAT_LEFT] for k in keep)
    y0 = min(stats[k, cv2.CC_STAT_TOP] for k in keep)
    x1 = max(stats[k, cv2.CC_STAT_LEFT] + stats[k, cv2.CC_STAT_WIDTH] for k in keep)
    y1 = max(stats[k, cv2.CC_STAT_TOP] + stats[k, cv2.CC_STAT_HEIGHT] for k in keep)
    short = min(h, w)
    side = np.clip(max(x1 - x0, y1 - y0) * 1.22 / short, .5, 1)
    return (x0 + x1) / 2 / w, (y0 + y1) / 2 / h, float(side)


def crop(img: np.ndarray, cx: float, cy: float, side: float) -> np.ndarray:
    h, w = img.shape[:2]
    s = int(min(h, w) * side)
    x = int(np.clip(cx * w - s / 2, 0, w - s))
    y = int(np.clip(cy * h - s / 2, 0, h - s))
    return cv2.resize(img[y:y + s, x:x + s], (SIZE, SIZE), interpolation=cv2.INTER_AREA)


def grade(img: np.ndarray, colour: str) -> np.ndarray:
    lab = cv2.cvtColor(img.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    L, a, b = cv2.split(lab)
    # White balance: the light, nearly grey parts of the photo (wall, table, the piece) become neutral.
    chroma = np.hypot(a, b)
    ref = (L > np.percentile(L, 55)) & (chroma < np.percentile(chroma, 50))
    a, b = a - a[ref].mean(), b - b[ref].mean()
    # Light and soft: dark corners lifted a little, the bright parts close to white,
    # the middle raised so every photo has about the same brightness.
    lo, hi, mid = np.percentile(L, 1), np.percentile(L, 99.5), np.percentile(L, 50)
    t = np.clip((L - lo) / max(hi - lo, 1), 0, 1)
    m = np.clip((mid - lo) / max(hi - lo, 1), .05, .95)
    gamma = np.log(.70) / np.log(m)  # the middle tone lands at 70 % brightness
    t = t ** np.clip(gamma, .45, 1.6)
    L = 13 + t * 84
    # Loud colours softened (plants keep some green), then the same warm cream over everything.
    cmax, keep = CHROMA[colour]
    c = np.hypot(a, b)
    scale = np.where(c > 1e-3, cmax * np.tanh(c * keep / cmax) / np.maximum(c, 1e-3), 0)
    a, b = a * scale, b * scale
    warm = L / 100
    a, b = a + 1.4 * warm, b + 8.5 * warm
    out = cv2.cvtColor(cv2.merge([L, a, b]), cv2.COLOR_LAB2BGR)
    return np.clip(out * 255, 0, 255).astype(np.uint8)


def main() -> None:
    slugs = sys.argv[1:] or list(COVERS)
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    by_slug = {p['slug']: p for p in catalog}
    for slug in slugs:
        product = by_slug[slug]
        if slug in ORIGINALS:
            (DECOR / f'{slug}-cover.jpg').unlink(missing_ok=True)
            product['primaryImage'] = f'{slug}-{ORIGINALS[slug]}.jpg'
            product['imageKind'] = 'original-photo'
            print(product['primaryImage'])
            continue
        source, cx, cy, side, colour = COVERS[slug]
        name = f'{slug}-{source}' + ('' if '.' in source else '.jpg')
        img = cv2.imread(str(DECOR / name))
        if img is None:
            raise SystemExit(f'Cannot read {name}')
        if slug in CROPS:
            cx, cy, side = CROPS[slug]
        elif side >= 1:  # no crop of its own: close in on the piece, with little wall or floor around it
            cx, cy, side = find_piece(img)
        cover = grade(crop(img, cx, cy, side), colour)
        out = DECOR / f'{slug}-cover.jpg'
        out.write_bytes(cv2.imencode('.jpg', cover, [cv2.IMWRITE_JPEG_QUALITY, 86])[1].tobytes())
        product['primaryImage'] = out.name
        product['imageKind'] = 'edited-photo' if product.get('imageCount') else 'stl-render'
        print(out.name)
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
