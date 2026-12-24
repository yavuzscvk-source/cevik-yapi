"""Yol ağını tek yüzey yapar: uçlar birleşir, kavşak köşeleri yuvarlanır, asfalt / bordür / kaldırım birbirine binmez.
python3 -I yollar.py EKSENLER.json CIKTI.json   (EKSENLER: node model/saricalar/yol.mjs)"""
import json, math, sys
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union, nearest_points, linemerge, substring
from shapely.strtree import STRtree
D = json.load(open(sys.argv[1])); EN = D.get('en', [2, 2.7, 3.6]); KA = D.get('ka', [0, 1.35, 1.6])  # yarı genişlik ve kaldırım payı (yol sınıfı 0/1/2)
OZ = [(LineString(y['p']), y['g'], y['k']) for y in D['ozel']]  # ölçüsü bilinen sokaklar: eksen, yarı genişlik, kaldırım dış kenarı
ANA = LineString(D['ana']) if D.get('ana') else None  # orta refüjlü ana yol (D-400)
L = [{'t': y['t'], 'p': [tuple(q) for q in y['p']]} for y in D['ham']]; oz = [y[0] for y in OZ] + ([ANA] if ANA else [])
# özel sokaklara değen uçlar eksene bağlanır, tamamen üstünden geçen kısımlar silinir
for y in L:
    for i in (0, -1):
        q = Point(y['p'][i]); o = min(oz, key=q.distance)
        if q.distance(o) < 11: k = nearest_points(o, q)[0]; y['p'][i] = (k.x, k.y)
hepsi = [LineString(y['p']) for y in L] + oz; ag = STRtree(hepsi); bag = []
for n, h in enumerate(hepsi): # boşta kalan uçlar: yakındaki yola uzatılır
    sinir = 26 if h in oz else 12
    for q in (Point(h.coords[0]), Point(h.coords[-1])):
        k = [(hepsi[m].distance(q), m) for m in ag.query(q.buffer(sinir)) if m != n]
        if not k or min(k)[0] < .05 or min(k)[0] > sinir: continue
        p = nearest_points(hepsi[min(k)[1]], q)[0]; bag.append({'t': 1, 'p': [(q.x, q.y), (p.x, p.y)]})
L += bag
yum = lambda g, r: g.buffer(r, quad_segs=6).buffer(-r, quad_segs=6)
def egri(p): # köşeli eksen yumuşatılır (uçlar yerinde kalır)
    for _ in range(2):
        q = [p[0]]
        for a, b in zip(p, p[1:]):
            u = math.dist(a, b); k = min(.25, 7 / max(u, .1)); q += [(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k), (b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k)]
        p = [*q, p[-1]]
    return LineString(p)
yakin = [y for y in L if min(math.hypot(*q) for q in y['p']) < D.get('uzak', 1250)]
duz = lambda p: egri(p.coords[:]) if len(p.coords) < 40 else p
asf = yum(unary_union([egri(y['p']).buffer(EN[y['t']], quad_segs=5) for y in yakin] + [duz(p).buffer(g, quad_segs=6) for p, g, _ in OZ]), 3.2).buffer(-.05).buffer(.05)
dis = yum(unary_union([egri(y['p']).buffer(EN[y['t']] + KA[y['t']], quad_segs=5) for y in yakin if y['t'] and (y['t'] == 2 or min(math.hypot(*q) for q in y['p']) < 520)] + [duz(p).buffer(k, quad_segs=6) for p, _, k in OZ]), 2.4)
if ANA: # yan yollar ana yolun kenarında biter
    asf = asf.difference(ANA.buffer(10.4, cap_style=2)); dis = dis.difference(ANA.buffer(14, cap_style=2))
