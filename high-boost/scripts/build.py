"""Builds figures/, tables/ and materials/experimental_log.md from results/*.json.
Run: python3 scripts/build.py"""
from common import *
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
import os; os.chdir(ROOT)
L = lambda n: json.loads((ROOT / f'results/{n}.json').read_text())
ORANGE, TEAL, PURPLE, GREY = '#e07b00', '#2a8c82', '#4b2079', '#777777'
plt.rcParams.update({'font.family': 'serif', 'font.serif': ['STIXGeneral'], 'mathtext.fontset': 'stix', 'font.size': 10,
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.grid': True, 'grid.color': '#e3e3e3',
                     'grid.linewidth': .5, 'axes.axisbelow': True, 'pdf.fonttype': 42, 'legend.frameon': False})
W = 6.27
M = L('main'); get = lambda m, b, n, c='psnr': next(r for r in M if (r['method'], r['blur'], r['noise']) == (m, b, n))['by_' + c]
par = lambda m, b, n, c='psnr': next(r for r in M if (r['method'], r['blur'], r['noise']) == (m, b, n))['best_' + c]

def show(ax, a, title=None, sub=None):
    ax.imshow(a, cmap='gray', vmin=0, vmax=255, interpolation='antialiased'); ax.grid(False); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set(visible=True, color='#999', lw=.4)
    if title: ax.set_title(title, fontsize=10, pad=3)
    if sub: ax.set_xlabel(sub, fontsize=9.5, labelpad=2)
def out(fig, n, dpi=300): fig.savefig(f'figures/{n}.pdf', dpi=dpi); plt.close(fig)
lab = lambda r, x: f'{psnr(r, x):.2f} dB, {ssim(r, x):.3f}'

# 1 Transfer functions
d = np.linspace(0, .5, 1000); fig, ax = plt.subplots(1, 3, figsize=(W, 2.55))
for kind, c, ls in (('ideal', ORANGE, '-'), ('butterworth', TEAL, '-'), ('gaussian', PURPLE, '-')):
    ax[0].plot(d, highboost_transfer(d, 2, .1, kind), color=c, lw=1.4, label=kind.capitalize())
ax[0].set(ylim=(0, 3.9), ylabel='Gain'); ax[0].legend(fontsize=8.5, loc='lower right', borderaxespad=.2, handlelength=1.4)
for k, c in ((4, ORANGE), (2, PURPLE), (1, TEAL)):
    ax[1].plot(d, highboost_transfer(d, k, .1), color=c, lw=1.4); ax[1].text(.49, k + 1.08, f'$k={k}$', ha='right', color=c, fontsize=9.5)
ax[1].plot(d, highboost_transfer(d, 2, .1, d1=.2), color=PURPLE, lw=1.3, ls='--'); ax[1].text(.215, .12, '$k=2$,\n$D_1=0.2$', color=PURPLE, fontsize=9)
ax[1].set(ylim=(0, 5.7))
B = np.exp(-2 * (np.pi * 1.5 * d) ** 2)
ax[2].plot(d, B, color=GREY, lw=1.4)
for k, c in ((4, ORANGE), (2, PURPLE), (1, TEAL)): ax[2].plot(d, B * highboost_transfer(d, k, .1), color=c, lw=1.4)
ax[2].axhline(1, color='#333', lw=.8, ls=':'); ax[2].set(ylim=(0, 1.75))
ax[2].text(.2, 1.38, '$k=4$', color=ORANGE, fontsize=9.5); ax[2].text(.015, .5, 'blur\nonly', color=GREY, fontsize=9)
for a, t in zip(ax, ('(a) Filter type, $k=2$', '(b) Boost, Gaussian', '(c) Blur × filter')): a.set_title(t, fontsize=10); a.set(xlim=(0, .5), xlabel='$D$ (cycles/pixel)')
fig.tight_layout(pad=.3, w_pad=.8); out(fig, 'transfer')

# 2 Steps with spectra
r0, g = degrade(load('camera'), 1.5, 0)
def spec(x):
    s = np.log1p(np.abs(np.fft.fftshift(np.fft.fft2(x.astype(float))))); return 255 * (s - 4) / (s.max() - 4)
x = highboost(g, 2, .1); n = g.shape[0]; fr = np.fft.fftshift(np.fft.fftfreq(n)); D = np.hypot(fr[:, None], fr[None, :])
H = highboost_transfer(D, 2, .1)
fig, ax = plt.subplots(1, 5, figsize=(W, 1.52))
for a, im, t in zip(ax, (g, spec(g), 255 * (H - .6) / 2.4, spec(x), x), ('(a) Input', '(b) Spectrum', '(c) Filter $H$', '(d) Filtered', '(e) Output')): show(a, im, t)
fig.tight_layout(pad=.2, w_pad=.4); out(fig, 'steps', 400)

