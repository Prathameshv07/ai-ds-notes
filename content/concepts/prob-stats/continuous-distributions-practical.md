---
id: continuous-distributions-practical
title: Uniform and Exponential Random Numbers
subject: prob-stats
level: foundation
type: practical
practical: 4
syllabus: [UDSVI-006]
unit: 2
prerequisites: [continuous-distributions]
related: [normal-distribution-practical, discrete-distributions]
time: 45 min
status: draft
sources:
  - "SciPy documentation: scipy.stats.expon and scipy.stats.poisson, https://docs.scipy.org/doc/scipy/reference/stats.html"
  - "NumPy documentation: Random Generator, https://numpy.org/doc/stable/reference/random/generator.html"
---

## Aim

To generate random numbers from uniform and exponential distributions, compare their properties with theory, and use exponential gaps to simulate customer arrivals at a billing counter.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [continuous-distributions-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/continuous-distributions-practical.ipynb) (click *Download raw file*). No data file is needed: the numbers are simulated.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/continuous-distributions-practical.ipynb) instead.
- **Revise first:** [[continuous-distributions]] Q3 (uniform) and Q4 (exponential); [[discrete-distributions]] Q5 (Poisson).

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `continuous-distributions-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Uniform and Exponential Random Numbers (ABA Unit 2, Practical 4)**.
2. ==Step 1: Uniform random numbers== ⭐
   ```python
   # Step 1. Uniform: 10,000 delivery times between 20 and 40 minutes
   import numpy as np
   import pandas as pd
   from scipy import stats

   rng = np.random.default_rng(2026)
   u = rng.uniform(20, 40, size=10_000)
   print(f"Mean {u.mean():.2f} (theory {(20 + 40) / 2})   SD {u.std(ddof=1):.2f} (theory {20 / np.sqrt(12):.2f})")
   print(f"P(25 <= X <= 30): simulated {((u >= 25) & (u <= 30)).mean():.4f}, theory {5 / 20:.4f}")
   ```
   → You should see `Mean 30.11 (theory 30.0)   SD 5.76 (theory 5.77)`.
3. ==Step 2: Exponential gaps: scale is the mean== ⭐
   ```python
   # Step 2. Exponential: 10,000 gaps between customers, mean 2 minutes (30 customers an hour)
   g = rng.exponential(scale=2, size=10_000)        # scale = mean = 1 / rate
   print(f"Mean {g.mean():.3f} (theory 2)   SD {g.std(ddof=1):.3f} (theory 2)")
   print(f"P(gap > 3 min) : simulated {(g > 3).mean():.4f}, theory {np.exp(-0.5 * 3):.4f}")
   print(f"P(gap <= 1 min): simulated {(g <= 1).mean():.4f}, theory {1 - np.exp(-0.5 * 1):.4f}")
   ```
   → You should see `Mean 1.975 (theory 2)   SD 1.991 (theory 2)`.
4. ==Step 3: Check the memoryless property==
   ```python
   # Step 3. Memoryless: having waited 3 minutes, is a further 2-minute wait just as likely?
   print(f"P(gap > 5 | gap > 3) = {(g[g > 3] > 5).mean():.4f}")
   print(f"P(gap > 2)           = {(g > 2).mean():.4f}   theory for both: {np.exp(-0.5 * 2):.4f}")
   ```
   → You should see `P(gap > 5 | gap > 3) = 0.3643`.
5. ==Step 4: Histograms with density curves==
   ```python
   # Step 4. Histograms with the theoretical density curves
   import matplotlib.pyplot as plt

   fig, axes = plt.subplots(1, 2, figsize=(9, 3.2))
   axes[0].hist(u, bins=40, density=True, color="tab:blue", alpha=0.6)
   axes[0].plot([20, 20, 40, 40], [0, 1 / 20, 1 / 20, 0], color="tab:orange", lw=2)
   axes[0].set_title("Uniform, 20 to 40 minutes")
   axes[1].hist(g, bins=60, range=(0, 15), density=True, color="tab:blue", alpha=0.6)
   x = np.linspace(0, 15, 300)
   axes[1].plot(x, stats.expon.pdf(x, scale=2), color="tab:orange", lw=2)
   axes[1].set_title("Exponential, mean 2 minutes")
   for ax in axes:
       ax.set_yticks([])
   plt.show()
   ```
   → You should see two histograms: a flat uniform one and a falling exponential one, each matching an orange curve.
6. ==Step 5: Count arrivals per hour== ⭐
   ```python
   # Step 5. Simulate 10,000 hours of arrivals by adding up exponential gaps
   gaps = rng.exponential(scale=2, size=(10_000, 80))   # 80 gaps per hour is always enough here
   arrival_times = gaps.cumsum(axis=1)
   counts = (arrival_times <= 60).sum(axis=1)           # customers arriving within 60 minutes
   print(f"Customers per hour: mean {counts.mean():.2f}, variance {counts.var(ddof=1):.2f} (Poisson: both 30)")
   table = pd.DataFrame({"simulated": pd.Series(counts).value_counts(normalize=True).sort_index(),
                         "Poisson(30)": stats.poisson.pmf(np.arange(counts.max() + 1), 30)[pd.Series(counts).value_counts().sort_index().index]})
   print(table.loc[[20, 25, 30, 35, 40]].round(4).to_string())
   ```
   → You should see `Customers per hour: mean 30.12, variance 29.61 (Poisson: both 30)`.
7. ==Step 6: Inverse transform from uniform== ⭐
   ```python
   # Step 6. Every distribution can be built from uniform numbers (inverse transform)
   r = rng.random(10_000)                 # uniform on 0 to 1
   expo = -2 * np.log(1 - r)              # turns uniform numbers into exponential gaps, mean 2
   print(f"From uniform numbers: mean {expo.mean():.3f}, SD {expo.std(ddof=1):.3f} (exponential theory: 2 and 2)")
   ```
   → You should see `From uniform numbers: mean 1.971, SD 2.001 (exponential theory: 2 and 2)`.

## Verify it worked

- Step 1: mean ≈ 30 and SD ≈ 5.77, the uniform theory values.
- Step 5: customers per hour have mean ≈ variance ≈ 30 (Poisson).

## Output

### Step 1

```output
Mean 30.11 (theory 30.0)   SD 5.76 (theory 5.77)
P(25 <= X <= 30): simulated 0.2488, theory 0.2500
```

### Step 2

```output
Mean 1.975 (theory 2)   SD 1.991 (theory 2)
P(gap > 3 min) : simulated 0.2196, theory 0.2231
P(gap <= 1 min): simulated 0.3967, theory 0.3935
```

### Step 3

```output
P(gap > 5 | gap > 3) = 0.3643
P(gap > 2)           = 0.3610   theory for both: 0.3679
```

### Step 4

![Two histograms. Left: 10,000 uniform delivery times between 20 and 40 minutes, roughly flat and matching an orange rectangle. Right: 10,000 exponential gaps with mean 2 minutes, tallest near 0 and falling away, matching an orange decreasing curve](../../assets/img/prob-stats/continuous-distributions-practical-step4.png)

### Step 5

```output
Customers per hour: mean 30.12, variance 29.61 (Poisson: both 30)
    simulated  Poisson(30)