asf = asf.simplify(.06); P = Polygon(D['parsel']).buffer(.02) if D.get('parsel') else Polygon()
bor = asf.buffer(.16, join_style=2, mitre_limit=2).difference(asf).intersection(dis); kal = dis.difference(asf.buffer(.16, join_style=2, mitre_limit=2)).difference(P).buffer(-.18).buffer(.18, join_style=2).simplify(.05)
YA = box(-300, -300, 300, 300); IC = box(-170, -170, 170, 170)
def cokgen(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > .004]
def delik(z): # delikli parça ikiye bölünür
    if not z.interiors: return [[[round(v, 3) for v in w] for w in z.exterior.coords[:-1]]]
    x0, y0, x1, y1 = z.bounds; h = z.interiors[0].centroid; return [w for k in (box(x0 - 1, y0 - 1, h.x, y1 + 1), box(h.x, y0 - 1, x1 + 1, y1 + 1)) for c in cokgen(z.intersection(k)) for w in delik(c)]
X, Z = D['X'], D['Z']
def parcala(g): # arazi ağının üçgenlerine bölünür: yol yüzeyi zemine her yerde tam oturur, hiçbir yerde toprağın altına inmez
    o = []; g = cokgen(g); ag = STRtree(g)
    for a, c in zip(X, X[1:]):
        for m in {int(m) for m in ag.query(box(a, Z[0], c, Z[-1]))}:
            q = g[m].intersection(box(a, Z[0], c, Z[-1]))
            if q.is_empty: continue
            _, y0, _, y1 = q.bounds
            for d, e in zip(Z, Z[1:]):
                if e <= y0 or d >= y1: continue
                r = q.intersection(box(a, d, c, e))
                if r.is_empty: continue
                for u in (Polygon([(a, d), (c, e), (a, e)]), Polygon([(a, d), (c, d), (c, e)])):
                    for z in cokgen(r.intersection(u)): o += delik(z)
    return o
def cizgi(g): g = linemerge(g) if g.geom_type == 'MultiLineString' else g; return [[[round(v, 2) for v in q] for q in l.coords] for l in getattr(g, 'geoms', [g]) if l.geom_type == 'LineString' and l.length > .05]
kenar = lambda g, h: cizgi(g.boundary.intersection(h).intersection(IC))
C = {'yol': [{'t': y['t'], 'p': [[round(v, 2) for v in q] for q in y['p']]} for y in L], 'asfalt': parcala(asf), 'bordur': parcala(bor.intersection(YA)), 'kaldirim': parcala(kal),
     'kenar': kenar(asf, bor.buffer(.03)), 'dkenar': kenar(kal, dis.boundary.buffer(.05).union(P.buffer(.05)))} # bordürün yola, kaldırımın toprağa bakan dik yüzü
T = 48; bol = asf.union(bor).union(kal).union(ANA.buffer(14, cap_style=2) if ANA else Polygon()).buffer(.12).simplify(.05).intersection(box(-345, -345, 345, 345))
C['alan'] = {f'{i},{j}': u for i in range(-8, 8) for j in range(-8, 8) for u in [[w for c in cokgen(bol.intersection(box(i * T, j * T, i * T + T, j * T + T))) for w in delik(c)]] if u} # bahçe betonu buradan kesilir
if ANA:
    B = lambda a, b: ANA.buffer(b, cap_style=2).difference(ANA.buffer(a, cap_style=2) if a else Polygon()); yan = lambda k: ANA.parallel_offset(abs(k), 'left' if k > 0 else 'right')
    ser = [l for k in (2.02, 9.37) for i in (k, -k) for l in [yan(i)]]; kes = [substring(l, t, t + 3) for i in (5.7, -5.7) for l in [yan(i)] for t in range(0, int(l.length) - 3, 9)]; Y9 = Point(0, 0).buffer(900)
    ser[2:] = [l.difference(asf.buffer(1.5)) for l in ser[2:]]
    C |= {'ana': parcala(B(1.5, 10.4)), 'refuj': parcala(ANA.buffer(1.35, cap_style=2)), 'refuj_tas': parcala(B(1.35, 1.52)), 'banket': parcala(B(10.4, 14).difference(asf).difference(dis)), 'serit': parcala(unary_union([l.buffer(.075, cap_style=2) for l in ser + kes]).intersection(Y9)), 'rkenar': kenar(ANA.buffer(1.52, cap_style=2), box(-9e3, -9e3, 9e3, 9e3))}
