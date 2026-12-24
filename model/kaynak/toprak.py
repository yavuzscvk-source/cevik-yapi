"""Yakın zemin dokuları (2048): Poly Haven CC0 taramalarından Akdeniz toprağı (kırmızı toprak + taşlı kuru zemin) ve kireçtaşı.
Kullanım: python -I toprak.py KAYNAK_KLASORU CIKTI_KLASORU   (…_diff.jpg ve …_nor_gl.jpg ve …_disp.jpg, 2k)"""
import sys, numpy as np
from PIL import Image
K, C = sys.argv[1:3]; N = 2048
al = lambda a, n=N: np.asarray(Image.open(f'{K}/{a}.jpg').convert('RGB').resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
lin = lambda a: a ** 2.2
def yaz(a, ad, q=82, n=N): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS).save(f'{C}/{ad}.webp', quality=q, method=6)
def gurultu(n, oct, t):  # döşenebilir yumuşak gürültü
    r = np.random.default_rng(t); s = np.zeros((n, n), np.float32); a = 1
    for f in oct:
        g = r.random((f, f)).astype(np.float32); x = np.arange(n) * f / n; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u); j = (i + 1) % f; i %= f
        k = g[:, i] * (1 - u) + g[:, j] * u; s += a * (k[i] * (1 - u[:, None]) + k[j] * u[:, None]); a *= .55
    return (s - s.min()) / (s.max() - s.min())
ort = lambda a, h: a * (np.array(h, np.float32) / a.mean((0, 1)))
tas, kir, kr = lin(al('rocks_ground_08_diff')), lin(al('red_mud_stones_diff', N // 2)), lin(al('rocks_ground_05_diff'))
kir = np.tile(kir, (2, 2, 1)); tn, kn, krn = al('rocks_ground_08_nor_gl'), np.tile(al('red_mud_stones_nor_gl', N // 2), (2, 2, 1)), al('rocks_ground_05_nor_gl')
g = gurultu(N, (5, 11, 23, 61), 4); lt = tas.mean(2); lt = (lt - lt.mean()) / lt.std(); m = np.clip((g - .5) * 5 + .45 - lt * .35, 0, 1)[..., None]; m = m * m * (3 - 2 * m)
r = ort(tas, (.33, .222, .142)) * (1 - m) + ort(kir, (.285, .165, .092)) * m; r = ort(r, (.309, .204, .127)) # ortalama renk gölgelendiricideki sabitle aynı
yaz(np.clip(r, 0, 1) ** (1 / 2.2), 'toprak'); n = tn * (1 - m) + kn * m; n[..., :2] = .5 + (n[..., :2] - .5) * 1.15; yaz(n, 'toprak_n', 62, 2048)
k = ort(kr, (.40, .355, .29)); yaz(np.clip(k, 0, 1) ** (1 / 2.2), 'kirec'); yaz(krn, 'kirec_n', 62, 2048); 
# yükseklik (gölgelendiricide derinlik ve öz gölge): R toprak, G kireçtaşı
yk = lambda a, n=N: np.asarray(Image.open(f'{K}/{a}_disp.jpg').convert('L').resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
def ger(a): a0, a1 = np.percentile(a, (1, 99)); return np.clip((a - a0) / (a1 - a0), 0, 1)
ht = ger(yk('rocks_ground_08')) * (1 - m[..., 0]) + ger(np.tile(yk('red_mud_stones', N // 2), (2, 2))) * m[..., 0]; hk = ger(yk('rocks_ground_05')); yaz(np.dstack([ht, hk, (ht + hk) / 2]), 'yer_h', 88, 1024)
print('ortalama', r.mean((0, 1)), k.mean((0, 1)))
