---
id: correlation
title: Correlation
subject: prob-stats
level: foundation
type: theory
prerequisites: [covariance]
related: [scatter-plot, correlation-practical, simple-linear-regression, exploratory-data-analysis]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 0.5
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 4: Descriptive Statistics"
  - "S. C. Gupta and V. K. Kapoor, Fundamentals of Mathematical Statistics, Sultan Chand, Ch. 10: Correlation and Regression"
  - "Freedman, Pisani & Purves, Statistics, 4th ed., Norton, 2007, Ch. 8: Correlation; Ch. 9: More about Correlation"
  - "pandas documentation: Series.corr and DataFrame.corr, https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html"
---

## Hook

Look at a batsman's scorecards for a season: **balls faced** and **runs scored** in each innings. The longer he stays at the crease, the more runs he usually makes. Plot the innings and the points climb from left to right.

But not perfectly. In a T20 he might smash 40 off 15 balls; in a Test he might grind out 40 off 120. The points form a rising cloud, not a straight line.

[[covariance]] tells us the two rise together, but its size depends on the units. **Correlation** answers the next question with one number from −1 to +1: *how closely* do runs follow balls faced?

## Explained

### Q1. Explain Karl Pearson's coefficient of correlation. A batsman faced 10, 20, 30, 40, 50 balls in five innings and scored 8, 22, 25, 38, 52 runs. Calculate r and interpret it. ⭐

==Karl Pearson's coefficient measures the direction and strength of the linear relationship between two variables==:

$$r = \frac{\text{Cov}(x, y)}{s_x \, s_y} = \frac{\sum (x - \bar{x})(y - \bar{y})}{\sqrt{\sum (x - \bar{x})^2 \, \sum (y - \bar{y})^2}}$$

- ==r lies between −1 and +1 and has no units.==
- ==The sign gives the direction, the size gives the strength==: $\lvert r \rvert \ge 0.7$ strong, 0.3–0.7 moderate, below 0.3 weak (rules of thumb).
- ==Unchanged by change of origin and scale==: converting ₹ to ₹ lakh, or °C to °F, gives the same r.
- ==$r^2$ is the share of the variation in y== explained by a straight line in $x$.

**Calculation:** $\bar{x} = 30$, $\bar{y} = 145/5 = 29$.
1. Deviations: $x$: −20, −10, 0, 10, 20; $y$: −21, −7, −4, 9, 23.
2. $\sum (x - \bar{x})(y - \bar{y}) = 420 + 70 + 0 + 90 + 460 = 1040$; $\sum (x - \bar{x})^2 = 1000$; $\sum (y - \bar{y})^2 = 1116$.
3. $r = 1040/\sqrt{1000 \times 1116} = 1040/1056.4 = 0.98$.
4. ==Strong positive linear relationship==; $r^2 = 0.97$, so balls faced explain about 97% of the variation in his runs.

![Six scatter plots: r = 0.89 with points close to a rising line, r = 0.49 a looser rising cloud, r = 0.09 a shapeless cloud, r = −0.52 a loose falling cloud, r = −0.92 points close to a falling line, and a clear U-shape whose r is only −0.07](../../assets/img/prob-stats/scatter-patterns.png)

### Q2. "Correlation does not imply causation." Explain. ⭐

==A strong correlation shows that two variables move together, not that one causes the other.== It can arise because:

- ==**x causes y**==: more balls faced gives more chances to score.
- ==**y causes x** (reverse cause)==: a store that sells more is given a bigger ad budget.
- ==**A confounder drives both**==: in Sahyadri Mart, store size raises both ad spend and revenue. Across the chain r = 0.61, but within each store only about 0.27.
- ==**Coincidence**==: test enough pairs and some correlate by chance.

Everyday example: ice-cream sales and drowning cases both rise in summer. Ice-cream does not cause drowning; hot weather (the confounder) drives both. ==To argue causation, run a controlled experiment or compare like with like.==

> [!card] arrow-right · x causes y
> More balls faced, more runs.

> [!card] arrow-left · y causes x
> Busy stores get bigger ad budgets.

> [!card] git-fork · A confounder drives both
> Hot weather raises ice-cream sales and drownings.

> [!card] dices · Coincidence
> Chance patterns, especially across many pairs.

## Quick quiz

### Q3. What is a scatter diagram, and how does it help to study correlation?

A scatter diagram plots each pair $(x, y)$ as one point, one variable on each axis.

- **Direction:** points rising left to right show positive correlation; falling, negative.
- **Strength:** the closer the points lie to a straight line, the stronger the correlation.
- **Form:** a curve (such as the U-shape above, r ≈ 0) shows a relationship that r misses.
- **Outliers and clusters** warn that a single r may mislead.

Always draw it before calculating r ([[scatter-plot]]).

## Summary

- Pearson's $r = \text{Cov}(x, y)/(s_x s_y)$, between −1 and +1, no units.
- Sign = direction; size = strength: $\lvert r \rvert \ge 0.7$ strong, 0.3–0.7 moderate, below 0.3 weak.
- $r^2$ = share of the variation in $y$ explained by a straight line in $x$.
- Correlation ≠ causation: direct cause, reverse cause, confounder or coincidence.
- Mistake to avoid: reading r = 0.5 as "50% related". It is $r^2 = 0.25$ that means 25% explained.