# 3 Originals, blurred, enhanced
crops = {'astronaut': (60, 120, 200), 'camera': (70, 130, 200), 'coins': (20, 90, 200), 'grass': (120, 120, 200)}
fig, ax = plt.subplots(4, 4, figsize=(W, 7.05)); caps = []
for i, t in enumerate(TEST):
    r0, g = degrade(load(t), 1.5, 0); y, x0, s = crops[t]; c = lambda a: a[y:y + s, x0:x0 + s]
    for j, (im, ti) in enumerate(((r0, 'Original'), (g, 'Blurred'), (highboost(g, 2, .1), 'High-boost, $k=2$'), (highboost(g, 4, .1), 'High-boost, $k=4$'))):
        show(ax[i, j], c(im), ti if i == 0 else None, None if j == 0 else lab(r0, im))
    ax[i, 0].set_xlabel('reference', fontsize=9.5, labelpad=2)
fig.tight_layout(pad=.2, w_pad=.4, h_pad=.5); out(fig, 'enhanced', 400)

# 4 Filter type
r0, g = degrade(load('camera'), 1.5, 0); y, x0, s = 40, 110, 150; c = lambda a: a[y:y + s, x0:x0 + s]
fig, ax = plt.subplots(1, 4, figsize=(W, 1.93))
for a, (im, t) in zip(ax, ((r0, 'Original'), (highboost(g, 2, .1, 'ideal'), 'Ideal'), (highboost(g, 2, .1, 'butterworth'), 'Butterworth'), (highboost(g, 2, .1), 'Gaussian'))):
    show(a, c(im), t, 'reference' if t == 'Original' else lab(r0, im))
fig.tight_layout(pad=.2, w_pad=.4); out(fig, 'types', 400)

# 5 Profile across an edge
row = None
r0, g = degrade(load('camera'), 1.5, 0); y = 250
diff = r0[y].astype(int); j = int(np.argmax(np.abs(diff[12:] - diff[:-12])[40:-40])) + 46; a0, a1 = j - 22, j + 22
fig, ax = plt.subplots(figsize=(W, 2.5))
for im, c, l, w, ls in ((r0, '#222', 'Original', 1.2, '-'), (g, GREY, 'Blurred', 1.3, '--'), (highboost(g, 2, .1), PURPLE, 'High-boost, $k=2$', 1.6, '-'), (highboost(g, 4, .1), ORANGE, 'High-boost, $k=4$', 1.3, '-')):
    ax.plot(np.arange(a1 - a0), im[y, a0:a1], color=c, lw=w, label=l, ls=ls)
ax.set(xlabel='Position along the row (pixels)', ylabel='Grey level', xlim=(0, a1 - a0 - 1)); ax.legend(fontsize=9, loc='center left', bbox_to_anchor=(1, .5))
fig.tight_layout(pad=.3); out(fig, 'profile')

# 6 Boost sweep
S = L('sweep'); fig, ax = plt.subplots(1, 2, figsize=(W, 2.75))
for n_, c, m in ((0, PURPLE, 'o'), (2, TEAL, 's'), (5, ORANGE, '^'), (10, '#8a1c3b', 'D')):
    q = [r for r in S if r['noise'] == n_ and r['k'] <= 6]
    for a, key in zip(ax, ('psnr', 'ssim')):
        v = [r[key] for r in q]; i = int(np.argmax(v)); a.plot([r['k'] for r in q], v, color=c, marker=m, ms=3.5, lw=1.3, label=f'$\\sigma_n={n_}$', mfc='white'); a.plot(q[i]['k'], v[i], color=c, marker=m, ms=5.5)
ax[0].set(xlabel='Boost $k$', ylabel='PSNR (dB)'); ax[1].set(xlabel='Boost $k$', ylabel='SSIM', ylim=(.1, .9))
h, l = ax[0].get_legend_handles_labels(); fig.legend(h, l, loc='upper center', ncol=4, fontsize=9.5)
fig.tight_layout(rect=(0, 0, 1, .91), pad=.3, w_pad=1.5); out(fig, 'sweep')

# 7 Noise: pictures
fig, ax = plt.subplots(2, 4, figsize=(W, 3.72)); p = par('limited', 1.5, 5)
for i, t in enumerate(('astronaut', 'camera')):
    r0, g = degrade(load(t), 1.5, 5); y, x0, s = crops[t]; c = lambda a: a[y:y + s, x0:x0 + s]
    for j, (im, ti) in enumerate(((g, 'Blurred + noise'), (highboost(g, 2, .1), 'High-boost, $k=2$'), (highboost(g, p[0], p[1], d1=p[2]), 'Noise-limited'), (wiener(g, 1.5, par('wiener', 1.5, 5)[0]), 'Wiener'))):
        show(ax[i, j], c(im), ti if i == 0 else None, lab(r0, im))
