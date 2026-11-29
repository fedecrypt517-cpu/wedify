"""Set "Salvia e Oro": prepara busta, carta, decori, elementi ed extra dalle immagini in assets-sorgente/salvia/.
Uso: python -I scripts/atelier/salvia.py   (paesaggi e location: copiati in assets-sorgente/paesaggi|location, poi landscapes.py)
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
SRC, A = ROOT / 'assets-sorgente/salvia', ROOT / 'src/web/assets/atelier'
load = lambda n: np.asarray(Image.open(SRC / f'{n}.webp').convert('RGB')).astype(np.float32) / 255


def cut_grey(c):
    """Fondo grigio uniforme collegato ai bordi → trasparente, bordo morbido."""
    bg = np.median(np.concatenate([c[:4].reshape(-1, 3), c[-4:].reshape(-1, 3)]), 0)
    d = np.abs(c - bg).max(-1)
    lab, _ = nd.label(d < .06)
    e = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    m = ~np.isin(lab, e[e > 0])
    m = nd.binary_fill_holes(nd.binary_opening(m, iterations=2))
    a = nd.gaussian_filter(nd.binary_erosion(m, iterations=1).astype(np.float32), .8)
    return a


def cut_white(c, thr=.955):
    """Fondo bianco → trasparente: quello collegato ai bordi e le zone chiuse grandi e quasi bianche pure
    (centro della ghirlanda, spazi tra i rametti); i bianchi crema dei petali restano pieni."""
    mn = c.min(-1)
    lab, n = nd.label(mn >= thr)
    e = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, e[e > 0])
    if n:
        size = nd.sum(np.ones_like(mn), lab, range(1, n + 1))
        pure = nd.mean(mn, lab, range(1, n + 1))
        bg |= np.isin(lab, 1 + np.flatnonzero((size > mn.size * .002) & (pure > .975)))
    zone = nd.binary_dilation(bg, iterations=2)
    w = np.clip((mn - .935) / (.995 - .935), 0, 1)
    a = np.where(zone, 1 - w, 1)
    return np.minimum(a, nd.gaussian_filter(a, .7))


def rgba(c, a):
    col = np.clip((c - (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 1) if a.min() < 1 else c
    return np.dstack([col * 255, a * 255]).round().astype(np.uint8)


def crop(img, a, pad=2):
    ys, xs = np.nonzero(a > .02)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad + 1, max(xs.min() - pad, 0), xs.max() + pad + 1
    return img[y0:y1, x0:x1], a[y0:y1, x0:x1]


def save(arr, path, width=None, q=86):
    im = Image.fromarray(arr)
    if width and im.width > width:
        im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)
    return im.size


def envelope():
    W = 900
    body, ab = crop(*(lambda c: (c, cut_grey(c)))(load('salvia-body')))
    fo, af = crop(*(lambda c: (c, cut_grey(c)))(load('salvia-flap-out')))
    fi, ai = crop(*(lambda c: (c, cut_grey(c)))(load('salvia-flap-in')))
    H = round(W * body.shape[0] / body.shape[1])
    rs = lambda x, w, h: np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    body, ab = rs(body, W, H), rs(ab, W, H)
    lum0 = body @ np.array([.3, .59, .11], np.float32)
    g0 = (body[..., 0] - body[..., 2] > .18) & (lum0 > .45)
    ys0, xs0 = np.nonzero(g0[: int(H * .9)])
    c0 = (xs0 > W * .4) & (xs0 < W * .6)
    # La patta generata a parte si adatta alla punta della patta disegnata sul corpo (stessa forma a busta chiusa).
    fh = round((ys0[c0].max() + 2) / .9934) if c0.any() else round(W * fo.shape[0] / fo.shape[1])
    fo, af = rs(fo, W, fh), rs(af, W, fh)
    fi, ai = rs(fi, W, fh), rs(ai, W, fh)
    # Sotto la patta il corpo mostra la carta liscia (come le altre buste): la patta disegnata va coperta.
    # Zona = patta disegnata (sopra le pieghe laterali) ∪ forma della patta esterna, con margine.
    region = np.zeros((H, W), bool)
    region[:fh] = af > .5
    lum = body @ np.array([.3, .59, .11], np.float32)
    gold = (body[..., 0] - body[..., 2] > .18) & (lum > .45)
    ys, xs = np.nonzero(gold[: int(H * .9)])
    tip_y = 0
    if len(ys):
        cx = (xs > W * .4) & (xs < W * .6)
        tip_y = ys[cx].max() if cx.any() else 0
    # triangolo della patta disegnata: dagli angoli in alto alla punta (tip_y) al centro
    yy, xx = np.mgrid[:H, :W]
    t = np.clip(yy / max(tip_y, 1), 0, 1)
    drawn = (yy <= tip_y + 6) & (np.abs(xx - W / 2) <= (1 - t) * W / 2 + 8)
    region |= drawn
    region = nd.binary_dilation(region, iterations=5) & (ab > .5)
    # Carta liscia: campione senza decori (fascia in basso al centro), ripetuto a specchio senza giunture.
    plain = body[int(H * .84):int(H * .95), int(W * .42):int(W * .58)]
    plain = np.concatenate([plain, plain[:, ::-1]], 1); plain = np.concatenate([plain, plain[::-1]], 0)
    tex = np.tile(plain, (H // plain.shape[0] + 1, W // plain.shape[1] + 1, 1))[:H, :W]
    k = nd.gaussian_filter(region.astype(np.float32), 3)[..., None]
    body = body * (1 - k) + tex * k
    out = {}
    out['body'] = save(rgba(body, ab), A / 'envelopes/salvia-body.webp')
    out['flap-out'] = save(rgba(fo, af), A / 'envelopes/salvia-flap-out.webp')
    out['flap-in'] = save(rgba(fi, ai), A / 'envelopes/salvia-flap-in.webp')
    # geometria per atelier.css: punta della patta (alfa) e angolo in cui il bordo inizia a scendere
    col = af[:, W // 2] > .5
    tip = np.nonzero(col)[0].max() + 1
    side = np.nonzero(af[:, 3] > .5)[0].max() + 1
    tipx = (af[tip - 3] > .5).nonzero()[0].mean()
    print('busta', W, H, 'patta', fh, f'h={fh / H * 100:.2f}% tip={tip / fh * 100:.2f}% side={side / fh * 100:.2f}% tipx={tipx / W * 100:.2f}% tipEnv={tip / H * 100:.2f}% drawnTip={tip_y / H * 100:.1f}%')


def paper():
    c = load('salvia-paper')
    im = Image.fromarray((c * 255).astype(np.uint8)).resize((768, 768), Image.LANCZOS)
    t = np.asarray(im).astype(np.float32)
    r = np.roll(t, (384, 384), (0, 1))
    y, x = np.mgrid[:768, :768]
    w = (np.minimum(np.minimum(x, 767 - x), np.minimum(y, 767 - y)) / 384.0)[..., None]
    w = np.clip(w * 2.2, 0, 1)
    save((t * w + r * (1 - w)).round().astype(np.uint8), A / 'papers/salvia.webp', q=84)


def decor(name, dst, width):
    c = load(name)
    a = cut_white(c)
    img, a = crop(c, a)
    return save(rgba(img, a), dst, width)


def pieces():
    c = load('salvia-pezzi')
    h, w = c.shape[:2]
    for i in range(6):
        r, k = divmod(i, 3)
        cell = c[r * h // 2:(r + 1) * h // 2, k * w // 3:(k + 1) * w // 3]
        a = cut_white(cell)
        img, a = crop(cell, a, 4)
        save(rgba(img, a), A / f'pieces/salvia-{i}.webp', 420)


if __name__ == '__main__':
    envelope()
    paper()
    for n, d in [('corner-tl', 'corner-tl'), ('corner-br', 'corner-br'), ('divider', 'divider'), ('border', 'border')]:
        print(d, decor(f'salvia-{n}', A / f'florals/salvia/{d}.webp', 1000 if d != 'border' else 500))
    pieces()
    for n in ['arco', 'ghirlanda', 'colombe', 'candele']:
        print(n, decor(f'salvia-{n}', A / f'extra/salvia-{n}.webp', 900))
    for n, d in [('paesaggio-salvia', 'paesaggi/villa-salvia'), ('paesaggio-salvia-piscina', 'paesaggi/piscina-salvia'),
                 ('location-salvia-panorama', 'location/salvia-panorama'), ('location-salvia-piscina', 'location/salvia-piscina'), ('location-salvia-sala', 'location/salvia-sala')]:
        Image.open(SRC / f'{n}.webp').convert('RGB').save(ROOT / 'assets-sorgente' / f'{d}.png')
    print('ok')
