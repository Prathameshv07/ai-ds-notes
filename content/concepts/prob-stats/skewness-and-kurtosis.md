---
id: skewness-and-kurtosis
title: Skewness and Kurtosis
subject: prob-stats
level: foundation
type: theory
prerequisites: [central-tendency, dispersion]
related: [quartiles-and-percentiles, distribution-plots]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 1
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 3: Measures of Dispersion, Skewness and Kurtosis"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Section 1.3.5.11: Measures of Skewness and Kurtosis"
  - "pandas documentation: Series.skew and Series.kurt, https://pandas.pydata.org/docs/reference/series.html"
---

## Hook

**Skewness.** Order dinner on Swiggy on an ordinary evening and it arrives in 25–35 minutes. On a rainy night, a few orders take 90 minutes. Plot a month of delivery times: a tall heap at 25–35 and a thin tail stretching right, all the way to 90. Most people waited about 30 minutes, yet those few late orders pull the **average** up to nearly 38. The data lean to one side.

**Kurtosis.** Two batsmen both average 40. Batsman A scores 30s and 40s almost every match. Batsman B also usually scores 35–45, but once in a while he is out for 0, and once in a while he hits 150. Same average, but B's record has rare extreme innings at both ends: heavy tails.

Mean and SD give the centre and the spread. **Skewness** and **kurtosis** describe the *shape*: which way the data lean, and how often extremes happen.

## Explained

### Q1. What is skewness? Explain its types with a diagram. ⭐

==Skewness is the lack of symmetry in a distribution==: it tells which side has the longer tail.

- ==**Symmetric:** both halves are mirror images==; mean = median = mode. Example: heights of adult men in a city.
- ==**Positive (right) skew:** a long tail to the right==; mean > median > mode. Example: Swiggy delivery times, incomes.
- ==**Negative (left) skew:** a long tail to the left==; mean < median < mode. Example: marks in a very easy test (most score 80–95, a few score very low).
- ==The mean is pulled towards the tail==, the mode stays at the peak, and the median sits between them.
- ==Moment coefficient of skewness:== $\gamma_1 = m_3 / m_2^{3/2}$, where $m_r = \sum (x - \bar{x})^r / n$. Cubing keeps the sign, so the longer tail decides it.

![Three curves: a left-skewed curve with mean left of median left of mode, a symmetric bell curve where all three coincide, and a right-skewed curve with mode left of median left of mean](../../assets/img/prob-stats/skewness-shapes.png)

### Q2. Explain Karl Pearson's and Bowley's coefficients of skewness. The marks of a class have mean 52, median 48, SD 12, Q1 = 40 and Q3 = 60. Find both coefficients and interpret them. ⭐

- ==**Karl Pearson's coefficient** compares the mean with the mode or median==, in SD units: $Sk_P = \frac{\bar{x} - \text{Mode}}{s} = \frac{3(\bar{x} - \text{Median})}{s}$. The second form uses ==the empirical relation Mode ≈ 3 Median − 2 Mean==.
- ==**Bowley's coefficient** uses quartiles==: $Sk_B = \frac{Q_3 + Q_1 - 2Q_2}{Q_3 - Q_1}$, always between −1 and +1.
- ==The sign gives the direction==: positive → right skew, zero → symmetric, negative → left skew.

**Calculation:**
1. Pearson: $3(52 - 48)/12 = 12/12 = 1.0$.
2. Bowley: $(60 + 40 - 2 \times 48)/(60 - 40) = 4/20 = 0.2$.
3. ==Both are positive: the marks are right-skewed==; a few high scorers stretch the upper end.
4. ==Pearson's value is larger because the mean feels the tail==; Bowley's uses only the middle half.

```mermaid
flowchart LR
  accTitle: Quartile gaps in the class marks
  accDescr: Q1 is 40, the median is 48 and Q3 is 60. The gap from Q1 to the median is 8 marks and the gap from the median to Q3 is 12 marks, so the upper half of the middle data is more spread out, a sign of right skew.
  A[Q1 = 40] -- 8 marks --> B[Median = 48] -- 12 marks --> C[Q3 = 60]
```

### Q3. What is kurtosis? Explain its types. ⭐

==Kurtosis measures how heavy the tails of a distribution are compared with a normal distribution.==

$$\beta_2 = \frac{m_4}{m_2^2}, \qquad m_r = \frac{\sum (x - \bar{x})^r}{n}$$

- ==The fourth power makes extreme values dominate==, so rare extremes raise $\beta_2$.

| Type | $\beta_2$ | Shape | Everyday example |
|---|---|---|---|
| ==Mesokurtic== | $= 3$ | Normal | Heights of adults |
| ==Leptokurtic== | $> 3$ | Sharp peak, heavy tails | Batsman B (rare 0s and 150s); daily share-price changes |
| ==Platykurtic== | $< 3$ | Flat top, light tails | Waiting time for a bus that comes every 10 minutes (anywhere from 0 to 10, evenly) |

- ==**Excess kurtosis** is β₂ − 3==, so the normal scores 0. pandas `.kurt()` reports excess kurtosis.

![Three curves with the same mean and SD: a sharply peaked leptokurtic curve with heavy tails, a normal mesokurtic curve, and a flat platykurtic box shape](../../assets/img/prob-stats/kurtosis-shapes.png)

## Quick quiz

### Q4. Distinguish between skewness and kurtosis.

- Skewness measures the **lack of symmetry**: which side has the longer tail. Measured by Pearson's, Bowley's or $\gamma_1$; 0 for a symmetric distribution.
- Kurtosis measures the **heaviness of the tails** compared with a normal distribution. Measured by $\beta_2 = m_4/m_2^2$; 3 for the normal.

A distribution can be perfectly symmetric (no skew) and still have heavy tails.

### Q5. For a distribution, mean = 60, median = 55 and mode = 50. What is its shape, and why?

**Positively (right) skewed.** Mean > median > mode: a long right tail pulls the mean above the median, while the mode stays at the peak.

## Summary

- Skewness = lack of symmetry, named after the side of the long tail.
- Positive skew: mean > median > mode; negative skew: mean < median < mode.
- Pearson: $3(\bar{x} - \text{Median})/s$; Bowley: $(Q_3 + Q_1 - 2Q_2)/(Q_3 - Q_1)$, between −1 and +1.
- Kurtosis $\beta_2 = m_4/m_2^2$: 3 mesokurtic, above 3 leptokurtic (heavy tails), below 3 platykurtic (light tails).
- Mistake to avoid: naming the skew after the peak. A right-skewed curve has its peak on the left.
