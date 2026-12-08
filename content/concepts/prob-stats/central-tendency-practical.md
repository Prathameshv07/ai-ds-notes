---
id: central-tendency-practical
title: Mean, Median and Mode of Sales Data
subject: prob-stats
level: foundation
type: practical
practical: 3
syllabus: [UDSVI-006]
unit: 1
prerequisites: [central-tendency]
related: [exploratory-data-analysis-practical, dispersion-practical]
time: 45 min
status: reviewed
sources:
  - "pandas documentation: Series.mean, Series.median, Series.mode, https://pandas.pydata.org/docs/reference/series.html"
  - "NumPy documentation: numpy.average, https://numpy.org/doc/stable/reference/generated/numpy.average.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To calculate descriptive statistics, the mean, median and mode, for a business dataset, and to decide which of them describes a typical value best.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [central-tendency-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/central-tendency-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/central-tendency-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[central-tendency]] Q2 (mean), Q4 (median), Q5 (mode) and Q3 (weighted mean).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `central-tendency-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Central Tendency Practical (ABA Unit 1, Practical 3)**.
2. ==Step 1: Load the CSV with pd.read_csv== ⭐
   ```python
   # Step 1. Load the data
   import pandas as pd
   import numpy as np

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   print("Rows, columns:", df.shape)
   print(df[["date", "store_id", "store_type", "footfall", "revenue_inr"]].head(3).to_string(index=False))
   ```
   → You should see `Rows, columns: (8772, 16)`.
3. ==Step 2: Mean and median of revenue== ⭐
   ```python
   # Step 2. Mean and median of daily revenue for the whole chain
   rev = df["revenue_inr"]
   print(f"Mean revenue   : Rs {rev.mean():,.0f}")
   print(f"Median revenue : Rs {rev.median():,.0f}")
   print(f"Mean - median  : Rs {rev.mean() - rev.median():,.0f}")
   ```
   → You should see `Mean revenue   : Rs 444,043`.
4. ==Step 3: Mode of discrete and categorical columns==
   ```python
   # Step 3. Mode: useful for discrete and categorical columns, not for revenue
   print("Revenue: distinct values =", rev.nunique(), "out of", len(rev), "rows")
   print("Most repeated revenue value appears", rev.value_counts().iloc[0], "times")
   print("\nMode of discount_pct:", df["discount_pct"].mode().tolist())
   print(df["discount_pct"].value_counts().sort_index().to_string())
   top = df.nlargest(500, "footfall")                 # the 500 busiest store-days
   print("\nMost common weekday among the 500 busiest days:", top["day_of_week"].mode().tolist())
   ```
   → You should see `Revenue: distinct values = 8136 out of 8772 rows`.
5. ==Step 4: Mean and median by group with groupby== ⭐
   ```python
   # Step 4. Mean and median by store type
   print(df.groupby("store_type")["revenue_inr"].agg(["mean", "median"]).round(0).to_string())
   ```
   → You should see `Express      213056.0  178450.0`.
6. ==Step 5: Drop extreme days and compare==
   ```python
   # Step 5. Extreme days move the mean much more than the median (Mumbai supermarket, S01)
   s01 = df[df["store_id"] == "S01"]
   normal = s01[s01["is_festival"] == 0]
   for name, d in [("All days", s01), ("Without festival days", normal)]:
       r = d["revenue_inr"]
       print(f"{name:22}: mean Rs {r.mean():,.0f} | median Rs {r.median():,.0f}")
   ```
   → You should see `All days              : mean Rs 1,076,818 | median Rs 1,041,020`.
7. ==Step 6: Weighted mean with np.average== ⭐
   ```python
   # Step 6. Weighted mean: the chain's true average bill value
   daily_bill = df["revenue_inr"] / df["transactions"]   # average bill on each store-day
   print(f"Simple mean of daily average bills : Rs {daily_bill.mean():.2f}")
   print(f"Weighted by number of bills        : Rs {np.average(daily_bill, weights=df['transactions']):.2f}")
   print(f"Check: total revenue / total bills : Rs {df['revenue_inr'].sum() / df['transactions'].sum():.2f}")
   ```
   → You should see `Simple mean of daily average bills : Rs 490.94`.
8. ==Step 7: One summary table per store==
   ```python
   # Step 7. Summary for the manager: typical daily footfall of each store
   summary = df.groupby(["store_id", "city", "store_type"])["footfall"].agg(["mean", "median"]).round(0)
   print(summary.sort_values("median", ascending=False).to_string())
   ```
   → You should see `S01      Mumbai                    Supermarket  2209.0  2135.0`.

## Verify it worked

- Step 1 prints `(8772, 16)`: all 8,772 rows and 16 columns were read.
- Step 6's weighted mean equals total revenue ÷ total bills (₹551.43).

## Output

### Step 1

```output
Rows, columns: (8772, 16)
      date store_id  store_type  footfall  revenue_inr
2024-01-01      S01 Supermarket      1615       763590
2024-01-02      S01 Supermarket      1601       807240
2024-01-03      S01 Supermarket      1669       846930
```

### Step 2

