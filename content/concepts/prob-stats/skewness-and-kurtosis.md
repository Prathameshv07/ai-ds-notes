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

**Kurtosis.** Two batsmen both average 40. Batsman A scores 30s and 40s almost every match. Batsman B also usually scores 35–45, but once in a while he is out for 0, and once in a while he hits 150. Same average, but B's record has rare extreme innings at both ends.

Mean and SD give the centre and the spread. **Skewness** and **kurtosis** describe the *shape*: which way the data lean, and how often extremes happen.

## Explained

### Q1. What is skewness? Explain its types with a diagram. ⭐

**In simple words.** Skewness tells us whether data lean to one side. Most values bunch up on one side, and a few values stretch far out on the other. That long, thin stretch is called the **tail**. Skewness is named after the side where the tail is.

**Picture it.** Think of the Swiggy delivery times from the hook. Most orders take about 30 minutes, so the graph has a tall heap near 30. A few rainy-night orders take 90 minutes, so a thin tail runs out to the right. Those few late orders pull the average up to 38, even though most people waited about 30. The tail is on the right, so the data are **positively (right) skewed**.

**Exam points**
1. ==Skewness is the lack of symmetry in a distribution==; it shows which side has the longer tail.
2. ==In a symmetric distribution, the two halves are mirror images==, so mean = median = mode. Example: the heights of adult men in a city.
3. ==In a positively (right) skewed distribution, the long tail is on the right==, and mean > median > mode. Example: delivery times and incomes.
4. ==In a negatively (left) skewed distribution, the long tail is on the left==, and mean < median < mode. Example: marks in a very easy test, where most students score 80–95 and a few score very low.
5. ==The mean is pulled towards the tail==, the mode stays at the peak, and the median sits between them.

![Three curves: a left-skewed curve with mean left of median left of mode, a symmetric bell curve where all three coincide, and a right-skewed curve with mode left of median left of mean](../../assets/img/prob-stats/skewness-shapes.png)

**Remember:** *the tail tells the tale.* The skew is named after the tail, and the mean runs after it.

### Q2. Explain Karl Pearson's and Bowley's coefficients of skewness. The marks of a class have mean 52, median 48, SD 12, Q1 = 40 and Q3 = 60. Find both coefficients and interpret them. ⭐

**In simple words.** A coefficient of skewness turns "how lopsided are the data?" into one number. Zero means symmetric, a positive value means the data lean right, and a negative value means they lean left. Karl Pearson's coefficient checks how far the mean has been pulled away from the middle. Bowley's coefficient checks whether the middle half of the data is lopsided.

**Picture it.** In this class, Q1 = 40, the median is 48 and Q3 = 60 (Q1 and Q3 cut off the lowest and highest quarter of marks: [[quartiles-and-percentiles]]). From Q1 up to the median is 8 marks. From the median up to Q3 is 12 marks. The upper side is stretched more, so we already expect a right lean.

```mermaid
flowchart LR
  accTitle: Quartile gaps in the class marks
  accDescr: Q1 is 40, the median is 48 and Q3 is 60. The gap from Q1 to the median is 8 marks and the gap from the median to Q3 is 12 marks, so the upper half of the middle data is more spread out, a sign of right skew.
  A[Q1 = 40] -- 8 marks --> B[Median = 48] -- 12 marks --> C[Q3 = 60]
```

**Exam points**
1. ==Karl Pearson's coefficient measures how far the mean is from the mode, in SD units==: $Sk_P = \dfrac{\bar{x} - \text{Mode}}{s}$. Here $\bar{x}$ is the mean and $s$ is the standard deviation.
2. ==When the mode is unclear, use the median form==: $Sk_P = \dfrac{3(\bar{x} - \text{Median})}{s}$. The 3 comes from the rule of thumb Mode ≈ 3 Median − 2 Mean.
3. ==Bowley's coefficient compares the two halves of the middle 50%==: $Sk_B = \dfrac{(Q_3 - Q_2) - (Q_2 - Q_1)}{Q_3 - Q_1} = \dfrac{Q_3 + Q_1 - 2Q_2}{Q_3 - Q_1}$, where $Q_2$ is the median. It always lies between −1 and +1.
4. ==The sign gives the direction==: positive means right skew, zero means symmetric, negative means left skew.

**Calculation**

