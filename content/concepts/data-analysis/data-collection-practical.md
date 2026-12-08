---
id: data-collection-practical
title: Collecting Business Datasets
subject: data-analysis
level: foundation
type: practical
practical: 1
syllabus: [UDSVI-006]
unit: 1
prerequisites: [business-analytics]
related: [exploratory-data-analysis-practical, types-of-variables]
time: 45 min
status: draft
sources:
  - "pandas documentation: pandas.read_csv, https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html"
  - "Google Docs Editors Help: View & manage form responses, https://support.google.com/docs/answer/139706"
  - "Sahyadri Mart sales dataset and sample customer survey: content/assets/data/ (synthetic, this site)"
---

## Aim

To collect business datasets from real-life scenarios: **secondary data** from a company's sales records and **primary data** from a customer survey, and load both into Python for analysis.

## Before the lab

- **Software:** Jupyter Notebook from **Anaconda** (pandas is included).
- **Files:** in one folder, save
  - the company records [sahyadri-mart-sales.csv](https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv) (right-click → *Save link as…*);
  - your survey as `customer_survey.csv`: make a Google Form with these 4 questions (store, how often you shop, rating 1–5, monthly spend in ₹) and collect at least 10 responses before the lab. No form? Save the [sample survey](https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sample-customer-survey.csv) under that name.
- **Revise:** why businesses collect data, [[business-analytics]] Q1; categorical and numerical variables, [[types-of-variables]].
- **Ready-made notebook (for checking):** [data-collection-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-analysis/data-collection-practical.ipynb). Type the code yourself first.
- **Only a phone?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/data-analysis/data-collection-practical.ipynb); its cells show how to load both files from the internet.

## Diagram

```flow
clipboard-list: Collect (records, survey) -> download: Download as CSV -> folder-open: Save in the notebook folder -> table: Load with pandas -> clipboard-check: Check and save
```

## Steps

1. ==**Export your survey responses.**== Google Form → *Responses* → *More* (⋮) → *Download responses (.csv)*. Open the ZIP, extract the CSV into your folder and rename it `customer_survey.csv`.
   → **You should see:** `sahyadri-mart-sales.csv` and `customer_survey.csv` side by side.
2. ==**Open a new notebook in that folder.**== Anaconda Navigator → Jupyter Notebook → your folder → *New → Python 3*; name it `data_collection`. Run each cell with **Shift+Enter**.
   → **You should see:** both CSV files in Jupyter's file list.
3. ==**Load the company records.**== ⭐
   ```python
   import pandas as pd
   sales = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
   sales.shape
   ```
   → **You should see:** `(8772, 16)`.
4. ==**Look at the first rows.**==
   ```python
   sales.head(3)
   ```
   → **You should see:** three rows for store `S01`, Mumbai, from `2024-01-01`.
5. ==**Check what the records cover.**==
   ```python
   print(sales["date"].min().date(), "to", sales["date"].max().date(), "|", sales["store_id"].nunique(), "stores")
   ```
   → **You should see:** `2024-01-01 to 2025-12-31 | 12 stores`.
6. ==**Load the survey.**== ⭐
   ```python
   survey = pd.read_csv("customer_survey.csv", thousands=",")
   survey.shape
   ```
   → **You should see:** `(12, 5)` for the sample; with your form, one row per response.
7. ==**Give the columns short names.**==
   ```python
   survey.columns = ["timestamp", "store", "frequency", "rating", "monthly_spend"]
   survey.head(3)
   ```
   → **You should see:** the same answers under the new names; `3,200` is now `3200.0`.
8. ==**Check the data types.**==
   ```python
   survey.dtypes
   ```
   → **You should see:** `rating int64`, `monthly_spend float64`, the rest `object`.
9. ==**Count missing answers.**== ⭐
   ```python
   survey.isna().sum()
   ```
   → **You should see:** `monthly_spend 1`, all other columns `0`.
10. ==**Summarise the answers.**==
    ```python
    print(survey["store"].value_counts())
    print("Average monthly spend (Rs):", round(survey["monthly_spend"].mean()))
    ```
    → **You should see:** `S04 Pune 7`, `S05 Pune 5` and `Average monthly spend (Rs): 3300`.
11. ==**Save the cleaned survey.**== ⭐
    ```python
    survey.to_csv("customer_survey_clean.csv", index=False)
    print(pd.read_csv("customer_survey_clean.csv").shape)
    ```
    → **You should see:** `(12, 5)` and the new file in your folder.
12. ==**Label your data**== in a Markdown cell: which dataset is primary, which secondary, and why.
    → **You should see:** two lines you can copy into the journal.

## Verify it worked

- `sales.shape` is `(8772, 16)` and `survey.shape` has as many rows as your form's response count.
- `customer_survey_clean.csv` opens with `pd.read_csv` and has the short column names.

## Output

```output
(8772, 16)
2024-01-01 to 2025-12-31 | 12 stores

(12, 5)
timestamp        0
store            0
frequency        0
rating           0
monthly_spend    1
dtype: int64

store
S04 Pune    7
S05 Pune    5
Name: count, dtype: int64
Average monthly spend (Rs): 3300
```

