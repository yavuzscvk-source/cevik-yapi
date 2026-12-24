"""Gerçek yol ve bina yerleri: Overture Maps (OpenStreetMap katkıcıları + Microsoft ML Buildings, ODbL) -> model/harita.json
Kullanım: python -I harita.py KLASOR CIKTI [BOYLAM ENLEM]   (KLASOR içinde building.parquet ve segment.parquet; bölge süzülmüş)
Birim metre, [doğu, güney]; başlangıç noktası binanın kullanıcının verdiği konumu."""
import json, math, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Polygon
K, C = sys.argv[1:3]; lon, lat = map(float, sys.argv[3:5]) if len(sys.argv) > 4 else (34.08900, 36.42253); kx, ky = 111320 * math.cos(math.radians(lat)), 110950
f = lambda p: ((p[0] - lon) * kx, -(p[1] - lat) * ky)
yol, bina = [], []
for s in pq.read_table(K + '/segment.parquet').to_pylist():
    if s['subtype'] != 'road' or s['class'] in ('trunk', 'motorway', 'footway', 'track', None) or s['subclass'] in ('driveway', 'crosswalk'): continue
    l = LineString([f(p) for p in wkb.loads(s['geometry']).coords]).simplify(.6)
    if l.length < 12 or min(math.hypot(*p) for p in l.coords) > 1050: continue
    yol.append({'t': {'tertiary': 2, 'unclassified': 1, 'residential': 1, 'living_street': 1}.get(s['class'], 0), 'p': [[round(v, 1) for v in p] for p in l.coords]})
for b in pq.read_table(K + '/building.parquet').to_pylist():
    g = wkb.loads(b['geometry']); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area); p = Polygon([f(q) for q in g.exterior.coords]); c = p.centroid
    if math.hypot(c.x, c.y) > 1000 or p.area < 28: continue
    q = list(p.minimum_rotated_rectangle.exterior.coords); w, d = math.dist(q[0], q[1]), math.dist(q[1], q[2]); a = math.degrees(math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0])); m = p.minimum_rotated_rectangle.centroid
    if d > w: w, d, a = d, w, a + 90
    bina.append([round(m.x, 1), round(m.y, 1), round(w, 1), round(d, 1), round((a + 90) % 180 - 90, 1), round(p.area / (w * d), 2), 1 if b['class'] == 'mosque' else 0])
json.dump({'kaynak': '© OpenStreetMap katkıcıları (ODbL), Microsoft ML Buildings (ODbL); Overture Maps 2026-12-16', 'yol': yol, 'bina': bina}, open(C, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(yol), 'yol', round(sum(LineString(y['p']).length for y in yol)), 'm;', len(bina), 'bina')
# Uzak çevre (isteğe bağlı): KLASOR/water.parquet varsa nehir [x, z, yarım en], sulama kanalı ve 1–3,3 km arasındaki yollar da yazılır.
import os
if os.path.exists(K + '/water.parquet'):
    from shapely.geometry import Point, box
    from shapely.ops import linemerge, transform, unary_union
    S = [(x, transform(lambda x, y, z=None: f((x, y)), wkb.loads(x['geometry']))) for x in pq.read_table(K + '/water.parquet').to_pylist() if x['class'] in ('river', 'ditch')]
    D, veri = box(-3300, -3300, 3300, 3300), json.load(open(C)); pol = unary_union([g.buffer(0) for x, g in S if 'Polygon' in g.geom_type])
    parca = lambda g: [l for l in getattr(g, 'geoms', [g]) if l.geom_type == 'LineString' and l.length > 1]
    hat = linemerge(parca(unary_union([g for x, g in S if x['class'] == 'river' and g.geom_type == 'LineString']).intersection(D))); nehir = []
    for l in parca(hat):
        n = max(2, round(l.length / 20)); p = [l.interpolate(i / n, normalized=True) for i in range(n + 1)]; y = [pol.boundary.distance(q) if pol.contains(q) else None for q in p]
        # nehrin çokgeni çizilmemiş kısmında (Silifke içi) en, kullanıcının gönderdiği haritadan ölçüldü: ~64 m
        y = [32 if v is None else max(22, min(48, v)) for v in y]; y = [sum(y[max(0, i - 3):i + 4]) / len(y[max(0, i - 3):i + 4]) for i in range(n + 1)]; nehir.append([[round(q.x, 1), round(q.y, 1), round(v, 1)] for q, v in zip(p, y)])
    kanal = [[[round(v, 1) for v in q] for q in l.simplify(1.5).coords] for l in parca(linemerge([l for x, g in S if x['class'] == 'ditch' and g.geom_type == 'LineString' for l in parca(g.intersection(D))])) if l.length > 40]
    uzak = []
    for s in pq.read_table(K + '/segment.parquet').to_pylist():
        if s['subtype'] != 'road' or s['class'] in ('footway', 'track', 'path', 'steps', None) or s['subclass'] in ('driveway', 'crosswalk', 'parking_aisle'): continue
        t = {'motorway': 4, 'trunk': 4, 'primary': 3, 'secondary': 3, 'tertiary': 2}.get(s['class'], 1); l = LineString([f(p) for p in wkb.loads(s['geometry']).coords]).simplify(2)
        if t < 3: l = l if min(math.hypot(*p) for p in l.coords) > 1050 else LineString()
        for m in parca(l.intersection(D)):
            if m.length > 25: uzak.append({'t': t, 'p': [[round(v, 1) for v in p] for p in m.coords]})
    sehir = [] # 1 km ötesindeki binalar (yerleri gerçek): [x, z, en, boy, açı]
    for b in pq.read_table(K + '/building.parquet').to_pylist():
        g = wkb.loads(b['geometry']); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area); p = Polygon([f(q) for q in g.exterior.coords]); c = p.centroid
        if math.hypot(c.x, c.y) <= 1000 or max(abs(c.x), abs(c.y)) > 3250 or p.area < 45: continue
        m = p.minimum_rotated_rectangle; q = list(m.exterior.coords); w, d = math.dist(q[0], q[1]), math.dist(q[1], q[2]); a = math.degrees(math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0])); k = math.sqrt(p.area / (w * d)); sehir.append([round(m.centroid.x), round(m.centroid.y), round(w * k, 1), round(d * k, 1), round((a + 90) % 180 - 90)])
    # kullanıcının gönderdiği Apple Harita görüntüsünde olup OSM'de olmayan sokaklar (görüntü OSM yollarıyla ortalama <1 m çakıştırılarak sayısallaştırıldı)
    veri['yol'] += EK if (EK := json.load(open(K + '/ek.json')) if os.path.exists(K + '/ek.json') else []) else []
    veri.update(nehir=nehir, kanal=kanal, uzak=uzak, sehir=sehir); json.dump(veri, open(C, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('nehir', [len(n) for n in nehir], 'kanal', len(kanal), 'uzak yol', len(uzak), 'şehir', len(sehir), 'ek', len(EK))
