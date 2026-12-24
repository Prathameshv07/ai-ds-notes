---
id: covariance
title: Covariance
subject: prob-stats
level: foundation
type: theory
prerequisites: [dispersion]
related: [correlation, scatter-plot, correlation-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 0.5
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 10: Correlation and Regression"
  - "Freedman, Pisani & Purves, Statistics, 4th ed., Norton, 2007, Ch. 8: Correlation"
  - "pandas documentation: Series.cov, https://pandas.pydata.org/docs/reference/api/pandas.Series.cov.html"
---

## Hook

Think of a small shop on FC Road in Pune that sells both ice-cream and chai. In April, when the afternoon touches 38 °C, the ice-cream freezer empties by evening and the chai kettle hardly moves. In the cool December mornings, it is the other way round.

- Temperature and ice-cream sales **rise and fall together**.
- Temperature and chai sales **move in opposite directions**.

Every measure so far (mean, SD, quartiles) describes one variable at a time. Business questions are usually about two: does temperature go with sales, does price go with demand, does advertising go with revenue? Covariance is the first measure of how two variables move together.

## Explained

### Q1. What is covariance? Explain its formula and interpretation. On five days, Pune's temperature x (°C) was 26, 30, 32, 35, 37 and the shop sold y = 40, 58, 55, 70, 77 ice-creams. Find the covariance. ⭐

**In simple words.** Covariance tells us whether two things go up together or move in opposite directions, like temperature and ice-cream sales. A positive covariance means they rise together. A negative covariance means one rises when the other falls.

**Picture it.** Take each day and ask two questions. Was it hotter or cooler than the average day? Did the shop sell more or fewer ice-creams than on an average day?
- A hot day with high sales: both above average. They **agree**.
- A cool day with low sales: both below average. They also **agree**.
- A hot day with low sales: one above, one below. They **disagree**.

If most days agree, the covariance is positive. If most days disagree, it is negative.

**The idea in numbers.** For each day, find how far the temperature is from its mean, and how far the sales are from their mean. These distances are called **deviations**. Multiply the two deviations. If both are on the same side of their means, the product is positive (minus × minus is also plus). If they are on opposite sides, the product is negative. Covariance is roughly the average of these products:

$$\text{Cov}(x, y) = \frac{\sum (x - \bar{x})(y - \bar{y})}{n - 1}$$

- $x, y$: the two values for one day (temperature, ice-creams sold)
- $\bar{x}, \bar{y}$: their means
- $n$: the number of days (pairs); we divide by $n - 1$ because the data are a sample

**Calculation.** $\bar{x} = 160/5 = 32$ °C and $\bar{y} = 300/5 = 60$ ice-creams.

| Day | $x$ | $y$ | $x - \bar{x}$ | $y - \bar{y}$ | Product |
|---|---|---|---|---|---|
| 1 | 26 | 40 | −6 | −20 | 120 |
| 2 | 30 | 58 | −2 | −2 | 4 |
| 3 | 32 | 55 | 0 | −5 | 0 |
| 4 | 35 | 70 | 3 | 10 | 30 |
| 5 | 37 | 77 | 5 | 17 | 85 |
| | | | | **Sum** | **239** |

Why each column: the deviations show which side of average each day is on; the product is positive when the two agree. Every day here agrees (or is exactly average), so the sum is positive.

$$\text{Cov}(x, y) = \frac{239}{5 - 1} = 59.75$$

**What the answer means.** The covariance is positive, so hotter days go with more ice-cream sales. Do not read anything into the size, 59.75: its unit is "°C × ice-creams", which has no everyday meaning. Covariance tells us the **direction**, not the strength.

**Exam points**
1. ==Covariance measures the direction of the linear relationship between two variables==, that is, whether they tend to move together along a straight-line pattern.
2. ==It is the average product of the deviations from the means==: $\text{Cov}(x, y) = \sum (x - \bar{x})(y - \bar{y})/(n - 1)$ for a sample, or divided by $N$ for a whole population.
3. ==A positive covariance means the variables move together==, like temperature and ice-cream sales.
4. ==A negative covariance means they move in opposite directions==, like temperature and chai sales.
5. ==A covariance near zero means there is no straight-line pattern==; its size depends on the units, so it cannot show strength.

```mermaid
flowchart TD
  accTitle: Sign of covariance from the four quadrants
  accDescr: For each pair, the two deviations from the means are multiplied. Points above both means or below both means give positive products. Points high on one variable and low on the other give negative products. Whichever kind dominates the sum gives the sign of the covariance.
  A[Multiply x − x̄ by y − ȳ for each pair] --> B[Above both means or below both: product +]
  A --> C[High on one, low on the other: product −]
  B --> D{Which products dominate?}
  C --> D
  D -->|Positive| P[Cov > 0: move together]
  D -->|Negative| N[Cov < 0: move opposite]
  D -->|Balanced| Z[Cov ≈ 0: no linear pattern]
```

**Exam method:** find both means, make the deviation table, add the products, divide by $n - 1$, then state the direction in one line.

**Remember:** *same side, plus; opposite side, minus.*

### Q2. Distinguish between covariance and correlation. ⭐

**In simple words.** Both tell us how two things move together. Covariance tells us only the **direction**: together or opposite. Correlation tells us the direction **and the strength**, as a number between −1 and +1. Correlation is simply covariance with the units removed.

**Picture it.** Measure the same five days in °F instead of °C. Every temperature deviation becomes 1.8 times bigger, so the covariance jumps from 59.75 to $1.8 \times 59.75 = 107.55$. But nothing about the shop has changed: hot days still sell more ice-cream. The correlation stays at 0.97 in both units, because it divides out the units.

```flow
thermometer: Covariance 59.75 -> divide: Divide by both SDs -> gauge: Correlation r = 0.97
```

**Exam points**
1. ==Correlation is covariance divided by the two standard deviations==: $r = \text{Cov}(x, y)/(s_x s_y)$, where $s_x$ and $s_y$ are the SDs of $x$ and $y$.
2. ==Covariance shows only the direction, while correlation shows direction and strength.==
3. ==Covariance has units== (unit of $x$ × unit of $y$), ==while correlation has no units.==
4. ==Covariance can take any value, while correlation always lies between −1 and +1.==
5. ==Changing the units changes the covariance but not the correlation==: °C or °F, rupees or lakhs, the correlation is the same.

**Remember:** *covariance points the way; correlation also says how strongly.*

## Quick quiz

### Q3. Why can't the size of a covariance tell you how strong a relationship is?

Because its **size depends on the units** of both variables. The same five days give 59.75 in °C and 107.55 in °F; counting sales in hundreds of ice-creams would shrink it a hundredfold. Covariance gives the **direction** reliably, but only correlation, which divides by both SDs, can show the **strength** ([[correlation]]).

## Summary

- Covariance = direction of the linear relationship between two variables.
- $\text{Cov}(x, y) = \sum (x - \bar{x})(y - \bar{y}) / (n - 1)$; divide by $N$ for a population.
- Positive: move together; negative: move opposite; near 0: no linear pattern.
- Its unit is (unit of $x$) × (unit of $y$); correlation = covariance ÷ $(s_x s_y)$.
- Mistake to avoid: calling a large covariance "strong". Its size changes with the units; judge strength with correlation.
