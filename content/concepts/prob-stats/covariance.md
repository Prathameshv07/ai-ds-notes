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

==Covariance measures the direction of the linear relationship between two variables.==

$$\text{Cov}(x, y) = s_{xy} = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{n - 1}$$

- ==Find each value's deviation== from its own mean, ==multiply the two deviations== of each pair, then ==average the products==.
- ==**Positive:** the variables move together== (temperature and ice-cream).
- ==**Negative:** they move in opposite directions== (temperature and chai).
- ==**Near zero:** no linear pattern.==

**Calculation:** $\bar{x} = 160/5 = 32$, $\bar{y} = 300/5 = 60$.

| $x - \bar{x}$ | −6 | −2 | 0 | 3 | 5 |
|---|---|---|---|---|---|
| $y - \bar{y}$ | −20 | −2 | −5 | 10 | 17 |
| Product | 120 | 4 | 0 | 30 | 85 |

Sum $= 239$, so $\text{Cov} = 239/4 = 59.75$ (°C × ice-creams). Positive: hotter days sell more ice-cream.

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

### Q2. Distinguish between covariance and correlation. ⭐

==Correlation is covariance made unit-free==: $r = \frac{\text{Cov}(x, y)}{s_x \, s_y}$.

| Point | Covariance | Correlation |
|---|---|---|
| ==What it shows== | Direction of the linear relationship | Direction **and** strength |
| ==Units== | Unit of $x$ × unit of $y$ | No units |
| ==Range== | Any value | Between −1 and +1 |
| ==Change of units== | Changes | Unchanged |
| ==Judging strength== | Impossible: the size depends on units | $\lvert r \rvert$ near 1 means strong |

Everyday example: measure the same five days in °F instead of °C. Every temperature deviation is multiplied by 1.8, so the covariance becomes $1.8 \times 59.75 = 107.55$, but the relationship has not changed at all, and [[correlation]] stays 0.97.

```flow
thermometer: Covariance 59.75 -> divide: Divide by both SDs -> gauge: Correlation r = 0.97
```

## Quick quiz

### Q3. Why can't the size of a covariance tell you how strong a relationship is?

Because its **size depends on the units** of both variables. The same five days give 59.75 in °C and 107.55 in °F; sales in hundreds of ice-creams would shrink it a hundredfold. Covariance gives the **direction** reliably, but only correlation, which divides by both SDs, can show the **strength**.

## Summary

- Covariance = direction of the linear relationship between two variables.
- $\text{Cov}(x, y) = \sum (x - \bar{x})(y - \bar{y}) / (n - 1)$; divide by $N$ for a population.
- Positive: move together; negative: move opposite; near 0: no linear pattern.
- Its unit is (unit of $x$) × (unit of $y$); correlation = covariance ÷ $(s_x s_y)$.
- Mistake to avoid: calling a large covariance "strong". Its size changes with the units; judge strength with correlation.