```output
Mean revenue   : Rs 444,043
Median revenue : Rs 325,920
Mean - median  : Rs 118,123
```

### Step 3

```output
Revenue: distinct values = 8136 out of 8772 rows
Most repeated revenue value appears 5 times

Mode of discount_pct: [0]
discount_pct
0     4564
5     1733
10    1582
15     893

Most common weekday among the 500 busiest days: ['Sunday']
```

### Step 4

```output
                 mean    median
store_type                     
Express      213056.0  178450.0
Supermarket  767425.0  708690.0
```

### Step 5

```output
All days              : mean Rs 1,076,818 | median Rs 1,041,020
Without festival days : mean Rs 1,050,982 | median Rs 1,027,820
```

### Step 6

```output
Simple mean of daily average bills : Rs 490.94
Weighted by number of bills        : Rs 551.43
Check: total revenue / total bills : Rs 551.43
```

### Step 7

```output
                                                  mean  median
store_id city                      store_type                 
S01      Mumbai                    Supermarket  2209.0  2135.0
S04      Pune                      Supermarket  2068.0  2001.0
S11      Nagpur                    Supermarket  1628.0  1581.0
S07      Nashik                    Supermarket  1491.0  1438.0
S09      Chhatrapati Sambhajinagar Supermarket  1408.0  1363.0
S02      Thane                     Express      1322.0  1286.0
S05      Pune                      Express      1257.0  1227.0
S06      Kolhapur                  Express       830.0   808.0
S12      Amravati                  Express       773.0   756.0
S08      Jalgaon                   Express       750.0   724.0
S10      Nanded                    Express       699.0   681.0
S03      Ratnagiri                 Express       703.0   674.0
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`KeyError: 'revenue'`**: a column name was mistyped. **Fix:** run `print(df.columns)` and copy the exact name (`revenue_inr`).
- **`TypeError: Could not convert ['MondayTuesday…'] to numeric`** (pandas 3: `Cannot perform reduction 'mean' with string dtype`): `df.mean()` was called on the whole table, which includes text columns. **Fix:** choose a column, `df["revenue_inr"].mean()`, or use `df.mean(numeric_only=True)`.
- **`.mode()` prints `0    15` instead of just `15`:** it returns a Series, because a column can have several modes. **Fix:** use `.mode().tolist()`, or `.mode()[0]` for the first mode.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Revenue is right-skewed (mean ₹4.44 lakh > median ₹3.26 lakh), so the median describes a typical store-day better; the chain's true average bill is the weighted mean, ₹551.43.

## Why it works

`pd.read_csv` reads the file into a table `df`; `parse_dates=["date"]` stores the date column as dates, not text. `.mean()` adds all values and divides by the count, so a few huge Supermarket and festival days pull it up; `.median()` takes the middle value and ignores how extreme the ends are. `.mode()` returns the most frequent value(s) as a list, which is useful only for columns with few distinct values (`discount_pct`, `day_of_week`). `groupby("store_type")` repeats a calculation for each group. `np.average(x, weights=w)` gives each day a weight equal to its number of bills, which is why it matches total revenue ÷ total bills.

## Try it

On festival days (`is_festival == 1`), what is the mode of `discount_pct`? How many festival store-days had each discount?

Start from: `fest = df[df["is_festival"] == 1]`

> [!answer]- Answer
> ```python
> fest = df[df["is_festival"] == 1]
> print("Mode of discount on festival days:", fest["discount_pct"].mode().tolist())
> print(fest["discount_pct"].value_counts().sort_index().to_string())
> ```
> ```output
> Mode of discount on festival days: [10]
> discount_pct
> 10    352
> 15     32
> ```
> The mode is **10%** (352 of 384 festival store-days). No festival day had a 0% or 5% discount, matching the data card: discounts are at least 10% on festival days.

## Viva questions

1. Define mean, median and mode. Which one is used for categorical data?
2. The chain's mean revenue is ₹4.44 lakh and median ₹3.26 lakh. What does this tell you?
3. Why is the mode of `revenue_inr` not useful, while the mode of `discount_pct` is?
4. Why does `.mode()` in pandas return a list instead of a single number?
5. Why is the average bill ₹551 and not ₹491? Which is correct, and why?
6. What does `np.average(x, weights=w)` calculate? Write its formula.
7. Removing festival days changed S01's mean more than its median. Explain why.
8. When would you report the mean even though the median is more "typical"?

## Flashcards

pandas method for the mean of a column? :: df["col"].mean()
pandas method for the median of a column? :: df["col"].median()
pandas method for the mode of a column? :: df["col"].mode() (returns a Series, since there can be several modes)
NumPy function for a weighted mean? :: np.average(x, weights=w)
How do you compare the mean and median across groups? :: df.groupby("group")["col"].agg(["mean", "median"])
Average bill of a chain = ? :: Total revenue ÷ total bills (a weighted mean of daily average bills)

## Sources

- pandas documentation: [Series API reference (mean, median, mode)](https://pandas.pydata.org/docs/reference/series.html)
- NumPy documentation: [numpy.average](https://numpy.org/doc/stable/reference/generated/numpy.average.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
