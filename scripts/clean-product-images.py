"""Clean product photos for the light site theme.

For each image: flatten transparency onto white, turn a solid black/white
border-connected background into white, trim the empty margin around the unit,
then centre it on a 1200x900 (4:3) white canvas with a small margin.
Usage: python3 scripts/clean-product-images.py <src_dir_or_files...>
Writes public/products/clean/<name>.webp
"""
import os, sys
from collections import deque
from PIL import Image, ImageFilter

W, H, MARGIN = 1200, 900, 0.06
OUT = 'public/products/clean'


def flatten(im):
    im = im.convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    bg.alpha_composite(im)
    return bg.convert('RGB')


def bg_mask(im, tol):
    """Pixels connected to the border whose colour is within tol of the border colour."""
    w, h = im.size
    px = im.load()
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    ref = max(set(corners), key=corners.count)
    def close(c):
        return abs(c[0] - ref[0]) <= tol and abs(c[1] - ref[1]) <= tol and abs(c[2] - ref[2]) <= tol
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not close(px[x, y]):
            continue
        seen[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    return seen, ref


def clean(path):
    src = Image.open(path).convert('RGBA')
    alpha = src.getchannel('A')
    im = flatten(src)
    w, h = im.size
    if alpha.getextrema()[0] < 250:
        # Real transparency: the alpha channel already separates the unit from
        # the background (a white unit must not be flood-filled away).
        mask = alpha.point(lambda v: 255 - v)
    else:
        seen, ref = bg_mask(im, tol=28)
        mask = Image.frombytes('L', (w, h), bytes(255 if s else 0 for s in seen))
        # soften the cut edge a little so dark halos disappear
        mask = mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    white = Image.new('RGB', (w, h), (255, 255, 255))
    im = Image.composite(white, im, mask)
    # trim to content
    content = mask.point(lambda v: 255 if v < 128 else 0)
    bbox = content.getbbox()
    if bbox:
        im = im.crop(bbox)
    cw, ch = im.size
    scale = min(W * (1 - 2 * MARGIN) / cw, H * (1 - 2 * MARGIN) / ch)
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    im = im.resize((nw, nh), Image.LANCZOS)
    if scale > 1.2:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    canvas = Image.new('RGB', (W, H), (255, 255, 255))
    canvas.paste(im, ((W - nw) // 2, (H - nh) // 2))
    name = os.path.splitext(os.path.basename(path))[0] + '.webp'
    canvas.save(os.path.join(OUT, name), 'WEBP', quality=86, method=6)
    return name, (w, h), bbox, round(scale, 2)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    files = []
    for a in sys.argv[1:]:
        files += [os.path.join(a, f) for f in sorted(os.listdir(a))] if os.path.isdir(a) else [a]
    for f in files:
        if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
            print(*clean(f))
