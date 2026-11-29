"""Paesaggi e illustrazioni della location (acquerello su bianco): il fondo bianco collegato ai bordi diventa
trasparente con bordi sfumati; i colori del dipinto restano quelli originali, senza prendere il colore della carta.
Uso: python -I scripts/atelier/landscapes.py
assets-sorgente/paesaggi/<id>.png -> src/web/assets/atelier/landscapes/<id>.webp (1600 px)
assets-sorgente/location/<id>.png -> src/web/assets/atelier/venues/<id>.webp (1100 px)
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
JOBS = [('paesaggi', 'landscapes', 1600), ('location', 'venues', 1100)]


def cut_white(rgb):
    c = rgb.astype(np.float32) / 255
    mn = c.min(-1)
    lab, _ = nd.label(mn >= .93)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    # Solo il fondo collegato ai bordi (e una fascia intorno) sfuma: i bianchi interni (tovaglie, fiori) restano pieni.
    zone = nd.binary_dilation(bg, iterations=4)
    w = np.clip((mn - .90) / (.99 - .90), 0, 1)
    a = np.where(zone, 1 - w, 1)
    a = np.minimum(a, nd.gaussian_filter(a, .8))
    col = np.clip((c - (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 1)
    return np.dstack([col * 255, a * 255]).round().astype(np.uint8), bg.mean()


if __name__ == '__main__':
    for src, dst, width in JOBS:
        out = ROOT / 'src/web/assets/atelier' / dst
        out.mkdir(parents=True, exist_ok=True)
        for f in sorted((ROOT / 'assets-sorgente' / src).glob('*.png')):
            im = Image.open(f).convert('RGB')
            im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
            rgba, bg = cut_white(np.asarray(im))
            p = out / f'{f.stem}.webp'
            Image.fromarray(rgba, 'RGBA').save(p, 'WEBP', quality=84, method=6)
            print(dst, f.stem, im.size, f'fondo {bg:.0%}', p.stat().st_size // 1024, 'KB')
