# Importa nell'app le immagini del lotto 2 già preparate per l'anteprima (ritagli, carte, decori, buste a strati).
# Le immagini originali sono in assets-sorgente/ (fuori da git, vedi INVENTARIO-LOTTO2.md); questo script copia
# soltanto le versioni web leggere, con i nomi usati da src/web/atelier.js.
# Uso: python scripts/atelier/import_lotto2.py <cartella con gli asset preparati>
import os, shutil, sys

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'web', 'assets', 'atelier')

def cp(src, dst):
    s = os.path.join(SRC, src + '.webp'); d = os.path.join(OUT, dst + '.webp')
    assert os.path.exists(s), s
    os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copyfile(s, d)

ENV = {'gate-closed': 'gate-closed', 'gate-inner': 'gate-inner', 'gate-liner': 'gate-liner',
       'square-back': 'sq-back', 'square-pocket': 'sq-pocket', 'square-flap-out': 'sq-flap-out', 'square-flap-in': 'sq-flap-in',
       'folder-open': 'rf-open', 'folder-left': 'rf-left', 'folder-front': 'rf-front', 'folder-right': 'rf-right'}
for dst, src in ENV.items(): cp(src, 'envelopes/' + dst)
for p in ['ivory', 'handmade', 'cream-fiber', 'white-cotton', 'blush', 'pearl', 'parchment', 'linen', 'kraft', 'lace', 'navy', 'stars-embossed']:
    cp('pp-' + p, 'papers/' + p)
for s in ['roses', 'tulips', 'sunflowers']:
    for c in ['tl', 'br']: cp(f'{s}-corner-{c}', f'florals/{s}/corner-{c}')
for s in ['peony', 'edelweiss', 'artdeco', 'pearls', 'goldleaf', 'grass', 'baroque']:
    for part in ['corner-tl', 'corner-br', 'border', 'divider']:
        if os.path.exists(os.path.join(SRC, f'dc-{s}-{part}.webp')): cp(f'dc-{s}-{part}', f'florals/{s}/{part}')
for f in os.listdir(SRC):
    n = f[:-5]
    if n.startswith('fl-'): cp(n, 'pieces/' + n[3:])
for n in ['sp3', 'sp4', 'sp5']: cp(n, 'pieces/' + n)
for n in ['flare', 'burst', 'dust']: cp('fx-' + n, 'fx/' + n)
print('importati in', os.path.normpath(OUT))
