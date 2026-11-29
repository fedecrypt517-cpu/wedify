"""Paesaggi panoramici (acquerello su bianco) per l'invito: il bianco diventa bianco puro, così con la fusione
"moltiplica" sparisce e sotto resta la carta scelta. Uso: python -I scripts/atelier/landscapes.py
Legge assets-sorgente/paesaggi/<id>.png, scrive src/web/assets/atelier/landscapes/<id>.webp (1600 px).
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'assets-sorgente/paesaggi', ROOT / 'src/web/assets/atelier/landscapes'

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for f in sorted(SRC.glob('*.png')):
        im = Image.open(f).convert('RGB')
        im = im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
        a = np.asarray(im).astype(np.float32)
        # Quasi-bianco (fondo e grana leggera) → bianco puro; il resto resta com'è.
        lo, hi = 236, 250
        m = np.clip((a.min(-1, keepdims=True) - lo) / (hi - lo), 0, 1)
        a = a * (1 - m) + 255 * m
        edge = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
        dst = OUT / f'{f.stem}.webp'
        Image.fromarray(a.round().astype(np.uint8)).save(dst, 'WEBP', quality=82, method=6)
        print(f.stem, im.size, 'bordi bianchi', f'{(edge.min(-1) >= 254).mean():.0%}', dst.stat().st_size // 1024, 'KB')
