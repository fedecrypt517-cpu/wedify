"""Prepara gli asset del motore Atelier in src/web/assets/atelier/ a partire da assets-sorgente/ (fuori da git).

Uso:  python -I scripts/atelier/build_assets.py
Richiede Pillow. Non serve a runtime: il risultato (webp/png) è versionato nel repository.
"""
import os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-sorgente')
OUT = os.path.join(ROOT, 'src', 'web', 'assets', 'atelier')
random.seed(7)

def out(*parts):
    p = os.path.join(OUT, *parts); os.makedirs(os.path.dirname(p), exist_ok=True); return p
def webp(im, *parts, q=82): im.save(out(*parts), quality=q, method=6)
def mask_png(m, *parts):
    o = Image.new('LA', m.size, (0, 0)); o.putalpha(m); o.save(out(*parts), optimize=True)

# ---------------- busta a strati (dalla foto A1 e dalla patta interna A3) ----------------
def key(im, tol=12, close=0):
    """Toglie il fondo grigio uniforme collegato ai bordi."""
    rgb = im.convert('RGB'); w, h = rgb.size; bg = rgb.getpixel((3, 3))
    m = ImageChops.difference(rgb, Image.new('RGB', (w, h), bg)).convert('L').point(lambda v: 255 if v > tol else 0)
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if m.getpixel(p) == 0: ImageDraw.floodfill(m, p, 128)
    a = m.point(lambda v: 0 if v == 128 else 255)
    if close: a = a.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close)).filter(ImageFilter.MinFilter(3))
    o = rgb.convert('RGBA'); o.putalpha(a.filter(ImageFilter.GaussianBlur(1))); return o

def envelope_layers():
    import math
    env = key(Image.open(os.path.join(SRC, 'envelope/classic-v/closed.jpg'))).crop((103, 112, 663, 909)); W, H = env.size
    pts = [(103, 112), (662, 112), (662, 144), (409, 545)]
    for i in range(1, 8):
        a = math.pi * i / 8; pts.append((382.5 + 26.5 * math.cos(a), 545 + 17 * math.sin(a)))
    pts += [(356, 545), (103, 152)]; FP = [(x - 103, y - 112) for x, y in pts]; FH = int(max(y for _, y in FP)) + 2
    mask = Image.new('L', (W, FH), 0); ImageDraw.Draw(mask).polygon(FP, fill=255); mask = mask.filter(ImageFilter.GaussianBlur(.8))
    flap_out = env.crop((0, 0, W, FH)); flap_out.putalpha(ImageChops.multiply(flap_out.getchannel('A'), mask))
    fi = Image.open(os.path.join(SRC, 'envelope/classic-v/flap-inside.jpg')).convert('RGB')
    fi = fi.crop(fi.convert('L').point(lambda v: 255 if v > 175 else 0).getbbox()).resize((W, FH), Image.LANCZOS).convert('RGBA')
    flap_in = ImageOps.flip(fi); flap_in.putalpha(ImageChops.multiply(flap_in.getchannel('A'), ImageOps.flip(mask)))
    sh = Image.new('L', (W, FH), 0); d = ImageDraw.Draw(sh)
    for i in range(FH): d.line([(0, i), (W, i)], fill=int(95 * (1 - i / FH) ** 1.8))
    dark = Image.new('RGBA', (W, FH), (60, 45, 35, 255)); dark.putalpha(sh)
    body = env.copy(); body.paste(Image.alpha_composite(fi, dark), (0, 0), mask)
    return {'env-body': body, 'flap-out': flap_out, 'flap-in': flap_in}

def whiten(im, amt):
    a = im.getchannel('A') if im.mode == 'RGBA' else None; rgb = im.convert('RGB')
    t = ImageOps.colorize(ImageOps.grayscale(rgb), black=(48, 52, 50), white=(255, 255, 253))
    o = ImageEnhance.Brightness(Image.blend(rgb, t, amt)).enhance(1.03)
    if a: o.putalpha(a)
    return o

