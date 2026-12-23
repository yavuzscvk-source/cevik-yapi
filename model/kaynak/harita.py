"""Gerçek yol ve bina yerleri: Overture Maps (OpenStreetMap katkıcıları + Microsoft ML Buildings, ODbL) -> model/harita.json
Kullanım: python -I harita.py KLASOR CIKTI   (KLASOR içinde building.parquet ve segment.parquet; bölge süzülmüş)
Birim metre, [doğu, güney]; başlangıç noktası binanın kullanıcının verdiği konumu."""
import json, math, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Polygon
K, C = sys.argv[1:3]; lon, lat = 34.08900, 36.42253; kx, ky = 111320 * math.cos(math.radians(lat)), 110950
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