| Step | Working | Why |
|---|---|---|
| 1. Pearson | $\dfrac{3(52 - 48)}{12} = \dfrac{12}{12} = 1.0$ | No mode is given, so use the median form |
| 2. Upper and lower gaps | $Q_3 - Q_2 = 12$, $Q_2 - Q_1 = 8$ | Bowley compares these two gaps |
| 3. Bowley | $\dfrac{12 - 8}{60 - 40} = \dfrac{4}{20} = 0.2$ | Difference of the gaps ÷ the width of the middle half |

**What the answer means.** Both values are positive, so the marks lean right: most students scored in the 40s, and a few high scorers pulled the mean up to 52. Pearson's value (1.0) is bigger than Bowley's (0.2) because the mean feels the high scorers in the tail, while Bowley's looks only at the middle half of the class.

**Exam method:** write both formulas, substitute, calculate, then write one line on the direction of skew.

**Remember:** *Pearson pulls the mean, Bowley weighs the middle.*

### Q3. What is kurtosis? Explain its types. ⭐

**In simple words.** Kurtosis tells us how often extreme values happen. Data with rare but very extreme values have **heavy tails**. Data where extremes almost never happen have **light tails**. We compare every dataset with the normal bell curve, the most common shape in statistics ([[normal-distribution]]).

**Picture it.** Go back to the two batsmen, both averaging 40. Batsman A's scores stay between 30 and 45: no surprises, light tails. Batsman B also usually scores 35–45, but now and then he gets 0 or 150. Those rare extreme innings make B's record heavy-tailed. B's kurtosis is higher than A's, even though their averages are the same.

**Exam points**
1. ==Kurtosis measures how heavy the tails of a distribution are compared with a normal distribution.==
2. ==It is measured by β₂ = m₄ / m₂²==, where $m_r = \dfrac{\sum (x - \bar{x})^r}{n}$ is the average of the deviations raised to the power $r$. So $m_2$ is the variance and $m_4$ uses fourth powers.
3. ==The fourth power makes extreme values dominate==: a deviation of 2 becomes 16, but a deviation of 10 becomes 10,000. So rare extremes raise $\beta_2$ a lot.
4. ==There are three types==, shown in the table below.
5. ==Excess kurtosis is β₂ − 3==, so the normal curve scores 0. Software such as pandas `.kurt()` reports excess kurtosis.

| Type | $\beta_2$ | Shape | Everyday example |
|---|---|---|---|
| Mesokurtic | $= 3$ | Normal | Heights of adults |
| Leptokurtic | $> 3$ | Sharp peak, heavy tails | Batsman B (rare 0s and 150s); daily share-price changes |
| Platykurtic | $< 3$ | Flat top, light tails | Waiting time for a bus that comes every 10 minutes (anywhere from 0 to 10, evenly) |

![Three curves with the same mean and SD: a sharply peaked leptokurtic curve with heavy tails, a normal mesokurtic curve, and a flat platykurtic box shape](../../assets/img/prob-stats/kurtosis-shapes.png)

**Remember:** *lepto leaps* (tall peak, wild tails), *platy is flat like a plate*, *meso is the middle*.

## Quick quiz

### Q4. Distinguish between skewness and kurtosis.

- **Skewness** asks: *which way do the data lean?* It measures the lack of symmetry. It is 0 for a symmetric distribution and is measured by Pearson's or Bowley's coefficient.
- **Kurtosis** asks: *how often do extremes happen?* It measures how heavy the tails are compared with a normal curve. It is 3 for the normal curve and is measured by $\beta_2 = m_4/m_2^2$.

A distribution can be perfectly symmetric (no skew) and still have heavy tails.

### Q5. For a distribution, mean = 60, median = 55 and mode = 50. What is its shape, and why?

**Positively (right) skewed.** Mean > median > mode. A long right tail pulls the mean above the median, while the mode stays at the peak.

## Summary

- Skewness = lack of symmetry, named after the side of the long tail.
- Positive skew: mean > median > mode; negative skew: mean < median < mode.
- Pearson: $3(\bar{x} - \text{Median})/s$; Bowley: $(Q_3 + Q_1 - 2Q_2)/(Q_3 - Q_1)$, between −1 and +1.
- Kurtosis $\beta_2 = m_4/m_2^2$: 3 mesokurtic, above 3 leptokurtic (heavy tails), below 3 platykurtic (light tails).
- Mistake to avoid: naming the skew after the peak. A right-skewed curve has its peak on the left.