20     0.0124       0.0134
25     0.0516       0.0511
30     0.0732       0.0726
35     0.0473       0.0453
40     0.0132       0.0139
```

### Step 6

```output
From uniform numbers: mean 1.971, SD 2.001 (exponential theory: 2 and 2)
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **Your numbers differ slightly from the note:** cells were run out of order or more than once, so the random generator moved on. **Fix:** *Kernel → Restart Kernel and Run All Cells*.
- **Exponential gaps with mean 0.5 instead of 2:** the rate was passed as `scale`. **Fix:** NumPy's `scale` is the mean, 1/rate: `rng.exponential(scale=2)` for 30 customers an hour.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Exponential gaps between customers (mean 2 minutes) produce Poisson counts per hour (mean ≈ variance ≈ 30), and both distributions can be built from uniform random numbers.

## Why it works

`rng.uniform(20, 40, size=10_000)` spreads values evenly from 20 to 40: mean $(a+b)/2 = 30$, SD $(b-a)/\sqrt{12} = 5.77$. `rng.exponential(scale=2)` takes the **mean** gap, 2 minutes, which is 1 ÷ the rate (0.5 per minute = 30 an hour). For an exponential the mean and SD are equal, and $P(X > t) = e^{-t/2}$. `density=True` scales each histogram to area 1 so it can sit under the density curve. `np.cumsum` adds the gaps into arrival times; 80 gaps an hour is always enough to pass 60 minutes. $-2\ln(1 - U)$ turns uniform $U$ into exponential gaps (inverse transform). The seed 2026 fixes the numbers.

## Try it

Customers arrive at 45 per hour. Simulate 10,000 gaps. What is the mean gap, and what is the probability of a gap longer than 2 minutes?

Start from: the rate is 45/60 per minute, so `scale = 60 / 45`.

> [!answer]- Answer
> ```python
> rng = np.random.default_rng(1)
> gaps45 = rng.exponential(scale=60 / 45, size=10_000)   # mean gap = 60/45 minutes
> print(f"Mean gap {gaps45.mean():.3f} min (theory {60/45:.3f})")
> print(f"P(gap > 2 min): simulated {(gaps45 > 2).mean():.4f}, theory {np.exp(-45/60 * 2):.4f}")
> ```
> ```output
> Mean gap 1.335 min (theory 1.333)
> P(gap > 2 min): simulated 0.2226, theory 0.2231
> ```
> Faster arrivals mean shorter gaps: a 2-minute break now happens about 22% of the time, against 37% at 30 customers an hour.

## Viva questions

1. How do you generate uniform random numbers between a and b in NumPy?
2. What is the `scale` of NumPy's exponential, and how is it related to the rate λ?
3. Why are the mean and SD of the exponential distribution equal?
4. Explain memorylessness using Step 3's numbers.
5. How did Step 5 turn exponential gaps into Poisson counts?
6. What is the inverse transform method, and why does simulation software need it?

## Flashcards

NumPy: uniform random numbers on (a, b)? :: rng.uniform(a, b, size=n)
NumPy: exponential random numbers with mean m? :: rng.exponential(scale=m, size=n)
Exponential scale vs rate? :: scale = mean = 1 / rate
Inverse transform for an exponential with mean m? :: x = −m × ln(1 − U), with U uniform on (0, 1)
Gaps between Poisson arrivals follow which distribution? :: Exponential

## Sources

- [SciPy documentation: scipy.stats.expon and scipy.stats.poisson](https://docs.scipy.org/doc/scipy/reference/stats.html)
- [NumPy documentation: Random Generator](https://numpy.org/doc/stable/reference/random/generator.html)
