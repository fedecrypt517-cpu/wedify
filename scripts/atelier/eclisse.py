# Eclissi (invito Ezio & Simona): dal cielo con luna ad acquerello ricava cielo senza disco, sole e luna scura; copia i decori del cartaceo.
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], 'src/web/assets/atelier/ezio/'
im = np.asarray(Image.open(src + '12.webp').convert('RGBA')).astype(float)
H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]

# disco misurato a mano sul file 12 (1254 px)
cx, cy, r = 557, 543, 158
print('disco', int(cx), int(cy), int(r))
d = np.hypot(xx - cx, yy - cy)
# 1) cielo: il disco si riempie diffondendo i colori delle nuvole attorno (niente luna fissa durante l'avvicinamento)
hole = d < r * 1.25; sky = im.copy(); small = Image.fromarray(sky.astype(np.uint8))
for _ in range(260):
    b = np.asarray(Image.fromarray(sky.astype(np.uint8)).filter(ImageFilter.BoxBlur(6))).astype(float)
    sky[hole] = b[hole]
Image.fromarray(sky.astype(np.uint8)).resize((W // 2, H // 2), Image.LANCZOS).save(out + 'cielo.webp', quality=88)
# 2) sole: il disco con il suo alone, bordo sfumato
R = int(r * 1.9); box = (int(cx - R), int(cy - R), int(cx + R), int(cy + R))
sun = im[box[1]:box[3], box[0]:box[2]].copy(); sy, sx = np.mgrid[0:2*R, 0:2*R]; sd = np.hypot(sx - R, sy - R)
sun[..., 3] *= np.clip((R - sd) / (R - r), 0, 1) ** 1.6
Image.fromarray(sun.astype(np.uint8)).resize((380, 380), Image.LANCZOS).save(out + 'sole.webp', quality=90)
# 3) luna nuova: stesso disco, crateri tenui nei toni lilla scuro delle nuvole
Rm = int(r); mb = (int(cx - Rm), int(cy - Rm), int(cx + Rm), int(cy + Rm))
moon = im[mb[1]:mb[3], mb[0]:mb[2], :3].mean(2); moon = (moon - moon.min()) / (np.ptp(moon) + 1)
lil = np.array((58, 44, 74.)) + moon[..., None] * np.array((34, 26, 40.))
my, mx = np.mgrid[0:2*Rm, 0:2*Rm]; md = np.hypot(mx - Rm, my - Rm)
a = np.clip((Rm - md) / 2.5, 0, 1) * 255
Image.fromarray(np.dstack([lil, a]).astype(np.uint8)).resize((200, 200), Image.LANCZOS).save(out + 'luna.webp', quality=90)
# decori del cartaceo (lato lungo max 1000 px)
for f, n in (('13', 'chiesa'), ('14', 'albero'), ('15', 'colline'), ('16', 'tralcio-rosa'), ('17', 'peonia-angolo'), ('12', 'cielo-luna')):
    p = Image.open(src + f + '.webp').convert('RGBA'); p.thumbnail((1000, 1000), Image.LANCZOS); p.save(out + n + '.webp', quality=88)
# divisori oro: 5 pezzi dalla tavola (righe orizzontali separate dal bianco)
dv = Image.open(src + '18.png').convert('RGBA'); A = np.asarray(dv)[..., 3]; rows = np.where(A.max(1) > 20)[0]
bands = np.split(rows, np.where(np.diff(rows) > 25)[0] + 1)
for i, (b, n) in enumerate(zip(bands, ('cuori', 'linea', 'ulivo', 'luna-crescente', 'svolazzo'))):
    cut = dv.crop((0, b[0] - 6, dv.width, b[-1] + 6)); cut = cut.crop(cut.getbbox()); cut.save(out + 'div-' + n + '.webp', quality=90)
print(len(bands), 'divisori')
