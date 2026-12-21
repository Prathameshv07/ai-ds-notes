---
id: dispersion
title: Measures of Dispersion
subject: prob-stats
level: foundation
type: theory
prerequisites: [central-tendency]
related: [quartiles-and-percentiles, skewness-and-kurtosis, covariance, dispersion-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 1
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 3: Measures of Dispersion, Skewness and Kurtosis"
  - "Freedman, Pisani & Purves, Statistics, 4th ed., Norton, 2007, Ch. 4: The Average and the Standard Deviation"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Section 1.3.5.6: Measures of Scale"
---

## Hook

A selector must pick one batsman for the final. Both average **40** over their last four innings.

| | Innings 1 | 2 | 3 | 4 | Average |
|---|---|---|---|---|---|
| Batsman A | 38 | 41 | 40 | 41 | 40 |
| Batsman B | 0 | 95 | 5 | 60 | 40 |

Same average, completely different players. A gives you about 40 every single time. B might win the match alone, or get out for 0. If the team needs a steady innings, A is the pick, and the average alone could never tell you that.

An average tells you where the data sit. **Dispersion** tells you how much they **vary** around it. In business, that variation is risk: late deliveries, empty shelves, unpredictable cash flow.

## Explained

### Q1. What is dispersion? Explain the absolute and relative measures of dispersion. ⭐

==Dispersion is the extent to which values differ from each other and from their average.== Small dispersion means the average is a good summary; large dispersion means it hides a lot.

- ==**Absolute measures** are in the data's own units== (runs, minutes, ₹).
- ==**Range** is maximum − minimum==: simplest, but uses only two values. Batsman A: 41 − 38 = 3 runs; B: 95 − 0 = 95 runs.
- ==**Quartile deviation** is (Q3 − Q1)/2==: spread of the middle half ([[quartiles-and-percentiles]]).
- ==**Mean deviation and standard deviation**== use every value: the average distance from the mean.
- ==**Relative measures** have no units== (often a %), so they compare datasets with different means or units: ==the coefficient of variation== and the coefficient of range.

```mermaid
flowchart TD
  accTitle: Measures of dispersion
  accDescr: Measures of dispersion split into absolute measures, in the data's units (range, quartile deviation, mean deviation, variance and standard deviation), and relative measures without units (coefficient of range and coefficient of variation).
  A[Measures of dispersion] --> B[Absolute: data's units]
  A --> C[Relative: no units]
  B --> B1[Range]
  B --> B2[Quartile deviation]
  B --> B3[Mean deviation]
  B --> B4[Variance and SD]
  C --> C1[Coefficient of range]
  C --> C2[Coefficient of variation]
```

### Q2. Define variance and standard deviation. A college bus was late by 4, 8, 6, 10 and 12 minutes on five days. Find the range, sample variance, standard deviation and coefficient of variation. ⭐

==Variance is the average squared deviation from the mean==; ==the standard deviation is its square root==, back in the data's own unit.

$$s^2 = \frac{\sum (x - \bar{x})^2}{n - 1}, \qquad s = \sqrt{s^2} \qquad (\text{population: } \sigma^2 = \tfrac{\sum (x - \mu)^2}{N})$$

- ==Deviations always add up to zero==, so we square them before averaging.
- ==Divide by n − 1 for a sample== (Bessel's correction).

**Calculation:**
1. Range: $12 - 4 = 8$ min. Mean: $\bar{x} = 40/5 = 8$ min.
2. Deviations −4, 0, −2, 2, 4; squares 16, 0, 4, 4, 16; sum $= 40$.
3. ==Sample variance: sum of squares ÷ (n − 1)== $= 40/4 = 10$ min².
4. ==SD: square root of the variance== $= \sqrt{10} = 3.16$ min.
5. CV $= 3.16/8 \times 100 = 39.5\%$: the bus's lateness varies a lot from day to day.

```flow
ruler: Deviation x − mean -> square: Square each one -> sigma: Add them up -> divide: Divide by n − 1 -> radical: Take the square root
```

### Q3. What is the coefficient of variation? Use it to decide which batsman in the hook is more consistent. ⭐

$$CV = \frac{s}{\bar{x}} \times 100\%$$

- ==The CV expresses the SD as a percentage of the mean.==
- ==It has no units==, so ==it compares spread between datasets with different means or units==.
- ==Lower CV means more consistent==; higher CV means more variable.

**Batsmen** (mean 40 for both):
- A: squared deviations 4, 1, 0, 1, sum 6; $s = \sqrt{6/3} = 1.41$; CV $= 3.5\%$.
- B: squared deviations 1600, 3025, 1225, 400, sum 6,250; $s = \sqrt{6250/3} = 45.64$; CV $= 114.1\%$.
- ==A is far more consistent.==

Everyday example: a Supermarket's daily footfall has SD 450, an Express store's SD 150. The Supermarket *looks* more erratic, but its mean is 2,200 against 750, so both CVs are about 20%: relative to their size, they are equally steady.

```mermaid
flowchart LR
  accTitle: Comparing the two batsmen by CV
  accDescr: Batsman A has mean 40 and SD 1.41, so his CV is 3.5 percent and he is consistent. Batsman B has mean 40 and SD 45.64, so his CV is 114.1 percent and he is erratic.
  A[Batsman A: SD 1.41] --> A2[CV 3.5%] --> A3[Consistent]
  B[Batsman B: SD 45.64] --> B2[CV 114.1%] --> B3[Erratic]
```

## Quick quiz

### Q4. Why do we divide by n − 1, not n, for a sample variance?

A sample's values sit a little closer to their **own** mean $\bar{x}$ than to the true population mean $\mu$, so the squared deviations come out slightly too small. Dividing by $n - 1$ corrects this underestimate (**Bessel's correction**). Divide by $N$ when the data are the whole group you care about (all 12 stores); by $n - 1$ when they are a sample. In software, pandas `.std()` uses $n - 1$; NumPy `np.std()` uses $n$ unless you pass `ddof=1`.

### Q5. Every employee in an office gets a raise of ₹2,000. What happens to the mean and the SD of salaries?

The **mean rises by ₹2,000**, but the **SD stays the same**: every salary and the mean move together, so every deviation is unchanged. (Multiplying every value by $k$ would multiply the SD by $|k|$.)

## Summary

- Dispersion = how much values vary around their average; absolute measures have units, relative ones do not.
- Range = max − min (uses only two values); QD = (Q3 − Q1)/2.
- Sample variance $s^2 = \sum (x - \bar{x})^2/(n - 1)$; SD $s = \sqrt{s^2}$.
- CV $= s/\bar{x} \times 100\%$; lower CV = more consistent.
- Adding a constant leaves the SD unchanged; multiplying by $k$ multiplies it by $|k|$.
- Mistake to avoid: reporting variance in the data's units. A variance of 10 is 10 **min²**; report the SD, 3.16 min.
