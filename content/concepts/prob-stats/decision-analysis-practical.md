---
id: decision-analysis-practical
title: Decision Tree for a Stock Order
subject: prob-stats
level: foundation
type: practical
practical: 5
syllabus: [UDSVI-006]
unit: 2
prerequisites: [decision-analysis, conditional-probability-practical]
related: [probability-basics]
time: 60 min
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 16: Decision Analysis"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To develop a decision model for a business decision under uncertainty (how large a Diwali stock order to place) using payoff-table criteria, expected monetary value, EVPI and a decision tree, with probabilities estimated from the sales data.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [decision-analysis-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/decision-analysis-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/decision-analysis-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[decision-analysis]] Q3 (criteria), Q4 (EMV), Q5 (EVPI) and Q6 (decision trees).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `decision-analysis-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Decision Tree for a Stock Order (ABA Unit 2, Practical 5)**.
2. ==Step 1: Festival uplift from the data==
   ```python
   # Step 1. Load the data: how much do festival days lift Supermarket sales above a normal day?
   import numpy as np
   import pandas as pd

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   normal_day = df[df["is_festival"] == 0].groupby("store_id")["revenue_inr"].median()
   fest = df[(df["is_festival"] == 1) & (df["store_type"] == "Supermarket")].copy()
   fest["uplift"] = fest["revenue_inr"] / fest["store_id"].map(normal_day)
   print(f"Supermarket festival days: {len(fest)}")
   print(fest["uplift"].describe().round(2).to_string())
   ```
   → You should see `Supermarket festival days: 160`.
3. ==Step 2: States of nature with pd.cut== ⭐
   ```python
   # Step 2. States of nature: Low (uplift below 1.3), Medium (1.3 to 1.7), High (1.7 or more)
   fest["demand"] = pd.cut(fest["uplift"], bins=[0, 1.3, 1.7, np.inf], right=False, labels=["Low", "Medium", "High"])
   prob = fest["demand"].value_counts(normalize=True).reindex(["High", "Medium", "Low"])
   print(prob.round(3).to_string())
   ```
   → You should see `High      0.331`.
4. ==Step 3: Payoff table and four criteria== ⭐
   ```python
   # Step 3. Payoff table (profit, Rs thousand) and the four criteria without probabilities
   pay = pd.DataFrame({"High": [200, 120, 60], "Medium": [80, 100, 60], "Low": [-60, 20, 40]},
                      index=["Large order", "Medium order", "Small order"])
   regret = pay.max() - pay                         # best payoff in each state minus each payoff
   crit = pd.DataFrame({"maximax": pay.max(axis=1), "maximin": pay.min(axis=1),
                        "Laplace": pay.mean(axis=1).round(1), "max regret": regret.max(axis=1)})
   print(crit.to_string())
   print("\nMaximax ->", crit["maximax"].idxmax(), "| Maximin ->", crit["maximin"].idxmax(),
         "| Laplace ->", crit["Laplace"].idxmax(), "| Minimax regret ->", crit["max regret"].idxmin())
   ```
   → You should see `Large order       200      -60     73.3         100`.
5. ==Step 4: EMV, EOL and EVPI== ⭐
   ```python
   # Step 4. With probabilities from the data: EMV, EOL and EVPI
   emv = (pay * prob).sum(axis=1)
   eol = (regret * prob).sum(axis=1)
   ev_perfect = (pay.max() * prob).sum()
   print(pd.DataFrame({"EMV": emv.round(2), "EOL": eol.round(2)}).to_string())
   print(f"\nBest by EMV: {emv.idxmax()} (EMV {emv.max():.2f})")
   print(f"EV with perfect information {ev_perfect:.2f} -> EVPI = {ev_perfect - emv.max():.2f} (= min EOL {eol.min():.2f})")
   ```
   → You should see `Large order   82.12  34.88`.
6. ==Step 5: Solve the decision tree== ⭐
   ```python
   # Step 5. The same decision as a tree, solved by rolling back
   def rollback(node):
       """Return the expected value of a node and print the choice at each decision node."""
       if node["type"] == "end":
           return node["payoff"]
       if node["type"] == "chance":
           return sum(p * rollback(child) for p, child in node["branches"])
       values = {name: rollback(child) for name, child in node["options"].items()}
       best = max(values, key=values.get)
       print("Decision:", {k: round(float(v), 2) for k, v in values.items()}, "->", best)
       return values[best]

   def chance(h, m, l):
       return {"type": "chance", "branches": [(prob["High"], {"type": "end", "payoff": h}),
                                              (prob["Medium"], {"type": "end", "payoff": m}),
                                              (prob["Low"], {"type": "end", "payoff": l})]}

   tree = {"type": "decision", "options": {"Large": chance(200, 80, -60),
                                           "Medium": chance(120, 100, 20),
                                           "Small": chance(60, 60, 40)}}
   print(f"Value of the tree: {rollback(tree):.2f}")
   ```
   → You should see `Decision: {'Large': 82.12, 'Medium': 85.12, 'Small': 54.62} -> Medium`.
