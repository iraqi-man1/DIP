# Report: Image Enhancement Using Frequency-Domain High-Boost Filtering

`paper.pdf` is the report, `paper.tex` its source. `highboost.py` is the filter.

```bash
python3 highboost.py in.png out.png -k 2 --d0 0.1          # enhance one image
python3 scripts/experiments.py                             # all tests, about one minute on 4 cores
python3 scripts/build.py && latexmk -pdf paper.tex         # figures, tables, report
```

Needs numpy, scipy, scikit-image, pillow and matplotlib.

Images come from scikit-image v0.22.0: Camera, Chelsea, Coffee, Brick, Grass and Gravel are CC0, Astronaut is a public-domain NASA portrait, and Coins (Brooklyn Museum) has no known copyright restrictions.
