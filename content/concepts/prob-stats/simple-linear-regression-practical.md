---
id: simple-linear-regression-practical
title: Regression of Sales Revenue on Advertising
subject: prob-stats
level: foundation
type: practical
practical: 8
syllabus: [UDSVI-006]
unit: 1
prerequisites: [correlation-practical, simple-linear-regression]
related: [correlation, covariance]
tags: [interview]
time: 60 min
status: reviewed
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 8: Trendlines and Regression Analysis"
  - "NumPy documentation: numpy.polyfit, https://numpy.org/doc/stable/reference/generated/numpy.polyfit.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To apply simple linear regression to find the relationship between advertising expenditure and sales revenue, and to show why a line fitted across different-sized stores overstates the effect of advertising.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [simple-linear-regression-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/simple-linear-regression-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/simple-linear-regression-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[correlation]] Q1–Q4, and the least-squares formulas in this note's Why it works.
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `simple-linear-regression-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Simple Linear Regression Practical (ABA Unit 1, Practical 8)**.
2. ==Step 1: Load the data==
   ```python
   # Step 1. Load the data
   import pandas as pd
   import numpy as np

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   x, y = df["ad_spend_inr"], df["revenue_inr"]
   print("Rows, columns:", df.shape)
   ```
   → You should see `Rows, columns: (8772, 16)`.
3. ==Step 2: Least-squares slope and intercept== ⭐
   ```python
   # Step 2. Least-squares line for the whole chain: revenue = a + b * ad_spend
   b = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean())**2).sum()
   a = y.mean() - b * x.mean()
   r = x.corr(y)
   print(f"Slope b     : {b:.2f}  (Rs of revenue per extra Rs 1 of ads)")
   print(f"Intercept a : {a:,.0f}")
   print(f"r = {r:.3f},  R^2 = {r**2:.3f}")
   ```
   → You should see `Slope b     : 72.53  (Rs of revenue per extra Rs 1 of ads)`.
4. ==Step 3: Check with np.polyfit== ⭐
   ```python
   # Step 3. Check with NumPy's built-in least-squares fit
   b_np, a_np = np.polyfit(x, y, 1)
   print(f"np.polyfit: slope = {b_np:.2f}, intercept = {a_np:,.0f}")
   ```
   → You should see `np.polyfit: slope = 72.53, intercept = 160,589`.
5. ==Step 4: One line per store==
   ```python
   # Step 4. Fit the same line inside each store
   def fit(g):
       gx, gy = g["ad_spend_inr"], g["revenue_inr"]
       slope = gx.cov(gy) / gx.var()
       return pd.Series({"slope_b": slope, "intercept_a": gy.mean() - slope * gx.mean(),
                         "r": gx.corr(gy), "R2": gx.corr(gy)**2})
   per_store = df.groupby("store_id")[["ad_spend_inr", "revenue_inr"]].apply(fit)
   print(per_store.round(3).to_string())
   print(f"\nMedian within-store slope: {per_store['slope_b'].median():.1f}")
   ```
   → You should see one row per store (slope, intercept, r, R²), then `Median within-store slope: 12.7`.
6. ==Step 5: Subtract each store's average== ⭐
   ```python
   # Step 5. Remove store size: compare each day with its own store's average
   xd = x - df.groupby("store_id")["ad_spend_inr"].transform("mean")
   yd = y - df.groupby("store_id")["revenue_inr"].transform("mean")
   b_within = (xd * yd).sum() / (xd**2).sum()
   print(f"Chain-wide slope   : {b:.1f}")
   print(f"Within-store slope : {b_within:.1f}")
   print(f"Within-store r     : {xd.corr(yd):.2f}")
   ```
   → You should see `Chain-wide slope   : 72.5`.
7. ==Step 6: Predict with the right line== ⭐
   ```python
   # Step 6. Predict S01's revenue on a day with Rs 10,000 of ads: which line?
   s01, p = df[df["store_id"] == "S01"], per_store.loc["S01"]
   print(f"S01 average day : ad Rs {s01['ad_spend_inr'].mean():,.0f}, revenue Rs {s01['revenue_inr'].mean():,.0f}")
   print(f"Chain-wide line : Rs {a + b * 10000:,.0f}")
   print(f"S01's own line  : Rs {p['intercept_a'] + p['slope_b'] * 10000:,.0f}")
   ```
   → You should see `S01 average day : ad Rs 6,091, revenue Rs 1,076,818`.
8. ==Step 7: Plot the chain line and store lines==
   ```python
   # Step 7. Plot the chain-wide line and two stores' own lines
   import matplotlib.pyplot as plt

   fig, ax = plt.subplots(figsize=(7, 4.5))
   ax.scatter(x, y / 1e5, s=3, alpha=0.06, color="grey", label="All stores")
   for sid, colour in [("S01", "tab:blue"), ("S10", "tab:orange")]:
       g, p = df[df["store_id"] == sid], per_store.loc[sid]
       xs = np.linspace(g["ad_spend_inr"].min(), g["ad_spend_inr"].max(), 50)
       ax.scatter(g["ad_spend_inr"], g["revenue_inr"] / 1e5, s=5, alpha=0.4, color=colour)
       ax.plot(xs, (p["intercept_a"] + p["slope_b"] * xs) / 1e5, color=colour, lw=2.5, label=f"{sid} own line")
   xs = np.linspace(0, x.max(), 50)
   ax.plot(xs, (a + b * xs) / 1e5, color="black", lw=2, ls="--", label="Chain-wide line")
   ax.set_xlabel("Ad spend that day (Rs)")
   ax.set_ylabel("Revenue that day (Rs lakh)")
   ax.set_title("One line for the chain vs one line per store")
   ax.legend()
   plt.show()
   ```
   → You should see grey points for all stores, two shallow store lines (blue S01, orange S10) and a steep dashed chain-wide line.

## Verify it worked

- Step 3's `np.polyfit` gives the same slope (72.53) and intercept (160,589) as Step 2.
- Step 5's pooled within-store slope (16.9) is far below the chain slope (72.5).

## Output

### Step 1

```output
Rows, columns: (8772, 16)
```

### Step 2

```output
Slope b     : 72.53  (Rs of revenue per extra Rs 1 of ads)
Intercept a : 160,589
r = 0.608,  R^2 = 0.369
```

### Step 3

```output
np.polyfit: slope = 72.53, intercept = 160,589
```

### Step 4

```output
          slope_b  intercept_a      r     R2
