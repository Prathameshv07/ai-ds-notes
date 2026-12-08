---
id: exploratory-data-analysis-practical
title: Exploratory Data Analysis on Sales Data
subject: data-analysis
level: foundation
type: practical
practical: 2
syllabus: [UDSVI-006]
unit: 1
prerequisites: [exploratory-data-analysis, data-collection-practical]
related: [central-tendency, dispersion, quartiles-and-percentiles, correlation, correlation-practical]
tags: [interview]
time: 60 min
status: draft
sources:
  - "pandas documentation: User Guide, Group by: split-apply-combine, https://pandas.pydata.org/docs/user_guide/groupby.html"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Ch. 1: Exploratory Data Analysis"
  - "Wes McKinney, Python for Data Analysis, 3rd ed., O'Reilly, 2022, Ch. 10"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To perform exploratory data analysis (EDA) on two years of daily sales from a 12-store Maharashtra chain, and identify its structure, trends, patterns, relationships and outliers.

## Before the lab

- **Software:** Jupyter Notebook from **Anaconda** (pandas is included; nothing to install).
- **File:** the dataset [sahyadri-mart-sales.csv](https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv) (right-click → *Save link as…*), saved in the folder where you keep your notebooks. Its data card, `content/assets/data/sahyadri-mart-sales.md`, explains every column; one row is one store on one day.
- **Revise:** the six steps and outliers in [[exploratory-data-analysis]] (Q3, Q6), and mean vs median in [[central-tendency]].
- **Ready-made notebook (for checking):** [exploratory-data-analysis-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-analysis/exploratory-data-analysis-practical.ipynb) (download button on that page). Type the code yourself first.
- **Only a phone?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-analysis/exploratory-data-analysis-practical.ipynb); its first cell shows how to load the file from the internet instead.

## Diagram

```flow
file-text: Load the CSV -> clipboard-check: Check structure and quality -> chart-column: Summarise and compare -> trending-up: Trends and relationships -> search: Find outliers
```

## Steps

1. ==**Open a new notebook next to the CSV.**== Anaconda Navigator → Jupyter Notebook → open your folder → *New → Python 3*. Name it `eda_practical`.
   → **You should see:** `sahyadri-mart-sales.csv` in the same folder list. Run each cell with **Shift+Enter**.
2. ==**Load the data.**== ⭐
   ```python
   import pandas as pd
   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
   df.shape
   ```
   → **You should see:** `(8772, 16)`.
3. ==**Check columns, types and missing values.**==
   ```python
   df.info()
   ```
   → **You should see:** 16 columns; `date` is `datetime64[ns]`; every column has `8772 non-null` except `rainfall_mm` with `8679 non-null`.
4. ==**Check for duplicate rows.**==
   ```python
   print(df.duplicated().sum())
   ```
   → **You should see:** `0`.
5. ==**Count the stores of each type**== (one row per store, not per day).
   ```python
   df.drop_duplicates("store_id")["store_type"].value_counts()
   ```
   → **You should see:** `Express 7`, `Supermarket 5`.
6. ==**Summarise the numbers.**== ⭐
   ```python
   df[["footfall", "revenue_inr"]].describe().round(0)
   ```
   → **You should see:** revenue `mean 444043` but `50% 325920` (the median).
7. ==**Compare the two store types.**== ⭐
   ```python
   df.groupby("store_type")[["footfall", "revenue_inr"]].mean().round(0)
   ```
   → **You should see:** Express `905` and `213056`; Supermarket `1761` and `767425`.
8. ==**Find the monthly trend**== (revenue in ₹ lakh, both years together).
   ```python
   monthly = df.groupby(df["date"].dt.month)["revenue_inr"].sum() / 100000
   monthly.round(0)
   ```
   → **You should see:** month `10` highest (`4002`), month `2` lowest (`2783`).
9. ==**Find the weekly pattern.**==
   ```python
   df.groupby("day_of_week")["footfall"].mean().round(0).sort_values()
   ```
   → **You should see:** `Tuesday 1130` at the top and `Sunday 1499` at the bottom.
