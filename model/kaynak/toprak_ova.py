"""Göksu ovası zemini (Sarıcalar): çatlamış bej alüvyon + kesekli toprak; ayrı katmanda kuru ot ve aralarından çıkan yeşil yabani ot. Poly Haven CC0 (2k).
Kullanım: python3 toprak_ova.py KAYNAK_KLASORU CIKTI_KLASORU   (dry_ground_rocks, brown_mud_dry, withered_grass, brown_mud_leaves_01: _diff, _nor_gl, _disp)"""
import sys, numpy as np
from PIL import Image
K, C = sys.argv[1:3]; N = 2048
al = lambda a, m='RGB', n=N: np.asarray(Image.open(f'{K}/{a}.jpg').convert(m).resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
lin = lambda a: a ** 2.2
def yaz(a, ad, q, n=N): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS).save(f'{C}/{ad}.webp', quality=q, method=6)
def gurultu(n, oct, t):
    r = np.random.default_rng(t); s = np.zeros((n, n), np.float32); a = 1
    for f in oct:
        g = r.random((f, f)).astype(np.float32); x = np.arange(n) * f / n; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u); j = (i + 1) % f; i %= f
        k = g[:, i] * (1 - u) + g[:, j] * u; s += a * (k[i] * (1 - u[:, None]) + k[j] * u[:, None]); a *= .55
    return (s - s.min()) / (s.max() - s.min())
ort = lambda a, h: a * (np.array(h, np.float32) / a.mean((0, 1)))
def ger(a): p, q = np.percentile(a, (1, 99)); return np.clip((a - p) / (q - p), 0, 1)
kes = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
def duz(a): # geniş lekeler hafifletilir: döşeme yinelenince göze batmasın
    d = np.asarray(Image.fromarray((np.clip(a.mean(2), 0, 1) * 255).astype(np.uint8)).resize((8, 8), Image.BOX).resize((N, N), Image.BICUBIC)).astype(np.float32) / 255; return a * (a.mean() / np.maximum(d, .02))[..., None] ** .7
cat, kesek, kuru, yes = (duz(lin(al(a + '_diff'))) for a in ('dry_ground_rocks', 'brown_mud_dry', 'withered_grass', 'brown_mud_leaves_01'))
hc, hk, ho, hy = (ger(al(a + '_disp', 'L')) for a in ('dry_ground_rocks', 'brown_mud_dry', 'withered_grass', 'brown_mud_leaves_01')); nc, nk, no, ny = (al(a + '_nor_gl') for a in ('dry_ground_rocks', 'brown_mud_dry', 'withered_grass', 'brown_mud_leaves_01'))
m = kes((gurultu(N, (5, 11, 23, 61), 4) - .56) * 5 + .5 + (hk - hc) * .6)
r = ort(cat, (.37, .285, .20)) * (1 - m[..., None]) + ort(kesek, (.30, .225, .15)) * m[..., None]; r = ort(r, (.355, .277, .195)); yaz(np.clip(r, 0, 1) ** (1 / 2.2), 'toprak', 80)
n = nc * (1 - m[..., None]) + nk * m[..., None]; n[..., :2] = .5 + (n[..., :2] - .5) * 1.1; yaz(n, 'toprak_n', 62, 2048)
# yeşil yapraklar taramadan ayrılıp kuru otun üstüne konur
ye = kes((yes[..., 1] - yes[..., 0] * .92) * 16) * kes((gurultu(N, (4, 9, 19), 9) - .30) * 4); ot = ort(kuru, (.33, .262, .155)); yp = yes * np.array((1.0, 1.05, .9), np.float32) * 1.35
g = ot * (1 - ye[..., None]) + yp * ye[..., None]; print('yeşil payı', ye.mean(), 'ortalama', r.mean((0, 1)), g.mean((0, 1))); yaz(np.clip(g, 0, 1) ** (1 / 2.2), 'kirec', 78)
n = no * (1 - ye[..., None]) + ny * ye[..., None]; yaz(n, 'kirec_n', 62, 2048); h1 = hc * (1 - m) + hk * m; h2 = np.clip(ho * .7 + ye * .4, 0, 1); yaz(np.dstack([h1, h2, (h1 + h2) / 2]), 'yer_h', 88, 1024)