store_id                                    
S01        20.375   952726.084  0.254  0.065
S02        14.063   312514.498  0.214  0.046
S03         9.821   134842.061  0.295  0.087
S04        26.268   796402.988  0.343  0.118
S05        14.400   286411.545  0.251  0.063
S06         8.633   171324.361  0.229  0.052
S07        15.451   502708.597  0.326  0.106
S08         8.890   137898.042  0.274  0.075
S09        11.316   471223.181  0.263  0.069
S10         7.826   125764.218  0.262  0.069
S11        16.988   567350.830  0.335  0.112
S12        11.359   143629.651  0.308  0.095

Median within-store slope: 12.7
```

### Step 5

```output
Chain-wide slope   : 72.5
Within-store slope : 16.9
Within-store r     : 0.29
```

### Step 6

```output
S01 average day : ad Rs 6,091, revenue Rs 1,076,818
Chain-wide line : Rs 885,875
S01's own line  : Rs 1,156,472
```

### Step 7

![Scatter plot of daily ad spend against revenue in rupees lakh. Faint grey points show all stores. Blue S01 points sit high, around 8 to 15 lakh, with a gently rising blue line. Orange S10 points sit near 1 to 2 lakh with an almost flat orange line. A steep dashed black chain-wide line cuts across from about 1.6 lakh to 17.6 lakh, far steeper than either store's own line](../../assets/img/prob-stats/simple-linear-regression-practical-step7.png)

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`KeyError: 'revenue'`**: a column name was mistyped. **Fix:** run `print(df.columns)` and copy the exact name (`revenue_inr`).
- **A nonsense line such as slope 160,589:** `np.polyfit(x, y, 1)` returns `[slope, intercept]` in that order. **Fix:** unpack as `b, a = np.polyfit(x, y, 1)`, and keep x (ad spend) first.
- **`LinAlgError: SVD did not converge in Linear Least Squares`**: a column with missing values (such as `rainfall_mm`) was passed to `np.polyfit`. **Fix:** drop missing rows first, for example `d = df[["rainfall_mm", "footfall"]].dropna()`.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Across the chain each extra ₹1 of ads goes with ₹72.5 of revenue, but within a store only about ₹17, because store size raises both; predict with the store's own line.

## Why it works

Least squares chooses the line $\hat{y} = a + bx$ with the smallest sum of squared errors: $b = \text{Cov}(x, y)/s_x^2$ and $a = \bar{y} - b\bar{x}$, so the line passes through $(\bar{x}, \bar{y})$. The slope is the change in predicted revenue per ₹1 of ads; $R^2 = r^2$ is the share of variation explained (0.37 chain-wide). `np.polyfit(x, y, 1)` fits a degree-1 polynomial (a line) and returns `[slope, intercept]` in that order. Subtracting each store's own average ad spend and revenue removes store size, so Step 5's slope measures the effect of spending more on a given store's day.

## Try it

Remove festival days (`is_festival == 1`) and recompute the pooled within-store slope and r. Does the effect of ads shrink?

Start from: `nf = df[df["is_festival"] == 0]`, then repeat Step 5 on `nf`.

> [!answer]- Answer
> ```python
> nf = df[df["is_festival"] == 0]
> xd = nf["ad_spend_inr"] - nf.groupby("store_id")["ad_spend_inr"].transform("mean")
> yd = nf["revenue_inr"] - nf.groupby("store_id")["revenue_inr"].transform("mean")
> print(f"Within-store slope, festival days removed: {(xd * yd).sum() / (xd**2).sum():.1f}")
> print(f"Within-store r, festival days removed    : {xd.corr(yd):.2f}")
> ```
> ```output
> Within-store slope, festival days removed: 12.3
> Within-store r, festival days removed    : 0.25
> ```
> The slope falls from 16.9 to 12.3. Festivals were a second confounder: stores advertise more before festivals, and festivals raise sales on their own. Controlling several variables at once is the job of multiple regression (Unit 3).

## Viva questions

1. Write the least-squares formulas for the slope and the intercept.
2. Interpret the slope 72.53 and the intercept 160,589 in business terms.
3. What does $R^2 = 0.369$ mean? How is it related to r?
4. Why is the chain-wide slope (72.5) so much larger than the within-store slope (16.9)?
5. The chain line predicts less revenue for S01 at ₹10,000 of ads than S01 earns on an average day. Why?
6. What is extrapolation, and why is it risky?
7. Removing festival days lowered the slope from 16.9 to 12.3. What does this tell you?
8. Does a positive slope prove that advertising causes higher sales? What would?

## Flashcards

Equation of a simple regression line? :: ŷ = a + bx
Least-squares slope formula? :: b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² = Cov(x, y) / Var(x)
Least-squares intercept formula? :: a = ȳ − b x̄
What does the slope b mean? :: The change in predicted y for a one-unit increase in x
Which point does the regression line always pass through? :: (x̄, ȳ)
NumPy function for a straight-line fit? :: np.polyfit(x, y, 1) returns [slope, intercept]
R² in simple regression equals? :: r², the share of variation in y explained by the line
Sahyadri Mart ad-spend slope: chain-wide vs within store? :: About ₹72.5 vs ₹16.9 of revenue per ₹1 of ads

## Sources

- James R. Evans, *Business Analytics*, 3rd ed., Pearson, 2021, Ch. 8: Trendlines and Regression Analysis
- NumPy documentation: [numpy.polyfit](https://numpy.org/doc/stable/reference/generated/numpy.polyfit.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
