"""Buste orizzontali da foto su fondo grigio (universi/Buste): corpo dalla busta aperta, patta interna dalla stessa
foto (punta in su: il motore la ribalta quando si apre), patta esterna dalla patta staccata (punta in giù).
Uso: python -I scripts/atelier/buste.py <cartella universi/Buste>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).parent))
from salvia import cut_grey, rgba

SRC = Path(sys.argv[1])
A = Path(__file__).resolve().parents[2] / 'src/web/assets/atelier/envelopes'
W = 900
# id: foglio unico (chiusa, aperta, patta) oppure (aperta, patta) in file separati
SETS = {'bordeaux-rose': ('bordeaux-aperta.png', 'bordeaux-patta.png'), 'grigio-rosa': 'grigio.png',
        'azzurro-foglie': 'azzurro.png', 'avorio-foglie': 'avorio.png', 'blu-notte': 'blu-notte.jpg'}


def pieces(path):
    c = np.asarray(Image.open(SRC / path).convert('RGB')).astype(np.float32) / 255
    a = cut_grey(c)
    lab, n = nd.label(a > .5)
    sl = nd.find_objects(lab)
    big = sorted(range(n), key=lambda i: -(lab[sl[i]] == i + 1).sum())[:3]
    return c, a, [(sl[i], lab == i + 1) for i in big]


def cut(c, a, s, m):
    y, x = s
    mm = nd.binary_dilation(m, iterations=3)[y, x]
    return c[y, x], a[y, x] * mm


def build(id_, spec):
    if isinstance(spec, tuple):
        c, a, p = pieces(spec[0]); opened = p[0]
        c2, a2, p2 = pieces(spec[1]); flap = cut(c2, a2, *p2[0])
    else:
        c, a, p = pieces(spec)
        p.sort(key=lambda t: t[0][0].start)  # in alto le due buste, in basso la patta
        top = sorted(p[:2], key=lambda t: t[0][1].start)
        opened = top[1]; flap = cut(c, a, *p[2])
    oc, oa = cut(c, a, *opened)
    h, w = oa.shape
    # cerniera: prima riga in cui i lati dritti del corpo sono pieni (la patta si stringe verso la punta)
    k = max(3, round(w * .006))
    y0 = max(np.argmax(oa[:, k] > .5), np.argmax(oa[:, w - 1 - k] > .5))
    # la piega orizzontale della fodera al centro segna la cerniera vera (i lati del corpo possono iniziare più in basso)
    g = oc.mean(2)[:, round(w * .35):round(w * .65)]
    lo = max(2, y0 - round(h * .15))
    y0 = lo + int(np.argmax([np.abs(g[y + 1] - g[y - 1]).mean() for y in range(lo, y0 + 4)]))
    # profondità della tacca di fodera al centro del corpo (per la bocca da cui esce il cartoncino)
    col = oc[y0:, w // 2 - 3:w // 2 + 3].mean(1)
    body = np.median(oc[h - h // 8:h - h // 20, w // 2 - 20:w // 2 + 20].reshape(-1, 3), 0)
    far = np.abs(col - body).max(1) > .08
    notch = int(np.argmin(far[3:])) + 3 if not far[3:].all() else 0
    s = W / w
    H = round((h - y0) * s)
    FH = max(round(y0 * s), round((notch + .05 * (h - y0)) * s))  # la patta chiusa deve coprire tutta la fodera
    img = Image.fromarray(rgba(oc, oa))
    img.crop((0, y0, w, h)).resize((W, H), Image.LANCZOS).save(A / f'{id_}-body.webp', 'WEBP', quality=86, method=6)
    img.crop((0, 0, w, y0)).resize((W, FH), Image.LANCZOS).save(A / f'{id_}-flap-in.webp', 'WEBP', quality=86, method=6)
    Image.fromarray(rgba(*flap)).resize((W, FH), Image.LANCZOS).save(A / f'{id_}-flap-out.webp', 'WEBP', quality=86, method=6)
    print(id_, W, H, FH, 'flap %.2f%%' % (FH / H * 100), 'tacca %.0f%%' % (notch / (h - y0) * 100))


for i, sp in SETS.items():
    build(i, sp)
