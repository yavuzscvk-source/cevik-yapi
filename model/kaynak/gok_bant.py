# Görünen gökyüzü bandı (ufkun 5,6° altından tepeye): alt yarı hiç görünmediği için saklanmaz, aynı bellekle daha keskin bulut.
# python3 -I gok_bant.py INDIRILEN_KLASOR DOKU_KLASORU   (Poly Haven "Tonemapped JPG", CC0)
import os, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
P = {'sis': ('kloofendal_misty_morning_puresky', 2048, 92), 'firtina': ('mud_road_puresky', 5120, 88), 'gunduz': ('kloofendal_48d_partly_cloudy_puresky', 6144, 90), 'dogum': ('qwantani_sunrise_puresky', 4096, 92), 'acik': ('kloofendal_43d_clear_puresky', 4096, 92), 'yagmur': ('overcast_soil_puresky', 4096, 92), 'batim': ('belfast_sunset_puresky', 4096, 92), 'gece': ('qwantani_moonrise_puresky', 5120, 88)}
def yap(k):
    n, W, q = P[k]; H = W // 2; hs = round(H * .53125); im = Image.open(f'{sys.argv[1]}/{n}.jpg').convert('RGB').resize((W, H), Image.LANCZOS).crop((0, 0, W, hs))
    a = np.asarray(im).astype(np.float32); not_ = ''
    e = np.asarray(Image.open(f'{sys.argv[2]}/gok_{k}.webp').convert('RGB')).astype(np.float32) if os.path.exists(f'{sys.argv[2]}/gok_{k}.webp') else np.zeros((1, 1, 3))
    if e.shape[1] == e.shape[0] * 2: d = e[:e.shape[0] // 2].reshape(-1, 3).mean(0), a[:H // 2].reshape(-1, 3).mean(0); not_ = f'eski ort {d[0].round(1)} yeni {d[1].round(1)}'
    a += np.random.default_rng(1).normal(0, .6, a.shape); return k, Image.fromarray(np.clip(a + .5, 0, 255).astype('uint8')), q, not_
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as x:
        for k, im, q, s in x.map(yap, sys.argv[3:] or P): im.save(f'{sys.argv[2]}/gok_{k}.webp', quality=q, method=6); print(k, im.size, s)
