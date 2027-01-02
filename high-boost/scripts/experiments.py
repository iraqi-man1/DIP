"""All experiments. Writes results/*.json. Run: python3 scripts/experiments.py"""
from common import *
from itertools import product
from concurrent.futures import ProcessPoolExecutor
import time

K = [.25, .5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16]
D0 = [.03, .05, .07, .1, .15, .2, .3, .4]
D1 = [.1, .15, .2, .3, .4]
SEEDS = 3
GRID = {
    'laplacian': [(c,) for c in (.01, .02, .03, .05, .075, .1, .15, .2, .25, .3, .4, .5, .6, .8, 1)],
    'ideal': list(product(K, D0)), 'butterworth': list(product(K, D0)), 'gaussian': list(product(K, D0)),
    'limited': list(product(K[1::2] + [16], D0[1::2], D1)),
    'lowpass': [(0, .1, d) for d in D1],       # the noise limit alone, without boost
    'wiener': [(float(x),) for x in np.geomspace(1e-5, 1, 26)],
}
def apply(m, g, p, blur):
    if m == 'laplacian': return laplacian(g, *p)
    if m == 'wiener': return wiener(g, blur, *p)
    if m in ('limited', 'lowpass'): return highboost(g, p[0], p[1], d1=p[2])
    return highboost(g, p[0], p[1], m)

