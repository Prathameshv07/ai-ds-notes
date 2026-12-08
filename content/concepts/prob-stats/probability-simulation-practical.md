---
id: probability-simulation-practical
title: Simulating Probability Experiments
subject: prob-stats
level: foundation
type: practical
practical: 1
syllabus: [UDSVI-006]
unit: 2
prerequisites: [probability-basics]
related: [conditional-probability-practical, discrete-distributions]
time: 45 min
status: draft
sources:
  - "NumPy documentation: Random Generator, https://numpy.org/doc/stable/reference/random/generator.html"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Aim

To simulate probability experiments (coin tosses, dice rolls and customer visits) using Python, and to see how simulated relative frequencies approach theoretical probabilities.

## Before the lab

- **Software:** Jupyter Notebook (Anaconda). pandas, NumPy, SciPy and Matplotlib come with Anaconda; nothing else to install.
- **Files:** download [probability-simulation-practical.ipynb](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/probability-simulation-practical.ipynb) and the dataset [sahyadri-mart-sales.csv](https://github.com/Prathameshv07/ai-ds-notes/blob/main/content/assets/data/sahyadri-mart-sales.csv) (on each page, click *Download raw file*) and put both **in the same folder**. The first cell reads the CSV by its file name.
- **Phone only?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/prob-stats/probability-simulation-practical.ipynb) instead and, in the first cell, use the commented `# df = pd.read_csv("https://…")` line in place of the line above it.
- **Revise first:** [[probability-basics]] Q2 (empirical probability) and Q6 (law of large numbers); [[discrete-distributions]] Q4 (binomial).
- **Know the data:** skim the dataset's data card (`content/assets/data/sahyadri-mart-sales.md`): one row is one store on one day, 16 columns.

## Steps

1. Open the notebook in Jupyter: start *Anaconda Navigator → Jupyter Notebook*, go to your folder and click `probability-simulation-practical.ipynb`. Run each cell with **Shift+Enter**, in order.
   → You should see the title **Simulating Probability Experiments (ABA Unit 2, Practical 1)**.
2. ==Step 1: Seeded random generator== ⭐
   ```python
   # Step 1. Set up a random number generator (fixed seed: everyone gets the same numbers)
   import numpy as np
   import pandas as pd

   df = pd.read_csv("sahyadri-mart-sales.csv", parse_dates=["date"])   # the CSV sits beside this notebook
   # Colab on a phone (no file to download)? Use this line instead:
   # df = pd.read_csv("https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sahyadri-mart-sales.csv", parse_dates=["date"])

   rng = np.random.default_rng(2026)
   print("Ten rolls of a die:", rng.integers(1, 7, size=10))
   ```
   → You should see `Ten rolls of a die: [6 2 1 4 3 3 1 3 4 3]`.
3. ==Step 2: Toss a coin with rng.integers== ⭐
   ```python
   # Step 2. Toss a fair coin n times and find the share of heads
   for n in [10, 100, 1_000, 100_000]:
       tosses = rng.integers(0, 2, size=n)          # 1 = heads, 0 = tails
       print(f"n = {n:>7,}: share of heads = {tosses.mean():.4f}")
   ```
   → You should see `n =      10: share of heads = 0.7000`.
4. ==Step 3: Plot the running share of heads== ⭐
   ```python
   # Step 3. Law of large numbers: the running share of heads settles near 0.5
   import matplotlib.pyplot as plt

   tosses = rng.integers(0, 2, size=5_000)
   running = tosses.cumsum() / np.arange(1, 5_001)
   fig, ax = plt.subplots(figsize=(7, 3.5))
   ax.plot(np.arange(1, 5_001), running, color="tab:blue")
   ax.axhline(0.5, color="tab:orange", ls="--", label="True probability 0.5")
   ax.set_xscale("log")
   ax.set_xlabel("Number of tosses (log scale)")
   ax.set_ylabel("Share of heads so far")
   ax.legend()
   plt.show()
   print(f"After 10 tosses: {running[9]:.2f} | after 100: {running[99]:.2f} | after 5,000: {running[-1]:.3f}")
   ```
   → You should see a line that swings widely at first, then settles on the dashed 0.5 line, then the line `After 10 tosses: 0.40 | after 100: 0.48 | after 5,000: 0.501`.