fig.tight_layout(pad=.2, w_pad=.4, h_pad=.5); out(fig, 'noise', 400)

# 8 No reference
im = {t: np.array(Image.open(f'images/{t}.png')) for t in ('chelsea', 'coffee', 'coins')}
im = {t: a[..., :3] if a.ndim == 3 else a for t, a in im.items()}
im['coins'] = im['coins'][20:]
fig, ax = plt.subplots(3, 3, figsize=(W, 4.35))
for i, (t, a) in enumerate(im.items()):
    for j, k in enumerate((0, 1, 2)):
        b = a if k == 0 else enhance(a, k, .1)
        show(ax[i, j], b[:int(b.shape[1] * 2 / 3)], ('Original', 'Enhanced, $k=1$', 'Enhanced, $k=2$')[j] if i == 0 else None)
fig.tight_layout(pad=.2, w_pad=.4, h_pad=.4); out(fig, 'noref', 400)

# Tables
def grid(name, spec, head, rows):
    cell = lambda c, h: (lambda n, t: f'\\multicolumn{{{n}}}{{c|}}{{{t}}}' if n > 1 else t)(*((c[0], f'\\hd{{{c[1]}}}' if h else c[1]) if isinstance(c, tuple) else (1, f'\\hd{{{c}}}' if h and c else c)))
    o = ['\\begin{tabular}{|' + '|'.join(spec) + '|}', '\\hline'] + ['\\rowcolor{usm}' + ' & '.join(cell(c, True) for c in r) + ' \\\\' for r in head] + ['\\hline']
    for k, r in enumerate(rows): o += [('\\rowcolor{tint}' if k % 2 else '') + ' & '.join(cell(c, False) for c in r) + ' \\\\', '\\hline']
    Path(f'tables/{name}.tex').write_text('\n'.join(o + ['\\end{tabular}']) + '\n')
def best(rows, cols, f):
    """Bold the largest value per column; rows are (label, [values])."""
    mx = [max(r[1][c] for r in rows) for c in cols]
    return [[r[0]] + [(f'\\textbf{{{f(c, v)}}}' if f(c, v) == f(c, mx[c]) else f(c, v)) for c, v in enumerate(r[1])] for r in rows]
ps = lambda c, v: f'{v:.2f}' if c % 2 == 0 else f'{v:.3f}'
NM = {'input': 'Degraded input', 'fixed_k1': 'Unsharp masking, $k=1$', 'fixed_k2': 'High-boost, $k=2$', 'laplacian': 'Laplacian (tuned)', 'gaussian': 'High-boost (tuned)',
      'lowpass': 'Low-pass only (tuned)', 'limited': 'Noise-limited high-boost (tuned)', 'wiener': 'Wiener, blur known (tuned)'}
