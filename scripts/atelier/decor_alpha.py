"""Toglie il fondo chiaro ai decori consegnati senza trasparenza (angoli dei set rose, tulipani, girasoli).

"Colore ad alfa" rispetto al fondo: l'acquerello resta identico sul bianco e diventa trasparente dove era fondo.
Uso: python -I scripts/atelier/decor_alpha.py   (riscrive i file solo se sono ancora senza trasparenza)
"""
from pathlib import Path
import numpy as np
from PIL import Image

FL = Path(__file__).resolve().parents[2] / 'src/web/assets/atelier/florals'
FILES = [FL / s / f'corner-{c}.webp' for s in ['roses', 'tulips', 'sunflowers'] for c in ['tl', 'br']]


def to_alpha(rgb):
    c = rgb.astype(np.float32) / 255
    edge = np.concatenate([c[:4].reshape(-1, 3), c[-4:].reshape(-1, 3), c[:, :4].reshape(-1, 3), c[:, -4:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    # alfa minimo che spiega il pixel come colore sopra il fondo; sotto 0.03 è grana del fondo.
    a = np.max((bg - c) / np.maximum(bg, 1e-3), -1)
    a = np.clip((a - .03) / .97, 0, 1)
    col = np.clip((c - bg * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 1)
    return np.dstack([col * 255, a * 255]).round().astype(np.uint8), bg


if __name__ == '__main__':
    for f in FILES:
        im = Image.open(f)
        if im.mode == 'RGBA':
            print(f.name, 'già trasparente'); continue
        out, bg = to_alpha(np.array(im.convert('RGB')))
        Image.fromarray(out, 'RGBA').save(f, 'WEBP', quality=88, method=6)
        print(f.parent.name, f.name, 'fondo', (bg * 255).round(), 'pixel trasparenti', f'{(out[..., 3] < 10).mean():.0%}')
