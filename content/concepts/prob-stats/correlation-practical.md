---
id: correlation-practical
title: Correlation Analysis of Sales Data
subject: prob-stats
level: foundation
type: practical
practical: 7
syllabus: [UDSVI-006]
unit: 1
prerequisites: [correlation, dispersion-practical]
related: [covariance, exploratory-data-analysis-practical, simple-linear-regression-practical]
time: 60 min
status: draft
sources:
  - "pandas documentation: DataFrame.corr, https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html"
  - "Matplotlib documentation: Axes.scatter, https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.scatter.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To conduct correlation analysis on a business dataset, identify which variables are related, and check whether a strong correlation is caused by a hidden third variable.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [correlation-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/correlation-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/correlation-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[covariance]] Q1–Q2 and [[correlation]] Q1 (Pearson's r and its properties) and Q2 (correlation vs causation).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `correlation-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Correlation Practical (ABA Unit 1, Practical 7)**.
2. ==Step 1: Load the data==
   ```python
   # Step 1. Load the data
   import pandas as pd
   import numpy as np

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   print("Rows, columns:", df.shape)
   ```
   → You should see `Rows, columns: (8772, 16)`.
3. ==Step 2: Pearson's r by its formula== ⭐
   ```python
   # Step 2. Pearson's r by its formula: footfall vs revenue
   x, y = df["footfall"], df["revenue_inr"]
   cov_xy = ((x - x.mean()) * (y - y.mean())).sum() / (len(x) - 1)
   r = cov_xy / (x.std() * y.std())
   print(f"Covariance   : {cov_xy:,.0f}  (visitors x Rs)")
   print(f"r by formula : {r:.4f}")
   print(f"r by pandas  : {x.corr(y):.4f}")
   ```
   > [!explain]
   > This step does the [[correlation]] Q1 calculation, but for all 8,772 store-days at once.
   > - `x, y = df["footfall"], df["revenue_inr"]`: $x$ is the number of visitors and $y$ the revenue in ₹ on each store-day.
   > - `(x - x.mean())` and `(y - y.mean())`: each day's deviation, how far it is above or below the average day.
   > - Multiplying them gives a positive number when a day is busy **and** earns well (they agree), and a negative number when they disagree. `.sum()` adds all these products.
   > - `/ (len(x) - 1)`: `len(x)` is the number of days, $n$; dividing by $n - 1$ gives the sample covariance.
   > - `cov_xy / (x.std() * y.std())`: dividing by the two standard deviations removes the units, so r lands between −1 and +1.
   > - `x.corr(y)` is pandas' own one-line answer. It must match the formula.

   → You should see: covariance `186,656,844` (positive, so busier days earn more; the size means nothing, its unit is visitors × ₹), then `r by formula : 0.9607` and `r by pandas  : 0.9607`. The two r values match, so the formula is right. r = 0.96 means busier days almost always bring more revenue.
4. ==Step 3: Change the unit: r stays the same==
   ```python
   # Step 3. Change the unit of revenue to Rs lakh: covariance changes, r does not
   y_lakh = y / 1e5
   print(f"Covariance (revenue in Rs lakh): {x.cov(y_lakh):,.2f}")
   print(f"r          (revenue in Rs lakh): {x.corr(y_lakh):.4f}")
   ```
   > [!explain]
   > - `y / 1e5`: `1e5` means 100,000 (1 lakh), so this rewrites every revenue figure in ₹ lakh. The data are the same; only the unit changes.
   > - `x.cov(y_lakh)` is pandas' covariance. Every revenue deviation became 100,000 times smaller, so the covariance also becomes 100,000 times smaller.
   > - `x.corr(y_lakh)` gives r again. Correlation divides out the units, so it must not change.

   → You should see: the covariance falls from 186,656,844 to `1,866.57`, while r stays `0.9607`. This is why we judge **strength** with r, never with the size of the covariance ([[covariance]] Q2).
5. ==Step 4: Correlation matrix with df.corr()== ⭐
   ```python
   # Step 4. Correlation matrix of the main business variables
   cols = {"store_area_sqft": "area", "ad_spend_inr": "ad_spend", "discount_pct": "discount",
           "rainfall_mm": "rain", "footfall": "footfall", "transactions": "bills", "revenue_inr": "revenue"}
   print(df[list(cols)].rename(columns=cols).corr().round(2).to_string())
   ```
   → You should see `area      1.00      0.62     -0.01  0.00      0.81   0.79     0.89`.
