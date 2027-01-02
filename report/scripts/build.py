"""Builds the figures, tables, bibliography and experimental log from results/*.json.
Run from the report folder: python3 scripts/build.py   (needs matplotlib, numpy, pillow)"""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt

L = lambda n: json.loads(Path(f'results/{n}.json').read_text())
V = ['sobel', 'prewitt', 'canny', 'sobel_blur', 'prewitt_blur', 'canny_noblur']
NAME = {'sobel': 'Sobel', 'prewitt': 'Prewitt', 'canny': 'Canny', 'sobel_blur': 'Sobel + smoothing',
        'prewitt_blur': 'Prewitt + smoothing', 'canny_noblur': 'Canny, no smoothing'}
COL = {'sobel': '#e07b00', 'prewitt': '#2a8c82', 'canny': '#4b2079'}
STY = {'sobel': ('o', '-'), 'prewitt': ('s', '-'), 'canny': ('^', '-'), 'sobel_blur': ('o', '--'),
       'prewitt_blur': ('s', '--'), 'canny_noblur': ('^', '--')}
base = lambda v: v.split('_')[0]
plt.rcParams.update({'font.family': 'serif', 'font.serif': ['STIXGeneral'], 'mathtext.fontset': 'stix', 'font.size': 10,
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.grid': True, 'grid.color': '#e3e3e3',
                     'grid.linewidth': .5, 'axes.axisbelow': True, 'pdf.fonttype': 42})
g, sp, clean, photos, kern, tim = (L(n) for n in ('noise_gaussian', 'noise_saltPepper', 'clean', 'photos', 'sobel_kernel', 'timing'))
port = L('astronaut')
thr = {n: L('threshold_' + n) for n in ('clean', 'gaussian20', 'gaussian40', 'salt5')}

def line(ax, v, x, y, sd=None, every=None):
    m, ls = STY[v]; hollow = ls == '--'
    ax.errorbar(x, y, yerr=sd, color=COL[base(v)], marker=m, ls=ls, lw=1.3, ms=4, markevery=every, capsize=1.5,
                elinewidth=.7, mfc='white' if hollow else COL[base(v)], label=NAME[v])

# Noise curves: the photograph (against own clean map) and the chart (against ground truth)
ag, asp = L('astronaut_gaussian'), L('astronaut_saltPepper')
fig, axs = plt.subplots(2, 2, figsize=(6.27, 4.6), sharey=True, sharex='col')
for row, (dg, ds, ylab) in zip(axs, ((ag, asp, 'Astronaut:\nself-agreement'), (g, sp, 'Chart: F1'))):
    for ax, d, k in ((row[0], dg, 1), (row[1], ds, 100)):
        for v in V:
            line(ax, v, [r['level'] * k for r in d], [r[v]['f1']['mean'] for r in d], [r[v]['f1']['sd'] for r in d])
        ax.set(ylim=(0, 1.04))
    row[0].set_ylabel(ylab)
axs[1, 0].set_xlabel('Gaussian noise, σ (grey levels)'); axs[1, 1].set_xlabel('Salt-and-pepper noise (% of pixels)')
h, l = axs[0, 0].get_legend_handles_labels()
fig.legend([x[0] for x in h], l, loc='upper center', ncol=3, frameon=False, fontsize=9.5, handlelength=2.8, columnspacing=1.6)
fig.tight_layout(rect=(0, 0, 1, .9), w_pad=1.5, h_pad=.5); fig.savefig('figures/noise_curves.pdf'); plt.close()

# Threshold curves at sigma 20 and 40
fig, axs = plt.subplots(1, 2, figsize=(6.27, 2.8), sharey=True)
for ax, n, s in ((axs[0], 'gaussian20', 20), (axs[1], 'gaussian40', 40)):
    for v in ('sobel', 'canny', 'sobel_blur', 'canny_noblur'):
        c = [p for p in thr[n][v]['curve'] if p['t'] <= 200]
        line(ax, v, [p['t'] for p in c], [p['f1'] for p in c], every=6)
    ax.axvline(30, color='#666', lw=.8, ls=':'); ax.set(xlabel='Threshold T (grey levels)', ylim=(0, 1.04), xlim=(0, 200))
    ax.text(198, .97, f'σ = {s}', ha='right', va='top')
