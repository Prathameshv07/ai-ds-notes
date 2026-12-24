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

**In simple words.** Correlation tells us whether two things move together, and how closely, as one number called **r**. It always lies between −1 and +1. Close to +1 means "when one goes up, the other almost always goes up". Close to −1 means "when one goes up, the other almost always goes down". Close to 0 means there is no straight-line pattern.

**Picture it.** Plot the five innings: balls faced on the x-axis, runs on the y-axis. The points climb from left to right and lie almost on a straight line: more balls, more runs, nearly every time. We expect r close to +1.

**The idea in numbers.** First check, for each innings, whether balls and runs are both above or both below their averages (the [[covariance]] idea: same side gives a positive product). Then divide by the spread of each variable, so the units cancel and the answer always lands between −1 and +1:

$$r = \frac{\sum (x - \bar{x})(y - \bar{y})}{\sqrt{\sum (x - \bar{x})^2 \times \sum (y - \bar{y})^2}}$$

- $x$: balls faced; $y$: runs scored, for one innings
- $\bar{x}, \bar{y}$: the means
- top line: adds up the "agree or disagree" products
- bottom line: the spread of $x$ times the spread of $y$, which removes the units

**Calculation.** $\bar{x} = 150/5 = 30$ balls and $\bar{y} = 145/5 = 29$ runs.

| Innings | $x$ | $y$ | $x - \bar{x}$ | $y - \bar{y}$ | Product | $(x - \bar{x})^2$ | $(y - \bar{y})^2$ |
|---|---|---|---|---|---|---|---|
| 1 | 10 | 8 | −20 | −21 | 420 | 400 | 441 |
| 2 | 20 | 22 | −10 | −7 | 70 | 100 | 49 |
| 3 | 30 | 25 | 0 | −4 | 0 | 0 | 16 |
| 4 | 40 | 38 | 10 | 9 | 90 | 100 | 81 |
| 5 | 50 | 52 | 20 | 23 | 460 | 400 | 529 |
| **Sum** | | | | | **1040** | **1000** | **1116** |

Why each column: the products show whether each innings agrees with the pattern; the squares measure each variable's spread.

$$r = \frac{1040}{\sqrt{1000 \times 1116}} = \frac{1040}{1056.4} = 0.98$$

**What the answer means.** r = 0.98: when this batsman faces more balls, his runs almost always go up, in a nearly straight line. Squaring gives $r^2 = 0.97$: about 97% of the differences in his runs are explained by how many balls he faced.

**Exam points**
1. ==Karl Pearson's coefficient r measures the direction and strength of the linear (straight-line) relationship between two variables.==
2. ==r always lies between −1 and +1 and has no units.==
3. ==The sign gives the direction and the size gives the strength==: as a rule of thumb, $\lvert r \rvert \ge 0.7$ is strong, 0.3 to 0.7 is moderate, and below 0.3 is weak.
4. ==r does not change when the units change==: converting ₹ to ₹ lakh, or °C to °F, gives the same r.
5. ==r² is the share of the variation in y explained by a straight line in x==; here 0.97, or 97%.

![Six scatter plots: r = 0.89 with points close to a rising line, r = 0.49 a looser rising cloud, r = 0.09 a shapeless cloud, r = −0.52 a loose falling cloud, r = −0.92 points close to a falling line, and a clear U-shape whose r is only −0.07](../../assets/img/prob-stats/scatter-patterns.png)

**Exam method:** find both means, make the table (deviations, products, squares), add the three columns, put them into the formula, then write one line on direction and strength.

**Remember:** *the sign shows the way, the size shows how strong.*

### Q2. "Correlation does not imply causation." Explain. ⭐

**In simple words.** A strong correlation tells us that two things move together. It does not tell us that one **causes** the other. Something else may be behind both, or the link may be pure chance.

**Picture it.** In summer, ice-cream sales go up, and so do drowning cases. The correlation is strong. But ice-cream does not make people drown. Hot weather does both: people buy more ice-cream **and** more people go swimming. Hot weather is the hidden cause.

**Exam points**
1. ==A strong correlation shows that two variables move together, not that one causes the other.==
2. ==Sometimes x really does cause y==: facing more balls gives a batsman more chances to score runs.
3. ==Sometimes the cause runs the other way (reverse causation)==: a store that sells more is given a bigger advertising budget, so sales drive ad spend, not only the reverse.
4. ==Often a hidden third variable, called a confounder, drives both==: in the Sahyadri Mart chain, bigger stores spend more on ads **and** earn more revenue. Across the chain, ad spend and revenue show r = 0.61, but within each store it is only about 0.27.
5. ==Sometimes the link is pure coincidence==: check enough pairs of variables and some will correlate by chance. ==To show causation, run a controlled experiment or compare like with like.==

> [!card] arrow-right · x causes y
> More balls faced, more runs.

> [!card] arrow-left · y causes x
> Busy stores get bigger ad budgets.

> [!card] git-fork · A confounder drives both
> Hot weather raises ice-cream sales and drownings.

> [!card] dices · Coincidence
> Chance patterns, especially across many pairs.

**Remember:** *together is not because.*

## Quick quiz

### Q3. What is a scatter diagram, and how does it help to study correlation?

A scatter diagram plots each pair $(x, y)$ as one point, with one variable on each axis.

- **Direction:** points rising from left to right show positive correlation; falling points show negative correlation.
- **Strength:** the closer the points lie to a straight line, the stronger the correlation.
- **Shape:** a curve (such as the U-shape above, where r ≈ 0) shows a relationship that r misses.
- **Outliers and clusters** warn that a single r may mislead.

Always draw it before calculating r ([[scatter-plot]]).

## Summary

- Pearson's $r = \text{Cov}(x, y)/(s_x s_y)$, between −1 and +1, no units.
- Sign = direction; size = strength: $\lvert r \rvert \ge 0.7$ strong, 0.3–0.7 moderate, below 0.3 weak.
- $r^2$ = share of the variation in $y$ explained by a straight line in $x$.
- Correlation ≠ causation: direct cause, reverse cause, confounder or coincidence.
- Mistake to avoid: reading r = 0.5 as "50% related". It is $r^2 = 0.25$ that means 25% explained.