5. ==Step 4: Roll a die 60,000 times==
   ```python
   # Step 4. Roll a die 60,000 times: each face should appear about 1/6 of the time
   rolls = rng.integers(1, 7, size=60_000)
   freq = pd.Series(rolls).value_counts().sort_index()
   print(pd.DataFrame({"count": freq, "share": (freq / len(rolls)).round(4)}).to_string())
   print(f"Theory: 1/6 = {1/6:.4f}")
   ```
   → You should see `1  10038  0.1673`.
6. ==Step 5: Simulate buyers with a probability== ⭐
   ```python
   # Step 5. Simulate customers: 1,257 visitors a day, each buys with probability 0.64
   visitors, p_buy = 1257, 0.64
   buys = rng.random(visitors) < p_buy              # True if this visitor buys
   print("Buyers on one simulated day:", buys.sum(), f"(expected {visitors * p_buy:.0f})")
   days = rng.binomial(n=visitors, p=p_buy, size=731)   # 731 simulated days in one line
   print(f"Over 731 simulated days: mean buyers {days.mean():.1f}, SD {days.std(ddof=1):.1f}")
   ```
   → You should see `Buyers on one simulated day: 816 (expected 804)`.
7. ==Step 6: Compare with real conversion==
   ```python
   # Step 6. Compare with the real S05 store: does real conversion vary more than chance alone?
   s05 = df[df["store_id"] == "S05"]
   real_conv = s05["transactions"] / s05["footfall"]
   sim_conv = days / visitors
   print(f"Real S05 conversion : mean {real_conv.mean():.3f}, SD {real_conv.std():.4f}")
   print(f"Simulated conversion: mean {sim_conv.mean():.3f}, SD {sim_conv.std(ddof=1):.4f}")
   ```
   → You should see `Real S05 conversion : mean 0.635, SD 0.0393`.

## Verify it worked

- Step 2's share of heads gets close to 0.5 as n grows (0.4995 at 100,000 tosses).
- Step 4: every face's share is within 0.001 of 1/6 = 0.1667.

## Output

### Step 1

```output
Ten rolls of a die: [6 2 1 4 3 3 1 3 4 3]
```

### Step 2

```output
n =      10: share of heads = 0.7000
n =     100: share of heads = 0.4600
n =   1,000: share of heads = 0.4850
n = 100,000: share of heads = 0.4995
```

### Step 3

![Line chart of the running share of heads over 5,000 coin tosses on a log scale. It swings widely in the first 20 tosses, between 0 and 0.55, then settles onto the dashed line at 0.5 after a few hundred tosses](../../assets/img/prob-stats/probability-simulation-practical-step3.png)

```output
After 10 tosses: 0.40 | after 100: 0.48 | after 5,000: 0.501
```

### Step 4

```output
   count   share
1  10038  0.1673
2  10023  0.1670
3   9999  0.1666
4   9941  0.1657
5   9997  0.1666
6  10002  0.1667
Theory: 1/6 = 0.1667
```

### Step 5

```output
Buyers on one simulated day: 816 (expected 804)
Over 731 simulated days: mean buyers 805.4, SD 16.9
```

### Step 6

```output
Real S05 conversion : mean 0.635, SD 0.0393
Simulated conversion: mean 0.641, SD 0.0134
```

## Common errors and fixes

