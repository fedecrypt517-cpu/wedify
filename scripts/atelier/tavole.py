"""Decori dalle tavole ricevute (assets-sorgente/tavole/):
- singoli già trasparenti -> src/web/assets/atelier/extra/<id>.webp
- tavole botaniche su fondo crema -> ogni elemento separato in src/web/assets/atelier/pieces/bot-<tavola>-<n>.webp
Uso: python -I scripts/atelier/tavole.py [--sheet CARTELLA]  (--sheet: fogli numerati per scegliere le categorie)
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
SRC, A = ROOT / 'assets-sorgente/tavole', ROOT / 'src/web/assets/atelier'
SINGLES = {'bouquet-classico': 'bouquet-classico', 'bouquet-romantico': 'bouquet-romantico', 'decoro-mediterraneo': 'mediterraneo', 'divider-art-deco': 'divisorio-art-deco'}
KEEP = ['1-0', '1-1', '1-10', '1-11', '1-12', '1-13', '1-14', '1-15', '1-16', '1-17', '1-18', '1-19', '1-2', '1-20', '1-21', '1-22', '1-23', '1-24', '1-25', '1-26', '1-27', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '1-9', '2-0', '2-10', '2-11', '2-12', '2-13', '2-15', '2-16', '2-17', '2-18', '2-19', '2-2', '2-20', '2-21', '2-22', '2-23', '2-24', '2-25', '2-26', '2-27', '2-28', '2-29', '2-3', '2-30', '2-31', '2-32', '2-33', '2-34', '2-35', '2-5', '2-8', '2-9', '3-0', '3-1', '3-10', '3-11', '3-12', '3-13', '3-14', '3-16', '3-18', '3-19', '3-2', '3-20', '3-21', '3-22', '3-23', '3-24', '3-25', '3-26', '3-27', '3-28', '3-3', '3-30', '3-31', '3-32', '3-33', '3-34', '3-35', '3-36', '3-38', '3-39', '3-4', '3-6', '3-7', '3-8', '3-9', '4-1', '4-12', '4-13', '4-14', '4-15', '4-16', '4-17', '4-18', '4-19', '4-2', '4-20', '4-21', '4-22', '4-23', '4-24', '4-25', '4-26', '4-27', '4-28', '4-29', '4-3', '4-30', '4-32', '4-33', '4-34', '4-4', '4-7', '4-8', '5-1', '5-10', '5-11', '5-14', '5-15', '5-17', '5-18', '5-19', '5-20', '5-21', '5-22', '5-23', '5-25', '5-26', '5-28', '5-29', '5-31', '5-33', '5-34', '5-35', '5-5', '5-6', '5-7', '5-8', '5-9', '6-0', '6-1', '6-10', '6-12', '6-14', '6-15', '6-19', '6-20', '6-21', '6-22', '6-24', '6-25', '6-26', '6-27', '6-28', '6-29', '6-30', '6-31', '6-4', '6-6', '6-7']  # doppioni ed elementi uniti per errore esclusi
MIN_SIDE = 110  # sotto questo lato (px) l'elemento è troppo piccolo: ingrandito sarebbe sfocato


def save(rgba, path, width):
    im = Image.fromarray(rgba, 'RGBA')
    if im.width > width or im.height > width:
        im.thumbnail((width, width), Image.LANCZOS)
    im.save(path, 'WEBP', quality=86, method=6)


def singles():
    for src, dst in SINGLES.items():
        a = np.asarray(Image.open(SRC / f'{src}.png').convert('RGBA')).copy()
        al = a[..., 3].astype(np.float32)
        al[al < 12] = 0  # velature quasi invisibili ai bordi
        a[..., 3] = al.astype(np.uint8)
        ys, xs = np.nonzero(al > 0)
        save(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], A / f'extra/{dst}.webp', 900)


def sheet_pieces(name):
    rgb = np.asarray(Image.open(SRC / f'{name}.png').convert('RGB')).astype(np.float32) / 255
    bg = np.median(np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)]), 0)
    d = np.abs(rgb - bg).max(-1)
    core = nd.binary_closing(d > .07, iterations=2)
    # Buchi interni: restano pieni solo se diversi dal fondo (petali chiari), non gli spazi crema tra i rametti.
    holes, nh = nd.label(nd.binary_fill_holes(core) & ~core)
    fg = core.copy()
    if nh:
        idx = np.arange(1, nh + 1)
        md = nd.mean(d, holes, idx)
        light = nd.mean(rgb.mean(-1) - bg.mean(), holes, idx)
        # zona chiusa = petalo se in media si stacca dal fondo o è più bianca; = spazio tra i rametti se è color fondo
        fg |= np.isin(holes, idx[(md > .022) | (light > .005)])
    lab, n = nd.label(nd.binary_dilation(fg, iterations=7))  # parti vicine (petali, antenne) = stesso elemento
    out = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(h, w) < MIN_SIDE or h * w > rgb.shape[0] * rgb.shape[1] * .25:
            continue
        m = (lab[sl] == i) & fg[sl]
        a = nd.gaussian_filter(m.astype(np.float32), .7) * np.clip(d[sl] / .07, 0, 1) ** .5
        a = np.maximum(a, nd.binary_erosion(m, iterations=2))
        c = rgb[sl]
        out.append((np.dstack([c * 255, np.clip(a, 0, 1) * 255]).round().astype(np.uint8), sl))
    return out


if __name__ == '__main__':
    singles()
    prev = Path(sys.argv[sys.argv.index('--sheet') + 1]) if '--sheet' in sys.argv else None
    for k in range(1, 7):
        name = f'botanica-0{k}'
        items = sheet_pieces(name)
        for j, (rgba, _) in enumerate(items):
            if f'{k}-{j}' in KEEP:
                save(rgba, A / f'pieces/bot-{k}-{j}.webp', 420)
        print(name, len(items))
        if prev:
            T, cols = 150, 10
            sh = Image.new('RGB', (cols * T, ((len(items) + cols - 1) // cols) * (T + 14)), (70, 85, 75))
            dr = ImageDraw.Draw(sh)
            for j, (rgba, _) in enumerate(items):
                im = Image.fromarray(rgba, 'RGBA'); im.thumbnail((T - 6, T - 6))
                x, y = (j % cols) * T, (j // cols) * (T + 14)
                sh.paste(im, (x + 3, y + 3), im); dr.text((x + 3, y + T - 2), f'{k}-{j} {rgba.shape[1]}x{rgba.shape[0]}', fill='white')
            prev.mkdir(parents=True, exist_ok=True); sh.save(prev / f'{name}.jpg', quality=82)
