---
id: dispersion-practical
title: Variance and Standard Deviation of Sales Data
subject: prob-stats
level: foundation
type: practical
practical: 4
syllabus: [UDSVI-006]
unit: 1
prerequisites: [dispersion, central-tendency-practical]
related: [exploratory-data-analysis-practical, histogram-practical]
time: 45 min
status: draft
sources:
  - "pandas documentation: Series.var, Series.std, DataFrame.groupby, https://pandas.pydata.org/docs/reference/series.html"
  - "NumPy documentation: numpy.std (ddof parameter), https://numpy.org/doc/stable/reference/generated/numpy.std.html"
  - "Jupyter Notebook documentation, https://jupyter-notebook.readthedocs.io/"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To calculate the range, variance, standard deviation and coefficient of variation of a business dataset, by hand and in Python, and to compare the variability of stores using the coefficient of variation.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. pandas and NumPy come with it.
- **Files:** save both into one folder:
  - the dataset [sahyadri-mart-sales.csv](../../assets/data/sahyadri-mart-sales.csv): Sahyadri Mart daily sales (synthetic), one row per store per day; its [data card](../../assets/data/sahyadri-mart-sales.md) lists the columns;
  - the notebook [dispersion-practical.ipynb](../../assets/notebooks/prob-stats/dispersion-practical.ipynb).
- **Revise:** [[dispersion]] Q2 (variance and SD, why n − 1) and Q3 (coefficient of variation).
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/dispersion-practical.ipynb) (optional) runs it on a phone; follow the note at the top of the notebook to load the CSV from the web.

## Steps