axs[0].text(32, .03, 'default', color='#555', fontsize=9)
axs[0].set_ylabel('F1')
h, l = axs[0].get_legend_handles_labels()
fig.legend([x[0] for x in h], l, loc='upper center', ncol=4, frameon=False, fontsize=9.5, handlelength=2.8, columnspacing=1.4)
fig.tight_layout(rect=(0, 0, 1, .91)); fig.savefig('figures/threshold_curves.pdf'); plt.close()

# Edge maps, printed as black edges on white
def show(ax, f, inv, title=None, crop=None):
    a = Image.open(f'results/maps/{f}.png').convert('L')
    a = np.array(a.crop(crop) if crop else a)
    ax.imshow(255 - a if inv else a, cmap='gray', vmin=0, vmax=255, interpolation='antialiased'); ax.grid(False)
    ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set(visible=True, color='#999', lw=.4)
    if title: ax.set_title(title, fontsize=10, pad=3)
order = ['sobel', 'prewitt', 'canny', 'sobel_blur', 'canny_noblur']
fig, axs = plt.subplots(2, 2, figsize=(5.4, 3.35))
for ax, (f, t) in zip(axs.flat, (('barn_gray', 'Input (Barn)'), ('barn_sobel', 'Sobel'), ('barn_prewitt', 'Prewitt'), ('barn_canny', 'Canny'))):
    show(ax, f, 'gray' not in f, t)
fig.tight_layout(pad=.2, w_pad=.4, h_pad=.5); fig.savefig('figures/photo_maps.pdf', dpi=400); plt.close()

