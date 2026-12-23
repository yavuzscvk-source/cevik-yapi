"""Mobilya dokuları: Poly Haven CC0 kumaş/ahşap taramaları (renksiz, malzeme rengi gölgelendiricide) ve üretilmiş damarlı mermer.
Kullanım: python -I mobilya_doku.py KAYNAK_KLASORU CIKTI_KLASORU   (…_diff.jpg ve …_nor_gl.jpg, 2k)"""
import sys, numpy as np
from PIL import Image
K, C = sys.argv[1:3]
al = lambda a, n: np.asarray(Image.open(f'{K}/{a}.jpg').convert('RGB').resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
def yaz(a, ad, q): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{C}/{ad}.webp', quality=q, method=6)
def bulanik(g, r):  # döşenebilir düşük geçiren süzgeç
    n = len(g); f = np.fft.fftfreq(n)[:, None] ** 2 + np.fft.fftfreq(n)[None] ** 2; return np.real(np.fft.ifft2(np.fft.fft2(g) * np.exp(-2 * (np.pi * r) ** 2 * f)))
def kumas(k, ad, n, ort, guc, ng):
    g = al(k + '_diff', n).mean(2); g -= bulanik(g, n / 7); g = ort + g / g.std() * guc; yaz(np.repeat(g[..., None], 3, 2), ad, 74)
    m = al(k + '_nor_gl', n); m[..., :2] = .5 + (m[..., :2] - .5) * ng; yaz(m, ad + '_n', 78)
kumas('rough_linen', 'kumas', 1024, .80, .075, 1.5); kumas('curly_teddy_natural', 'hali', 1024, .78, .11, 1.0); kumas('waffle_pique_cotton', 'pike', 512, .84, .05, 1.3)
# ahşap: damar yatay; renk eski dokunun ortalamasına eşlenir
a = np.rot90(al('oak_veneer_01_diff', 2048)) ** 2.2; m = a.mean((0, 1)); g = a / m; g = np.clip(g, .02, None) ** 1.35; g /= g.mean((0, 1)); h = np.array([0.2034,0.1278,0.0748]) if len(sys.argv) < 4 else np.array([float(v) for v in sys.argv[3].split(',')])
yaz(np.clip(g * h, 0, 1) ** (1 / 2.2), 'ahsap', 80); nn = np.rot90(al('oak_veneer_01_nor_gl', 1024)).copy(); x, y = nn[..., 0].copy(), nn[..., 1].copy(); nn[..., 0], nn[..., 1] = 1 - y, x; nn[..., :2] = .5 + (nn[..., :2] - .5) * 1.4; yaz(nn, 'ahsap_n', 78)
# mermer: bükülmüş gürültü çizgileri
N = 2048
def gur(okt, t, us=.55):
    q = np.random.default_rng(t); s = np.zeros((N, N), np.float32); a = 1
    for f in okt:
        g = q.random((f, f)).astype(np.float32); x = np.arange(N) * f / N; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u); j = (i + 1) % f; i %= f
        k = g[:, i] * (1 - u) + g[:, j] * u; s += a * (k[i] * (1 - u[:, None]) + k[j] * u[:, None]); a *= us
    return (s - s.mean()) / s.std()
def damar(t, okt, en): return np.exp(-(np.abs(gur(okt, t)) / en) ** .8)
v = damar(3, (3, 7, 15, 31, 63, 127), .05) * np.clip(gur((4, 9), 5) * .5 + .5, 0, 1) * .55 + damar(8, (6, 13, 27, 55, 111, 223), .035) * np.clip(gur((5, 11), 6) * .5 + .2, 0, 1) * .3 + np.clip(gur((3, 6, 13, 28), 9) * .5, 0, 1) * .10
c = np.stack([.90 - v * .62, .888 - v * .62, .87 - v * .60], -1) + gur((512, 1024), 2)[..., None] * .004; yaz(c, 'mermer', 82)
print('ortalama', (g * h).mean((0, 1)), c.mean((0, 1)))
