# Report: Comparison of Edge Detection Methods

`paper.pdf` is the report. `paper.tex` is its source (single column, USM assignment layout).

| Path | Holds |
| --- | --- |
| `experiments/` | Scripts that run EdgeLab's own detectors and metrics |
| `images/` | Astronaut: NASA portrait of Eileen Collins, public domain, from scikit-image v0.22.0; the USM logo of the cover |
| `results/` | Their raw output |
| `scripts/build.py` | Turns the results into figures, tables, the log and the bibliography |
| `materials/` | Idea and experimental log |
| `reviews/` | Review notes and the previous version |

To repeat the work, run from the root of a checkout that also holds the EdgeLab source:

```bash
npx vitest run --config report/experiments/vitest.config.ts
TIMING=1 npx vitest run --config report/experiments/vitest.config.ts timing
cd report && python3 scripts/build.py && latexmk -pdf paper.tex
```