def tune(job):
    """Best parameters on the four tuning images; seed 100 is not used for scoring."""
    m, blur, noise = job
    crop = lambda a: a[-256:, (a.shape[1] - 256) // 2:][:, :256]      # 256 x 256 crops keep the search short
    sets = [tuple(map(crop, degrade(load(n), blur, noise, 100))) for n in TUNE]
    if m in ('ideal', 'butterworth', 'gaussian', 'limited', 'lowpass'):          # transform each image once
        pre = [(r0, g.shape, np.fft.rfft2(np.pad(g.astype(float), 128, mode='symmetric'))) for r0, g in sets]
        d = distance((512, 512))
    out = []
    for p in GRID[m]:
        if m in ('laplacian', 'wiener'):
            r = [(psnr(r0, x), ssim(r0, x)) for r0, g in sets for x in [apply(m, g, p, blur)]]
        else:
            t = highboost_transfer(d, p[0], p[1], m if len(p) == 2 else 'gaussian', d1=p[2] if len(p) == 3 else None)
            r = [(psnr(r0, x), ssim(r0, x)) for r0, sh, G in pre for x in [to_uint8(np.fft.irfft2(G * t, s=(512, 512))[128:384, 128:384])]]
        out.append((p, float(np.mean([a for a, _ in r])), float(np.mean([b for _, b in r]))))
    return job, out

def score(job):
    """Mean and s.d. over images of the seed-averaged scores on the four test images."""
    m, blur, noise, p = job
    res = {}
    for n in TEST:
        rs = []
        for s in range(SEEDS if noise else 1):
            r0, g = degrade(load(n), blur, noise, s)
            x = g if m == 'input' else apply(m, g, p, blur)
            rs.append((psnr(r0, x), ssim(r0, x)))
        res[n] = {'psnr': float(np.mean([a for a, _ in rs])), 'ssim': float(np.mean([b for _, b in rs])),
                  'psnr_sd': float(np.std([a for a, _ in rs])), 'ssim_sd': float(np.std([b for _, b in rs]))}
    return job, res

if __name__ == '__main__':
    conds = [(b, n) for b in (1.0, 1.5, 2.0) for n in NOISE]
    with ProcessPoolExecutor() as ex:
        curves = dict(ex.map(tune, [(m, b, n) for (b, n) in conds for m in GRID if b == 1.5 or m not in ('ideal', 'butterworth')]))
        jobs, rec = [], []
        for (m, b, n), c in curves.items():
            bp, bs = max(c, key=lambda t: t[1]), max(c, key=lambda t: t[2])
            rec.append(dict(method=m, blur=b, noise=n, best_psnr=bp[0], best_ssim=bs[0]))
            jobs += [(m, b, n, bp[0]), (m, b, n, bs[0])]
        jobs += [('input', b, n, ()) for b, n in conds] + [('gaussian', b, n, (1, .1)) for b, n in conds] + [('gaussian', b, n, (2, .1)) for b, n in conds]
        sc = {repr(j): r for j, r in ex.map(score, list(dict.fromkeys(jobs)))}
    mean = lambda r: dict(psnr=float(np.mean([v['psnr'] for v in r.values()])), ssim=float(np.mean([v['ssim'] for v in r.values()])), images=r)
    for r in rec:
        for c in ('psnr', 'ssim'):
            r['by_' + c] = mean(sc[repr((r['method'], r['blur'], r['noise'], tuple(r['best_' + c])))])
    for b, n in conds:
        rec.append(dict(method='input', blur=b, noise=n, by_psnr=mean(sc[repr(('input', b, n, ()))])))
        rec += [dict(method=f'fixed_k{k}', blur=b, noise=n, by_psnr=mean(sc[repr(('gaussian', b, n, (k, .1)))])) for k in (1, 2)]
    save('main', rec)
    save('surface', {f'{b}_{n}': [dict(k=p[0], d0=p[1], psnr=a, ssim=s) for p, a, s in curves[('gaussian', b, n)]] for b, n in conds})

    # k sweep at the default cut-off, test images, blur 1.5
    ks = [0, .25, .5, 1, 1.5, 2, 3, 4, 5, 6, 8]
    with ProcessPoolExecutor() as ex:
        save('sweep', [dict(noise=j[2], k=j[3][0], **{c: mean(r)[c] for c in ('psnr', 'ssim')}) for j, r in ex.map(score, [('gaussian', 1.5, n, (k, .1)) for n in NOISE for k in ks])])

    # Sharp inputs: what the filter does to an image that is not blurred
    save('sharp', [dict(k=k, **{c: float(np.mean([f(r, x) for t in TEST for r in [load(t)] for x in [highboost(r, k, .1)]])) for c, f in (('psnr', psnr), ('ssim', ssim))}) for k in (.5, 1, 2, 4)])

    # Noise gain: predicted sqrt(mean H^2) against the measured standard deviation (no clipping)
    z = np.random.default_rng(1).normal(0, 5, (512, 512)); ng = []
    full = np.hypot(np.fft.fftfreq(512)[:, None], np.fft.fftfreq(512)[None, :])
    for k, d1 in [(1, None), (2, None), (4, None), (2, .2), (4, .2)]:
        t = lambda d: highboost_transfer(d, k, .1, d1=d1)
        ng.append(dict(k=k, d1=d1, predicted=float(np.sqrt(np.mean(t(full) ** 2))), measured=float(filter_frequency(z, t, 'none').std() / 5)))
    save('noise_gain', ng)

    # Padding: error near the border and inside, k=2
    pad = []
    for p in ('none', 'zero', 'mirror'):
        e = {'edge': [], 'inside': []}
        for t in TEST:
            r0, g = degrade(load(t), 1.5, 0)
            x = highboost(g, 2, .1, pad=p); q = (x.astype(float) - r0) ** 2
            mk = np.zeros(q.shape, bool); mk[8:-8, 8:-8] = True
            e['edge'].append(10 * np.log10(255**2 / q[~mk].mean())); e['inside'].append(10 * np.log10(255**2 / q[mk].mean()))
        pad.append(dict(pad=p, **{a: float(np.mean(b)) for a, b in e.items()}))
    save('padding', pad)

    # Frequency filter against the same filter as a spatial Gaussian, d0 = 1/(2 pi s)
    s = 1 / (2 * np.pi * .1); eq = []
    for t in TEST:
        g = load(t).astype(float)
        a = filter_frequency(g, lambda d: highboost_transfer(d, 2, .1))
        b = g + 2 * (g - gaussian_filter(g, s, mode='reflect', truncate=6))
        eq.append(float(np.abs(a - b).max()))
    save('equivalence', dict(sigma_s=s, max_abs_diff=eq))

    # No reference: real photographs as they are
    def stats(x):
        x = x.astype(float); gy, gx = np.gradient(x); h = np.bincount(to_uint8(x).ravel(), minlength=256) / x.size; h = h[h > 0]
        return dict(mean=float(x.mean()), sd=float(x.std()), gradient=float(np.hypot(gx, gy).mean()), entropy=float(-(h * np.log2(h)).sum()), clipped=float(100 * np.mean((x <= 0) | (x >= 255))))
    nr = {}
    for t in ('chelsea', 'coffee', 'coins'):
        im = np.array(Image.open(ROOT / f'images/{t}.png')); im = im[..., :3] if im.ndim == 3 else im
        gray = lambda a: to_uint8(luminance(a)) if a.ndim == 3 else a
        nr[t] = {str(k): stats(gray(im if k == 0 else enhance(im, k, .1))) for k in (0, 1, 2, 4)}
    save('noref', nr)

    g = load('astronaut'); tm = []
    for _ in range(30):
        a = time.perf_counter(); enhance(g, 2, .1); tm.append(time.perf_counter() - a)
    save('timing', dict(ms_median=float(np.median(tm) * 1000), size=list(g.shape)))
