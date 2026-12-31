# Report: Comparison of Edge Detection Methods

`paper.pdf` is the report. `paper.tex` is its source (IEEE conference format).

| Path | Holds |
| --- | --- |
| `experiments/` | Scripts that run EdgeLab's own detectors and metrics |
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
