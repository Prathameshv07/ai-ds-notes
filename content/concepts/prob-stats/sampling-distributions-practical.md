---
id: sampling-distributions-practical
title: Sampling Distributions and the CLT
subject: prob-stats
level: foundation
type: practical
practical: 6
syllabus: [UDSVI-006]
unit: 2
prerequisites: [sampling-distributions, sampling-techniques]
related: [hypothesis-testing-practical]
time: 60 min
status: draft
sources:
  - "NumPy documentation: Generator.choice, https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.choice.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To conduct sampling analysis on a business dataset: draw repeated samples, study the sampling distribution of the mean, verify the central limit theorem, and compare simple random with stratified sampling.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [sampling-distributions-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/sampling-distributions-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/sampling-distributions-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[sampling-techniques]] Q3 (probability sampling) and [[sampling-distributions]] Q3 (standard error) and Q4 (central limit theorem).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `sampling-distributions-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Sampling Distributions and the CLT (ABA Unit 2, Practical 6)**.
2. ==Step 1: Population mean, SD and skewness==
   ```python
   # Step 1. The population: daily revenue on all 8,772 store-days
   import numpy as np
   import pandas as pd

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   pop = df["revenue_inr"]
   mu, sigma = pop.mean(), pop.std(ddof=0)
   print(f"Population: N = {len(pop)}, mean Rs {mu:,.0f}, SD Rs {sigma:,.0f}, skewness {pop.skew():.2f}")
   ```
   → You should see `Population: N = 8772, mean Rs 444,043, SD Rs 336,298, skewness 1.26`.
3. ==Step 2: Draw random samples with rng.choice== ⭐
   ```python
   # Step 2. Two simple random samples of 30 store-days give different means
   rng = np.random.default_rng(2026)
   for i in range(2):
       sample = rng.choice(pop.to_numpy(), size=30, replace=False)
       print(f"Sample {i + 1}: mean Rs {sample.mean():,.0f}")
   ```
   → You should see `Sample 1: mean Rs 438,289`.
4. ==Step 3: 5,000 sample means for each n== ⭐
   ```python
   # Step 3. 5,000 samples for each size: centre, spread and shape of the sample means
   values = pop.to_numpy()
   means = {}
   for n in [5, 30, 100]:
       means[n] = np.array([rng.choice(values, size=n, replace=False).mean() for _ in range(5_000)])
       m = pd.Series(means[n])
       print(f"n = {n:>3}: mean of means Rs {m.mean():,.0f} | SD of means Rs {m.std():,.0f} "
             f"| sigma/sqrt(n) Rs {sigma / np.sqrt(n):,.0f} | skewness {m.skew():.2f}")
   ```
   → You should see `n =   5: mean of means Rs 448,287 | SD of means Rs 151,518 | sigma/sqrt(n) Rs 150,397 |…`.
5. ==Step 4: Plot the sampling distributions==
   ```python
   # Step 4. Plot: the population and the sampling distributions
   import matplotlib.pyplot as plt

   fig, axes = plt.subplots(1, 4, figsize=(11, 2.8))
   axes[0].hist(values / 1e5, bins=50, color="grey")
   axes[0].set_title("Population (store-days)")
   for ax, n in zip(axes[1:], [5, 30, 100]):
       ax.hist(means[n] / 1e5, bins=50, color="tab:blue")
       ax.set_title(f"Means of samples of {n}")
   for ax in axes:
       ax.axvline(mu / 1e5, color="tab:orange", ls="--")
       ax.set_yticks([])
       ax.set_xlabel("Revenue (Rs lakh)")
   plt.show()
   ```
   → You should see four histograms: a right-skewed population and three sampling distributions that get narrower and more bell-shaped.
6. ==Step 5: Simple random vs stratified sampling== ⭐
   ```python
   # Step 5. Simple random vs stratified sampling (n = 60), 5,000 repetitions each
   sm = df.loc[df["store_type"] == "Supermarket", "revenue_inr"].to_numpy()
   ex = df.loc[df["store_type"] == "Express", "revenue_inr"].to_numpy()
   n_sm = round(60 * len(sm) / len(pop))            # proportional allocation
   n_ex = 60 - n_sm
   srs = [rng.choice(values, 60, replace=False).mean() for _ in range(5_000)]
   strat = [(rng.choice(sm, n_sm, replace=False).sum() + rng.choice(ex, n_ex, replace=False).sum()) / 60
            for _ in range(5_000)]
   print(f"Allocation: {n_sm} Supermarket + {n_ex} Express store-days")
   print(f"Simple random: mean Rs {np.mean(srs):,.0f}, SE Rs {np.std(srs, ddof=1):,.0f}")
   print(f"Stratified   : mean Rs {np.mean(strat):,.0f}, SE Rs {np.std(strat, ddof=1):,.0f}")
   ```
   → You should see `Allocation: 25 Supermarket + 35 Express store-days`.
