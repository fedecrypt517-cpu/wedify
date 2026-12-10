# Handwriting Animation Engine: dai font OFL ai tracciati di scrittura ordinati.
# Per ogni lettera: contorno originale (SVG, unità del font, y verso il basso) + tratti centrali
# ordinati come li traccerebbe una penna, con la larghezza della maschera che rivela il contorno.
# Uso: python -I scripts/handwriting/build.py <cartella_ttf> <cartella_uscita>
import json, math, sys, os
import numpy as np
from scipy import ndimage as nd
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image, ImageDraw

# id stile -> (file sorgente, etichetta). Gli id non usano i nomi riservati dei font (licenza OFL).
FONTS = {
    'classica':    ('PinyonScript-Regular.ttf',        'Calligrafia classica'),
    'moderna':     ('GreatVibes-Regular.ttf',          'Calligrafia moderna'),
    'romantica':   ('Parisienne-Regular.ttf',          'Scrittura romantica'),
    'naturale':    ('DancingScript[wght].ttf',         'Scrittura naturale'),
    'italiano':    ('Italianno-Regular.ttf',           'Corsivo italiano'),
    'firma':       ('MrsSaintDelafield-Regular.ttf',   'Firma elegante'),
    'copperplate': ('MonsieurLaDoulaise-Regular.ttf',  'Copperplate'),
    'spencerian':  ('Allura-Regular.ttf',              'Spencerian'),
    'pennello':    ('AlexBrush-Regular.ttf',           'Brush lettering'),
    'minimal':     ('Sacramento-Regular.ttf',          'Scrittura minimalista'),
}
LIC = {'classica': 'pinyonscript', 'moderna': 'greatvibes', 'romantica': 'parisienne', 'naturale': 'dancingscript',
       'italiano': 'italianno', 'firma': 'mrssaintdelafield', 'copperplate': 'monsieurladoulaise', 'spencerian': 'allura',
       'pennello': 'alexbrush', 'minimal': 'sacramento'}   # file <nome>.OFL.txt accanto ai TTF


def license_of(src, fid):
    head = open(os.path.join(src, LIC[fid] + '.OFL.txt'), encoding='utf-8').read().split('This Font Software')[0]
    return ' '.join(head.split()) + ' Licensed under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). Tracciati di scrittura derivati per Wedify.'


CHARS = ''.join(chr(c) for c in range(33, 127)) + 'àáâäèéêëìíîïòóôöùúûüçñÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜÇÑ’‘“”–—…€°«»'
EM_PX = 420          # risoluzione di lavoro: un em = 420 px
PAD = 6


class FlatPen(BasePen):
    """Contorni come liste di punti (curve campionate)."""
    def __init__(self, gs):
        super().__init__(gs); self.cs = []; self.cur = None
    def _moveTo(self, p): self.cur = [p]; self.cs.append(self.cur)
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, a, b, c):
        p0 = self.cur[-1]
        for i in range(1, 13):
            t = i / 12; u = 1 - t
            self.cur.append((u*u*u*p0[0] + 3*u*u*t*a[0] + 3*u*t*t*b[0] + t*t*t*c[0],
                             u*u*u*p0[1] + 3*u*u*t*a[1] + 3*u*t*t*b[1] + t*t*t*c[1]))
    def _qCurveToOne(self, a, b):
        p0 = self.cur[-1]
        for i in range(1, 9):
            t = i / 8; u = 1 - t
            self.cur.append((u*u*p0[0] + 2*u*t*a[0] + t*t*b[0], u*u*p0[1] + 2*u*t*a[1] + t*t*b[1]))
    def _closePath(self): pass
    def _endPath(self): pass


def raster(cs, s):
    xs = [p[0] for c in cs for p in c]; ys = [p[1] for c in cs for p in c]
    xmin, xmax, ymin, ymax = min(xs), max(xs), min(ys), max(ys)
    W = int((xmax - xmin) * s) + 2 * PAD + 1; H = int((ymax - ymin) * s) + 2 * PAD + 1
    acc = np.zeros((H, W), np.int16)
    for c in cs:
        if len(c) < 3: continue
        area = sum(c[i][0] * c[i-1][1] - c[i-1][0] * c[i][1] for i in range(len(c)))
        im = Image.new('L', (W, H), 0)
        ImageDraw.Draw(im).polygon([((x - xmin) * s + PAD, (ymax - y) * s + PAD) for x, y in c], fill=1)
        acc += (1 if area < 0 else -1) * np.asarray(im, np.int16)
    return acc != 0, xmin, ymax                     # riempimento non-zero come TrueType


