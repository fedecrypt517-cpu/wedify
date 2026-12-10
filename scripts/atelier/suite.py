"""Tema "Suite Salvia": busta, set floreale, villa, dress code, icone e decori dalle immagini in universi/SuiteSalvia/.
Uso: python -I scripts/atelier/suite.py "<cartella universi/SuiteSalvia>"
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as nd
from salvia import cut_grey, cut_white, rgba, crop, save

SRC, A = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'src/web/assets/atelier'
load = lambda n: np.asarray(Image.open(SRC / f'{n}.jpg').convert('RGB')).astype(np.float32) / 255
W, H, FH = 900, 643, 463  # busta: proporzioni della chiusa (670x479), patta al 72%

def piece(c, a, path, width, scale=1):
    img, al = crop(rgba(c, a), a)
    im = Image.fromarray(img)
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    if im.width > width or im.height > width: im.thumbnail((width, width), Image.LANCZOS)
    im.save(path, 'WEBP', quality=86, method=6); print(path.relative_to(A), im.size)

def envelope():
    op = Image.open(SRC / 'aperta.jpg').convert('RGB')
    body = np.asarray(op.crop((262, 357, 764, 690)).resize((W, H), Image.LANCZOS)).copy()
    # fodera visibile ai lati della patta chiusa (le due foto non combaciano): lì va il fondo salvia della busta chiusa
    shut = np.asarray(Image.open(SRC / 'chiusa.jpg').convert('RGB').crop((177, 144, 847, 623)).resize((W, H), Image.LANCZOS))
    yy, xx = np.mgrid[:H, :W]; under = yy < FH * (1 - np.abs(xx - W / 2) / (W / 2)) - 2
    liner = (body.mean(-1) > 185) & ~under & (yy < H * .7)
    liner = nd.binary_dilation(liner, iterations=3) & ~under & (yy < H * .7)
    body[liner] = shut[liner]
    Image.fromarray(body).save(A / 'envelopes/suite-body.webp', 'WEBP', quality=86, method=6)
    cl = Image.open(SRC / 'chiusa.jpg').convert('RGB')
    poly = [(177, 144), (847, 144), (847, 150), (530, 478), (518, 488), (510, 490), (502, 488), (490, 478), (177, 150)]
    m = Image.new('L', cl.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); m = m.filter(ImageFilter.GaussianBlur(.8))
    fo = cl.convert('RGBA'); fo.putalpha(m)
    fo.crop((177, 144, 847, 144 + 345)).resize((W, FH), Image.LANCZOS).save(A / 'envelopes/suite-flap-out.webp', 'WEBP', quality=86, method=6)
    c = load('patta-interna'); a = cut_grey(c); img, al = crop(rgba(c, a), a, pad=0)
    # punta in su come nella foto: il motore la ribalta da solo quando la patta si apre (non capovolgere qui)
    Image.fromarray(img).resize((W, FH), Image.LANCZOS).save(A / 'envelopes/suite-flap-in.webp', 'WEBP', quality=86, method=6)
    print('busta ok')

def singles():
    c = load('angolo'); piece(c, cut_grey(c), A / 'florals/suite/corner-br.webp', 900)
    c = load('bordo-verticale'); piece(c, cut_grey(c), A / 'florals/suite/border.webp', 900, 1.5)
    c = load('divisorio'); piece(c, cut_grey(c), A / 'florals/suite/divider.webp', 900)
    c = load('dresscode'); piece(c, cut_grey(c), A / 'extra/suite-dresscode.webp', 1000)
    # villa: scena sfumata (come i paesaggi) + versione rettangolare per le forme
    v = Image.open(SRC / 'villa.jpg').convert('RGB'); c = np.asarray(v).astype(np.float32) / 255
    a = cut_grey(c); img, al = crop(rgba(c, a), a)
    Image.fromarray(img).save(A / 'venues/villa-toscana.webp', 'WEBP', quality=86, method=6)
    ys, xs = np.nonzero(a > .98); box = (int(np.percentile(xs, 12)), int(np.percentile(ys, 10)), int(np.percentile(xs, 88)), int(np.percentile(ys, 92)))
    v.crop(box).save(A / 'full/venues/villa-toscana.webp', 'WEBP', quality=86, method=6); print('villa', box)

def white_alpha(c):
    """Fogli su bianco: trasparenza dalla distanza dal bianco (niente aloni né bianco chiuso tra le foglie); i petali crema restano pieni."""
    return nd.gaussian_filter(np.clip((1 - c.min(-1) - .03) / .14, 0, 1), .5)

def components(name, dil, minside=60):
    c = load(name); a = white_alpha(c)
    lab, n = nd.label(nd.binary_dilation(a > .15, iterations=dil))
    out = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(h, w) < minside: continue
        aa = np.where(lab[sl] == i, a[sl], 0)
        out.append(((sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2, c[sl], aa))
    return out

def grid(items, rows):
    """Ordina per righe (centri y raggruppati) e poi per x."""
    items = sorted(items, key=lambda t: t[0]); res, cur = [], []
    for t in items:
        if cur and t[0] - cur[-1][0] > rows: res.append(sorted(cur, key=lambda t: t[1])); cur = []
        cur.append(t)
    return res + [sorted(cur, key=lambda t: t[1])]

ICONS = ['chiesa', 'fedi', 'orologio', 'arco', 'benvenuto', 'brindisi', 'cocktail', 'cena', 'torta', 'musica', 'ballo', 'auto', 'valigia', 'scintille', 'bouquet', 'sigillo']

def sheets():
    flat = [t for r in grid(components('foglio-icone', 14), 60) for t in r]
    assert len(flat) == 16, len(flat)
    for n, (_, _, c, a) in zip(ICONS, flat):
        a = np.maximum(a, nd.gaussian_filter(nd.binary_fill_holes(a > .3).astype(np.float32), .7))  # bianchi interni (abito, piatto) pieni
        piece(c, a, A / f'pieces/ico-{n}.webp', 400, 1.6)
    if 'icons' in sys.argv: return
    corners = [t for r in grid(components('foglio-angoli', 9), 70) for t in r]
    print('angoli', len(corners))
    for k, (_, _, c, a) in enumerate(corners): piece(c, a, A / f'extra/suite-angolo-{k}.webp', 700, 1.8)
    leaves = [t for r in grid(components('foglio-ghirlande', 3), 70) for t in r]
    print('rami', len(leaves))
    for k, (_, _, c, a) in enumerate(leaves): piece(c, a, A / f'extra/suite-ramo-{k}.webp', 700, 1.8)
    # divisori: una riga = un divisorio (le linee ai lati fanno parte della stessa riga)
    c = load('foglio-divisori'); a = white_alpha(c); rows = (a > .15).sum(1) > 2
    bands, s = [], None
    for y, v in enumerate(list(rows) + [False]):
        if v and s is None: s = y
        if not v and s is not None:
            if y - s > 6: bands.append((s, y))
            s = None
    print('divisori', len(bands))
    for k, (y0, y1) in enumerate(bands): piece(c[y0:y1], a[y0:y1], A / f'extra/suite-divisorio-{k}.webp', 900, 1.6)

if 'envelope' in sys.argv: envelope(); sys.exit()
if 'sheets' not in sys.argv: envelope(); singles()
sheets()