7. ==Step 6: Sampling distribution of a proportion== ⭐
   ```python
   # Step 6. Sampling distribution of a proportion: share of high-sales days in samples of 400
   p90 = df.groupby("store_id")["revenue_inr"].transform(lambda s: s.quantile(0.9))
   high = (df["revenue_inr"] > p90).astype(int).to_numpy()
   p = high.mean()
   props = np.array([rng.choice(high, 400, replace=False).mean() for _ in range(5_000)])
   print(f"Population p = {p:.4f}")
   print(f"Sample proportions: mean {props.mean():.4f}, SE {props.std(ddof=1):.4f} (formula {np.sqrt(p * (1 - p) / 400):.4f})")
   ```
   → You should see `Population p = 0.0999`.

## Verify it worked

- Step 3: the SD of the sample means matches σ/√n for n = 5, 30 and 100.
- Step 5: stratified sampling's SE (₹25,528) is lower than simple random's (₹42,843).

## Output

### Step 1

```output
Population: N = 8772, mean Rs 444,043, SD Rs 336,298, skewness 1.26
```

### Step 2

```output
Sample 1: mean Rs 438,289
Sample 2: mean Rs 420,304
```

### Step 3

```output
n =   5: mean of means Rs 448,287 | SD of means Rs 151,518 | sigma/sqrt(n) Rs 150,397 | skewness 0.58
n =  30: mean of means Rs 444,833 | SD of means Rs 62,538 | sigma/sqrt(n) Rs 61,399 | skewness 0.24
n = 100: mean of means Rs 444,073 | SD of means Rs 33,745 | sigma/sqrt(n) Rs 33,630 | skewness 0.16
```

### Step 4

![Four histograms of revenue in rupees lakh. The population of store-days is strongly right-skewed with a long tail to about 30 lakh. The means of samples of size 5 are less skewed; of size 30, nearly symmetric; of size 100, a narrow symmetric bell. All are centred on the dashed population mean of about 4.4 lakh](../../assets/img/prob-stats/sampling-distributions-practical-step4.png)

### Step 5

```output
Allocation: 25 Supermarket + 35 Express store-days
Simple random: mean Rs 443,885, SE Rs 42,843
Stratified   : mean Rs 443,856, SE Rs 25,528
```

### Step 6

```output
Population p = 0.0999
Sample proportions: mean 0.1000, SE 0.0147 (formula 0.0150)
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **Your numbers differ slightly from the note:** cells were run out of order or more than once, so the random generator moved on. **Fix:** *Kernel → Restart Kernel and Run All Cells*.
- **`ValueError: Cannot take a larger sample than population when replace is False`**: the sample size is bigger than the group it is drawn from. **Fix:** keep `size` at most `len(values)`, or use `replace=True` only for bootstrap resampling.
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Sample means centre on the population mean with SE ≈ σ/√n and become bell-shaped as n grows (CLT), and stratifying by store type cuts the SE by about 40%.

## Why it works

The 8,772 store-days are treated as the population, so `pop.std(ddof=0)` divides by N to give the population σ. `rng.choice(values, size=n, replace=False)` draws a simple random sample without repeats; repeating it 5,000 times shows the spread of $\bar{x}$. The standard error σ/√n shrinks as n grows (5, 30, 100), and the CLT makes the means bell-shaped even though revenue is skewed (1.26). Stratified sampling takes 25 Supermarket and 35 Express days, in proportion to 5 of 12 stores, then averages over 60. A proportion's SE is $\sqrt{p(1-p)/n}$ with n = 400. The seed 2026 fixes the samples.

## Try it

Repeat Step 3 for samples of 400. Compare the SD of the sample means with σ/√n, and with σ/√n multiplied by the finite population correction $\sqrt{(N - n)/(N - 1)}$.

Start from: `m400 = np.array([rng.choice(values, size=400, replace=False).mean() for _ in range(5_000)])`

> [!answer]- Answer
> ```python
> rng = np.random.default_rng(1)
> m400 = np.array([rng.choice(values, size=400, replace=False).mean() for _ in range(5_000)])
> fpc = np.sqrt((len(values) - 400) / (len(values) - 1))
> print(f"SD of means (n = 400): Rs {m400.std(ddof=1):,.0f}")
> print(f"sigma/sqrt(n): Rs {sigma / np.sqrt(400):,.0f}; with finite population correction: Rs {sigma / np.sqrt(400) * fpc:,.0f}")
> ```
> ```output
> SD of means (n = 400): Rs 16,454
> sigma/sqrt(n): Rs 16,815; with finite population correction: Rs 16,428
> ```
> Sampling 400 of 8,772 without replacement is almost 5% of the population, so the plain σ/√n slightly overstates the SE; the finite population correction fixes it. For samples under about 5% of the population it can be ignored.

## Viva questions

1. Why do two random samples from the same population give different means?
2. What should the mean of the sample means equal, and why?
3. Compare the SD of the sample means with σ/√n in Step 3. What does this confirm?
4. How does Step 4 illustrate the central limit theorem?
5. Why does stratified sampling give a smaller standard error here?
6. When is the finite population correction needed?

## Flashcards

NumPy: random sample of size n without replacement? :: rng.choice(values, size=n, replace=False)
SD of many sample means estimates what? :: The standard error σ/√n
Why did stratified sampling beat simple random sampling here? :: It removed the large between-store-type differences from the sampling error
Finite population correction factor? :: √((N − n)/(N − 1))

## Sources

- [NumPy documentation: Generator.choice](https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.choice.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