- **`NameError: name 'df' is not defined`** (or `'rng'`, `'np'`, `'stats'`): a cell was run before Step 1, or the kernel was restarted and forgot everything. **Fix:** run the cells again from the first one (*Run → Run All Above Selected Cell*).
- **Your numbers differ slightly from the note:** cells were run out of order or more than once, so the random generator moved on. **Fix:** *Kernel → Restart Kernel and Run All Cells*.
- **A die that never shows 6:** `rng.integers(1, 6)` stops *before* the upper limit. **Fix:** use `rng.integers(1, 7)` for faces 1 to 6.
- **`FileNotFoundError: [Errno 2] No such file or directory: 'sahyadri-mart-sales.csv'`** in the first cell: the CSV is not in the same folder as the notebook, or was saved under another name (for example `sahyadri-mart-sales (1).csv`). **Fix:** move or rename the file so it sits beside the notebook with exactly that name.
- **`HTTPError: HTTP Error 404: Not Found`** (Colab only): the URL in the commented line was changed. **Fix:** uncomment the line exactly as given; with no internet you get a `URLError` instead.
- **`NameError: name 'plt' is not defined`** in a plotting step: the cell was copied without its `import matplotlib.pyplot as plt` line. **Fix:** run the whole cell, including the import.

## Journal

Write in your journal: Aim · Requirements · Main steps (the highlighted step phrases and ⭐ code) · Output · Conclusion.

**Conclusion:** Simulated relative frequencies approach the theoretical probabilities as the number of trials grows (law of large numbers); the simple buying model gets S05's average right but not its day-to-day spread.

## Why it works

`np.random.default_rng(2026)` creates a random generator; the seed 2026 makes everyone get the same numbers. `rng.integers(0, 2, size=n)` gives n values 0 or 1 (the upper limit 2 is excluded), a fair coin; `rng.integers(1, 7)` gives a die from 1 to 6. The share of heads is just `tosses.mean()`, because heads are 1s. Each simulated visitor buys if `rng.random()` (uniform on 0 to 1) is below 0.64, S05's conversion rate, out of 1,257 visitors, its average footfall. `rng.binomial(n=1257, p=0.64, size=731)` does the same for 731 days at once.

## Try it

The 17th-century gambler's question: in 4 rolls of a die, what is the probability of at least one six? Simulate 100,000 games and compare with the exact answer $1 - (5/6)^4$.

Start from: `rolls = rng.integers(1, 7, size=(100_000, 4))`, then check each row for a 6.

> [!answer]- Answer
> ```python
> rng = np.random.default_rng(1)
> rolls = rng.integers(1, 7, size=(100_000, 4))          # 100,000 games of 4 rolls each
> at_least_one_six = (rolls == 6).any(axis=1)
> print(f"Simulated: {at_least_one_six.mean():.4f}   exact: {1 - (5/6)**4:.4f}")
> ```
> ```output
> Simulated: 0.5153   exact: 0.5177
> ```
> Slightly better than even: a bet on "at least one six in four rolls" wins about 52% of the time.

## Viva questions

1. What does `np.random.default_rng(2026)` do, and why fix the seed?
2. State the law of large numbers. How does Step 3 show it?
3. With 10 tosses we got 70% heads. Does that mean the coin is biased? Why not?
4. How does `rng.random(n) < 0.64` simulate a customer who buys with probability 0.64?
5. Why does the real conversion rate vary more than the simulated one?
6. Give one business question you could answer by simulation that is hard to answer with a formula.

## Flashcards

How do you simulate a fair coin in NumPy? :: rng.integers(0, 2, size=n)
How do you simulate a die roll in NumPy? :: rng.integers(1, 7, size=n)
How do you simulate an event with probability p? :: rng.random(n) < p
How do you simulate binomial counts directly? :: rng.binomial(n, p, size=k)
Why set a random seed? :: So the same random numbers, and results, can be reproduced

## Sources

- [NumPy documentation: Random Generator](https://numpy.org/doc/stable/reference/random/generator.html)
- Sahyadri Mart sales dataset: data card in `content/assets/data/sahyadri-mart-sales.md` (synthetic, this site)