6. ==Step 5: Scatter plot coloured by group==
   ```python
   # Step 5. Scatter plot: ad spend vs revenue, coloured by store type
   import matplotlib.pyplot as plt

   fig, ax = plt.subplots(figsize=(7, 4.5))
   for t, colour in [("Express", "tab:orange"), ("Supermarket", "tab:blue")]:
       g = df[df["store_type"] == t]
       ax.scatter(g["ad_spend_inr"], g["revenue_inr"] / 1e5, s=4, alpha=0.3, color=colour, label=t)
   ax.set_xlabel("Ad spend that day (Rs)")
   ax.set_ylabel("Revenue that day (Rs lakh)")
   ax.set_title("Ad spend vs revenue, all 12 stores")
   ax.legend(markerscale=4)
   plt.show()
   ```
   → You should see a scatter plot with two separate clouds, orange Express points low and blue Supermarket points high.
7. ==Step 6: Correlation within each group== ⭐
   ```python
   # Step 6. Ad spend vs revenue: whole chain, each store type, each store
   print(f"Whole chain : r = {df['ad_spend_inr'].corr(df['revenue_inr']):.2f}")
   for t, g in df.groupby("store_type"):
       print(f"{t:12}: r = {g['ad_spend_inr'].corr(g['revenue_inr']):.2f}")
   per_store = df.groupby("store_id").apply(
       lambda g: g["ad_spend_inr"].corr(g["revenue_inr"]), include_groups=False)
   print("\nWithin each store:")
   print(per_store.round(2).to_string())
   print(f"Median within-store r: {per_store.median():.2f}")
   ```
   → You should see `Whole chain : r = 0.61`.
8. ==Step 7: Check the hidden third variable== ⭐
   ```python
   # Step 7. The hidden third variable: store size
   stores = df.groupby(["store_id", "store_type"])[["store_area_sqft", "ad_spend_inr", "revenue_inr"]].mean()
   print(stores.round(0).astype(int).to_string())
   print(f"\nAcross the 12 stores: r(area, ad spend) = {stores['store_area_sqft'].corr(stores['ad_spend_inr']):.2f}, "
         f"r(area, revenue) = {stores['store_area_sqft'].corr(stores['revenue_inr']):.2f}")
   ```
   → You should see `S01      Supermarket             9000          6091      1076818`.

## Verify it worked

- Step 2's formula value and pandas both give $r = 0.9607$.
- Step 6 shows ad spend vs revenue: 0.61 chain-wide but 0.21 to 0.34 within each store.

## Output

### Step 1

```output
Rows, columns: (8772, 16)
```

### Step 2

```output
Covariance   : 186,656,844  (visitors x Rs)
r by formula : 0.9607
r by pandas  : 0.9607
```

### Step 3

```output
Covariance (revenue in Rs lakh): 1,866.57
r          (revenue in Rs lakh): 0.9607
```

### Step 4

```output
          area  ad_spend  discount  rain  footfall  bills  revenue
area      1.00      0.62     -0.01  0.00      0.81   0.79     0.89
ad_spend  0.62      1.00      0.02  0.00      0.59   0.57     0.61
discount -0.01      0.02      1.00 -0.01      0.14   0.21     0.09
rain      0.00      0.00     -0.01  1.00     -0.05  -0.05    -0.02
footfall  0.81      0.59      0.14 -0.05      1.00   0.99     0.96
bills     0.79      0.57      0.21 -0.05      0.99   1.00     0.96
revenue   0.89      0.61      0.09 -0.02      0.96   0.96     1.00
```

### Step 5

![Scatter plot of daily ad spend (x-axis, up to about 22,000 rupees) against daily revenue (y-axis, rupees lakh). Orange Express-store points form a dense low cluster below about 5 lakh revenue and 7,000 rupees ad spend; blue Supermarket points form a separate, higher and wider cloud. Within each colour the upward trend is weak](../../assets/img/prob-stats/correlation-practical-step5.png)

### Step 6

```output
Whole chain : r = 0.61
Express     : r = 0.16
Supermarket : r = 0.20

Within each store:
store_id
S01    0.25
S02    0.21
S03    0.29
S04    0.34
S05    0.25
S06    0.23
S07    0.33
S08    0.27
S09    0.26
S10    0.26
S11    0.33
S12    0.31
Median within-store r: 0.27
```

