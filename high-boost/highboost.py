"""Frequency-domain high-boost filtering, written with numpy only.

    from highboost import enhance
    sharp = enhance(image, k=2, d0=0.10)            # grey or RGB, uint8

Frequencies are in cycles per pixel (0 to 0.5 along each axis), so a cut-off
d0 means the same for every image size.
"""
import numpy as np


def distance(shape):
    """Distance of each DFT bin from zero frequency (cycles per pixel)."""
    u = np.fft.fftfreq(shape[0])[:, None]
    v = np.fft.rfftfreq(shape[1])[None, :]
    return np.hypot(u, v)


def lowpass(d, d0, kind="gaussian", order=2):
    """Transfer function H_LP of a low-pass filter."""
    if kind == "ideal":
        return (d <= d0).astype(float)
    if kind == "butterworth":
        return 1.0 / (1.0 + (d / d0) ** (2 * order))
    if kind == "gaussian":
        return np.exp(-d**2 / (2.0 * d0**2))
    raise ValueError(kind)


def highboost_transfer(d, k, d0, kind="gaussian", order=2, d1=None):
    """H_HB = 1 + k (1 - H_LP), limited by a second Gaussian if d1 is set."""
    h = 1.0 + k * (1.0 - lowpass(d, d0, kind, order))
    return h if d1 is None else h * lowpass(d, d1)


def filter_frequency(f, transfer, pad="mirror"):
    """Pad, transform, multiply, transform back, crop. Not clipped."""
    f = np.asarray(f, float)
    m, n = f.shape
    if pad == "none":
        g, top, left = f, 0, 0
    else:
        top, left = m // 2, n // 2
        widths = ((top, m - top), (left, n - left))      # gives 2M x 2N
        mode = {"mirror": "symmetric", "zero": "constant"}[pad]
        g = np.pad(f, widths, mode=mode)
    spectrum = np.fft.rfft2(g)
    out = np.fft.irfft2(spectrum * transfer(distance(g.shape)), s=g.shape)
    return out[top:top + m, left:left + n]


def to_uint8(x):
    return np.clip(np.rint(x), 0, 255).astype(np.uint8)


def luminance(rgb):
    return np.asarray(rgb, float)[..., :3] @ np.array([0.299, 0.587, 0.114])


def enhance(image, k=2.0, d0=0.10, kind="gaussian", order=2, d1=None,
            pad="mirror"):
    """High-boost filter an 8-bit image; colour images in luminance only."""
    image = np.asarray(image)
    transfer = lambda d: highboost_transfer(d, k, d0, kind, order, d1)
    if image.ndim == 2:
        return to_uint8(filter_frequency(image, transfer, pad))
    y = luminance(image)
    detail = filter_frequency(y, transfer, pad) - y
    return to_uint8(image[..., :3] + detail[..., None])


if __name__ == "__main__":
    import argparse
    from PIL import Image
    p = argparse.ArgumentParser(description="Frequency-domain high-boost filter")
    p.add_argument("input"); p.add_argument("output")
    p.add_argument("-k", type=float, default=2.0, help="boost (1 = unsharp masking, >1 = high-boost)")
    p.add_argument("--d0", type=float, default=0.10, help="cut-off in cycles per pixel")
    p.add_argument("--kind", default="gaussian", choices=["gaussian", "butterworth", "ideal"])
    p.add_argument("--d1", type=float, default=None, help="optional noise-limiting cut-off")
    a = p.parse_args()
    im = Image.open(a.input)
    im = im.convert("L") if im.mode in ("1", "L", "I;16", "LA") else im.convert("RGB")
    Image.fromarray(enhance(np.array(im), a.k, a.d0, a.kind, d1=a.d1)).save(a.output)