# Astronaut: all six variants, each clean and noisy side by side
fig, axs = plt.subplots(3, 4, figsize=(6.27, 5.25))
for k, v in enumerate(['gray'] + order):
    for n, (pre, lab) in enumerate((('astronaut_', 'clean'), ('astronaut_noisy_', 'σ = 20'))):
        show(axs[k // 2, 2 * (k % 2) + n], pre + v, v != 'gray', f"{'Input' if v == 'gray' else NAME[v]}, {lab}".replace('Canny, no smoothing,', 'Canny, no smooth.,').replace('Sobel + smoothing', 'Sobel + smooth.'))
fig.tight_layout(pad=.2, w_pad=.5, h_pad=.7); fig.savefig('figures/astronaut_maps.pdf', dpi=400); plt.close()

# Tables
def grid(name, spec, head, rows):
    """Purple header, purple rules, every second row tinted. `head` and `rows` are lists of cell lists; (n, text) spans n columns."""
    def cell(c, h):
        n, t = c if isinstance(c, tuple) else (1, c)
        t = f'\\hd{{{t}}}' if h and t else t
        return f'\\multicolumn{{{n}}}{{c|}}{{{t}}}' if n > 1 else t
    o = ['\\begin{tabular}{|' + '|'.join(spec) + '|}', '\\hline']
    for r in head: o += ['\\rowcolor{usm}' + ' & '.join(cell(c, True) for c in r) + ' \\\\']
    o += ['\\hline']
    for k, r in enumerate(rows): o += [('\\rowcolor{tint}' if k % 2 else '') + ' & '.join(cell(c, False) for c in r) + ' \\\\', '\\hline']
    Path(f'tables/{name}.tex').write_text('\n'.join(o + ['\\end{tabular}']) + '\n')

def bold(vals, texts, best=max):
    b = best(round(x, 3) for x in vals)
    return [f'\\textbf{{{t}}}' if round(x, 3) == b else t for x, t in zip(vals, texts)]
f3 = lambda x: f'{x:.3f}'
t1 = clean['tolerance'][1]; rows = []
cols = {k: bold([t1[v][k] for v in V], [f3(t1[v][k]) for v in V]) for k in ('p', 'r', 'f1')}
c0 = bold([clean['tolerance'][0][v]['f1'] for v in V], [f3(clean['tolerance'][0][v]['f1']) for v in V])
c2 = bold([clean['tolerance'][2][v]['f1'] for v in V], [f3(clean['tolerance'][2][v]['f1']) for v in V])
for i, v in enumerate(V):
    rows.append([NAME[v], cols['p'][i], cols['r'][i], cols['f1'][i], c0[i], c2[i], f"{t1[v]['density']:.2f}"])
grid('clean', 'lcccccc', [['', (3, '1 px tolerance'), '0 px', '2 px', 'Edge'], ['Detector', 'P', 'R', 'F1', 'F1', 'F1', 'px (\\%)']], rows)

conds = [('Clean', g[0], thr['clean']), ('Gaussian $\\sigma=20$', g[3], thr['gaussian20']), ('Gaussian $\\sigma=40$', g[5], thr['gaussian40']), ('Salt and pepper 5\\%', sp[3], thr['salt5'])]
assert [c[1]['level'] for c in conds] == [0, 20, 40, .05]
cells = {v: [] for v in V}
for _, d, t in conds:
    a = bold([d[v]['f1']['mean'] for v in V], [f3(d[v]['f1']['mean']) for v in V])
    b = bold([t[v]['test']['f1']['mean'] for v in V], [f3(t[v]['test']['f1']['mean']) for v in V])
    for i, v in enumerate(V): cells[v] += [a[i], b[i], str(t[v]['best'])]
rows = []
for i, v in enumerate(V):
    rows.append([NAME[v]] + cells[v])
grid('tuned', 'l' + 'ccc' * 4, [[''] + [(3, c[0]) for c in conds], ['Detector'] + ['$T{=}30$', 'Tuned', '$T^{*}$'] * 4], rows)

rows = []
for p in photos:
    D, S = p['density'], p['stability']
    s = bold([S[v]['f1']['mean'] for v in V[:3]], [f3(S[v]['f1']['mean']) for v in V[:3]])
    rows.append([p['id'].capitalize()] + [f'{D[v]:.2f}' for v in V[:3]] + s + [f"{p['agreement']['all']:.1f}"])
grid('photos', 'lccccccc', [['', (3, 'Edge pixels (\\%)'), (3, 'Self-agreement'), 'All 3'], ['Image', 'Sobel', 'Prewitt', 'Canny', 'Sobel', 'Prewitt', 'Canny', '(\\%)']], rows)

rows = []
for p in tim['points']:
    T = p['timings']; m = [T[a]['median'] for a in V[:3]]
    rows.append([f"${p['width']}\\times{p['height']}$"] + [f"${T[a]['median']:.2f}\\pm{T[a]['sd']:.2f}$" for a in V[:3]] + [f'{m[2]/m[0]:.2f}'])
grid('timing', 'lcccc', [['Size (px)', 'Sobel', 'Prewitt', 'Canny', 'Canny/Sobel']], rows)

# Experimental log
w = [math.exp(-k * k / (2 * 1.4 ** 2)) for k in range(-2, 3)]; w = [x / sum(w) for x in w]; att = w[2] + w[1]
o = ['# Experimental log', '', 'Generated by scripts/build.py from results/*.json. Do not edit.', '',
     '## Setup', 'Chart 512 x 384 px, background ramp 96 to 128 grey levels; ' + f"{clean['truthPixels']} reference edge pixels. Seeds 1 + 7919 i, 20 patterns per level.",
     'Defaults: T = 30 grey levels; Canny blur 5x5 sigma 1.4, low 50, high 120 raw (12.5 and 30 grey levels), L2 norm. OpenCV.js 4.12.',
     'Threshold sweep: 2 to 100 step 2, then 110 to 300 step 10; 70 values; chosen on 10 patterns, scored on 10 others.',
     f"Timing machine: {tim['cpu']}, {tim['cores']} cores, Node {tim['node']}; median of 50 samples per size.", '',
     '## Derived', f'5-tap Gaussian sigma 1.4: a step of height h gives a smoothed response {att:.3f} h; 48 -> {48*att:.1f}; smallest step passing T=30: {30/att:.1f}.',
     f'Noise gain (white noise sd after normalised Gx): Sobel sqrt(12)/4 = {math.sqrt(12)/4:.3f}, Prewitt sqrt(6)/3 = {math.sqrt(6)/3:.3f}.']
for n, d in (('Gaussian', g), ('Salt and pepper', sp)):
    o += ['', f'## {n} noise, 1 px tolerance: F1 mean +- sd / precision / recall / density %', '| level | ' + ' | '.join(V) + ' |', '|' + '---|' * 7]
    o += [f"| {r['level']} | " + ' | '.join(f"{r[v]['f1']['mean']:.3f} +- {r[v]['f1']['sd']:.3f} / {r[v]['p']['mean']:.3f} / {r[v]['r']['mean']:.3f} / {r[v]['density']['mean']:.1f}" for v in V) + ' |' for r in d]
o += ['', '## Tuned threshold: T*, F1, P, R (mean +- sd on held-out patterns)']
for n, d in thr.items(): o += [f'- {n}: ' + '; '.join(f"{v} T*={d[v]['best']} F1 {d[v]['test']['f1']['mean']:.3f} +- {d[v]['test']['f1']['sd']:.3f} P {d[v]['test']['p']['mean']:.3f} R {d[v]['test']['r']['mean']:.3f}" for v in V)]
o += ['', '## Clean chart by tolerance']
for r in clean['tolerance']: o += [f"- {r['tol']} px: " + '; '.join(f"{v} P {r[v]['p']:.3f} R {r[v]['r']:.3f} F1 {r[v]['f1']:.3f} px {r[v]['pixels']} ({r[v]['density']:.2f}%)" for v in V)]
o += ['', '## Recall per shape, clean, 1 px'] + [f"- {k} ({r['pixels']} px): " + ', '.join(f'{v} {r[v]:.3f}' for v in V) for k, r in clean['perShape'].items()]
o += ['', '## Sobel aperture'] + [f"- {r['k']}x{r['k']}: clean F1 {r['clean']['f1']['mean']:.3f} (P {r['clean']['p']['mean']:.3f}, R {r['clean']['r']['mean']:.3f}); sigma 20 F1 {r['sigma20']['f1']['mean']:.3f} +- {r['sigma20']['f1']['sd']:.3f}" for r in kern]
o += ['', '## Photographs (self-agreement: F1 with own clean output, sigma 20, 10 patterns)']
for p in photos: o += [f"- {p['id']} {p['width']}x{p['height']}: density " + ', '.join(f'{v} {x:.2f}' for v, x in p['density'].items()) + f"; Sobel/Canny density ratio {p['density']['sobel']/p['density']['canny']:.1f}; agreement " + ', '.join(f'{k} {x:.1f}' for k, x in p['agreement'].items()) + '; self-agreement ' + ', '.join(f"{v} {x['f1']['mean']:.3f}" for v, x in p['stability'].items())]
o += ['', '## Astronaut 512x512 (edge pixels % per region, boxes x0 y0 x1 y1; self-agreement by Gaussian sigma, 10 patterns)']
o += [f"- {k} {port['boxes'][k]}: " + ', '.join(f'{v} {x:.2f}' for v, x in r.items()) for k, r in port['regions'].items()]
o += [f"- sigma {r['level']}: " + ', '.join(f"{v} {r[v]['f1']['mean']:.3f} +- {r[v]['f1']['sd']:.3f} ({r[v]['density']['mean']:.1f}% marked)" for v in V) for r in port['noise']]
for n, d in (('Gaussian', ag), ('Salt and pepper', asp)):
    o += ['', f'## Astronaut, {n} noise, 20 patterns: self-agreement mean +- sd / density %', '| level | ' + ' | '.join(V) + ' |', '|' + '---|' * 7]
    o += [f"| {r['level']} | " + ' | '.join(f"{r[v]['f1']['mean']:.3f} +- {r[v]['f1']['sd']:.3f} / {r[v]['density']['mean']:.1f}" for v in V) + ' |' for r in d]
o += ['', '## Time, ms, median +- sd'] + [f"- {p['width']}x{p['height']} ({p['megapixels']:.2f} MP): " + ', '.join(f"{a} {t['median']:.2f} +- {t['sd']:.2f}" for a, t in p['timings'].items()) + f"; Canny/Sobel {p['timings']['canny']['median']/p['timings']['sobel']['median']:.2f}" for p in tim['points']]
Path('materials/experimental_log.md').write_text('\n'.join(o) + '\n')

# Bibliography
out = []
for k, r in json.loads(Path('citation_map.json').read_text()).items():
    f = {'author': ' and '.join(r['authors']), 'title': '{' + r['title'] + '}', **r['fields'], 'year': r['year']}
    if r.get('doi'): f['doi'] = r['doi']
    out.append(f"@{r['type']}{{{k},\n" + ',\n'.join(f'  {a} = {{{b}}}' for a, b in f.items()) + '\n}\n')
Path('references.bib').write_text('\n'.join(out))
