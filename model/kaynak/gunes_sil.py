"""Gökyüzü fotoğraflarındaki güneşi/ayı siler: disk ayrı çizilir (src/Hava.tsx Disk), fotoğrafta kalırsa çift güneş görünür.
gok_bant.py'den sonra bir kez çalıştırılır: python3 -I gunes_sil.py DOKU_KLASORU"""
import sys, numpy as np
from PIL import Image
# [yatay merkez, dikey merkez, yarıçaplar] görüntünün eni/boyu oranında (merkez en parlak bölge)
P = {'acik': (.6005, .492, .026, .10)}
# ufka yakın olanlarda gökyüzü yatay katmanlıdır: her satır iki yanındaki renkle doldurulur [merkez, yarı en, üst satır, üstte geçiş payı]
SATIR = {'dogum': (.6005, .075, .72, .16), 'gece': (.5995, .085, .52, .18)}
for k, (u, g, v, pay) in SATIR.items():
    f = f'{sys.argv[1]}/gok_{k}.webp'; a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); H, W, _ = a.shape; x0, x1, e = int((u - g) * W), int((u + g) * W), int(.012 * W)
    sol, sag = a[:, x0 - e:x0 + e].mean(1), a[:, x1 - e:x1 + e].mean(1); c = np.pad(np.stack([sol, sag]), ((0, 0), (6, 6), (0, 0)), 'edge'); sol, sag = (sum(c[i, 6 + j:6 + j + H] for j in range(-6, 7)) / 13 for i in (0, 1))
    t = np.linspace(0, 1, x1 - x0)[None, :, None]; t2 = t * t * (3 - 2 * t); h = sol[:, None] * (1 - t2) + sag[:, None] * t2
    yan = np.clip(np.minimum(t, 1 - t) / .22, 0, 1); dik = np.clip((np.arange(H) / H - v) / pay, 0, 1)[:, None, None]; m = yan * yan * (3 - 2 * yan) * dik * dik * (3 - 2 * dik)
    a[:, x0:x1] = a[:, x0:x1] * (1 - m) + (h + np.random.default_rng(2).normal(0, .8, h.shape)) * m; Image.fromarray(np.clip(a + .5, 0, 255).astype('uint8')).save(f, quality=93, method=6); print(k, f)
for k, (u, v, ru, rv) in P.items():
    f = f'{sys.argv[1]}/gok_{k}.webp'; a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); H, W, _ = a.shape
    x0, x1, y0, y1 = int((u - ru * 1.6) * W), int((u + ru * 1.6) * W), max(0, int((v - rv * 1.5) * H)), min(H, int((v + rv * 1.5) * H)); b = a[y0:y1, x0:x1]
    yy, xx = np.mgrid[y0:y1, x0:x1]; d = np.hypot((xx / W - u) / ru, (yy / H - v) / rv); m = np.clip((1.12 - d) / .24, 0, 1)[..., None]; m = m * m * (3 - 2 * m)
    # çevresinden içeri yumuşak dolgu (Laplace), küçükten büyüğe
    ic = d < 1.12; h = b.copy(); h[ic] = b[(d > 1.12) & (d < 1.35)].mean(0)
    for s in (8, 4, 2, 1):
        q = h[::s, ::s].copy(); w = ic[::s, ::s]
        for _ in range(900 if s > 2 else 160):
            p = np.pad(q, ((1, 1), (1, 1), (0, 0)), 'edge'); q[w] = ((p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4)[w]
        t = np.stack([np.asarray(Image.fromarray(q[..., c]).resize((h.shape[1], h.shape[0]), Image.BICUBIC)) for c in range(3)], -1); h[ic] = t[ic]
    h += np.random.default_rng(1).normal(0, .8, h.shape); a[y0:y1, x0:x1] = b * (1 - m) + h * m
    Image.fromarray(np.clip(a + .5, 0, 255).astype('uint8')).save(f, quality=93, method=6); print(k, f)