# ---------------- acquerelli dalle foto ----------------
PAL = {'avorio-bordeaux': ((70, 52, 44), (184, 150, 118), (246, 239, 227)),
       'bianco-salvia': ((44, 54, 48), (150, 164, 142), (250, 251, 247))}
def paint(src, box, size, pal, warm):
    im = Image.open(os.path.join(SRC, src)).convert('RGB').crop(box); im.thumbnail(size, Image.LANCZOS)
    im = im.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.ModeFilter(3))
    tone = ImageOps.colorize(ImageOps.grayscale(im), black=pal[0], mid=pal[1], white=pal[2])
    im = ImageEnhance.Contrast(Image.blend(ImageEnhance.Color(im).enhance(.62), tone, warm)).enhance(.9)
    im = Image.eval(im, lambda v: min(255, int(v * .86 + 40)))
    gr = Image.effect_noise(im.size, 22).filter(ImageFilter.GaussianBlur(.6)).convert('RGB')
    return ImageChops.multiply(im, Image.eval(gr, lambda v: min(255, 228 + v // 9)))

# ---------------- maschere ad acquerello e bordi strappati ----------------
def noise(w, h, blur=28): return ImageOps.autocontrast(Image.effect_noise((w, h), 255).filter(ImageFilter.GaussianBlur(blur)))
def ramp(v, lo, hi, g=1.6): return 255 if v < lo else (0 if v > hi else int(255 * (1 - (v - lo) / (hi - lo)) ** g))
def fringe(m):
    f = ImageOps.autocontrast(Image.effect_noise(m.size, 255).filter(ImageFilter.GaussianBlur(2.2)))
    return ImageChops.multiply(m, f.point(lambda v: min(255, 205 + v)))
def blob(w, h):
    m = Image.blend(Image.radial_gradient('L').resize((w, h), Image.BICUBIC), noise(w, h), .16).point(lambda v: ramp(v, 95, 175))
    return fringe(m).filter(ImageFilter.GaussianBlur(1.2))
def vista_mask(w, h):
    lin = Image.linear_gradient('L').resize((w, h))
    top = lin.point(lambda v: max(0, int(255 - v * 4.2))); bot = lin.point(lambda v: max(0, (v - 215) * 6))
    side = Image.new('L', (w, h)); px = side.load()
    for x in range(w):
        v = int(255 * (1 - min(1, min(x, w - 1 - x) / (w * .12))))
        for y in range(h): px[x, y] = v
    m = Image.blend(ImageChops.lighter(ImageChops.lighter(top, side), bot), noise(w, h, 22), .22).point(lambda v: ramp(v, 95, 170))
    return fringe(m).filter(ImageFilter.GaussianBlur(1.2))
def tear():
    w, h = 1400, 70; e = Image.new('L', (w, h), 0); px = e.load(); y = h * .55
    for x in range(w):
        y = min(h * .8, max(h * .3, y + random.uniform(-1.6, 1.6)))
        for yy in range(h):
            d = yy - y; px[x, yy] = 255 if d > 2 else (0 if d < -3 else int(255 * (d + 3) / 5))
    f = ImageOps.autocontrast(Image.effect_noise((w, h), 80).filter(ImageFilter.GaussianBlur(.8))).point(lambda v: 255 if v > 70 else v * 3)
    return ImageChops.multiply(e, f).filter(ImageFilter.GaussianBlur(.6))

# ---------------- sprite dai fogli di elementi ----------------
def sprites(src, keep):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA'); W, H = im.size; g = 128
    a = im.getchannel('A').resize((g, g), Image.BOX).point(lambda v: 255 if v > 20 else 0); px = a.load(); seen = set(); boxes = []
    for y in range(g):
        for x in range(g):
            if px[x, y] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); xs = []; ys = []
                while st:
                    cx, cy = st.pop(); xs.append(cx); ys.append(cy)
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < g and 0 <= ny < g and px[nx, ny] and (nx, ny) not in seen: seen.add((nx, ny)); st.append((nx, ny))
                if len(xs) > 40: boxes.append((min(xs), min(ys), max(xs) + 1, max(ys) + 1))
    boxes.sort(key=lambda b: (b[1] // 20, b[0])); k = W / g; res = {}
    for name, i in keep.items():
        x0, y0, x1, y1 = boxes[i]; c = im.crop((int(x0 * k) - 4, int(y0 * k) - 4, int(x1 * k) + 4, int(y1 * k) + 4)); c.thumbnail((220, 220), Image.LANCZOS); res[name] = c
    return res

def fit(src, w, flip=False):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA'); im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    return ImageOps.mirror(ImageOps.flip(im)) if flip else im

def main():
    # comuni
    mask_png(vista_mask(1100, 700), 'common', 'm-vista.png'); mask_png(blob(900, 560), 'common', 'm-wide.png'); mask_png(blob(720, 880), 'common', 'm-tall.png')
    t = tear(); mask_png(t, 'common', 'tear-top.png'); mask_png(ImageOps.flip(t), 'common', 'tear-bot.png')
    # fiori: angoli, divisorio, sprite per caduta e "viaggiatore" del programma
    for fl, folder, keep, extra in [('lemons', 'amalfi', {'traveler': 1, 'leaf-a': 5, 'leaf-b': 3, 'leaf-c': 4}, ('corner-br', 'corner-tl', False)),
                                    ('hydrangea', 'lago', {'traveler': 2, 'leaf-a': 6, 'leaf-b': 7, 'leaf-c': 3}, ('corner-br', 'corner-br', True))]:
        webp(fit(f'decor/{folder}/{extra[0]}.webp', 760), 'florals', fl, 'corner-br.webp')
        webp(fit(f'decor/{folder}/{extra[1]}.webp', 760, flip=extra[2]), 'florals', fl, 'corner-tl.webp')
        webp(fit(f'decor/{folder}/divider.webp', 760), 'florals', fl, 'divider.webp')
        for n, im in sprites(f'decor/{folder}/elements.webp', keep).items(): webp(im, 'florals', fl, n + '.webp')
    # stili: carta, busta, biglietto, acquerelli in palette
    layers = envelope_layers()
    card = Image.open(os.path.join(SRC, 'card/ivory-blank.webp')).convert('RGBA'); card = card.resize((900, int(card.height * 900 / card.width)), Image.LANCZOS)
    for th, paper_src in [('avorio-bordeaux', 'paper/cotton-ivory-tile.webp'), ('bianco-salvia', 'paper/cotton-silk-tile.webp')]:
        p = Image.open(os.path.join(SRC, paper_src)).convert('RGB').resize((768, 768), Image.LANCZOS)
        if th == 'bianco-salvia': p = ImageEnhance.Brightness(ImageEnhance.Contrast(p).enhance(.55)).enhance(1.035)
        webp(p, th, 'paper.webp', q=78)
        for n, im in {**layers, 'card': card}.items():
            webp(whiten(im, .7 if n == 'flap-in' else .8) if th == 'bianco-salvia' else im, th, n + '.webp', q=86)
        pal = PAL[th]
        webp(paint('scene/tuscany-hills.webp', (1100, 0, 3000, 1150), (1100, 1100), pal, .38), th, 'vista-tuscany.webp', q=80)
        webp(paint('scene/lago-mountains.webp', (250, 200, 3000, 1560), (1100, 1100), pal, .45), th, 'vista-lake.webp', q=80)
        webp(paint('scene/tuscany-hills.webp', (0, 60, 1700, 1300), (1000, 1000), pal, .42), th, 'dusk-tuscany.webp', q=80)
        webp(paint('scene/lago-mountains.webp', (0, 0, 2000, 1400), (1000, 1000), pal, .45), th, 'dusk-lake.webp', q=80)
        webp(paint('scene/villa-demo.webp', (900, 100, 2600, 2000), (900, 1100), pal, .36), th, 'villa.webp', q=80)
    print('ok', OUT)

if __name__ == '__main__':
    main()