def thin(img):
    """Scheletro a 1 px (Zhang-Suen)."""
    I = np.pad(img.astype(np.uint8), 1)
    while True:
        changed = False
        for step in (0, 1):
            P = [np.roll(np.roll(I, dy, 0), dx, 1) for dy, dx in
                 ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]  # P2..P9
            B = sum(P)
            A = sum(((P[i] == 0) & (P[(i + 1) % 8] == 1)).astype(np.uint8) for i in range(8))
            if step == 0: c = (P[0] * P[2] * P[4] == 0) & (P[2] * P[4] * P[6] == 0)
            else:         c = (P[0] * P[2] * P[6] == 0) & (P[0] * P[4] * P[6] == 0)
            rm = (I == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if rm.any(): I[rm] = 0; changed = True
        if not changed: return I[1:-1, 1:-1].astype(bool)


N8 = ((-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1))


def unstair(sk):
    """Toglie i pixel ridondanti delle «scalette» (diagonali spesse 2 px lasciate da Zhang-Suen): un pixel
    con almeno due vicini, tutti collegati fra loro anche senza di lui, non serve alla forma della linea."""
    pts = set(zip(*np.nonzero(sk)))
    for p in sorted(pts):
        nbr = [(p[0] + dy, p[1] + dx) for dy, dx in N8 if (p[0] + dy, p[1] + dx) in pts]
        if len(nbr) < 2: continue
        seen = {nbr[0]}; stack = [nbr[0]]
        while stack:
            q = stack.pop()
            for r in nbr:
                if r not in seen and abs(r[0] - q[0]) <= 1 and abs(r[1] - q[1]) <= 1: seen.add(r); stack.append(r)
        if len(seen) == len(nbr): pts.discard(p); sk[p] = False
    return sk


def graph(sk):
    """Nodi (gruppi di pixel con grado != 2) e archi tracciati tra i nodi; cicli puri come archi chiusi."""
    pts = set(zip(*np.nonzero(sk)))
    nb = lambda p: [(p[0] + dy, p[1] + dx) for dy, dx in N8 if (p[0] + dy, p[1] + dx) in pts]
    deg = {p: len(nb(p)) for p in pts}
    nodepx = {p for p in pts if deg[p] != 2}
    lab = {}; nodes = []
    for p in nodepx:
        if p in lab: continue
        stack = [p]; lab[p] = len(nodes); grp = []
        while stack:
            q = stack.pop(); grp.append(q)
            for r in nb(q):
                if r in nodepx and r not in lab: lab[r] = len(nodes); stack.append(r)
        nodes.append({'px': grp, 'c': tuple(np.mean(grp, 0)), 'end': len(grp) == 1 and deg[grp[0]] == 1})
    edges = []; used = set()
    for p in nodepx:
        for q in nb(p):
            if q in nodepx or (p, q) in used: continue
            path = [p, q]; prev = p; cur = q
            while cur not in nodepx:
                nx = [r for r in nb(cur) if r != prev and r != path[-2]]
                nx = [r for r in nx if r not in path[-3:]]
                if not nx: break
                prev, cur = cur, nx[0]; path.append(cur)
            used.add((p, q)); used.add((path[-1], path[-2]))
            if cur in nodepx: edges.append({'a': lab[p], 'b': lab[cur], 'pts': path})
    seen = {q for e in edges for q in e['pts']} | nodepx
    for p in pts:                                   # anelli senza nodi (es. una "o" isolata)
        if p in seen: continue
        path = [p]; prev = None; cur = p
        while True:
            seen.add(cur)
            nx = [r for r in nb(cur) if r != prev and r not in seen]
            if not nx: break
            prev, cur = cur, nx[0]; path.append(cur)
        if len(path) > 6:
            nodes.append({'px': [p], 'c': p, 'end': False}); i = len(nodes) - 1
            edges.append({'a': i, 'b': i, 'pts': path + [p]})
    return nodes, edges


def prune(sk, dt):
    """Toglie i rametti spuri più corti dello spessore del tratto (artefatti dello scheletro)."""
    for _ in range(4):
        nodes, edges = graph(sk); cut = False
        for e in edges:
            a, b = nodes[e['a']], nodes[e['b']]
            if a['end'] == b['end']: continue
            j = e['pts'][-1] if a['end'] else e['pts'][0]
            if len(e['pts']) < 1.6 * dt[j] + 3:
                for q in e['pts']:
                    if q != j: sk[q] = False
                cut = True
        if not cut: return sk
    return sk


def direction(pts, k=8):
    a, b = np.array(pts[0], float), np.array(pts[min(k, len(pts) - 1)], float)
    v = b - a; n = np.hypot(*v)
    return v / n if n else v


def strokes_of(nodes, edges, dt, top=False, base=None):
    """Percorre gli archi come una penna: parte da sinistra, prosegue nella direzione più dritta,
    ripassa brevi tratti già scritti invece di sollevare la penna (come una mano vera)."""
    inc = {i: [] for i in range(len(nodes))}
    for k, e in enumerate(edges):
        inc[e['a']].append(k)
        if e['b'] != e['a']: inc[e['b']].append(k)
    free = set(range(len(edges))); out = []
    L = lambda k: len(edges[k]['pts'])
    def oriented(k, frm):
        e = edges[k]; p = e['pts']
        if e['a'] == e['b']:                         # anello: si parte dall'alto e si gira in senso antiorario
            i = min(range(len(p) - 1), key=lambda i: (p[i][0], -p[i][1])); q = p[i:-1] + p[:i + 1]
            return (q if q[1][1] <= q[0][1] else q[::-1]), e['a']
        return (p, e['b']) if e['a'] == frm else (p[::-1], e['a'])
    while free:
        cand = {i for k in free for i in (edges[k]['a'], edges[k]['b'])}
        odd = [i for i in cand if sum(1 for k in inc[i] if k in free) % 2 == 1]
        ends = [i for i in cand if nodes[i]['end']]
        if not top and base is not None:          # minuscole: mai dalla punta di una coda sotto la riga di base
            ends = [i for i in ends if nodes[i]['c'][0] <= base] or ends
            if len(free) == len(edges) and len(ends) == 1 and len(nodes) > 1 and                nodes[ends[0]]['c'][1] > np.mean([n['c'][1] for n in nodes]):
                ends = [i for i in cand if not nodes[i]['end']] or ends   # solo l'uscita a destra: si parte dall'occhiello
        pool = ends or odd or list(cand)
        # minuscole corsive: dal tratto d'attacco a sinistra; cifre, maiuscole e segni: dall'alto
        score = (lambda c: c[0] + 0.5 * c[1]) if top else (lambda c: c[1] + 0.25 * c[0])
        start = min(pool, key=lambda i: score(nodes[i]['c']) - (40 if nodes[i]['end'] else 0))
        cur = start; pts = []; heading = None
        while True:
            opts = [k for k in inc[cur] if k in free]
            if not opts:
                # ripasso: raggiunge per archi già scritti il nodo libero più vicino, se è breve
                best = None; dist = {cur: 0}; prev = {cur: None}; q = [cur]
                while q:
                    q.sort(key=lambda n: dist[n]); n = q.pop(0)
                    if any(k in free for k in inc[n]) and n != cur: best = n; break
                    for k in inc[n]:
                        m = edges[k]['b'] if edges[k]['a'] == n else edges[k]['a']
                        d = dist[n] + L(k)
                        if d < dist.get(m, 1e9): dist[m] = d; prev[m] = (n, k); q.append(m)
                if best is None or dist[best] > 0.9 * EM_PX * 0.35: break
                chain = []; n = best
                while prev[n]: chain.append(prev[n]); n = prev[n][0]
                for n, k in reversed(chain):
                    p, cur = oriented(k, n); pts += p[1:]
                heading = -direction(pts[::-1]) if len(pts) > 2 else heading
                continue
            if heading is None or len(opts) == 1: k = opts[0] if len(opts) == 1 else min(opts, key=lambda k: -L(k))
            else: k = max(opts, key=lambda k: float(np.dot(heading, direction(oriented(k, cur)[0]))))
            p, nxt = oriented(k, cur); free.discard(k)
            pts += p if not pts else p[1:]
            heading = -direction(pts[::-1]); cur = nxt
        if len(pts) >= 2: out.append(pts)
    return out


def rdp(P, eps):
    if len(P) < 3: return P
    a, b = np.array(P[0], float), np.array(P[-1], float); ab = b - a; n = np.hypot(*ab)
    d = [abs(ab[0] * (p[1] - a[1]) - ab[1] * (p[0] - a[0])) / n if n else np.hypot(*(np.array(p, float) - a)) for p in P]
    i = int(np.argmax(d))
    if d[i] > eps: return rdp(P[:i + 1], eps)[:-1] + rdp(P[i:], eps)
    return [P[0], P[-1]]


def smooth_path(P):
    """Catmull-Rom -> curve di Bézier cubiche."""
    if len(P) == 2: return f'M{P[0][0]:.0f} {P[0][1]:.0f}L{P[1][0]:.0f} {P[1][1]:.0f}'
    s = f'M{P[0][0]:.0f} {P[0][1]:.0f}'
    for i in range(len(P) - 1):
        p0 = P[max(i - 1, 0)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(i + 2, len(P) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s += f'C{c1[0]:.0f} {c1[1]:.0f} {c2[0]:.0f} {c2[1]:.0f} {p2[0]:.0f} {p2[1]:.0f}'
    return s


def glyph_data(font, gname, s, top=False):
    gs = font.getGlyphSet()
    fp = FlatPen(gs); gs[gname].draw(fp)
    sp = SVGPathPen(gs); gs[gname].draw(TransformPen(sp, (1, 0, 0, -1, 0, 0)))
    outline = sp.getCommands()
    if not fp.cs: return outline, []
    mask, xmin, ymax = raster(fp.cs, s)
    mask = nd.gaussian_filter(mask.astype(float), 0.8) > 0.5
    dt = nd.distance_transform_edt(mask)
    sk = prune(unstair(thin(mask)), dt)
    lab, n = nd.label(mask, np.ones((3, 3)))
    sizes = nd.sum(mask, lab, range(1, n + 1)); big = max(sizes) if n else 1
    gh = mask.shape[0]
    comps = []
    for ci in range(1, n + 1):
        sub = sk & (lab == ci)
        ys, xs = np.nonzero(lab == ci)
        mark = sizes[ci - 1] < 0.3 * big and (ys.max() - ys.min()) < 0.3 * gh
        nodes, edges = graph(sub) if sub.any() else ([], [])
        sts = strokes_of(nodes, edges, dt, top, ymax * s + PAD + 0.04 * EM_PX) if edges else []
        if not sts:                                 # punto tondo: lo scheletro è un solo pixel, serve comunque un tratto
            cy, cx = ys.mean(), xs.mean(); r = max(1.0, (ys.max() - ys.min()) * 0.15)
            sts = [[(int(round(cy + r)), int(round(cx - r))), (int(round(cy)), int(round(cx))), (int(round(cy - r)), int(round(cx + r)))]]
        comps.append((mark, xs.min(), sts))
    comps.sort(key=lambda c: (c[0], c[1]))
    to_u = lambda p: ((p[1] - PAD) / s + xmin, (p[0] - PAD) / s - ymax)   # pixel (riga, col) -> unità, y in giù
    items = []
    for mark, _, sts in comps:
        for pts in sts:
            w = 2 * max(dt[p] for p in pts) + 2.5
            P = [(float(p[0]), float(p[1])) for p in pts]
            for end in (0, -1):                       # prolunga le estremità per coprire le terminazioni
                a = np.array(P[end]); b = np.array(P[min(6, len(P) - 1)] if end == 0 else P[max(-7, -len(P))])
                v = a - b; nv = np.hypot(*v)
                if nv: ext = tuple(a + v / nv * dt[pts[end]] * 0.9)
                else: continue
                if end == 0: P.insert(0, ext)
                else: P.append(ext)
            items.append([w, rdp(P, 0.9), mark])
    # Copertura garantita: a fine scrittura ogni pixel della lettera deve essere rivelato. Dove un pixel
    # resta fuori, si allarga il tratto più vicino quanto basta (+ margine per la curva levigata).
    lab = Image.new('I', (mask.shape[1], mask.shape[0]), 0); dr = ImageDraw.Draw(lab)
    for i, (w, P, _) in enumerate(items):
        xy = [(p[1], p[0]) for p in P]
        dr.line(xy if len(xy) > 1 else xy * 2, fill=i + 1, width=1)
    L = np.asarray(lab)
    dist, (iy, ix) = nd.distance_transform_edt(L == 0, return_indices=True)
    owner = L[iy, ix] - 1
    for i in range(len(items)):
        sel = mask & (owner == i)
        if sel.any(): items[i][0] = max(items[i][0], 2 * float(dist[sel].max()) + 3)
    return outline, [[round(w / s), smooth_path([to_u(p) for p in P])] + ([1] if mark else []) for w, P, mark in items]


def kerning(font, cmap, chars):
    kern = {}
    names = {cmap[ord(c)]: c for c in chars if ord(c) in cmap}
    if 'GPOS' in font:
        for lk in font['GPOS'].table.LookupList.Lookup:
            subs = lk.SubTable
            if lk.LookupType == 9: subs = [s.ExtSubTable for s in subs if s.ExtensionLookupType == 2]
            elif lk.LookupType != 2: continue
            for st in subs:
                cov = st.Coverage.glyphs
                if st.Format == 1:
                    for g1, ps in zip(cov, st.PairSet):
                        if g1 not in names: continue
                        for pv in ps.PairValueRecord:
                            v = getattr(pv.Value1, 'XAdvance', 0) if pv.Value1 else 0
                            if v and pv.SecondGlyph in names: kern.setdefault(names[g1] + names[pv.SecondGlyph], v)
                elif st.Format == 2:
                    c1 = st.ClassDef1.classDefs; c2 = st.ClassDef2.classDefs
                    for g1 in cov:
                        if g1 not in names: continue
                        row = st.Class1Record[c1.get(g1, 0)]
                        for g2, ch2 in names.items():
                            v = row.Class2Record[c2.get(g2, 0)].Value1
                            v = getattr(v, 'XAdvance', 0) if v else 0
                            if v: kern.setdefault(names[g1] + ch2, v)
    if 'kern' in font and not kern:
        for t in font['kern'].kernTables:
            for (a, b), v in t.kernTable.items():
                if a in names and b in names and v: kern[names[a] + names[b]] = v
    return kern


def build(src, dst):
    os.makedirs(dst, exist_ok=True)
    for fid, (fn, label) in FONTS.items():
        font = TTFont(os.path.join(src, fn)); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
        s = EM_PX / upm; hm = font['hmtx']
        glyphs = {}; missing = []
        for ch in CHARS:
            g = cmap.get(ord(ch))
            if not g: missing.append(ch); continue
            o, st = glyph_data(font, g, s, top=not ch.islower())
            glyphs[ch] = {'a': hm[g][0], 'o': o, 's': st}
        glyphs[' '] = {'a': hm[cmap[32]][0], 'o': '', 's': []}
        data = {'id': fid, 'label': label, 'license': license_of(src, fid), 'upm': upm, 'asc': font['hhea'].ascent, 'desc': font['hhea'].descent,
                'kern': kerning(font, cmap, CHARS + ' '), 'glyphs': glyphs}
        with open(os.path.join(dst, fid + '.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        wide = sorted(((st[0] / upm, ch) for ch, g in glyphs.items() for st in g['s']), reverse=True)[:3]
        print(fid, len(glyphs), 'glifi, mancano:', ''.join(missing) or '-', 'kern', len(data['kern']), 'tratti più larghi (em):', [(round(a, 2), c) for a, c in wide], flush=True)


if __name__ == '__main__' and len(sys.argv) > 3 and sys.argv[3] == '--licenze':   # aggiorna solo le licenze
    for fid in FONTS:
        q = os.path.join(sys.argv[2], fid + '.json'); d = json.load(open(q, encoding='utf-8')); d['license'] = license_of(sys.argv[1], fid)
        json.dump(d, open(q, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    sys.exit()

if __name__ == '__main__':
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    if only: FONTS = {k: v for k, v in FONTS.items() if k in only}
    build(sys.argv[1], sys.argv[2])
