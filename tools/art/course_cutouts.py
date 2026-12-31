"""Cut the painted Courses pictures out of their black background, so the sky shows behind them and never through them.

Usage: python3 tools/art/course_cutouts.py <in.png> <out.webp> <width>   (needs pillow, numpy and scipy)
Black that reaches the edge, and any large pure black hole, becomes clear; a neon glow fades out; walls stay solid.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd


def cut(im, soft=56):
    a = np.asarray(im.convert("RGB")).astype(float)
    top = a.max(2)
    dark, _ = nd.label(top < 11)
    size = np.bincount(dark.ravel())
    edge = set(np.unique(np.r_[dark[0], dark[-1], dark[:, 0], dark[:, -1]]))
    big = {n for n in range(1, len(size)) if size[n] > 2600 and top[dark == n].mean() < 2.2}
    out = np.isin(dark, list((edge | big) - {0}))
    near = nd.distance_transform_edt(~out)
    alpha = np.where(out, 0, 1.0)
    halo = (~out) & (near < 9) & (top < soft * 2)
    alpha[halo] = np.clip(top[halo] / soft, near[halo] / 9, 1)
    ground = int(a.shape[0] * 0.803)
    alpha[ground:] = np.clip(top[ground:] / 90, 0, 1)
    rgb = np.clip(a / np.maximum(alpha, 0.05)[..., None], 0, 255) * (alpha[..., None] < 1) + a * (alpha[..., None] >= 1)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype("uint8"), "RGBA")


if __name__ == "__main__":
    src, dst, width = sys.argv[1], sys.argv[2], int(sys.argv[3])
    im = cut(Image.open(src))
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(dst, quality=86, method=6)