10. ==**Check which numbers move together.**== ⭐
    ```python
    cols = ["ad_spend_inr", "rainfall_mm", "footfall", "revenue_inr"]
    df[cols].corr().round(2)
    ```
    → **You should see:** footfall–revenue `0.96`, ad spend–revenue `0.61`, rainfall near `0`.
11. ==**Find outliers in one store's revenue**== with the 1.5 × IQR rule. ⭐
    ```python
    s01 = df[df["store_id"] == "S01"]
    q1 = s01["revenue_inr"].quantile(0.25)
    q3 = s01["revenue_inr"].quantile(0.75)
    upper = q3 + 1.5 * (q3 - q1)
    outliers = s01[s01["revenue_inr"] > upper]
    print("Upper limit:", upper)
    print("Outlier days:", len(outliers), "| festival days among them:", outliers["is_festival"].sum())
    ```
    → **You should see:** `Upper limit: 1629255.0` and `Outlier days: 25 | festival days among them: 15`.
12. ==**Write your findings**== in a Markdown cell (*Cell → Cell Type → Markdown*): five findings in your own words.
    → **You should see:** your list, to compare with the Journal conclusion below.

## Verify it worked

- `df.shape` gives `(8772, 16)`: 12 stores × 731 days, all loaded.
- Step 11 prints 25 outlier days. If your numbers differ, you have a different or edited copy of the CSV: download it again.

## Output

```output
       footfall  revenue_inr
count    8772.0       8772.0
mean     1262.0     444043.0
std       578.0     336318.0
min       398.0      78960.0
25%       768.0     167378.0
50%      1175.0     325920.0
75%      1617.0     633390.0
max      4744.0    3004710.0

             footfall  revenue_inr
store_type                        
Express         905.0     213056.0
Supermarket    1761.0     767425.0

Upper limit: 1629255.0
Outlier days: 25 | festival days among them: 15
```

## Common errors and fixes

| Message or symptom | Cause | Fix |
|---|---|---|
| `FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'` | The CSV is in another folder, or the browser saved it as `sahyadri-mart-sales (1).csv` | Move or rename the file into the notebook's folder; Jupyter's file list must show it |
| `NameError: name 'df' is not defined` | A later cell was run before Step 2, or the kernel was restarted | Run Step 2 again (or *Kernel → Restart & Run All*) |
| `KeyError: 'Revenue'` or `KeyError: 'Store_type'` | Column names are exact and case-sensitive | Copy names from `df.info()`, e.g. `revenue_inr`, `store_type` |
| `AttributeError: Can only use .dt accessor with datetimelike values` | The CSV was loaded without `parse_dates=["date"]` | Reload with `parse_dates=["date"]` as in Step 2 |
| `ValueError: could not convert string to float: 'Monday'` | `df.corr()` was run on the whole table, which has text columns | Select number columns first (the `cols` list in Step 10) |
| Express 5117, Supermarket 3655 in Step 5 | Counted every row, so each store was counted 731 times | Use `drop_duplicates("store_id")` first |
| Dates or numbers look wrong after opening the CSV in Excel | Saving from Excel can change the date format | Never save the CSV from Excel; download a fresh copy |

## Journal

Write these in your journal:

- **Aim:** as above.
- **Requirements:** Jupyter Notebook (Anaconda), pandas; dataset `sahyadri-mart-sales.csv` (8,772 rows, 16 columns).
- **Diagram:** load → check → summarise and compare → trends and relationships → outliers.
- **Main steps:** load with `pd.read_csv(..., parse_dates=["date"])`; check with `df.info()` and `duplicated()`; summarise with `describe()`; compare with `groupby().mean()`; relate with `corr()`; outliers with Q3 + 1.5 × IQR.
- **Output:** the summary table, the store-type means and the outlier count (above).
- **Conclusion:** the data is complete except 93 rainfall values; Supermarkets earn about 3.6 times an Express store; sales peak in October and on Sundays; footfall drives revenue (r = 0.96); the 25 high outliers are genuine festival-season days, so they are kept.

## Full configuration

