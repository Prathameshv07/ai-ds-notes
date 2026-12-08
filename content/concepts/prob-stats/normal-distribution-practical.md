---
id: normal-distribution-practical
title: Normal Random Numbers and the Empirical Rule
subject: prob-stats
level: foundation
type: practical
practical: 3
syllabus: [UDSVI-006]
unit: 2
prerequisites: [normal-distribution]
related: [continuous-distributions-practical, skewness-and-kurtosis]
time: 45 min
status: draft
sources:
  - "SciPy documentation: scipy.stats.norm, https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.norm.html"
  - "NumPy documentation: Generator.normal, https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.normal.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To generate random numbers from a normal distribution, analyse their properties (mean, SD, shape, empirical rule, probabilities), and check how well a normal model fits real store footfall.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [normal-distribution-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/normal-distribution-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/normal-distribution-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[normal-distribution]] Q1 (properties), Q2 (empirical rule) and Q3 (z-scores).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `normal-distribution-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Normal Random Numbers and the Empirical Rule (ABA Unit 2, Practical 3)**.
2. ==Step 1: Generate normal numbers== ⭐
   ```python
   # Step 1. Generate 10,000 butter-packet weights from a normal distribution, mean 502 g, SD 2 g
   import numpy as np
   import pandas as pd
   from scipy import stats

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   rng = np.random.default_rng(2026)
   w = rng.normal(loc=502, scale=2, size=10_000)
   print("First 8 weights:", np.round(w[:8], 2))
   ```
   → You should see `First 8 weights: [500.41 502.48 498.21 504.79 503.28 501.42 501.38 502.61]`.
3. ==Step 2: Check mean, SD and shape==
   ```python
   # Step 2. Do the simulated weights have the properties of a normal distribution?
   s = pd.Series(w)
   print(f"Mean   {s.mean():.3f}  (theory 502)    SD {s.std():.3f}  (theory 2)")
   print(f"Median {s.median():.3f}  skewness {s.skew():.3f}  (theory 0)    excess kurtosis {s.kurt():.3f}  (theory 0)")
   ```
   → You should see `Mean   501.996  (theory 502)    SD 2.011  (theory 2)`.
4. ==Step 3: Check the empirical rule== ⭐
   ```python
   # Step 3. Check the empirical rule
   for k, theory in [(1, 0.6827), (2, 0.9545), (3, 0.9973)]:
       share = (np.abs(w - 502) <= k * 2).mean()
       print(f"Within {k} SD of the mean: {share:.4f}   (theory {theory})")
   ```
   → You should see `Within 1 SD of the mean: 0.6754   (theory 0.6827)`.
5. ==Step 4: Probabilities with norm.cdf== ⭐
   ```python
   # Step 4. Probabilities: simulation vs the exact normal model (scipy.stats.norm)
   exact_mid = stats.norm.cdf(506, 502, 2) - stats.norm.cdf(500, 502, 2)
   print(f"P(weight < 500)       : simulated {(w < 500).mean():.4f}, exact {stats.norm.cdf(500, 502, 2):.4f}")
   print(f"P(500 < weight < 506) : simulated {((w > 500) & (w < 506)).mean():.4f}, exact {exact_mid:.4f}")
   print(f"Mean needed so that only 1% are under 500 g: {500 - stats.norm.ppf(0.01) * 2:.2f} g")
   ```
   → You should see `P(weight < 500)       : simulated 0.1654, exact 0.1587`.
6. ==Step 5: Histogram with the normal curve==
   ```python
   # Step 5. Histogram of the simulated weights with the normal curve on top
   import matplotlib.pyplot as plt

   fig, ax = plt.subplots(figsize=(7, 3.5))
   ax.hist(w, bins=50, density=True, color="tab:blue", alpha=0.6, label="10,000 simulated packets")
   x = np.linspace(494, 510, 300)
   ax.plot(x, stats.norm.pdf(x, 502, 2), color="tab:orange", lw=2, label="Normal curve, mean 502, SD 2")
   ax.axvline(500, color="black", ls="--", lw=1)
   ax.set_xlabel("Packet weight (g); dashed line = 500 g label")
   ax.set_yticks([])
   ax.legend(fontsize=8)
   plt.show()
   ```
   → You should see a histogram of packet weights following an orange bell curve centred on 502 g, with a dashed line at 500 g.
7. ==Step 6: Check real footfall==
   ```python
   # Step 6. Real data: is S05's ordinary-day footfall close to normal?
   f = df[(df["store_id"] == "S05") & (df["is_festival"] == 0)]["footfall"]
   m, sd = f.mean(), f.std()
   print(f"S05 ordinary days: n = {len(f)}, mean {m:.1f}, SD {sd:.1f}, skewness {f.skew():.2f}")
   for k, theory in [(1, 0.6827), (2, 0.9545), (3, 0.9973)]:
       print(f"Within {k} SD: {((f - m).abs() <= k * sd).mean():.4f}   (normal {theory})")
   ```
   → You should see `S05 ordinary days: n = 699, mean 1237.6, SD 224.3, skewness 0.57`.
8. ==Step 7: Find unusual days with z-scores== ⭐
   ```python
   # Step 7. z-scores: which ordinary days were most unusual for S05?
   days = df[(df["store_id"] == "S05") & (df["is_festival"] == 0)].copy()
   days["z"] = (days["footfall"] - m) / sd
   cols = ["date", "day_of_week", "discount_pct", "rainfall_mm", "footfall", "z"]
   top = days.sort_values("z", key=abs, ascending=False)[cols].head(5)
   print(top.round({"rainfall_mm": 1, "z": 2}).to_string(index=False))
   print(f"\nDays with |z| > 3: {(days['z'].abs() > 3).sum()} of {len(days)}")
   ```
   → You should see `2025-12-21      Sunday            15          0.0      2077 3.74`.