### Step 7

```output
                      store_area_sqft  ad_spend_inr  revenue_inr
store_id store_type                                             
S01      Supermarket             9000          6091      1076818
S02      Express                 2800          2498       347644
S03      Express                 2200          2407       158478
S04      Supermarket             8500          5984       953601
S05      Express                 3000          2372       320562
S06      Express                 2500          2379       191858
S07      Supermarket             7000          6111       597131
S08      Express                 2300          2375       159013
S09      Supermarket             6500          5905       538047
S10      Express                 2200          2352       144172
S11      Supermarket             7500          6133       671530
S12      Express                 2400          2292       169665

Across the 12 stores: r(area, ad spend) = 0.97, r(area, revenue) = 0.97
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`KeyError: 'revenue'`**: a column name was mistyped. **Fix:** run `print(df.columns)` and copy the exact name (`revenue_inr`).
- **`ValueError: could not convert string to float: 'Monday'`**: `df.corr()` was called on the whole table, which includes text columns. **Fix:** pick numeric columns first, as Step 4 does, or use `df.corr(numeric_only=True)`.
- **`DeprecationWarning: DataFrameGroupBy.apply operated on the grouping columns…`** (pandas 2.2): only a warning; the numbers are right. **Fix:** add `include_groups=False` inside `.apply(...)`, as the notebook does.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Footfall is strongly correlated with revenue (r = 0.96); ad spend's chain-wide r = 0.61 is inflated by store size, and within a store it is only about 0.27.

## Why it works

Pearson's $r = \text{Cov}(x, y)/(s_x s_y)$: the covariance divided by both SDs, so the units cancel and r lies between −1 and +1. That is why dividing revenue by 100,000 (₹ lakh) shrinks the covariance by 100,000 but leaves r at 0.9607. `df.corr()` computes r for every pair of number columns; the diagonal is 1, and missing `rainfall_mm` values are skipped pair by pair. `groupby("store_id")` recomputes r inside each store, which holds store size fixed. Store size (floor area) correlates 0.97 with both ad spend and revenue, so it is the confounder.

## Try it

Does the discount relate to the number of bills more strongly in Supermarkets or in Express stores? Compute r between `discount_pct` and `transactions` for each store type, and then for S01 alone.

Start from: `df.groupby("store_type").apply(lambda g: g["discount_pct"].corr(g["transactions"]), include_groups=False)`

> [!answer]- Answer
> ```python
> print(df.groupby("store_type").apply(
>     lambda g: g["discount_pct"].corr(g["transactions"]), include_groups=False).round(2).to_string())
> s01 = df[df["store_id"] == "S01"]
> print("S01:", round(s01["discount_pct"].corr(s01["transactions"]), 2))
> ```
> ```output
> store_type
> Express        0.27
> Supermarket    0.35
> S01: 0.48
> ```
> Chain-wide the r is only 0.21 (Step 4); within store types it rises to 0.27 and 0.35, and within S01 to 0.48. Here store size *hides* the relationship instead of inflating it: discounts are spread evenly across stores, so mixing small and large stores only adds noise to the number of bills.

## Viva questions

1. Write the formula for Karl Pearson's correlation coefficient. Why does it have no units?
2. Why did the covariance change in Step 3 while r did not?
3. Why is the diagonal of a correlation matrix always 1?
4. Rainfall shows r ≈ 0 with footfall. Does that mean rain does not affect footfall? How would you check?
5. Ad spend and revenue have r = 0.61 for the chain but about 0.27 within stores. Explain the difference.
6. What is a confounder? Name the confounder in this practical and give the evidence.
7. Why should you draw a scatter plot before reporting r?
8. What does $r^2 = 0.07$ mean in words?

## Flashcards

pandas: correlation between two columns? :: df["a"].corr(df["b"])
pandas: correlation matrix? :: df[cols].corr()
pandas: covariance between two columns? :: df["a"].cov(df["b"])
How do you compute r within each group? :: df.groupby("group").apply(lambda g: g["a"].corr(g["b"]))
What does a scatter plot with separate clusters suggest? :: A group variable may be driving (confounding) the correlation
Ad spend vs revenue at Sahyadri Mart: chain vs within store? :: r ≈ 0.61 chain-wide, ≈ 0.27 within each store

## Sources

- pandas documentation: [DataFrame.corr](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html)
- Matplotlib documentation: [Axes.scatter](https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.scatter.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
