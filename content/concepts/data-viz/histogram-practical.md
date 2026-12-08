---
id: histogram-practical
title: Histograms of Sales Data
subject: data-viz
level: foundation
type: practical
practical: 5
syllabus: [UDSVI-006]
unit: 1
prerequisites: [distribution-plots]
related: [box-plot-practical, central-tendency-practical, dispersion-practical, exploratory-data-analysis-practical]
time: 45 min
status: draft
sources:
  - "Matplotlib documentation: matplotlib.pyplot.hist, https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hist.html"
  - "pandas documentation: pandas.cut and Series.value_counts, https://pandas.pydata.org/docs/reference/api/pandas.cut.html"
  - "Jupyter Notebook documentation, https://jupyter-notebook.readthedocs.io/"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To create histograms of business variables in Python and use them to describe each variable's distribution: its centre, spread, shape and unusual values.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. pandas and Matplotlib come with it.
- **Files:** save both into one folder:
  - the dataset [sahyadri-mart-sales.csv](https://prathameshv07.github.io/ai-ds-notes/content/assets/data/sahyadri-mart-sales.csv): Sahyadri Mart daily sales (synthetic), one row per store per day; its data card lists the columns;
  - the notebook [histogram-practical.ipynb](https://prathameshv07.github.io/ai-ds-notes/content/assets/notebooks/data-viz/histogram-practical.ipynb).
  - If a link opens as text instead of downloading, go back and use **Save link as** (long-press on a phone).
- **Revise:** [[distribution-plots]] Q2, Q4 and Q5 (histograms, bins, shapes) and [[central-tendency]] (mean versus median).
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-viz/histogram-practical.ipynb) (optional) runs it on a phone; follow the note at the top of the notebook to load the CSV from the web.

## Diagram

```flow
file-spreadsheet: Load the CSV -> table: Frequency table -> chart-column: Histogram -> sliders-horizontal: Try bin counts -> scan-search: Describe the shape
```

## Steps

1. ==Open Jupyter in the practical folder==: Anaconda Navigator → Jupyter Notebook (or type `jupyter notebook` in Anaconda Prompt), go to the folder, and open `histogram-practical.ipynb` or a new notebook there.
   → You should see: `sahyadri-mart-sales.csv` and the notebook in Jupyter's file list.
2. Load the data and pick S05, the Pune Express store.
   ```python
   # Step 2. Load the data, pick S05 (the Pune Express store) and set a clean chart style
   import pandas as pd
   import matplotlib.pyplot as plt

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
   # No CSV file (Colab or phone)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])
   s05 = df[df["store_id"] == "S05"]
   plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False})
   BLUE = "#257de0"   # one colour for one variable
   print("Days for S05:", len(s05), "| footfall from", s05["footfall"].min(), "to", s05["footfall"].max())
   ```
   → You should see: `Days for S05: 731 | footfall from 721 to 2486`
3. ==Build a frequency table== with `pd.cut` and `value_counts` ⭐
   ```python
   # Step 3. A frequency table first: count S05's days in footfall classes of width 200
   edges = list(range(700, 2501, 200))            # 700, 900, ..., 2500
   classes = pd.cut(s05["footfall"], bins=edges, right=False)   # [700, 900) means 700 to 899
   table = classes.value_counts(sort=False).rename("days").to_frame()
   table["percent"] = (table["days"] / len(s05) * 100).round(1)
   print(table.to_string())
   print("Total days:", table["days"].sum())
   ```
   → You should see: 9 classes totalling 731 days; the biggest, `[1100, 1300)`, has 244 days.
4. ==Draw the histogram== with `plt.hist`, and mark the mean and median ⭐
   ```python
   # Step 4. Draw the same table as a histogram, and mark the mean and median
   f = s05["footfall"]
   plt.figure(figsize=(7, 4))
   plt.hist(f, bins=edges, color=BLUE, edgecolor="white")
   plt.axvline(f.mean(), color="#191919", linestyle="--", linewidth=1.5, label=f"Mean {f.mean():.0f}")
   plt.axvline(f.median(), color="#f47230", linewidth=2, label=f"Median {f.median():.0f}")
   plt.title("S05 Pune Express: daily footfall, 2024-25")
   plt.xlabel("Footfall (visitors per day)")
   plt.ylabel("Number of days")
   plt.legend(frameon=False)
   plt.show()
   ```
   → You should see: one hump, tallest at 1,100–1,300, with a long tail to the right; the median line (1,227) sits left of the mean (1,257).
5. ==Redraw with 4, 25 and 200 bins==
   ```python
   # Step 5. Same data, different bin counts: too few hide the shape, too many show noise
   fig, axes = plt.subplots(1, 3, figsize=(11, 3.4), sharey=False)
   for ax, b in zip(axes, [4, 25, 200]):
       ax.hist(f, bins=b, color=BLUE, edgecolor="white", linewidth=0.5)
       ax.set_title(f"{b} bins")
       ax.set_xlabel("Footfall")
   axes[0].set_ylabel("Number of days")
   plt.tight_layout()
   plt.show()
   ```
   → You should see: 4 bins hide the shape; 25 show one hump and a right tail; 200 look like noise.
6. ==Compare the shapes of three variables== with `.skew()` ⭐
   ```python
   # Step 6. Three variables, three shapes: average bill, footfall and rainfall
   s01 = df[df["store_id"] == "S01"]
   cols = {
       "S05 average bill (Rs)": s05["revenue_inr"] / s05["transactions"],
       "S05 footfall": s05["footfall"],
       "S01 Mumbai rainfall (mm)": s01["rainfall_mm"],
   }
   fig, axes = plt.subplots(1, 3, figsize=(11, 3.4))
   for ax, (name, x) in zip(axes, cols.items()):
       ax.hist(x.dropna(), bins=25, color=BLUE, edgecolor="white", linewidth=0.5)
       ax.set_title(name)
       ax.set_xlabel(f"mean {x.mean():.0f}, median {x.median():.0f}")
       print(f"{name:26s} mean {x.mean():8.1f}  median {x.median():8.1f}  skewness {x.skew():5.2f}")
   axes[0].set_ylabel("Number of days")
   plt.tight_layout()
   plt.show()
   ```
   → You should see: a symmetric bill (skewness −0.01), right-skewed footfall (0.93) and J-shaped rainfall (3.66).
7. ==Split a two-humped histogram by store type== ⭐
   ```python
   # Step 7. All 12 stores together: the average bill has two humps. Why?
   df["avg_bill"] = df["revenue_inr"] / df["transactions"]      # rupees per bill
   fig, axes = plt.subplots(1, 2, figsize=(11, 3.6), sharex=True, sharey=True)
   axes[0].hist(df["avg_bill"], bins=50, color=BLUE, edgecolor="white", linewidth=0.5)
   axes[0].axvline(df["avg_bill"].mean(), color="#191919", linestyle="--", linewidth=1.5,
                   label=f"Mean Rs {df['avg_bill'].mean():.0f}")
   axes[0].set_title("All stores together")
   axes[0].legend(frameon=False)
   for kind, colour in [("Express", BLUE), ("Supermarket", "#f47230")]:
       part = df.loc[df["store_type"] == kind, "avg_bill"]
       axes[1].hist(part, bins=50, range=(df["avg_bill"].min(), df["avg_bill"].max()),
                    color=colour, alpha=0.7, edgecolor="white", linewidth=0.5, label=kind)
   axes[1].set_title("Split by store type")
   axes[1].legend(frameon=False)
   for ax in axes:
       ax.set_xlabel("Average bill (Rs per bill)")
   axes[0].set_ylabel("Number of store-days")
   plt.tight_layout()
   plt.show()
   print(df.groupby("store_type")["avg_bill"].agg(["mean", "median"]).round(0).to_string())
   between = df["avg_bill"].between(450, 530).mean() * 100
   print(f"Store-days with an average bill between Rs 450 and Rs 530: {between:.1f}%")
   ```
   → You should see: Express stores form the left hump (median bill ₹356), Supermarkets the right (₹662); only 1.6% of store-days fall in the gap.

## Verify it worked

- The frequency table in Step 3 totals **731** days, and each bar in Step 4 is exactly as tall as its row in the table.
- In Step 7 the blue (Express) and orange (Supermarket) histograms each have **one** hump, side by side.

## Output

### Step 3

```output
              days  percent
footfall                   
[700, 900)      23      3.1
[900, 1100)    191     26.1
[1100, 1300)   244     33.4
[1300, 1500)   159     21.8
[1500, 1700)    78     10.7
[1700, 1900)    26      3.6
[1900, 2100)     5      0.7
[2100, 2300)     4      0.5
[2300, 2500)     1      0.1
Total days: 731
```

### Step 4

![Histogram of S05's daily footfall in bins of width 200 from 700 to 2,500. The tallest bar is 1,100 to 1,300 with about 244 days; bars fall away slowly to the right up to 2,500. A solid median line at 1,227 sits just left of a dashed mean line at 1,257](../../assets/img/data-viz/histogram-practical-step4.png)

### Step 5

![Three histograms of the same S05 footfall data. With 4 bins the shape is hidden in two fat bars; with 25 bins a single hump with a right tail is clear; with 200 bins the bars become thin, noisy spikes](../../assets/img/data-viz/histogram-practical-step5.png)

### Step 6

```output
S05 average bill (Rs)      mean    401.5  median    401.1  skewness -0.01
S05 footfall               mean   1257.3  median   1227.0  skewness  0.93
S01 Mumbai rainfall (mm)   mean      6.3  median      0.0  skewness  3.66
```

![Three histograms side by side. S05 average bill is a symmetric bell around Rs 400 with mean 402 and median 401. S05 footfall has one hump and a long right tail, mean 1,257 and median 1,227. S01 Mumbai rainfall is J-shaped: about 575 days in the first bar (0 to 5.5 mm), most of them dry and a long thin tail to 138 mm, mean 6 and median 0](../../assets/img/data-viz/histogram-practical-step6.png)

### Step 7

![Left: histogram of the average bill of all 12 stores, with two humps, one around Rs 350 and one around Rs 650, and a dashed mean line at Rs 491 in the nearly empty gap between them. Right: the same data split by store type, Express in blue forming the left hump and Supermarket in orange forming the right hump](../../assets/img/data-viz/histogram-practical-step7.png)

```output
              mean  median
store_type                
Express      361.0   356.0
Supermarket  673.0   662.0
Store-days with an average bill between Rs 450 and Rs 530: 1.6%
```

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'` | The CSV is not in the notebook's folder, or the browser renamed it (`sahyadri-mart-sales (1).csv`, `.csv.txt`) | Move it next to the notebook and rename it exactly; `import os; os.listdir()` shows the files Python sees |
| The same `FileNotFoundError` in Colab | Colab has no copy of the CSV | Use the commented web line in Step 2 instead of the first `df = ...` line |
| `KeyError: 'Footfall'` | Column names are case-sensitive | Type `footfall`; `df.columns` lists every name |
| `NameError: name 'edges' is not defined` | A later cell was run before Step 3 | Kernel → Restart & Run All |
| `ValueError: bins must increase monotonically.` | Class edges typed out of order | Use `list(range(700, 2501, 200))` |

## Journal

Write in your journal:
- **Aim** and **Requirements:** Jupyter Notebook (Anaconda), pandas, Matplotlib, `sahyadri-mart-sales.csv`.
- **Main steps:** the highlighted phrase of each step, with the code of the ⭐ steps.
- **Output:** the frequency table (Step 3) and the histograms of Steps 4 and 7.
- **Conclusion:** S05's daily footfall is right-skewed (mean 1,257 > median 1,227); the two-humped average bill is two store types mixed together.

## Why it works

- `range(700, 2501, 200)` makes edges 700, 900, …, 2,500, covering the quietest day (721) and the busiest (2,486). `right=False` makes each class `[a, b)`: 1,300 is counted in `[1300, 1500)`.
- `plt.hist` counts the values in each bin and draws touching bars; `edgecolor="white"` draws thin lines so each bin stays visible.
- `axvline` draws a vertical line at the mean or median.
- `.skew()` is about 0 for symmetric data and positive for a long right tail.
- In Step 7, `range=` gives both groups the same bins and `alpha=0.7` makes the bars see-through, so the groups compare fairly.
- `figsize=(7, 4)` is the chart size in inches; `"#257de0"` is the blue colour code.

## Try it

Draw a histogram of the daily revenue of **S01**, the Mumbai Supermarket, in ₹ lakh with 30 bins. Describe its shape, and compare its mean and median.

Start from: `r = df.loc[df["store_id"] == "S01", "revenue_inr"] / 1e5`

> [!answer]- Answer
> ```python
> r = df.loc[df["store_id"] == "S01", "revenue_inr"] / 1e5
> plt.hist(r, bins=30, color=BLUE, edgecolor="white")
> plt.xlabel("Daily revenue (Rs lakh)")
> plt.ylabel("Number of days")
> plt.title("S01 Mumbai Supermarket")
> plt.show()
> print(f"mean {r.mean():.2f}  median {r.median():.2f}  skewness {r.skew():.2f}  max {r.max():.2f}")
> ```
> ```output
> mean 10.77  median 10.41  skewness 1.70  max 30.05
> ```
> One hump around ₹9–11 lakh with a long, thin right tail up to a single ₹30 lakh day (Diwali 2025). Right-skewed: mean ₹10.77 lakh > median ₹10.41 lakh.

## Viva questions

1. What is a histogram? How is it different from a bar chart?
2. What does `pd.cut()` do? What does `right=False` change?
3. How does the number of bins affect a histogram? What is Sturges' rule?
4. In a right-skewed distribution, which is larger, the mean or the median? Why?
5. S01's median rainfall is 0 mm but its mean is 6.3 mm. Which would you report, and why?
6. What does a histogram with two humps tell you? What would you do next?
7. Why did Step 7 use the same `range` for both store types?
8. Why must the CSV file be in the same folder as the notebook?

## Sources

- Matplotlib documentation: [matplotlib.pyplot.hist](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hist.html)
- pandas documentation: [pandas.cut](https://pandas.pydata.org/docs/reference/api/pandas.cut.html), [Series.value_counts](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html)
- [Jupyter Notebook documentation](https://jupyter-notebook.readthedocs.io/)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
