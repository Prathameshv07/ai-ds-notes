---
id: box-plot-practical
title: Box Plots and Outliers in Sales Data
subject: data-viz
level: foundation
type: practical
practical: 6
syllabus: [UDSVI-006]
unit: 1
prerequisites: [distribution-plots, histogram-practical]
related: [quartiles-and-percentiles, dispersion-practical, exploratory-data-analysis-practical]
time: 45 min
status: draft
sources:
  - "Matplotlib documentation: matplotlib.pyplot.boxplot (whis parameter), https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.boxplot.html"
  - "pandas documentation: Series.quantile, https://pandas.pydata.org/docs/reference/api/pandas.Series.quantile.html"
  - "Jupyter Notebook documentation, https://jupyter-notebook.readthedocs.io/"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To create box plots of business variables in Python, compute the five-number summary and 1.5 × IQR outlier fences behind them, and compare groups with side-by-side box plots.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. pandas and Matplotlib come with it.
- **Files:** save both into one folder:
  - the dataset [sahyadri-mart-sales.csv](https://prathameshv07.github.io/ai-ds-notes/content/assets/data/sahyadri-mart-sales.csv) (the same file as the histogram practical);
  - the notebook [box-plot-practical.ipynb](https://prathameshv07.github.io/ai-ds-notes/content/assets/notebooks/data-viz/box-plot-practical.ipynb).
  - If a link opens as text instead of downloading, go back and use **Save link as** (long-press on a phone).
- **Revise:** [[distribution-plots]] Q6 and Q7 (parts of a box plot, the 1.5 × IQR rule) and [[quartiles-and-percentiles]] (Q1, Q3, IQR).
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-viz/box-plot-practical.ipynb) (optional) runs it on a phone; follow the note at the top of the notebook to load the CSV from the web.

## Diagram

```flow
calculator: Q1, median, Q3 -> ruler: IQR and fences -> box: Box plot -> list-filter: List the outliers -> columns-3: Compare groups
```

## Steps

1. ==Open Jupyter in the practical folder==: Anaconda Navigator → Jupyter Notebook (or type `jupyter notebook` in Anaconda Prompt), go to the folder, and open `box-plot-practical.ipynb` or a new notebook there.
   → You should see: `sahyadri-mart-sales.csv` and the notebook in Jupyter's file list.
2. Load the data, pick S05 and set the box style.
   ```python
   # Step 2. Load the data, pick S05 (the Pune Express store) and set a clean chart style
   import pandas as pd
   import matplotlib.pyplot as plt

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
   # No CSV file (Colab or phone)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])
   s05 = df[df["store_id"] == "S05"]
   f = s05["footfall"]
   plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False})
   BOX = dict(patch_artist=True, boxprops=dict(facecolor="#cfe2f8", edgecolor="#257de0"),
              medianprops=dict(color="#f47230", linewidth=2),
              flierprops=dict(marker="o", markersize=5, markerfacecolor="#257de0", markeredgecolor="white"))
   print("Days for S05:", len(f))
   ```
   → You should see: `Days for S05: 731`
3. ==Compute the five-number summary and fences== ⭐
   ```python
   # Step 3. The numbers behind the box: five-number summary, IQR and fences
   q1, median, q3 = f.quantile([0.25, 0.50, 0.75])
   iqr = q3 - q1
   low_fence, high_fence = q1 - 1.5 * iqr, q3 + 1.5 * iqr
   inside = f[(f >= low_fence) & (f <= high_fence)]
   print(f"Minimum      : {f.min()}")
   print(f"Q1           : {q1:.0f}")
   print(f"Median (Q2)  : {median:.0f}")
   print(f"Q3           : {q3:.0f}")
   print(f"Maximum      : {f.max()}")
   print(f"IQR = Q3 - Q1: {iqr:.0f}")
   print(f"Fences       : {low_fence:.0f} to {high_fence:.0f}")
   print(f"Whiskers end : {inside.min()} and {inside.max()}  (furthest days inside the fences)")
   print(f"Outliers     : {(f < low_fence).sum()} low, {(f > high_fence).sum()} high")
   ```
   → You should see: Q1 1077, median 1227, Q3 1393, IQR 316, fences 603 to 1867, and 15 high outliers.
4. ==Draw the box plot== with `plt.boxplot` ⭐
   ```python
   # Step 4. Draw the box plot of S05's daily footfall
   plt.figure(figsize=(4, 5))
   plt.boxplot(f, widths=0.5, **BOX)
   plt.xticks([1], ["S05 Pune Express"])
   plt.ylabel("Footfall (visitors per day)")
   plt.title("Daily footfall, 2024-25")
   plt.show()
   ```
   → You should see: a box from 1,077 to 1,393, whiskers to 721 and 1,849, and 15 dots above.
5. ==List the outlier days== with a filter ⭐
   ```python
   # Step 5. Who are the outliers? List the high-outlier days
   out = s05[f > high_fence]
   print(out[["date", "day_of_week", "is_festival", "discount_pct", "footfall"]]
         .sort_values("footfall", ascending=False).to_string(index=False))
   print("\nFestival days:", out["is_festival"].sum(), "| Saturdays or Sundays:",
         out["day_of_week"].isin(["Saturday", "Sunday"]).sum(), "| of", len(out))
   ```
   → You should see: 15 days, 10 of them festival days and 11 on a Saturday or Sunday.
6. ==Compare the days of the week side by side== ⭐
   ```python
   # Step 6. Side-by-side box plots: S05 footfall by day of the week
   days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
   groups = [s05.loc[s05["day_of_week"] == d, "footfall"] for d in days]
   plt.figure(figsize=(8, 4))
   plt.boxplot(groups, **BOX)
   plt.xticks(range(1, 8), [d[:3] for d in days])
   plt.ylabel("Footfall (visitors per day)")
   plt.title("S05 Pune Express: footfall by day of the week")
   plt.show()
   print(s05.groupby("day_of_week")["footfall"].median().reindex(days).rename("median").to_string())
   ```
   → You should see: medians near 1,090–1,160 from Monday to Thursday, rising to 1,491 on Sunday.
7. ==Compare all 12 stores, sorted by median==
   ```python
   # Step 7. Compare all 12 stores, sorted by median footfall
   order = df.groupby("store_id")["footfall"].median().sort_values().index
   groups = [df.loc[df["store_id"] == s, "footfall"] for s in order]
   plt.figure(figsize=(10, 4.5))
   plt.boxplot(groups, **BOX)
   plt.xticks(range(1, 13), order)
   plt.ylabel("Footfall (visitors per day)")
   plt.title("Daily footfall by store, sorted by median")
   plt.show()
   ```
   → You should see: small Express stores on the left, S04 and S01 on the right; bigger stores have taller boxes.
8. ==Check a histogram of the same data==
   ```python
   # Step 8. What a box plot cannot show: two humps in the average bill of all stores
   bill = df["revenue_inr"] / df["transactions"]                 # rupees per bill
   fig, axes = plt.subplots(1, 2, figsize=(10, 3.8), gridspec_kw={"width_ratios": [1, 2.5]})
   axes[0].boxplot(bill, widths=0.5, **BOX)
   axes[0].set_xticks([1], ["All stores"])
   axes[0].set_ylabel("Average bill (Rs per bill)")
   axes[0].set_title("Box plot")
   axes[1].hist(bill, bins=50, color="#257de0", edgecolor="white", linewidth=0.5)
   axes[1].set_xlabel("Average bill (Rs per bill)")
   axes[1].set_ylabel("Number of store-days")
   axes[1].set_title("Histogram of the same data")
   plt.tight_layout()
   plt.show()
   ```
   → You should see: one plain box, but a histogram with two humps.

## Verify it worked

- The box in Step 4 runs exactly from the Q1 to the Q3 printed in Step 3 (1,077 to 1,393), with the median line at 1,227.
- Step 5 lists exactly **15** days, all above the upper fence of 1,867, matching the 15 dots in Step 4.

## Output

### Step 3

```output
Minimum      : 721
Q1           : 1077
Median (Q2)  : 1227
Q3           : 1393
Maximum      : 2486
IQR = Q3 - Q1: 316
Fences       : 603 to 1867
Whiskers end : 721 and 1849  (furthest days inside the fences)
Outliers     : 0 low, 15 high
```

### Step 4

![Box plot of S05's daily footfall: the box runs from 1,077 to 1,393 with the median line at 1,227, whiskers reach 721 and 1,849, and 15 outlier dots lie above, from about 1,880 to 2,486](../../assets/img/data-viz/box-plot-practical-step4.png)

### Step 5

```output
      date day_of_week  is_festival  discount_pct  footfall
2025-10-21     Tuesday            1            10      2486
2025-10-19      Sunday            1            10      2290
2024-09-07    Saturday            1            10      2259
2024-10-31    Thursday            1            10      2230
2025-03-30      Sunday            1            10      2132
2025-12-21      Sunday            0            15      2077
2024-11-01      Friday            1            10      2064
2025-12-28      Sunday            0            10      1983
2025-10-18    Saturday            1            10      1971
2024-12-22      Sunday            0            10      1961
2024-12-08      Sunday            0             5      1889
2025-10-11    Saturday            0             5      1884
2025-10-20      Monday            1            10      1881
2024-10-12    Saturday            1            10      1880
2024-04-07      Sunday            1            10      1879

Festival days: 10 | Saturdays or Sundays: 11 | of 15
```

### Step 6

![Seven box plots of S05's footfall, Monday to Sunday. Medians are about 1,090 to 1,160 from Monday to Thursday, then rise to about 1,270 on Friday, 1,370 on Saturday and 1,490 on Sunday. Most days have a few high outliers](../../assets/img/data-viz/box-plot-practical-step6.png)

```output
day_of_week
Monday       1125.0
Tuesday      1086.0
Wednesday    1132.0
Thursday     1155.5
Friday       1274.5
Saturday     1373.5
Sunday       1491.0
```

### Step 7

![Twelve box plots of daily footfall, one per store, sorted by median from S03 Ratnagiri (about 670) to S01 Mumbai (about 2,140). The five Express stores on the left have short boxes; the boxes grow taller for bigger stores, and every store has high outliers](../../assets/img/data-viz/box-plot-practical-step7.png)

### Step 8

![Left: one box plot of the average bill of all stores, a single box from about Rs 350 to Rs 640 with the median near Rs 408 and no outliers. Right: a histogram of the same data showing two separate humps around Rs 350 and Rs 650 with a gap near Rs 500](../../assets/img/data-viz/box-plot-practical-step8.png)

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'` | The CSV is not in the notebook's folder, or the browser renamed it (`sahyadri-mart-sales (1).csv`, `.csv.txt`) | Move it next to the notebook and rename it exactly; `import os; os.listdir()` shows the files Python sees |
| The same `FileNotFoundError` in Colab | Colab has no copy of the CSV | Use the commented web line in Step 2 instead of the first `df = ...` line |
| `NameError: name 'high_fence' is not defined` | Step 5 was run before Step 3 | Kernel → Restart & Run All |
| `ValueError: The number of FixedLocator locations (7), usually from a call to set_ticks, does not match the number of labels (2).` | `plt.xticks` got 7 positions but fewer labels | Give one label per box: `[d[:3] for d in days]` |
| A day has an empty slot and no box | A day name was misspelt (`"Mon"`), so its group is empty | Use the full names as in the data: `"Monday"`, … |

## Journal

Write in your journal:
- **Aim** and **Requirements:** Jupyter Notebook (Anaconda), pandas, Matplotlib, `sahyadri-mart-sales.csv`.
- **Main steps:** the highlighted phrase of each step, with the code of the ⭐ steps.
- **Output:** the five-number summary (Step 3), the box plot (Step 4), the outlier list (Step 5) and the weekday box plots (Step 6).
- **Conclusion:** S05's footfall has Q1 1,077, median 1,227 and Q3 1,393; its 15 outliers are real festival and weekend days, and Sunday is the busiest day.

## Why it works

- `f.quantile([0.25, 0.50, 0.75])` gives Q1, the median and Q3 by the same method `plt.boxplot` uses, so the numbers match the chart. The hand method in [[quartiles-and-percentiles]] may differ by a visitor or two.
- The fences are Q1 − 1.5 × IQR and Q3 + 1.5 × IQR; `plt.boxplot` uses the same rule (its `whis=1.5`) and ends each whisker at the last day inside.
- `**BOX` passes Step 2's style settings; `patch_artist=True` allows a filled box.
- A list of groups gives one box per group, at positions 1, 2, 3, …, so `plt.xticks(range(1, 8), …)` labels the seven boxes.
- `.sort_values().index` orders stores from lowest to highest median.

## Try it

Draw side-by-side box plots of S05's footfall for each discount level (0, 5, 10 and 15%). Does a bigger discount always bring more visitors?

Start from: `levels = [0, 5, 10, 15]` and `groups = [s05.loc[s05["discount_pct"] == d, "footfall"] for d in levels]`

> [!answer]- Answer
> ```python
> levels = [0, 5, 10, 15]
> groups = [s05.loc[s05["discount_pct"] == d, "footfall"] for d in levels]
> plt.boxplot(groups, **BOX)
> plt.xticks(range(1, 5), [f"{d}%" for d in levels])
> plt.xlabel("Discount")
> plt.ylabel("Footfall")
> plt.show()
> print(s05.groupby("discount_pct")["footfall"].agg(["count", "median"]).to_string())
> ```
> ```output
>               count  median
> discount_pct               
> 0               389  1152.0
> 5               148  1285.0
> 10              132  1369.0
> 15               62  1325.0
> ```
> Median footfall rises from 0% to 10%, but **not** from 10% to 15%. Be careful before concluding that discounts cause the rise: festival days always carry a discount of 10% or more, so the 10% box includes the busiest festival days. A chart shows the pattern; separating the causes needs more analysis (regression, Unit 3).

## Viva questions

1. What five numbers does a box plot show? Where is each one drawn?
2. Define IQR. Why is it not affected by outliers?
3. Write the formulas for the lower and upper fences. Where exactly do the whiskers end?
4. Step 5 found 15 outliers. Should they be removed before analysis? Justify.
5. How can you tell from a box plot that the data is right-skewed?
6. Why are side-by-side box plots better than separate histograms for comparing 12 stores?
7. What feature of a distribution can a box plot not show? How did Step 8 prove it?
8. Which `plt.boxplot` parameter changes the 1.5 in the whisker rule?

## Sources

- Matplotlib documentation: [matplotlib.pyplot.boxplot](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.boxplot.html)
- pandas documentation: [Series.quantile](https://pandas.pydata.org/docs/reference/api/pandas.Series.quantile.html)
- [Jupyter Notebook documentation](https://jupyter-notebook.readthedocs.io/)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
