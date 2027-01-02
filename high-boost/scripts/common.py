import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, convolve
from skimage.metrics import structural_similarity
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT))
from highboost import *

TUNE = ['brick', 'gravel', 'chelsea', 'coffee']
TEST = ['astronaut', 'camera', 'coins', 'grass']
NOISE = [0, 2, 5, 10]
BORDER = 16

def load(name):
    a = np.array(Image.open(ROOT / f'images/{name}.png'))
    return to_uint8(luminance(a)) if a.ndim == 3 else a

def degrade(ref, blur, noise, seed=0):
    """Blur the whole photograph, then cut 16 px off each side, so the borders hold light from outside the frame."""
    g = gaussian_filter(ref.astype(float), blur, mode='reflect', truncate=5) if blur else ref.astype(float)
    if noise: g = g + np.random.default_rng(seed).normal(0, noise, g.shape)
    b = BORDER
    return ref[b:-b, b:-b], to_uint8(g)[b:-b, b:-b]

def psnr(r, x):
    e = np.mean((r.astype(float) - x.astype(float)) ** 2)
    return float('inf') if e == 0 else float(10 * np.log10(255**2 / e))
def ssim(r, x):
    return float(structural_similarity(r, x, data_range=255, gaussian_weights=True, sigma=1.5, use_sample_covariance=False))

LAP = np.array([[1, 1, 1], [1, -8, 1], [1, 1, 1]], float)
def laplacian(g, c): return to_uint8(g - c * convolve(g.astype(float), LAP, mode='reflect'))
def highboost(g, k, d0, kind='gaussian', d1=None, pad='mirror'): return enhance(g, k, d0, kind, d1=d1, pad=pad)
def wiener(g, blur, K):
    """Parametric Wiener filter that is told the true blur."""
    def t(d):
        B = np.exp(-2 * (np.pi * blur * d) ** 2)
        return B / (B**2 + K)
    return to_uint8(filter_frequency(g, t))
def save(name, obj): (ROOT / f'results/{name}.json').write_text(json.dumps(obj, indent=1))
