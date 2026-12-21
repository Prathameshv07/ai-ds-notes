---
id: exploratory-data-analysis
title: Exploratory Data Analysis (EDA)
subject: data-analysis
level: foundation
type: theory
prerequisites: [business-analytics]
related: [types-of-variables, central-tendency, dispersion, quartiles-and-percentiles, correlation, data-cleaning, exploratory-data-analysis-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 1
status: draft
sources:
  - "John W. Tukey, Exploratory Data Analysis, Addison-Wesley, 1977"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Ch. 1: Exploratory Data Analysis"
  - "Wes McKinney, Python for Data Analysis, 3rd ed., O'Reilly, 2022, Ch. 5: Getting Started with pandas; Ch. 10: Data Aggregation and Group Operations"
  - "S. C. Albright & W. L. Winston, Business Analytics: Data Analysis and Decision Making, 7th ed., Cengage, 2020, Ch. 2: Describing the Distribution of a Variable; Ch. 3: Finding Relationships among Variables"
---

## Hook

A new analyst at a supermarket chain is asked which store should get extra marketing money. She builds a model straight away, and it picks the Nanded store.

A week later someone spots one Nanded row showing ₹45 lakh in a single day, ten times normal: a typing error. The whole recommendation rested on one wrong number.

A doctor checks temperature and pulse before ordering an MRI. Fifteen minutes of looking at the data first would have caught the error. That first look, done in a fixed order, is **exploratory data analysis**.

## Explained

### Q1. What is exploratory data analysis (EDA)? How does it differ from confirmatory analysis? ⭐

==Exploratory data analysis (EDA) is the first, open-minded examination of a dataset with summary numbers and simple charts, to understand it before formal analysis.==

==John Tukey made it popular== in his 1977 book *Exploratory Data Analysis*: first let the data show what is in it, then test ideas.

| Point | Exploratory (EDA) | Confirmatory |
|---|---|---|
| ==Goal== | Discover patterns, raise questions | Test a specific claim |
| ==Approach== | Open-ended, flexible | Planned in advance |
| ==Tools== | Summaries, charts | Hypothesis tests, models |
| ==Output== | Insights and hypotheses | Accept or reject a claim |

EDA answers four questions: is the data what I think it is, can I trust it, what does each variable look like, and what is related to what?

```mermaid
flowchart LR
  accTitle: Exploratory analysis comes before confirmatory analysis
  accDescr: A dataset is first explored with summaries and charts, which produce questions and hypotheses. Those hypotheses are then tested by confirmatory analysis with tests and models, giving a decision.
  D[(Dataset)] --> E[EDA: summaries and charts]
  E --> H[Questions and hypotheses]
  H --> C[Confirmatory: tests and models]
  C --> X((Decision))
```

Everyday example: before choosing a phone, you first scroll through many models to see prices and features (exploring); only then do you compare your top two in detail (confirming).

### Q2. Explain the steps of EDA with an example. ⭐

==EDA follows six steps: understand the structure, check quality, univariate analysis, bivariate analysis, outliers, and summarise findings.==

1. ==**Understand the structure:** rows, columns, types==; what one row means.
2. ==**Check quality:** missing values, duplicates==, impossible values.
3. ==**Univariate analysis:** one variable at a time==: centre, spread, shape.
4. ==**Bivariate analysis:** two variables together==: scatter plots, group comparisons.
5. ==**Look for outliers:**== values far from the rest, and why they are there.
6. ==**Summarise findings:**== insights, problems and questions for the next stage.

```mermaid
flowchart TD
  accTitle: The six steps of exploratory data analysis
  accDescr: Understand the structure, then check data quality. Problems go to data cleaning and come back. Then analyse one variable at a time, then pairs of variables, then examine outliers, and finally summarise findings.
  S[1. Structure] --> C[2. Quality]
  C -- problems --> CL[Data cleaning]
  CL --> C
  C --> U[3. Univariate]
  U --> B[4. Bivariate]
  B --> O[5. Outliers]
  O --> F[6. Summarise findings]
```

**Example:** a small store's footfall for a week: 480, 455, 470, 410, 500, 560, 920 (Sunday was Diwali); Friday's rainfall is blank.

- Structure: 7 rows, one per day. Quality: one missing rainfall value.
- Univariate: mean = 3,795 ÷ 7 ≈ **542**, median = **480**; the mean is pulled up by one large day.
- Outlier: 920 is genuine (Diwali): keep it, report it separately. Bivariate: the two rainy days had the lowest footfall.

### Q3. What is an outlier? How should outliers be handled in EDA? ⭐

==An outlier is a value far away from most of the other values.==

- ==**Detection rule:** beyond 1.5 × IQR==: below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR (see [[quartiles-and-percentiles]]).
- ==**Never delete automatically:**== first find out why the value is there.
- ==**Error:** correct or remove it==, e.g. a typing mistake or faulty sensor.
- ==**Genuine but rare:** keep it==, e.g. Diwali-day sales; report it separately.
- ==**Different group:** analyse it separately==, e.g. a wholesale order in retail data.

> [!card] bug · Error
> Typing mistake or faulty sensor: correct or remove it.

> [!card] party-popper · Genuine but rare
> Diwali-day sales: keep it, report it separately.

> [!card] users · Different group
> A wholesale order: analyse it on its own.

Everyday example: in a class where most score 40–70, one student scores 98. It is not an error; deleting it would hide the topper.

## Quick quiz

### Q4. Differentiate between univariate and bivariate analysis.

**Univariate** analysis studies **one variable at a time** (what does daily footfall look like?) with the mean, median, histogram or bar chart. **Bivariate** analysis studies **two variables together** (is footfall lower on rainy days?) with scatter plots, [[correlation]], group comparisons or cross-tables.

### Q5. Why is the mean alone not enough to describe data?

It **hides the spread**: two stores with the same mean footfall can be steady or wildly variable. And **one extreme value pulls it**: one Diwali day lifts a week's mean to 542 while the median stays 480. Always report the median, a measure of spread and a chart along with the mean.

## Summary

- EDA = first examination of data with summaries and charts, before formal analysis (Tukey, 1977).
- Exploratory discovers questions; confirmatory tests a claim.
- Six steps: structure → quality → univariate → bivariate → outliers → summarise.
- Outlier rule: beyond Q1 − 1.5 × IQR or Q3 + 1.5 × IQR; decide: error, genuine, or a different group.
- Mistake to avoid: deleting every outlier; festival sales, fraud and failures are often the most important data.