## Common errors and fixes

| Message or symptom | Cause | Fix |
|---|---|---|
| `FileNotFoundError: [Errno 2] No such file or directory: 'customer_survey.csv'` | The file is elsewhere, still inside the ZIP, or named differently (e.g. `Customer Survey.csv`) | Extract it into the notebook's folder and rename it exactly |
| `TypeError: can only concatenate str (not "int") to str` in Step 10 | `thousands=","` was left out, so "3,200" was read as text | Add `thousands=","` in Step 6 and run Steps 6–10 again |
| `ValueError: Length mismatch: Expected axis has 5 elements, new values have 4 elements` | Your form has a different number of questions than the list of names | Give exactly one name per column; check with `survey.columns` |
| `KeyError: 'Monthly spend'` | The old long name is used after renaming | Use the new short names, e.g. `monthly_spend` |
| `NameError: name 'pd' is not defined` | A cell was run before Step 3, or the kernel restarted | Run Step 3 again (or *Kernel → Restart & Run All*) |
| The survey file is a `.zip` | Google Forms packs responses into a ZIP | Extract it; `pd.read_csv` can also read a ZIP holding one CSV |

## Journal

Write these in your journal:

- **Aim:** as above.
- **Requirements:** Jupyter Notebook (Anaconda), pandas; `sahyadri-mart-sales.csv` (company records), `customer_survey.csv` (Google Form responses).
- **Diagram:** collect → download as CSV → save in the folder → load with pandas → check and save.
- **Main steps:** `pd.read_csv` for both files (`thousands=","` for the survey); shape and date range checked; columns renamed; `isna().sum()` for missing answers; `to_csv` to save.
- **Output:** 8,772 sales rows for 12 stores (2024–2025); 12 survey responses, 1 missing spend; average spend ₹3,300.
- **Conclusion:** secondary data (company records) is large and cheap but collected for another purpose; primary data (the survey) is small but answers exactly our question. Both were loaded, checked and saved for analysis.

## Full configuration

> [!example]- Full program (reference)
> ```python
> import pandas as pd
> sales = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])
> print(sales.shape)
> print(sales.head(3))
> print(sales["date"].min().date(), "to", sales["date"].max().date(), "|", sales["store_id"].nunique(), "stores")
> survey = pd.read_csv("customer_survey.csv", thousands=",")
> survey.columns = ["timestamp", "store", "frequency", "rating", "monthly_spend"]
> print(survey.shape)
> print(survey.dtypes)
> print(survey.isna().sum())
> print(survey["store"].value_counts())
> print("Average monthly spend (Rs):", round(survey["monthly_spend"].mean()))
> survey.to_csv("customer_survey_clean.csv", index=False)
> ```

## Why it works

==Primary data is collected first-hand for the current purpose; secondary data already exists, collected earlier or by someone else.== Both become a pandas DataFrame, so they can be checked the same way.

| What you typed or saw | What it means |
|---|---|
| `(8772, 16)` | 12 stores × 731 days = 8,772 rows; 16 columns |
| `parse_dates=["date"]` | Reads the date column as dates, so `.min()` and `.max()` give real dates |
| `nunique()` = 12 | Counts different store IDs |
| `thousands=","` | Reads "3,200" as the number 3200 instead of text |
| `3200.0` and `float64` | A column with a blank (`NaN`) is stored as decimals |
| `object` | Text columns (store, frequency, timestamp) |
| `isna().sum()` = 1 | One customer skipped the spend question |
| `3300` | Mean of the 11 answered spends: 36,300 ÷ 11 |
| `index=False` | Saves without adding a row-number column |

## Try it

Add a fifth question to your form, "Did you use a coupon? (Yes/No)", collect new responses, and repeat Steps 6–10. What type does pandas give the new column, and what share of customers used a coupon?

> [!answer]- Answer
> The column is `object` (text): a categorical variable. Rename it in Step 7 (add a sixth name, e.g. `coupon`), then `survey["coupon"].value_counts(normalize=True)` gives the share of Yes and No.

## Viva questions

1. **Primary vs secondary data?** Primary is collected first-hand for this purpose (our survey); secondary already exists (company records).
2. **Two sources of secondary data?** Company records, data.gov.in, Kaggle, published reports.
3. **Why `thousands=","`?** So "3,200" is read as a number, not text.
4. **What does `NaN` mean?** A missing value; `isna().sum()` counts them per column.
5. **Why check `shape` first?** To confirm you received all the rows and columns you expected.
6. **Qualities of good data?** Relevant, accurate, complete, timely and representative.
7. **Why might a survey not represent all customers?** Too few responses, or only one kind of customer answered (for example, only weekend shoppers).

## Sources

- pandas documentation: [pandas.read_csv](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html)
- Google Docs Editors Help: [View & manage form responses](https://support.google.com/docs/answer/139706)
- Sahyadri Mart sales dataset and sample customer survey: data cards in `content/assets/data/` (synthetic, this site)
