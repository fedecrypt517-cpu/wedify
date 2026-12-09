"""Il Castello sul Lago: illustrazioni ChatGPT (assets-sorgente/fiabesco/*.webp) -> asset dell'invito.
Uso: python scripts/atelier/fiaba.py
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from landscapes import cut_white

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'assets-sorgente/fiabesco', ROOT / 'src/web/assets/atelier'
src = lambda n: Image.open(SRC / f'{n}.webp').convert('RGB')


def save(im, rel, q=86):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, 'WEBP', quality=q, method=6)
    print(rel, im.size, im.mode, p.stat().st_size // 1024, 'KB')


def white_cut(im):
    """Fondo bianco -> trasparente, poi ritaglio stretto sul soggetto."""
    rgba = Image.fromarray(cut_white(np.asarray(im))[0], 'RGBA')
    return rgba.crop(rgba.getbbox())


def feather(im, f=.07):
    """Dipinto a tutta pagina: bordi che sfumano nel trasparente (come i paesaggi su bianco)."""
    w, h = im.size
    x = np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * f)
    y = np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * f)
    a = np.clip(np.minimum.outer(y, x), 0, 1) ** 1.5
    return Image.fromarray(np.dstack([np.asarray(im), (a * 255).astype(np.uint8)]), 'RGBA')


def fit(im, w=None, h=None):
    w = w or round(h * im.width / im.height); h = h or round(w * im.height / im.width)
    return im.resize((w, h), Image.LANCZOS)


# Portone: proporzioni originali (la fessura è al centro esatto, x=543 su 1086); le ante usano object-fit:cover.
save(fit(src('portone-chiuso'), h=1024), 'openings/portone/closed-v1.webp')
save(fit(src('portone-dentro'), h=1024), 'openings/portone/inner-v1.webp')
save(fit(src('portone-retro'), w=468), 'openings/portone/back-v1.webp')
# Paesaggi a tutta pagina 1024x1536: fascia col castello, proporzioni del riquadro che li mostra.
save(feather(fit(src('castello-lago').crop((0, 335, 1024, 847)), w=1600)), 'landscapes/castello-lago.webp', 84)
save(feather(fit(src('castello-notte').crop((0, 140, 1024, 857)), w=1000)), 'landscapes/castello-notte.webp', 84)
save(Image.fromarray(cut_white(np.asarray(fit(src('padiglione'), w=1100)))[0], 'RGBA'), 'venues/castello-padiglione.webp', 84)
# Decori su bianco
c = white_cut(src('angolo'))
c = c.resize((900, 900), Image.LANCZOS) if c.width == c.height else fit(c, w=900) if c.width > c.height else fit(c, h=900)
save(c, 'florals/fiaba/corner-tl.webp'); save(c.rotate(180), 'florals/fiaba/corner-br.webp')
save(fit(white_cut(src('divisorio')), w=900), 'florals/fiaba/divider.webp')
save(fit(white_cut(src('bordo')), h=858), 'florals/fiaba/border.webp')
# Stelle: un soggetto per quadrante
st = src('stelle'); W, H = st.size
for i, (x, y) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
    p = white_cut(st.crop((x * W // 2, y * H // 2, (x + 1) * W // 2, (y + 1) * H // 2)))
    p.thumbnail((160, 160), Image.LANCZOS); save(p, f'pieces/stars-{i}.webp', 90)
l = white_cut(src('lucciola')); l.thumbnail((300, 300), Image.LANCZOS); save(l, 'pieces/lucciola.webp', 88)

# Il viaggio: 5 tavole una sotto l'altra, giunture fuse su una fascia comune (bordi calmi per costruzione).
O = 260  # righe di sovrapposizione tra due tavole (su 1536)
tiles = [np.asarray(src(f'viaggio-{i}')).astype(np.float32) for i in range(1, 6)]
strip = tiles[0]
for t in tiles[1:]:
    w = np.linspace(0, 1, O)[:, None, None]; w = w * w * (3 - 2 * w)  # smoothstep
    seam = strip[-O:] * (1 - w) + t[:O] * w
    strip = np.concatenate([strip[:-O], seam, t[O:]])
save(fit(Image.fromarray(strip.round().astype(np.uint8)), w=900), 'journeys/castello.webp', 78)
save(fit(Image.fromarray(cut_white(np.asarray(src('primo-piano')))[0], 'RGBA'), w=900), 'journeys/castello-fiori.webp', 82)