> [!example]- Full program (reference)
> ```python
> import pandas as pd
> df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
> print(df.shape)
> df.info()
> print(df.duplicated().sum())
> print(df.drop_duplicates("store_id")["store_type"].value_counts())
> nums = ["footfall", "revenue_inr"]
> print(df[nums].describe().round(0))
> print(df.groupby("store_type")[nums].mean().round(0))
> print((df.groupby(df["date"].dt.month)["revenue_inr"].sum() / 100000).round(0))
> print(df.groupby("day_of_week")["footfall"].mean().round(0).sort_values())
> cols = ["ad_spend_inr", "rainfall_mm", "footfall", "revenue_inr"]
> print(df[cols].corr().round(2))
> s01 = df[df["store_id"] == "S01"]
> q1, q3 = s01["revenue_inr"].quantile(0.25), s01["revenue_inr"].quantile(0.75)
> upper = q3 + 1.5 * (q3 - q1)
> outliers = s01[s01["revenue_inr"] > upper]
> print("Upper limit:", upper)
> print("Outlier days:", len(outliers), "| festival days among them:", outliers["is_festival"].sum())
> ```

## Why it works

==EDA looks before it models: first the structure and quality, then one column at a time, then groups and pairs, then unusual values.== Each pandas command answers one of those questions.

| What you typed or saw | What it means |
|---|---|
| `(8772, 16)` | 8,772 rows (12 stores × 731 days) and 16 columns |
| `parse_dates=["date"]`, `datetime64[ns]` | The date column is read as real dates, so `.dt.month` works |
| `object`, `int64`, `float64` | Text, whole numbers, decimals; `rainfall_mm` is decimal and has blanks |
| `8679 non-null` | 93 rainfall values are missing (8772 − 8679), all at two stores |
| `mean 444043` vs `50% 325920` | The mean is pulled up by a few very large days: a right-skewed column |
| `std`, `25%`, `75%` | Spread: standard deviation, and the quartiles Q1 and Q3 |
| `groupby(...).mean()` | Splits rows into groups and averages each group |
| `/ 100000` | Converts rupees to lakh, so totals are easier to read |
| `corr()` values | Pearson r from −1 to +1; 0.96 is very strong, near 0 means no straight-line link |
| `0.61` for ad spend | Partly because bigger stores both advertise more and sell more |
| `upper = q3 + 1.5 * (q3 - q1)` | Tukey's fence: values above it are outliers; ₹16.3 lakh here |
| `25` and `15` | 25 outlier days, 15 of them festivals; the rest are mostly October–December Sundays |

## Try it

Ad spend and revenue show r = 0.61 for the whole chain. Is the link as strong **inside one store**? Find r for S01 only.

> [!answer]- Answer
> ```python
> pair = ["ad_spend_inr", "revenue_inr"]
> s01[pair].corr().round(2)
> ```
> r = **0.25**. Within one store the link is weak: most of the chain-wide 0.61 comes from store size, because Supermarkets both spend more on ads and sell more.

## Viva questions

1. **What is EDA?** A first look at data with summaries and simple charts, before any model.
2. **Why `parse_dates=["date"]`?** So dates are real dates, allowing month and weekday analysis.
3. **How did you find missing values?** `df.info()` shows non-null counts; `rainfall_mm` has 93 blanks.
4. **Why is the mean revenue above the median?** A few very high days pull the mean up; the data is right-skewed.
5. **Why count store types after `drop_duplicates("store_id")`?** Each store has 731 rows; counting rows would count stores 731 times.
6. **What does `groupby` do?** Splits rows into groups, applies a function such as `mean`, and combines the results.
7. **State the IQR rule.** Values above Q3 + 1.5 × IQR or below Q1 − 1.5 × IQR are possible outliers.
8. **Should the Diwali outliers be deleted?** No: they are real sales; report them separately.

## Sources

- pandas documentation: [Group by: split-apply-combine](https://pandas.pydata.org/docs/user_guide/groupby.html)
- NIST/SEMATECH *e-Handbook of Statistical Methods*, Ch. 1: Exploratory Data Analysis
- Wes McKinney, *Python for Data Analysis*, 3rd ed., O'Reilly, 2022, Ch. 10: Data Aggregation and Group Operations
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