1. Open Jupyter in your practical folder: Anaconda Navigator → Jupyter Notebook (or type `jupyter notebook` in Anaconda Prompt), go to the folder and open `dispersion-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see: `sahyadri-mart-sales.csv` and the notebook in Jupyter's file list.
2. Load the data and pick one store, S05 (the Pune Express store).
   ```python
   # Step 2. Load the data and pick one store: S05, the Pune Express store
   import pandas as pd
   import numpy as np

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
   # No CSV file (Colab or phone)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   s05 = df[df["store_id"] == "S05"]
   print("Rows, columns:", df.shape, "| days for S05:", len(s05))
   ```
   > [!explain]
   > `import pandas as pd` and `import numpy as np` load the two libraries under their short names.
   > `pd.read_csv("sahyadri-mart-sales.csv", ...)` reads the file from the notebook's own folder; `parse_dates=["date"]` turns the date text into real dates.
   > `df[df["store_id"] == "S05"]` keeps only S05's rows. `df.shape` gives (rows, columns).

   → You should see: `Rows, columns: (8772, 16) | days for S05: 731`: 12 stores × 731 days, 16 columns.
3. Work out the variance and SD by hand for S05's first 7 days ⭐
   ```python
   # Step 3. Variance and standard deviation by hand: S05 footfall, first 7 days
   week = s05["footfall"].head(7).to_numpy()
   mean = week.mean()
   dev = week - mean
   print(pd.DataFrame({"x": week, "x - mean": dev.round(2), "(x - mean)^2": (dev**2).round(2)}).to_string(index=False))
   n, ss = len(week), (dev**2).sum()
   print(f"\nn = {n}, mean = {mean:.2f}, sum of squared deviations = {ss:.2f}")
   print(f"Sample variance     s^2 = SS/(n-1) = {ss/(n-1):.2f}  ->  s     = {np.sqrt(ss/(n-1)):.2f}")
   print(f"Population variance     = SS/n     = {ss/n:.2f}  ->  sigma = {np.sqrt(ss/n):.2f}")
   ```
   > [!explain]
   > `.head(7)` takes the first 7 days; `.to_numpy()` turns them into a plain array of numbers.
   > `dev = week - mean` is each day's deviation; `dev**2` squares it; `.sum()` adds the squares (SS).
   > SS ÷ (n − 1) = 266,629.43 ÷ 6 is the **sample** variance; SS ÷ n is the population variance. `np.sqrt` takes the square root.
   > `.round(2)` shows 2 decimals; `to_string(index=False)` prints the table without row numbers.

   → You should see: a 7-row table, then `Sample variance     s^2 = SS/(n-1) = 44438.24  ->  s     = 210.80`. The 1,569-visitor day alone gives 210,943 of the 266,629 (79%).
4. Get the same values with pandas and NumPy, and watch the divisor ⭐
   ```python
   # Step 4. The same with pandas and NumPy: watch the default divisor
   w = s05["footfall"].head(7)
   print("pandas w.var(), w.std()  :", round(w.var(), 2), round(w.std(), 2), "  (divides by n-1)")
   print("NumPy  np.var(), np.std():", round(np.var(week), 2), round(np.std(week), 2), "  (divides by n)")
   print("NumPy  np.std(ddof=1)    :", round(np.std(week, ddof=1), 2))
   ```
   > [!explain]
   > pandas `.var()` and `.std()` divide by $n - 1$ (sample) by default.
   > NumPy `np.var()` and `np.std()` divide by $n$ (population), so they give 195.17, not 210.80.
   > `ddof=1` (delta degrees of freedom) makes NumPy divide by $n - 1$: the divisor is $n$ − `ddof`.

   → You should see: pandas `210.8`, NumPy `195.17`, and NumPy with `ddof=1` back to `210.8`.
5. Find all the measures for S05's daily footfall over two years.
   ```python
   # Step 5. All the measures for S05's daily footfall over two years
   f = s05["footfall"]
   print(f"Mean           : {f.mean():.1f}")
   print(f"Range          : {f.max()} - {f.min()} = {f.max() - f.min()}")
   print(f"Variance (s^2) : {f.var():.1f}")
   print(f"Std dev (s)    : {f.std():.1f}")
   print(f"CV             : {f.std() / f.mean() * 100:.1f}%")
   ```
   > [!explain]
   > `.max()` and `.min()` give the range; `.var()` and `.std()` the sample variance and SD.
   > CV = `.std() / .mean() * 100`. In `f"{x:.1f}"`, `:.1f` prints 1 decimal place.

   → You should see: range `1765`, SD `248.2` visitors and CV `19.7%`.
6. Compare the two store types with the SD and the CV ⭐
   ```python
   # Step 6. Which kind of store has steadier daily revenue? Compare SD and CV
   g = df.groupby("store_type")["revenue_inr"].agg(["mean", "std"])
   g["cv_pct"] = g["std"] / g["mean"] * 100
   print(g.round(1).to_string())
   ```
   > [!explain]
   > `groupby("store_type")` splits the rows into Express and Supermarket; `.agg(["mean", "std"])` gives both values for each group.
   > `g["cv_pct"] = ...` adds a new column, the CV in %.

   → You should see: Supermarket SD `282443.8` is three times Express `94144.6`, but its CV is lower: `36.8` against `44.2`.
7. Rank all 12 stores by the CV of daily footfall ⭐
   ```python
   # Step 7. Rank all 12 stores by the CV of daily footfall
   s = df.groupby(["store_id", "city"])["footfall"].agg(["mean", "std"])
   s["cv_pct"] = s["std"] / s["mean"] * 100
   print(s.round(1).sort_values("cv_pct").to_string())
   ```
   > [!explain]
   > Grouping by both `store_id` and `city` keeps the city name beside each store.
   > `sort_values("cv_pct")` lists the steadiest store first.

   → You should see: SDs from `139.8` to `451.8`, yet every CV between `19.7` and `22.0`: all 12 stores are about equally steady for their size.
8. Drop S01's single busiest day and see which measure changes.
   ```python
   # Step 8. Why the range is fragile: drop S01's single busiest day
   r = df.loc[df["store_id"] == "S01", "revenue_inr"]
   r2 = r.drop(r.idxmax())
   print(f"All 731 days : range Rs {r.max() - r.min():,} | SD Rs {r.std():,.0f}")
   print(f"Without 1 day: range Rs {r2.max() - r2.min():,} | SD Rs {r2.std():,.0f}")
   ```
   > [!explain]
   > `.loc[condition, "revenue_inr"]` picks S01's revenue column.
   > `r.idxmax()` finds the row label of the busiest day; `.drop(...)` removes it.
   > In `{x:,}` the comma prints thousands separators.

   → You should see: the range falls from ₹24.1 lakh to ₹16.2 lakh (33%), but the SD only from ₹2.51 to ₹2.40 lakh (4%).
9. Check it worked: the hand value in Step 3 ($s = 210.80$) equals pandas `w.std()` in Step 4, and every store's CV in Step 7 lies between 19.7% and 22.0%.

## Output

### Step 2

```output
Rows, columns: (8772, 16) | days for S05: 731
```

### Step 3

```output
   x  x - mean  (x - mean)^2
