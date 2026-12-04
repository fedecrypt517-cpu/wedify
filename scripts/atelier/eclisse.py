# Invito Ezio & Simona: copia i decori del cartaceo e prepara sole, luna e cieli dell'eclissi.
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], 'src/web/assets/atelier/ezio/'
im = np.asarray(Image.open(src + '12.webp').convert('RGBA')).astype(float)
H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]

# disco misurato a mano sul file 12 (1254 px)
cx, cy, r = 557, 543, 158
print('disco', int(cx), int(cy), int(r))
d = np.hypot(xx - cx, yy - cy)
# decori del cartaceo (lato lungo max 1000 px)
for f, n in (('13', 'chiesa'), ('14', 'albero'), ('15', 'colline'), ('16', 'tralcio-rosa'), ('17', 'peonia-angolo'), ('12', 'cielo-luna')):
    p = Image.open(src + f + '.webp').convert('RGBA'); p.thumbnail((1000, 1000), Image.LANCZOS); p.save(out + n + '.webp', quality=88)
# divisori oro: 5 pezzi dalla tavola (righe orizzontali separate dal bianco)
dv = Image.open(src + '18.png').convert('RGBA'); A = np.asarray(dv)[..., 3]; rows = np.where(A.max(1) > 20)[0]
bands = np.split(rows, np.where(np.diff(rows) > 25)[0] + 1)
for i, (b, n) in enumerate(zip(bands, ('cuori', 'linea', 'ulivo', 'luna-crescente', 'svolazzo'))):
    cut = dv.crop((0, b[0] - 6, dv.width, b[-1] + 6)); cut = cut.crop(cut.getbbox()); cut.save(out + 'div-' + n + '.webp', quality=90)
print(len(bands), 'divisori')
# Versione 2 (immagini separate dell'utente, 04/12/2026): sole 20, luna 21, cielo di giorno 22, cielo dell'eclissi 23.
# Sole ritagliato col suo alone: disco = 1/1.55 del lato. Luna ritagliata sul disco. Cieli a 1200 px.
def crop(n, cx, cy, half, size, name):
    p = Image.open(src + n + '.webp').convert('RGBA').crop((cx - half, cy - half, cx + half, cy + half))
    p.resize((size, size), Image.LANCZOS).save(out + name + '.webp', quality=90)
crop('20', 614, 633, int(370 * 1.55), 480, 'sole-alone')
crop('21', 616, 630, 422, 300, 'luna-piena')
for n, name in (('22', 'cielo-giorno'), ('23', 'cielo-eclissi')):
    p = Image.open(src + n + '.webp').convert('RGBA'); p.thumbnail((1200, 1200), Image.LANCZOS); p.save(out + name + '.webp', quality=86)
