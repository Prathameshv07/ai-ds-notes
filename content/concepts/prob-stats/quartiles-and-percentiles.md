---
id: quartiles-and-percentiles
title: Quartiles and Percentiles
subject: prob-stats
level: foundation
type: theory
prerequisites: [central-tendency]
related: [dispersion, skewness-and-kurtosis, distribution-plots, exploratory-data-analysis-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 0.5
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 2 (partition values) and Ch. 3 (quartile deviation)"
  - "Hyndman & Fan, Sample Quantiles in Statistical Packages, The American Statistician, 50(4), 361–365, 1996"
  - "pandas documentation: Series.quantile, https://pandas.pydata.org/docs/reference/api/pandas.Series.quantile.html"
---

## Hook

Line up all 40 students of a class by their test marks, lowest at the left, highest at the right. Now cut the line into four equal groups of 10.

- The student where the first group ends marks **Q1**: a quarter of the class scored less.
- The middle of the line marks the **median (Q2)**; the end of the third group marks **Q3**.
- A student who beats 36 of the 40 stands at the **90th percentile**, whatever her actual marks.

Now replace the topper's 92 with a perfect 100. The range of marks changes, but the middle 20 students, between Q1 and Q3, do not move at all. Positions in an ordered line answer questions that an average cannot: *where do I stand?*

## Explained

### Q1. What are quartiles, deciles and percentiles? How are they calculated? ⭐

==Quartiles, deciles and percentiles are positional averages==: ==values that divide ordered data into 4, 10 and 100 equal parts==.

| Measure | Values | Example |
|---|---|---|
| Quartiles | $Q_1, Q_2, Q_3$ | 25% of values lie below $Q_1$ |
| Deciles | $D_1 \dots D_9$ | 90% lie below $D_9$ |
| Percentiles | $P_1 \dots P_{99}$ | 90% lie below $P_{90}$ |

- ==The median is the common middle==: $Q_2 = D_5 = P_{50}$; also $Q_1 = P_{25}$, $Q_3 = P_{75}$.
- ==Arrange the data in ascending order== first.
- ==Find the position==: $Q_k$ at $\frac{k(n+1)}{4}$, $D_k$ at $\frac{k(n+1)}{10}$, $P_k$ at $\frac{k(n+1)}{100}$.
- ==Interpolate a fractional position==. For the 40 students, $Q_1$ is at $41/4 = 10.25$: the 10th student's marks plus 0.25 of the gap to the 11th.

```mermaid
flowchart LR
  accTitle: Quartiles split ordered data into four parts
  accDescr: Ordered data run from the minimum to Q1, the median, Q3 and the maximum. Each of the four gaps holds 25 percent of the values.
  A[Minimum] -- 25% --> B[Q1] -- 25% --> C[Median Q2] -- 25% --> D[Q3] -- 25% --> E[Maximum]
```

### Q2. What are the interquartile range and the quartile deviation? A customer's waiting times (minutes) at a bank counter on 7 visits were 10, 14, 18, 22, 25, 30, 41. Find Q1, Q3, the quartile deviation and its coefficient. ⭐

- ==The **interquartile range** is the spread of the middle 50%==: IQR $= Q_3 - Q_1$.
- ==The **quartile deviation** is half the IQR==: QD $= \frac{Q_3 - Q_1}{2}$. ==Its coefficient has no units==: $\frac{Q_3 - Q_1}{Q_3 + Q_1}$.
- ==They are robust==: they ignore the lowest and highest 25%, so one extreme value hardly moves them.
- ==The 1.5 × IQR rule flags outliers==: values below $Q_1 - 1.5\,\text{IQR}$ or above $Q_3 + 1.5\,\text{IQR}$.

**Calculation** ($n = 7$, so $n + 1 = 8$):
1. $Q_1$ at position $8/4 = 2$ → 14; $Q_3$ at position $3 \times 8/4 = 6$ → 30.
2. IQR $= 16$; QD $= 16/2 = 8$ minutes; coefficient $= 16/44 = 0.36$.
3. Fences: $14 - 24 = -10$ and $30 + 24 = 54$. ==41 minutes is not an outlier==: long, but within the normal spread.

![Box plot of the waiting times: whiskers from 10 to 41, a box from Q1 = 14 to Q3 = 30 with the median at 22, IQR 16 marked under the box, and dashed fences at −10 and 54, so no point lies outside them](../../assets/img/prob-stats/quartile-boxplot.png)

## Quick quiz

### Q3. Distinguish between a percentage and a percentile.

- A **percentage** is a part out of 100: 85 marks out of 100 is 85%.
- A **percentile** is a position among others: the 85th percentile is the value below which 85% of the data lie.

A 60% score can be the 99th percentile in a very tough exam, as in CAT.

## Summary

- Quartiles, deciles and percentiles split ordered data into 4, 10 and 100 equal parts.
- Position of $Q_k$: $k(n+1)/4$; interpolate if it is a fraction.
- Median $= Q_2 = D_5 = P_{50}$.
- IQR $= Q_3 - Q_1$; QD $= (Q_3 - Q_1)/2$; coefficient of QD $= (Q_3 - Q_1)/(Q_3 + Q_1)$.
- Outlier fences: $Q_1 - 1.5\,\text{IQR}$ and $Q_3 + 1.5\,\text{IQR}$.
- Mistake to avoid: calling a percentile a percentage. The 90th percentile is a position, not 90 marks.
