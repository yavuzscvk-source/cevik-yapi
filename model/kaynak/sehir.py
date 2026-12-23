# Sıva, parke, kaldırım, asfalt ve beton dokuları (Poly Haven, CC0). İndirilen <ad>_diff_2k.jpg / <ad>_nor_gl_2k.jpg dosyalarının klasöründen: python3 -I sehir.py <depo>/public/doku
# Bütün renk dokuları doğrusal ortalaması 0,66 gri olacak biçimde eşitlenir; renk malzemede verilir, geniş lekeler süzülür (tekrar görünmesin).
import sys, numpy as np
from PIL import Image, ImageFilter
K = sys.argv[1]; Image.MAX_IMAGE_PIXELS = None
def lin(a): return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
def bulanik(a, r): # sarmalı yumuşatma
    n = a.shape[0]; f = np.fft.fftfreq(n); g = np.exp(-2 * (np.pi * r) ** 2 * (f[:, None] ** 2 + f[None] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * (g[..., None] if a.ndim == 3 else g), axes=(0, 1)))
def isle(kaynak, ad, n, doygun, guc, suz, kal=80, nkal=82, nn=None):
    a = lin(np.asarray(Image.open(kaynak + '_diff_2k.jpg').convert('RGB').resize((n, n), Image.LANCZOS)).astype(float) / 255)
    a /= bulanik(a, n * suz) if suz else a.mean((0, 1)); g = a.mean(2, keepdims=True); a = g + (a - g) * doygun; a = 1 + (a - 1) * guc; a *= .66 / a.mean()
    Image.fromarray((srgb(a) * 255 + .5).astype('uint8')).save(f'{K}/{ad}.webp', quality=kal, method=6)
    Image.open(kaynak + '_nor_gl_2k.jpg').convert('RGB').resize((nn or n, nn or n), Image.LANCZOS).save(f'{K}/{ad}_n.webp', quality=nkal, method=6)
isle('white_stucco_02', 'duvar', 1024, .3, .55, .06, 78, 80)
isle('concrete_pavement', 'kilit', 1024, .25, .9, .12)
isle('square_concrete_pavers', 'kaldirim', 1024, .3, .9, .12)
isle('clean_asphalt', 'yol', 1024, .3, 1.0, .1, 76)
isle('concrete_floor_worn_001', 'dokme', 1024, .5, 1.3, .3, 80, 82, 768)