rows = [(NM[m], [get(m, b, 0)[q] for b in (1., 1.5, 2.) for q in ('psnr', 'ssim')]) for m in ('input', 'fixed_k1', 'fixed_k2', 'laplacian', 'gaussian', 'wiener')]
H2 = ['Method'] + ['PSNR', 'SSIM'] * 3
grid('clean', ['l'] + ['c'] * 6, [['', (2, '$\\sigma_b=1.0$'), (2, '$\\sigma_b=1.5$'), (2, '$\\sigma_b=2.0$')], H2], best(rows[:-1], range(6), ps) + [[rows[-1][0]] + [ps(c, v) for c, v in enumerate(rows[-1][1])]])
rows = [(NM[m], [get(m, 1.5, n)[q] for n in (2, 5, 10) for q in ('psnr', 'ssim')]) for m in ('input', 'fixed_k2', 'laplacian', 'gaussian', 'lowpass', 'limited', 'wiener')]
grid('noise', ['l'] + ['c'] * 6, [['', (2, '$\\sigma_n=2$'), (2, '$\\sigma_n=5$'), (2, '$\\sigma_n=10$')], H2], best(rows[:-1], range(6), ps) + [[rows[-1][0]] + [ps(c, v) for c, v in enumerate(rows[-1][1])]])
im_ = lambda m, t: get(m, 1.5, 0)['images'][t]
rows = [[t.capitalize()] + [ps(c, v) for c, v in enumerate([im_(m, t)[q] for m in ('input', 'fixed_k1', 'fixed_k2') for q in ('psnr', 'ssim')])] for t in TEST]
rows += [['\\textbf{Mean}'] + [f'\\textbf{{{ps(c, v)}}}' for c, v in enumerate([get(m, 1.5, 0)[q] for m in ('input', 'fixed_k1', 'fixed_k2') for q in ('psnr', 'ssim')])]]
grid('images', ['l'] + ['c'] * 6, [['', (2, 'Blurred'), (2, '$k=1$'), (2, '$k=2$')], ['Image'] + ['PSNR', 'SSIM'] * 3], rows)
q = lambda x: f'{x:g}'
rows = [[t.capitalize(), *map(q, par(t, 1.5, 0))] + [f"{get(t, 1.5, 0)['psnr']:.2f}", f"{get(t, 1.5, 0)['ssim']:.3f}"] + [f"{get(t, 1.5, 2)['psnr']:.2f}", f"{get(t, 1.5, 2)['ssim']:.3f}"] for t in ('ideal', 'butterworth', 'gaussian')]
grid('types', ['l'] + ['c'] * 6, [['', (4, 'No noise'), (2, '$\\sigma_n=2$')], ['Type', '$k$', '$D_0$', 'PSNR', 'SSIM', 'PSNR', 'SSIM']], rows)
rows = [[f'{n}'] + [f'{v:g}' for v in par('gaussian', 1.5, n)] + [f'{v:g}' for v in par('limited', 1.5, n)] for n in NOISE]
grid('params', ['c'] * 6, [['', (2, 'High-boost'), (3, 'Noise-limited')], ['$\\sigma_n$', '$k$', '$D_0$', '$k$', '$D_0$', '$D_1$']], rows)
grid('gain', ['c'] * 4, [['$k$', '$D_1$', 'Predicted', 'Measured']], [[f"{r['k']}", '--' if r['d1'] is None else f"{r['d1']:g}", f"{r['predicted']:.3f}", f"{r['measured']:.3f}"] for r in L('noise_gain')])
N = L('noref'); rows = []
for t, nme in (('chelsea', 'Chelsea'), ('coffee', 'Coffee'), ('coins', 'Coins')):
    for k in '0124': v = N[t][k]; rows.append([nme if k == '0' else '', 'original' if k == '0' else k, f"{v['mean']:.1f}", f"{v['sd']:.1f}", f"{v['gradient']:.2f}", f"{v['entropy']:.2f}", f"{v['clipped']:.2f}"])
grid('noref', ['l'] + ['c'] * 6, [['Image', '$k$', 'Mean', 'Std.\\ dev.', 'Mean gradient', 'Entropy (bits)', 'Clipped (\\%)']], rows)

# Differences quoted in the text
g_ = lambda a, b, bl, n: f"{a} minus {b}, blur {bl}, noise {n}: {get(a, bl, n)['psnr'] - get(b, bl, n)['psnr']:+.2f} dB, {get(a, bl, n)['ssim'] - get(b, bl, n)['ssim']:+.3f}"
DIFF = [g_(a, b, bl, n) for bl in (1., 1.5, 2.) for n in NOISE for a, b in (('fixed_k1', 'input'), ('fixed_k2', 'input'), ('gaussian', 'input'), ('limited', 'input'), ('limited', 'lowpass'), ('wiener', 'gaussian'), ('wiener', 'limited'))]
dd = np.linspace(0, .5, 50001); BB = np.exp(-2 * (np.pi * 1.5 * dd) ** 2)
DIFF += [f"blur 1.5 x filter, k={k}: maximum {(BB * highboost_transfer(dd, k, .1)).max():.2f} at D={dd[(BB * highboost_transfer(dd, k, .1)).argmax()]:.3f}" for k in (1, 2, 4)]
# Log of every result, for tracing numbers
o = ['# Experimental log', '', 'Made by scripts/build.py from results/*.json. Scores are means over four test images.', '']
for r in sorted(M, key=lambda r: (r['blur'], r['noise'], r['method'])):
    for c in ('psnr', 'ssim'):
        if 'by_' + c in r: v = r['by_' + c]; o.append(f"- blur {r['blur']}, noise {r['noise']}, {r['method']}, tuned by {c} {r.get('best_' + c)}: PSNR {v['psnr']:.2f}, SSIM {v['ssim']:.3f}; " + ', '.join(f"{t} {a['psnr']:.2f}/{a['ssim']:.3f}" for t, a in v['images'].items()))
o += ['', '## Sweep'] + [f"- noise {r['noise']}, k {r['k']}: PSNR {r['psnr']:.2f}, SSIM {r['ssim']:.3f}" for r in S]
o += ['', '## Differences'] + ['- ' + x for x in DIFF]
for n_ in ('sharp', 'noise_gain', 'padding', 'equivalence', 'noref', 'timing'): o += ['', '## ' + n_, '```', json.dumps(L(n_), indent=0), '```']
Path('materials/experimental_log.md').write_text('\n'.join(o) + '\n')
