"""Ritaglio dei decori (rilievi, fiori stampati, filetti d'oro) delle buste orizzontali.

Il colore della busta tinge la foto intera; questo ritaglio, sovrapposto senza tinta,
riporta rilievi e fiori al loro colore originale. Uso:
  python -I scripts/atelier/env_decor.py [--preview CARTELLA]
Scrive src/web/assets/atelier/envelopes/<busta>-<parte>-decor.webp
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
ENV = ROOT / 'src/web/assets/atelier/envelopes'
WIDE = ['gold-rose', 'gold-blossom', 'gold-wisteria', 'floral', 'embossed', 'emb-rose', 'emb-lily', 'emb-blossom', 'salvia']
PARTS = ['body', 'flap-out']


def decor_mask(rgba):
    a = rgba[..., 3].astype(np.float32) / 255
    rgb = rgba[..., :3].astype(np.float32) / 255
    lum = rgb @ np.array([.299, .587, .114], np.float32)
    chroma = rgb.max(-1) - rgb.min(-1)
    inside = nd.binary_erosion(a > .98, iterations=6)
    # Carta: tinta quasi uniforme. I decori si riconoscono da bordi marcati (rilievo, petali) o colore (foglie, oro).
    smooth = nd.gaussian_filter(lum, 1.6)
    grad = np.hypot(nd.sobel(smooth, 0), nd.sobel(smooth, 1))
    paper_chroma = np.median(chroma[inside])
    raw = ((grad > .12) | (chroma > paper_chroma + .07)) & inside
    m = nd.binary_closing(raw, structure=np.ones((3, 3)), iterations=3)
    # Solo i buchi piccoli (interno dei petali): le pieghe dorate chiudono aree di sola carta che vanno tinte.
    holes, n = nd.label(nd.binary_fill_holes(m) & ~m)
    if n:
        hs = nd.sum(holes > 0, holes, range(1, n + 1))
        m |= np.isin(holes, 1 + np.flatnonzero(hs < m.size * .015))
    m = nd.binary_opening(m, iterations=2)
    lab, n = nd.label(m)
    if n:
        sizes = nd.sum(m, lab, range(1, n + 1))
        m = np.isin(lab, 1 + np.flatnonzero(sizes > m.size * .0015))
    m &= inside
    soft = nd.gaussian_filter(m.astype(np.float32), 1.2)
    return np.clip(soft, 0, 1) * a, m.mean()


def main():
    prev = Path(sys.argv[sys.argv.index('--preview') + 1]) if '--preview' in sys.argv else None
    for env in WIDE:
        for part in PARTS:
            src = ENV / f'{env}-{part}.webp'
            rgba = np.array(Image.open(src).convert('RGBA'))
            mask, cover = decor_mask(rgba)
            out = rgba.copy()
            out[..., 3] = (mask * 255).round().astype(np.uint8)
            dst = ENV / f'{env}-{part}-decor.webp'
            Image.fromarray(out).save(dst, 'WEBP', quality=86, method=6)
            print(f'{dst.name}: decori {cover:.0%}, {dst.stat().st_size // 1024} KB')
            if prev:
                prev.mkdir(parents=True, exist_ok=True)
                Image.fromarray((mask * 255).astype(np.uint8)).save(prev / f'{env}-{part}-mask.png')


if __name__ == '__main__':
    main()
