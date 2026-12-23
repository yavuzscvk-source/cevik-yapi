"""Seramik dokusu (2048, 4,8 m = 8x8 adet 60 cm karo): ince damar, karo başına ton farkı, derz ve pahlı kenar kabartması. Kullanım: python -I karo.py CIKTI_KLASORU"""
import sys, numpy as np
from PIL import Image
C = sys.argv[1]; N, A = 2048, 8; K = N // A; r = np.random.default_rng(12)
def gur(n, oct, t, us=.55):
    q = np.random.default_rng(t); s = np.zeros((n, n), np.float32); a = 1
    for f in oct:
        g = q.random((f, f)).astype(np.float32); x = np.arange(n) * f / n; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u); j = (i + 1) % f; i %= f
        k = g[:, i] * (1 - u) + g[:, j] * u; s += a * (k[i] * (1 - u[:, None]) + k[j] * u[:, None]); a *= us
    return (s - s.min()) / (s.max() - s.min())
# iki büyük damarlı levhadan karo başına rastgele kesit
D = [(1 - np.clip(np.abs(gur(N, (6, 13, 27, 55, 111), 20 + i) - .5) * 26, 0, 1)) * gur(N, (4, 9), 40 + i) for i in range(2)]; B = [gur(N, (8, 17, 40, 90, 260), 60 + i) for i in range(2)]; I = gur(N, (512, 1024), 9, .8)
im = np.zeros((N, N, 3), np.float32); h = np.zeros((N, N), np.float32); y = np.arange(K); kn = np.minimum(np.minimum.outer(y, y), np.minimum.outer(K - 1 - y, K - 1 - y)).astype(np.float32); derz = np.clip((kn - 1.2) / 1.1, 0, 1); pah = np.clip((kn - 1.2) / 4.5, 0, 1)
for a in range(A):
    for b in range(A):
        k = r.integers(2); p, q = r.integers(0, N - K, 2); d, z = D[k][p:p + K, q:q + K], B[k][p:p + K, q:q + K]
        if r.random() < .5: d, z = d.T, z.T
        v = .965 + (z - .5) * .05 - d * .075 + r.normal(0, .008) + (I[p:p + K, q:q + K] - .5) * .018
        c = np.stack([v, v * .994, v * .985], -1); g = np.array([.60, .58, .55]); s = np.s_[a * K:(a + 1) * K, b * K:(b + 1) * K]
        im[s] = c * derz[..., None] + g * (1 - derz[..., None]); h[s] = np.sqrt(pah) * 3 + (I[p:p + K, q:q + K] - .5) * .12
Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(f'{C}/karo.webp', quality=86, method=6)
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5; n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(f'{C}/karo_n.webp', quality=88, method=6); print('karo', im.mean((0, 1)))
