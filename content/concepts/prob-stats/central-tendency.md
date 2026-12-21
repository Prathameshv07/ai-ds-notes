---
id: central-tendency
title: Measures of Central Tendency
subject: prob-stats
level: foundation
type: theory
prerequisites: []
related: [dispersion, quartiles-and-percentiles, skewness-and-kurtosis, types-of-variables, exploratory-data-analysis, central-tendency-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 1
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 2: Frequency Distributions and Measures of Central Tendency"
  - "Freedman, Pisani & Purves, Statistics, 4th ed., Norton, 2007, Ch. 4: The Average and the Standard Deviation"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Section 1.3.5.1: Measures of Location"
---

## Hook

A Pune startup advertises: "Average salary here: ₹25.4 lakh a year." You apply, get the offer, and it says ₹6 lakh.

Nobody lied. The company has 10 people. Nine earn ₹6 lakh each; the founder pays himself ₹2 crore. Add all ten salaries (₹254 lakh) and divide by 10: ₹25.4 lakh. True, and useless to you.

The middle salary, ₹6 lakh, tells the real story. Choosing the right "average" is the first decision in describing any data, and choosing the wrong one is the easiest way to mislead.

## Explained

### Q1. What is central tendency? Explain the arithmetic mean and the weighted mean. ⭐

==A measure of central tendency is a single value that represents the centre, or typical value, of a dataset.== The three main ones are the mean, the median and the mode.

$$\bar{x} = \frac{\sum x}{n}, \qquad \bar{x}_w = \frac{\sum w x}{\sum w}$$

- ==**Arithmetic mean:** the sum of the values divided by their number.== Footfall 120, 150, 90 → $360/3 = 120$.
- ==It uses every value== and suits further calculation.
- ==One extreme value pulls it strongly==, as the founder's salary did.
- ==Deviations from the mean always add up to zero==: $\sum (x - \bar{x}) = 0$.
- ==**Weighted mean:** used when some values count more than others==; each value is multiplied by its weight $w$.

**Everyday example, SGPA:** grade points 8, 7, 9, 10 in subjects of 4, 4, 2, 2 credits. $\sum wx = 32 + 28 + 18 + 20 = 98$, $\sum w = 12$, SGPA $= 98/12 = 8.17$. The simple mean, 8.5, is too high, because the two high grades are in 2-credit subjects.

```flow
book-open: Grade × credits for each subject -> plus: Add them: 98 -> divide: Divide by total credits 12 -> award: SGPA 8.17
```

### Q2. Define the median and the mode. Nine students took 12, 15, 11, 15, 18, 20, 15, 14 and 22 minutes to finish a quiz. Find the mean, median and mode. ⭐

- ==**Median:** the middle value when the data are arranged in order.== ==Odd $n$: the value at position (n + 1)/2==; ==even $n$: the mean of the two middle values==.
- ==The median is robust==: change the largest value to 1,000 and it does not move. Incomes and house prices are reported as medians.
- ==**Mode:** the value that occurs most often.== A dataset can have one mode, two (bimodal), several or none.
- ==The mode is the only average for categories==: the most popular payment method (UPI, card, cash).

**Calculation:**
1. Mean: sum $= 142$, $n = 9$, $\bar{x} = 142/9 = 15.78$ min.
2. Median: ordered 11, 12, 14, 15, **15**, 15, 18, 20, 22; position $(9 + 1)/2 = 5$ → 15 min.
3. Mode: 15 appears three times → 15 min.
4. The mean is a little above the median because 20 and 22 pull it up: a mild right skew.

```mermaid
flowchart LR
  accTitle: Finding the median of nine quiz times
  accDescr: The nine times in order are 11, 12, 14, 15, 15, 15, 18, 20 and 22. Four values lie on each side of the fifth value, 15, which is the median.
  A[11] --- B[12] --- C[14] --- D[15] --- E((15: 5th, median)) --- F[15] --- G[18] --- H[20] --- I[22]
```

### Q3. Compare the mean, median and mode. Which average should be used when? ⭐

| Average | Merits | Demerits |
|---|---|---|
| Mean | ==Uses every value==; rigidly defined; suits further calculation | ==Pulled by extreme values==; may be a value that never occurs |
| Median | ==Not affected by extreme values==; works for ordered data | ==Ignores the size of most values==; less suited to further calculation |
| Mode | ==Only average for categories==; easy to spot | ==May not exist or not be unique==; ignores most values |

Everyday example: the startup in the hook. The mean salary (₹25.4 lakh) describes the payroll; the median and mode (₹6 lakh) describe a typical employee. Salaries are skewed by one huge value, so report the median.

```mermaid
flowchart TD
  accTitle: Choosing a measure of central tendency
  accDescr: If the data are categories without order, use the mode. If they are ordered categories, use the median. If they are numbers, check for skew or outliers: with skew or outliers use the median, otherwise use the mean.
  A{What kind of data?} -->|Categories, no order| M[Mode]
  A -->|Ordered categories| D[Median]
  A -->|Numbers| B{Skewed or outliers?}
  B -->|Yes| D
  B -->|No| N[Mean]
```

## Quick quiz

### Q4. What are the requisites of a good average?

A good average should be:
- rigidly defined (everyone gets the same answer);
- easy to understand and calculate;
- based on all the observations;
- not unduly affected by extreme values;
- suitable for further calculation;
- stable from sample to sample.

No single average has all six, which is why we need three.

### Q5. Seven customers' bills (₹) at a store one morning were 120, 250, 180, 250, 300, 220 and 2,400 (a caterer buying in bulk). Find the mean and the median, with and without the caterer. Which describes a typical customer?

- With the caterer: mean $= 3720/7 =$ ₹531.43; median (4th of 7) = ₹250.
- Without: mean $= 1320/6 =$ ₹220; median $= (220 + 250)/2 =$ ₹235.

One bulk buyer more than doubled the mean but moved the median only ₹15. The **median** describes a typical customer.

## Summary

- Central tendency = one value that represents the centre of the data: mean, median, mode.
- Mean $\bar{x} = \sum x / n$; weighted mean $\sum wx / \sum w$ (SGPA, average price).
- Median = middle value of the ordered data, at position $(n+1)/2$; robust to outliers.
- Mode = most frequent value; the only average for categories.
- Symmetric numbers → mean; skewed data or outliers → median; categories → mode.
- Mistake to avoid: averaging rates or grade points without their weights.
