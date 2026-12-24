"""Yol ağını tek yüzey yapar: uçlar birleşir, kavşak köşeleri yuvarlanır, asfalt / bordür / kaldırım birbirine binmez.
python3 -I yollar.py EKSENLER.json CIKTI.json   (EKSENLER: node model/saricalar/yol.mjs)"""
import json, math, sys
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union, nearest_points
from shapely.strtree import STRtree
from shapely import set_precision
D = json.load(open(sys.argv[1])); EN = [2, 2.7, 3.6]; KA = [0, 1.35, 1.6]
L = [{'t': y['t'], 'p': [tuple(q) for q in y['p']]} for y in D['ham']]; oz = [LineString(D['S654']), LineString(D['S683'])]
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
yakin = [y for y in L if min(math.hypot(*q) for q in y['p']) < 1250]
gov = [egri(y['p']).buffer(EN[y['t']], quad_segs=5) for y in yakin] + [egri(D['S654']).buffer(2.55, quad_segs=6), egri(D['S683']).buffer(5, quad_segs=6)]
asf = yum(unary_union(gov), 3.2).buffer(-.05).buffer(.05)
dis = yum(unary_union([egri(y['p']).buffer(EN[y['t']] + KA[y['t']], quad_segs=5) for y in yakin if y['t'] and min(math.hypot(*q) for q in y['p']) < 520] + [egri(D['S654']).buffer(3.5, quad_segs=6), egri(D['S683']).buffer(7.3, quad_segs=6)]), 2.4)
P = Polygon(D['parsel']); bor = asf.buffer(.16, join_style=2, mitre_limit=2).difference(asf).intersection(dis); kal = dis.difference(asf.buffer(.16, join_style=2, mitre_limit=2)).difference(P.buffer(.02)).buffer(-.18).buffer(.18, join_style=2)
def cokgen(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > .02]
def parcala(g, seyrek=False): # araziye otursun diye ızgaraya bölünür (yakın 5 m, uzak 11–22 m)
    o = []
    for q in cokgen(g):
        yig = [q]; x0, y0, x1, y1 = q.bounds; A = 88
        for i in range(math.floor(x0 / A), math.floor(x1 / A) + 1):
            for j in range(math.floor(y0 / A), math.floor(y1 / A) + 1):
                k = box(i * A, j * A, i * A + A, j * A + A); u = k.distance(Point(0, 0)); parca = q.intersection(k)
                if parca.is_empty: continue
                n = 16 if u < 90 else 8 if u < 480 else 4
                for a in range(n):
                    for b in range(n):
                        s = A / n; c = parca.intersection(box(i * A + a * s, j * A + b * s, i * A + a * s + s, j * A + b * s + s))
                        o += [[[round(v, 2) for v in w] for w in r.coords[:-1]] for z in cokgen(c.simplify(.03)) for r in [z.exterior] if not z.interiors]
                        o += [w for z in cokgen(c.simplify(.03)) if z.interiors for w in delik(z)]
    return o
def delik(z): # delikli küçük parça ikiye bölünür
    x0, y0, x1, y1 = z.bounds; h = z.interiors[0].centroid; o = []
    for k in (box(x0 - 1, y0 - 1, h.x, y1 + 1), box(h.x, y0 - 1, x1 + 1, y1 + 1)):
        for c in cokgen(z.intersection(k)): o += delik(c) if c.interiors else [[[round(v, 2) for v in w] for w in c.exterior.coords[:-1]]]
    return o
kenar = [[[round(v, 2) for v in q] for q in r.coords] for p in cokgen(asf.intersection(box(-170, -170, 170, 170))) for r in [p.exterior, *p.interiors]]
C = {'yol': [{'t': y['t'], 'p': [[round(v, 2) for v in q] for q in y['p']]} for y in L], 'asfalt': parcala(asf), 'bordur': parcala(bor.intersection(box(-480, -480, 480, 480))), 'kaldirim': parcala(kal), 'kenar': kenar}
json.dump(C, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: len(v) for k, v in C.items()}, 'bağlanan uç', len(bag))
