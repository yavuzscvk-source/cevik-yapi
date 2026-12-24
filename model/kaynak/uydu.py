"""Gerçek dağlar ve uydu rengi. Kullanım: python -I uydu.py ÖNBELLEK DEPO
Yükseklik: yakın arazi Terrain Tiles (AWS açık veri; SRTM vb.), dağlar Copernicus DEM GLO-30. Kaya ayrıntısı: Poly Haven marble_cliff_01 (CC0). Renk: Sentinel-2 L2A, 28 Temmuz 2026 (Copernicus).
Çıktı: public/model/dag.bin (halka ızgara yükseklikleri), public/doku/{yer_u,yer_un}.webp (7,26 km kare, bina ortada), {dag_u,dag_un}.webp (açı x log uzaklık).
Seçenek: saricalar (ikinci proje; çıktılar saricalar/ alt klasörüne), arazi (model/saricalar/arazi.json: yakın yükseklik ızgaraları).
Eksen: plan (x sağ, z aşağı); gerçek kuzeye göre 6,5° dönük, model/cevre.mjs T() ile aynı."""
import sys, os, math, urllib.request, numpy as np, rasterio
from concurrent.futures import ThreadPoolExecutor as Havuz
from rasterio.warp import transform; from rasterio.windows import Window
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gs; from PIL import Image
K, D = sys.argv[1:3]; P2 = 'saricalar' in sys.argv; LON, LAT, TH = (33.94551, 36.39270, math.radians(15.5)) if P2 else (34.08900, 36.42253, math.radians(6.5)); ALT = '/saricalar' if P2 else ''; HEPSI = not [a for a in sys.argv[3:] if a != 'saricalar']; KX, KY = 111320 * math.cos(math.radians(LAT)), 110950
R0, R1, HALKA, ACI, TAKAS = 3200., 52000., 96, 720, 39.5 if P2 else 38.8  # src/Dag.tsx ile aynı
def cog(x, z): n = -z; e = x * math.cos(TH) + n * math.sin(TH); n = -x * math.sin(TH) + n * math.cos(TH); return LON + e / KX, LAT + n / KY
def karo(z, x, y):
    f = f'{K}/{z}_{x}_{y}.png'
    if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', f)
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def yukseklik(x, z, zm):
    lo, la = cog(x, z); n = 2 ** zm; px = (lo + 180) / 360 * n; r = np.radians(la); py = (1 - np.arcsinh(np.tan(r)) / math.pi) / 2 * n
    x0, y0, x1, y1 = int(px.min()), int(py.min()), int(px.max()) + 1, int(py.max()) + 1; ks = [(zm, i, j) for j in range(y0, y1 + 1) for i in range(x0, x1 + 1)]; print('karo', zm, len(ks)); isla(ks)
    b = np.block([[karo(zm, i, j) for i in range(x0, x1 + 1)] for j in range(y0, y1 + 1)])
    return mc(b, [(py - y0) * 256 - .5, (px - x0) * 256 - .5], order=1, mode='nearest')
_cd = {}
def cop(x, z):  # Copernicus DEM GLO-30, denizde 0
    lo, la = cog(x, z); h = np.zeros(x.shape, np.float32)
    for e in range(int(lo.min()), int(lo.max()) + 1):
        for n in range(int(la.min()), int(la.max()) + 1):
            if (e, n) not in _cd:
                ad = f'Copernicus_DSM_COG_10_N{n:02d}_00_E{e:03d}_00_DEM'
                try: d = rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{ad}/{ad}.tif'); _cd[e, n] = d.read(1); print(ad, d.shape)
                except Exception: _cd[e, n] = None; print(ad, 'yok (deniz)')
            v = _cd[e, n]; i = (np.floor(lo) == e) & (np.floor(la) == n)
            if v is not None and i.any(): h[i] = mc(v, [(n + 1 - la[i]) * v.shape[0], (lo[i] - e) * v.shape[1]], order=1, mode='nearest')
    return h