7. ==Step 6: Sensitivity of the decision==
   ```python
   # Step 6. Sensitivity: how does the best order change with P(High)?
   import matplotlib.pyplot as plt

   ph = np.linspace(0, 1, 101)
   ratio = prob["Medium"] / (prob["Medium"] + prob["Low"])     # keep Medium:Low in the data's proportion
   pm, pl = (1 - ph) * ratio, (1 - ph) * (1 - ratio)
   curves = {name: row["High"] * ph + row["Medium"] * pm + row["Low"] * pl for name, row in pay.iterrows()}
   fig, ax = plt.subplots(figsize=(7, 3.5))
   for name, y in curves.items():
       ax.plot(ph, y, lw=2, label=name)
   ax.axvline(prob["High"], color="grey", ls="--", lw=1, label="P(High) from data")
   ax.set_xlabel("P(High demand)")
   ax.set_ylabel("EMV (Rs thousand)")
   ax.legend(fontsize=8)
   plt.show()
   cross = ph[np.argmax(curves["Large order"] > curves["Medium order"])]
   print(f"Large overtakes Medium when P(High) exceeds about {cross:.2f}")
   ```
   → You should see three EMV lines against P(High); the large-order line crosses the medium-order line just right of the dashed data line, then the line `Large overtakes Medium when P(High) exceeds about 0.36`.

## Verify it worked

- Step 4: Medium has the highest EMV (85.12) and the lowest EOL (31.88), and EVPI = 31.88.
- Step 5: the tree's value, 85.12, equals the best EMV.

## Output

### Step 1

```output
Supermarket festival days: 160
count    160.00
mean       1.60
std        0.43
min        0.88
25%        1.28
50%        1.51
75%        1.88
max        3.13
```

### Step 2

```output
demand
High      0.331
Medium    0.400
Low       0.269
```

### Step 3

```output
              maximax  maximin  Laplace  max regret
Large order       200      -60     73.3         100
Medium order      120       20     80.0          80
Small order        60       40     53.3         140

Maximax -> Large order | Maximin -> Small order | Laplace -> Medium order | Minimax regret -> Medium order
```

### Step 4

```output
                EMV    EOL
Large order   82.12  34.88
Medium order  85.12  31.88
Small order   54.62  62.38

Best by EMV: Medium order (EMV 85.12)
EV with perfect information 117.00 -> EVPI = 31.88 (= min EOL 31.88)
```

### Step 5

```output
Decision: {'Large': 82.12, 'Medium': 85.12, 'Small': 54.62} -> Medium
Value of the tree: 85.12
```

### Step 6

![Line chart of EMV in rupees thousand against the probability of high demand, from 0 to 1. The large-order line rises steeply from about 23 to 200; the medium-order line rises gently from about 68 to 120; the small-order line is nearly flat around 52 to 60. A dashed line at 0.33, the data's estimate, sits just left of where the large and medium lines cross](../../assets/img/prob-stats/decision-analysis-practical-step6.png)

```output
Large overtakes Medium when P(High) exceeds about 0.36
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`KeyError: 'High'`**: the state labels in `pd.cut(..., labels=[...])` were typed differently (for example `'high'`). **Fix:** use exactly `"Low", "Medium", "High"`, matching the payoff table's column names.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Order Medium: it has the highest EMV (₹85,120) and lowest EOL; EVPI is ₹31,880, but the choice is sensitive, since Large wins once P(High) exceeds about 0.36.

## Why it works

Uplift = festival-day revenue ÷ the same store's median ordinary-day revenue, so stores of every size are comparable. `pd.cut` with bins `[0, 1.3, 1.7, inf]` and `right=False` labels each uplift Low, Medium or High; the shares are the probabilities. The payoff table holds profits in ₹ thousand for each order and state; `pay.max() - pay` gives the regret table. EMV = Σ probability × payoff; EOL is the same for regrets; EVPI = expected profit with perfect information − best EMV. `rollback` averages at chance nodes and takes the best option at decision nodes.

## Try it

The supplier offers a buy-back deal that cuts the large order's loss in low demand from −60 to −20 (₹ thousand). Recompute the EMVs. Does the best decision change?

Start from: `pay2 = pay.copy()` and change `pay2.loc["Large order", "Low"]`.

> [!answer]- Answer
> ```python
> pay2 = pay.copy()
> pay2.loc["Large order", "Low"] = -20
> emv2 = (pay2 * prob).sum(axis=1)
> print(emv2.round(2).to_string())
> print("Best by EMV:", emv2.idxmax())
> ```
> ```output
> Large order     92.88
> Medium order    85.12
> Small order     54.62
> Best by EMV: Large order
> ```
> With the buy-back, Large becomes the best choice by EMV: reducing the downside of the risky option can be worth more than better forecasts.

## Viva questions

1. What are the states of nature in this practical, and how were their probabilities estimated?
2. Why does `pay.max() - pay` give the regret table?
3. Why do the highest EMV and the lowest EOL always pick the same alternative?
4. Interpret EVPI = ₹31,880 for the store manager.
5. Explain how the `rollback` function solves a decision tree.
6. What does Step 6's sensitivity chart tell you about how confident to be in "order medium"?

## Flashcards

Expected monetary value of each row of a payoff table in pandas? :: (pay * prob).sum(axis=1)
Regret table in pandas? :: pay.max() - pay
EV with perfect information in pandas? :: (pay.max() * prob).sum()
How is a chance node valued when rolling back a tree? :: Probability-weighted average of its branches
How is a decision node valued when rolling back a tree? :: The value of its best branch

## Sources

- James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 16: Decision Analysis
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
