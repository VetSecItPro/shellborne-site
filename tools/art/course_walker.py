"""Turn the painted walk sheet (4 by 2) into one strip of nine frames: eight steps, then standing still.

Usage: python3 tools/art/course_walker.py <walker.png> courses/art/walker.webp   (needs pillow, numpy and scipy)
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
h, w = im.shape[0] // 2, im.shape[1] // 4
cells = [im[r * h:(r + 1) * h, c * w:(c + 1) * w].copy() for r in (0, 1) for c in range(4)]
still = cells[6].copy()  # the far leg goes behind the near one
y = np.arange(h)[:, None] * np.ones((1, w))
x = np.arange(w)[None] * np.ones((h, 1))
still[(y > 320) & (x < 169)] = 0
still[(y > 320) & (y < 424) & (x > 226)] = 0
strip = Image.new("RGBA", (240 * 9, 320))
for n, a in enumerate(cells + [still]):
    top = nd.uniform_filter(a.max(2), 3)
    lab, _ = nd.label(top < 12)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    alpha = nd.gaussian_filter(np.where(np.isin(lab, list(edge)), 0, 1.0), 0.8)
    lift = np.clip(a * 1.5 + 12, 0, 255)
    strip.paste(Image.fromarray(np.dstack([lift, alpha * 255]).astype("uint8"), "RGBA").resize((240, 320), Image.LANCZOS), (n * 240, 0))
strip.save(sys.argv[2], quality=88, method=6)