# geniş mahalle yolları (sınıf 2): kesik orta çizgi, iki kenar çizgisi, yan sokak ağızlarında yaya geçidi (temsilî)
G2 = [LineString(egri(y['p'])) for y in yakin if y['t'] == 2 and len(y['p']) > 1]; G2 = linemerge(unary_union(G2)); G2 = [l for l in getattr(G2, 'geoms', [G2]) if l.length > 12]
yan2 = unary_union([egri(y['p']).buffer(EN[y['t']] + 1.1) for y in yakin if y['t'] < 2] + [p.buffer(g + 1.4) for p, g, _ in OZ] + ([ANA.buffer(11.5)] if ANA else [])); ciz = []; gec = []
uclar = [Point(q) for y in yakin if y['t'] == 1 for q in (y['p'][0], y['p'][-1])]
for n, l in enumerate(G2):
    dig = unary_union([m.buffer(EN[2] + 1.1) for k, m in enumerate(G2) if k != n and m.distance(l) < 1] or [Polygon()]); eng = yan2.union(dig); son = -99
    for q in sorted((l.project(u) for u in uclar if l.distance(u) < 1.2 and math.hypot(u.x, u.y) < 700)):
        s = q + 6.2
        if s - son < 70 or s > l.length - 5: continue
        o = l.interpolate(s); w = l.interpolate(s + .5); dx, dy = (w.x - o.x) * 2, (w.y - o.y) * 2
        if eng.distance(o) < 2: continue
        son = s; gec.append(o.buffer(3.2)); e = -EN[2] + .4
        while e < EN[2] - .4: gec.append(Polygon([(o.x + dx * a - dy * b, o.y + dy * a + dx * b) for a, b in ((-1.4, e), (1.4, e), (1.4, e + .48), (-1.4, e + .48))])); e += .95
    sil = unary_union([z for z in gec if z.area > 5] or [Polygon()])
    for t in range(4, int(l.length) - 6, 9):
        c = substring(l, t, t + 3)
        if not c.intersects(eng) and not c.intersects(sil): ciz.append(c.buffer(.065, cap_style=2))
    for k in (EN[2] - .3, .3 - EN[2]):
        c = l.parallel_offset(abs(k), 'left' if k > 0 else 'right').difference(eng).difference(sil)
        if not c.is_empty: ciz.append(c.simplify(.04).buffer(.05, cap_style=2))
# mahalle sokakları (sınıf 1): kesik orta çizgi; kaldırımsız dar sokaklar (sınıf 0): kenar çizgisi. Kavşak ağzında kesilir
for sinif in (1, 0):
    N1 = linemerge(unary_union([egri(y['p']) for y in yakin if y['t'] == sinif and len(y['p']) > 1])); N1 = [l for l in getattr(N1, 'geoms', [N1]) if l.length > 14]
    oteki = [LineString(egri(y['p'])).buffer(EN[y['t']] + .9) for y in yakin if y['t'] != sinif] + [p.buffer(g + 1.2) for p, g, _ in OZ] + ([ANA.buffer(11.5)] if ANA else []); ot = STRtree(oteki); nt = STRtree(N1)
    for n, l in enumerate(N1):
        eng = unary_union([oteki[m] for m in ot.query(l)] + [N1[m].buffer(EN[sinif] + .9) for m in nt.query(l.buffer(1)) if m != n and N1[m].distance(l) < 1] or [Polygon()])
        if sinif == 1:
            for t in range(3, int(l.length) - 5, 8):
                c = substring(l, t, t + 2.4)
                if not c.intersects(eng): ciz.append(c.buffer(.055, cap_style=2))
        else:
            for k in (EN[0] - .22, .22 - EN[0]):
                c = l.parallel_offset(abs(k), 'left' if k > 0 else 'right').difference(eng)
                if not c.is_empty: ciz.append(c.simplify(.04).buffer(.05, cap_style=2))
C['serit2'] = parcala(unary_union([*ciz, *[z for z in gec if z.area < 5]]).intersection(asf))
json.dump(C, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: len(v) for k, v in C.items()}, 'bağlanan uç', len(bag))