1036    -73.71       5433.80
 943   -166.71      27793.65
 974   -135.71      18418.37
1088    -21.71        471.51
1108     -1.71          2.94
1569    459.29     210943.37
1050    -59.71       3565.80

n = 7, mean = 1109.71, sum of squared deviations = 266629.43
Sample variance     s^2 = SS/(n-1) = 44438.24  ->  s     = 210.80
Population variance     = SS/n     = 38089.92  ->  sigma = 195.17
```

### Step 4

```output
pandas w.var(), w.std()  : 44438.24 210.8   (divides by n-1)
NumPy  np.var(), np.std(): 38089.92 195.17   (divides by n)
NumPy  np.std(ddof=1)    : 210.8
```

### Step 5

```output
Mean           : 1257.3
Range          : 2486 - 721 = 1765
Variance (s^2) : 61607.7
Std dev (s)    : 248.2
CV             : 19.7%
```

### Step 6

```output
                 mean       std  cv_pct
store_type                             
Express      213056.1   94144.6    44.2
Supermarket  767425.5  282443.8    36.8
```

### Step 7

```output
                                      mean    std  cv_pct
store_id city                                            
S06      Kolhapur                    829.7  163.8    19.7
S05      Pune                       1257.3  248.2    19.7
S09      Chhatrapati Sambhajinagar  1407.8  279.1    19.8
S10      Nanded                      699.3  139.8    20.0
S08      Jalgaon                     749.9  151.9    20.3
S02      Thane                      1322.4  269.2    20.4
S01      Mumbai                     2208.6  451.8    20.5
S04      Pune                       2068.4  424.1    20.5
S12      Amravati                    773.2  161.8    20.9
S11      Nagpur                     1628.0  341.4    21.0
S07      Nashik                     1490.6  314.2    21.1
S03      Ratnagiri                   703.0  154.7    22.0
```

### Step 8

```output
All 731 days : range Rs 2,413,570 | SD Rs 250,614
Without 1 day: range Rs 1,623,260 | SD Rs 240,391
```
## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'` | The CSV is not in the notebook's folder, or the browser renamed it (`sahyadri-mart-sales (1).csv`, `.csv.txt`) | Move it next to the notebook and rename it exactly; `import os; os.listdir()` shows the files Python sees |
| The same `FileNotFoundError` in Colab | Colab has no copy of the CSV | Use the commented web line in Step 2 instead of the first `df = ...` line |
| `NameError: name 's05' is not defined` | A later cell was run before Step 2, or the kernel restarted | Kernel → Restart & Run All |
| `KeyError: 'revenue'` | Column names must match exactly | Type `revenue_inr`; `df.columns` lists every name |
| Your SD is 195.17, not 210.80 | `np.std()` divides by $n$; pandas `.std()` by $n - 1$ | Use `np.std(x, ddof=1)` for a sample SD |