def renk(x, z, kucult):
    lo, la = cog(x, z); ex, ny = transform('EPSG:4326', 'EPSG:32636', lo.ravel(), la.ravel()); ex, ny = np.array(ex).reshape(x.shape), np.array(ny).reshape(x.shape); c = np.zeros(x.shape + (3,), np.float32); dolu = np.zeros(x.shape, bool)
    for t in ('WF', 'XF', 'WG', 'XG', 'WE', 'XE'):
        u = f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/36/S/{t}/2026/7/S2A_36S{t}_20260728_0_L2A/TCI.tif'
        try: d = rasterio.open(u)
        except Exception as h: print(t, 'yok', str(h)[:80]); continue
        q, p = (ex - d.bounds.left) / 10, (d.bounds.top - ny) / 10; i = (q >= 0) & (p >= 0) & (q < d.width - 1) & (p < d.height - 1) & ~dolu
        if not i.any(): continue
        a, b, e, f = int(q[i].min()), int(p[i].min()), int(q[i].max()) + 2, int(p[i].max()) + 2; w = Window(a, b, e - a, f - b); s = (max(2, (f - b) // kucult), max(2, (e - a) // kucult)); v = d.read(window=w, out_shape=(3,) + s, resampling=rasterio.enums.Resampling.average).astype(np.float32)
        var = mc((v.max(0) > 0).astype(np.float32), [(p[i] - b) / kucult - .5, (q[i] - a) / kucult - .5], order=1, mode='nearest') > .99; k = np.zeros_like(i); k[i] = var
        for m in range(3): c[..., m][k] = mc(v[m], [(p[k] - b) / kucult - .5, (q[k] - a) / kucult - .5], order=1, mode='nearest')
        dolu |= k; print(t, i.sum(), var.sum(), v.shape)
    print('dolu', dolu.mean()); return c, dolu
def kaydet(a, ad, q): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{D}/public/doku{ALT}/{ad}.webp', quality=q, method=6); print(ad, os.path.getsize(f'{D}/public/doku{ALT}/{ad}.webp') // 1024, 'KB')
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES'); os.makedirs(K, exist_ok=True)
def isla(ks): list(Havuz(16).map(lambda k: karo(*k), ks))
def oran(gx, gy, h):  # normal (xz) + çukurluk (vadi koyu, sırt açık)
    n = np.stack([-gx, -gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n
if 'yer' in sys.argv or HEPSI:
    n = 1024; e = (np.arange(n) + .5) / n * 7260 - 3630; X, Z = np.meshgrid(e, e); h = np.maximum(yukseklik(X, Z, 14), 0); h = gs(h, 1.2); st = 7260 / n
    gz, gx = np.gradient(h, st); N = oran(gx, gz, h); cuk = np.clip((h - gs(h, 9)) / 14, -1, 1); kaydet(np.stack([N[..., 0] * 127.5 + 127.5, N[..., 1] * 127.5 + 127.5, cuk * 127 + 128], -1), 'yer_un', 84)
    c, _ = renk(X, Z, 1); np.save(K + '/yer.npy', c); kaydet(c, 'yer_u', 82)
if 'dag' in sys.argv or HEPSI:
    L = math.log(R1 / R0); a = np.arange(ACI) / ACI * 2 * math.pi; r = R0 * np.exp(np.arange(HALKA) / (HALKA - 1) * L); A, R = np.meshgrid(a, r); h = cop(np.cos(A) * R, np.sin(A) * R); h[h < .5] = -30
    np.round(h).astype('<i2').tofile(f'{D}/public/model{ALT}/dag.bin'); print('en yüksek', h.max())
    W, H = 3072, 768; a = (np.arange(W) + .5) / W * 2 * math.pi; r = R0 * np.exp((np.arange(H) + .5) / H * L); A, R = np.meshgrid(a, r); X, Z = np.cos(A) * R, np.sin(A) * R; d = 32.; f = lambda x, z: np.maximum(cop(x, z), 0)
    gx, gz = (f(X + d, Z) - f(X - d, Z)) / (2 * d), (f(X, Z + d) - f(X, Z - d)) / (2 * d); h = f(X, Z); N = oran(gx, gz, h); cuk = np.clip((h - gs(h, 9)) / 60, -1, 1); kaydet(np.stack([N[..., 0] * 127.5 + 127.5, N[..., 1] * 127.5 + 127.5, cuk * 127 + 128], -1), 'dag_un', 84)
    c, dolu = renk(X, Z, 4); np.save(K + '/dag.npy', c); np.save(K + '/dagd.npy', dolu); kaydet(c, 'dag_u', 80)
if 'kaya' in sys.argv or HEPSI:  # uçurum dokusu: parlaklık + normal tek dosyada (RG normal, B parlaklık)
    def al(t):
        f = f'{K}/ucurum_{t}.jpg'
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/marble_cliff_01/marble_cliff_01_{t}_1k.jpg', f)
        return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    d, n = al('diff').mean(-1), al('nor_gl'); d = 128 + (d - gs(d, 90, mode='wrap')) * 1.1; kaydet(np.stack([n[..., 0], n[..., 1], d], -1), 'ucurum', 78)
if P2 and ('arazi' in sys.argv or HEPSI):  # yakın yükseklik: 20 m (±800) ve 55 m (±3630) ızgara, bina sıfırına göre
    import json
    def izgara(st, n, zm, yum): e = np.arange(-n, n + 1) * float(st); X, Z = np.meshgrid(e, e); h = gs(yukseklik(X, Z, zm), yum) - TAKAS; return {'st': st, 'n': n, 'h': [round(float(v), 1) for v in h.ravel()]}
    json.dump({'ince': izgara(20, 40, 14, .8), 'kaba': izgara(55, 66, 14, .6)}, open(f'{D}/model/saricalar/arazi.json', 'w'), separators=(',', ':')); print('arazi yazıldı')