## Verify it worked

- Step 3: about 68%, 95% and 99.7% of weights lie within 1, 2 and 3 SDs.
- Step 4: simulated and exact $P(\text{weight} < 500)$ agree to about 0.01 (0.1654 vs 0.1587).

## Output

### Step 1

```output
First 8 weights: [500.41 502.48 498.21 504.79 503.28 501.42 501.38 502.61]
```

### Step 2

```output
Mean   501.996  (theory 502)    SD 2.011  (theory 2)
Median 502.039  skewness -0.028  (theory 0)    excess kurtosis -0.076  (theory 0)
```

### Step 3

```output
Within 1 SD of the mean: 0.6754   (theory 0.6827)
Within 2 SD of the mean: 0.9562   (theory 0.9545)
Within 3 SD of the mean: 0.9975   (theory 0.9973)
```

### Step 4

```output
P(weight < 500)       : simulated 0.1654, exact 0.1587
P(500 < weight < 506) : simulated 0.8144, exact 0.8186
Mean needed so that only 1% are under 500 g: 504.65 g
```

### Step 5

![Histogram of 10,000 simulated packet weights from about 496 to 508 grams, closely following an orange normal curve centred on 502. A dashed line at 500 grams marks the label weight; a noticeable part of the histogram lies to its left](../../assets/img/prob-stats/normal-distribution-practical-step5.png)

### Step 6

```output
S05 ordinary days: n = 699, mean 1237.6, SD 224.3, skewness 0.57
Within 1 SD: 0.6738   (normal 0.6827)
Within 2 SD: 0.9614   (normal 0.9545)
Within 3 SD: 0.9957   (normal 0.9973)
```

### Step 7

```output
      date day_of_week  discount_pct  rainfall_mm  footfall    z
2025-12-21      Sunday            15          0.0      2077 3.74
2025-12-28      Sunday            10          0.0      1983 3.32
2024-12-22      Sunday            10          0.0      1961 3.22
2024-12-08      Sunday             5          0.0      1889 2.90
2025-10-11    Saturday             5          0.0      1884 2.88

Days with |z| > 3: 3 of 699
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **Your numbers differ slightly from the note:** cells were run out of order or more than once, so the random generator moved on. **Fix:** *Kernel → Restart Kernel and Run All Cells*.
- **Probabilities that look too spread out:** the variance (4) was passed instead of the SD (2), as in `stats.norm.cdf(500, 502, 4)`. **Fix:** the third argument is the SD.
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Simulated normal data follow the 68–95–99.7 rule; S05's ordinary-day footfall is close to normal but has a longer right tail (skewness 0.57).

## Why it works

`rng.normal(loc=502, scale=2, size=10_000)` draws 10,000 values with mean 502 g and SD 2 g; `loc` is the mean and `scale` the SD, never the variance. The empirical rule counts the share within mean ± 1, 2 and 3 SD. `stats.norm.cdf(x, 502, 2)` is the area left of x; subtracting two cdfs gives the area between them. `stats.norm.ppf(0.01)` is the z with 1% to its left (−2.326), so the mean must be 500 + 2.326 × 2 = 504.65 g. A z-score $(x - \bar{x})/s$ counts SDs from the mean; |z| ≥ 2.9 is rare. The seed 2026 fixes the numbers.

## Try it

Generate 10,000 exam marks from a normal distribution with mean 60 and SD 10. What share is above 75, and what mark cuts off the top 10%? Compare with the exact values from `scipy.stats.norm`.

Start from: `marks = rng.normal(60, 10, size=10_000)`; use `np.percentile(marks, 90)`.

> [!answer]- Answer
> ```python
> rng = np.random.default_rng(1)
> marks = rng.normal(60, 10, size=10_000)
> print(f"Share above 75: {(marks > 75).mean():.4f}   exact {1 - stats.norm.cdf(75, 60, 10):.4f}")
> print(f"Top-10% cut-off: {np.percentile(marks, 90):.1f}   exact {stats.norm.ppf(0.90, 60, 10):.1f}")
> ```
> ```output
> Share above 75: 0.0642   exact 0.0668
> Top-10% cut-off: 72.5   exact 72.8
> ```
> Both simulated values are close to the exact answers from the [[normal-distribution]] note's Try it (6.7% and 72.8).

## Viva questions

1. What do `loc` and `scale` mean in `rng.normal`?
2. State the empirical rule. How closely did the simulation follow it?
3. What do `norm.cdf` and `norm.ppf` return?
4. Why are simulated probabilities slightly different from exact ones? How could you make them closer?
5. S05 footfall follows the empirical rule well but has skewness 0.57. What does that tell you?
6. What is a z-score, and how did it help in Step 7?

## Flashcards

NumPy: normal random numbers with mean m and SD s? :: rng.normal(loc=m, scale=s, size=n)
SciPy: P(X ≤ x) for a normal distribution? :: stats.norm.cdf(x, mean, sd)
SciPy: value with probability q below it? :: stats.norm.ppf(q, mean, sd)
pandas: excess kurtosis of a column? :: s.kurt() (0 for a normal distribution)

## Sources

- [SciPy documentation: scipy.stats.norm](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.norm.html)
- [NumPy documentation: Generator.normal](https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.normal.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
