"""Bakes the title into logo.png and logo-tall.png. Needs Pillow, fonttools and Cinzel Decorative (SIL Open Font License).
Usage: python3 design/logo.py path/to/cinzel-decorative-latin-900-normal.woff"""
import io, sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageDraw, ImageFont
f = TTFont(sys.argv[1]); f.flavor = None; b = io.BytesIO(); f.save(b)
font = lambda n: ImageFont.truetype(io.BytesIO(b.getvalue()), n)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RAMP = ['#fff8d8', '#fff0ae', '#ffe173', '#ffd23f', '#ffc02c', '#f0982a', '#d96f28']
def bake(lines, out, gap):
    parts = []
    for text, n in lines:
        m = Image.new('L', (n * len(text) + 40, n * 2), 0); ImageDraw.Draw(m).text((20, n // 3), text, font=font(n), fill=255)
        m = m.point(lambda v: 255 if v > 105 else 0); parts.append(m.crop(m.getbbox()))
    w = max(p.width for p in parts) + 10; h = sum(p.height for p in parts) + gap * (len(parts) - 1) + 12
    mask = Image.new('L', (w, h), 0); face = Image.new('RGB', (w, h)); y = 4
    for p in parts:
        x = (w - p.width) // 2; mask.paste(p, (x, y))
        for j in range(p.height):
            ImageDraw.Draw(face).line([(0, y + j), (w, y + j)], fill=rgb(RAMP[min(len(RAMP) - 1, j * len(RAMP) // p.height)]))
        y += p.height + gap
    grow = lambda m: ImageChops.lighter(ImageChops.lighter(ImageChops.lighter(m, ImageChops.offset(m, 1, 0)), ImageChops.offset(m, -1, 0)), ImageChops.lighter(ImageChops.offset(m, 0, 1), ImageChops.offset(m, 0, -1)))
    red = grow(grow(mask)); drop = ImageChops.lighter(ImageChops.offset(red, 0, 1), ImageChops.offset(red, 0, 2)); ink = grow(ImageChops.lighter(red, drop))
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for m, c in ((ink, '#1c1530'), (drop, '#5a1238'), (red, '#a81f48')): img.paste(rgb(c) + (255,), (0, 0), m)
    img.paste(face, (0, 0), mask); img.save(out); print(out, img.size)
bake([('The Borrowed Crown', 27)], 'logo.png', 0)
bake([('The Borrowed', 19), ('Crown', 32)], 'logo-tall.png', 4)
