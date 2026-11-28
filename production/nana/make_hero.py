"""Phone hero: one real photo of several printed pieces together, in the home page's cream tone.

The Japandi set photo (vase, tray and tea-light holder on a table), cropped upright and close around
the pieces, with the same grade as the home covers (make_home_covers.py). The leaf, the words and
the button sit over it under a white veil (nana-home.component.scss). Nothing is cut out or added.
Writes client/public/brand/nana/hero-japandi.jpg (900 x 1200). Cloudflare keeps images for a week,
so a changed photo gets a new file name rather than overwriting this one.
"""
import importlib.util
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('make_home_covers', HERE / 'make_home_covers.py')
covers = importlib.util.module_from_spec(spec)
spec.loader.exec_module(covers)

SOURCE = 'japandi-set-1.jpg'
W, H = 900, 1200
# Centre of the pieces and the crop width, as fractions of the photo; the crop is 3:4 like the hero.
CX, CY, WIDTH = .51, .46, .6


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else covers.ROOT / 'client/public/brand/nana/hero-japandi.jpg'
    img = cv2.imread(str(covers.DECOR / SOURCE))
    h, w = img.shape[:2]
    cw = round(w * WIDTH)
    ch = min(h, round(cw * H / W))
    x = int(np.clip(CX * w - cw / 2, 0, w - cw))
    y = int(np.clip(CY * h - ch / 2, 0, h - ch))
    photo = cv2.resize(img[y:y + ch, x:x + cw], (W, H), interpolation=cv2.INTER_CUBIC)
    photo = covers.grade(photo, 'keep')
    out.write_bytes(cv2.imencode('.jpg', photo, [cv2.IMWRITE_JPEG_QUALITY, 86])[1].tobytes())
    print(out)


if __name__ == '__main__':
    main()
