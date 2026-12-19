---
id: distribution-plots
title: "Graphing a Distribution: Histograms and Box Plots"
subject: data-viz
level: foundation
type: theory
prerequisites: [central-tendency, quartiles-and-percentiles]
related: [dispersion, skewness-and-kurtosis, frequency-distribution, frequency-polygon-and-ogive, exploratory-data-analysis, histogram-practical, box-plot-practical]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 0.5
status: draft
sources:
  - "James R. Evans, Business Analytics, Pearson, Ch. 3 and 4 (verify)"
  - "Claus O. Wilke, Fundamentals of Data Visualization, O'Reilly, 2019, Ch. 7 and 9 (verify)"
  - "John W. Tukey, Exploratory Data Analysis, Addison-Wesley, 1977, Ch. 2 (verify)"
  - "NIST/SEMATECH e-Handbook of Statistical Methods, Sections 1.3.3.14 (Histogram) and 1.3.3.7 (Box Plot) (verify)"
  - "Sahyadri Mart sales dataset: content/assets/data/sahyadri-mart-sales.md (synthetic, this site)"
---

## Hook

Ask the class to stand and group themselves by height in **5-cm buckets**: 150–154 cm in one corner, 155–159 cm next to them, and so on along the wall. Count each group.

A class of 40 might give: 2, 6, 10, 11, 7, 3, 1. The groups are small at both ends and biggest in the middle. The class has just drawn a **histogram** with their own bodies, and nobody needed the average height to see its shape.

Now ask the same 40 students to stand in one line, shortest to tallest, and pick out five people: the shortest, the one a quarter of the way along, the middle one, the one three quarters along, and the tallest. Those five people are a **box plot**: five numbers that summarise the whole line. Anyone standing far beyond the tallest group is an **outlier**.

Each picture answers a different question. The histogram shows the shape; the box plot gives a quick summary and spots the unusual values.

## Explained

### Q1. What is a histogram? Explain with an example. ⭐

==A histogram is a bar graph of a frequency table: a numerical variable is cut into equal intervals (bins), and each bar's height is the number of values in that bin.==

- ==**x-axis:** a numerical variable== cut into bins of equal width, such as heights 150–155 cm, 155–160 cm.
- ==**y-axis:** the frequency==, the count (or percentage) of values in each bin.
- ==**Bars touch**==, because the bins follow on without gaps. A bar chart of categories has gaps.
- ==**Bin width matters:**== too few bins hide the shape, too many show noise. Sturges' rule, $k = 1 + \log_2 n$ bins, is a starting point.
- ==**Shows the shape:**== symmetric, right-skewed (long right tail, mean > median), left-skewed, or bimodal (two humps, usually two groups mixed).
- ==**Shows unusual values**== and gaps, such as a few days far busier than the rest.

![Histogram of a class of 40 students by height in 5-cm bins from 150 to 185 cm. Bar heights are 2, 6, 10, 11, 7, 3 and 1 students; the tallest bar is 165 to 170 cm with 11 students; the bars touch](../../assets/img/data-viz/distribution-plots-heights.png)

**Example:** Sahyadri Mart's Pune Express store (S05) had 731 days of footfall in 2024–25. In bins of 200 visitors, the tallest bar is 1,100–1,299 with 244 days, and the bars fall away slowly to the right up to 2,500 because of festival days. The shape is right-skewed, so the mean (1,257) is above the median (1,227). You draw this in [[histogram-practical]].

### Q2. What is a box plot? How are its whiskers and outliers decided? ⭐

==A box plot draws the five-number summary of a numerical variable (minimum, Q1, median, Q3 and maximum) and shows outliers as separate dots.==

- ==**Box:** from Q1 to Q3==. Its length is the interquartile range, IQR = Q3 − Q1, which holds the middle 50% of the values ([[quartiles-and-percentiles]]).
- ==**Line inside the box:** the median== (Q2).
- ==**Fences by the 1.5 × IQR rule**== (Tukey's rule): Q1 − 1.5 × IQR and Q3 + 1.5 × IQR. The fences are not drawn.
- ==**Whiskers:** to the last values inside the fences==, not to the fences themselves.
- ==**Outliers:** dots beyond the fences==. Investigate them before deciding what to do.
- ==**Compares groups and shows skew:**== side-by-side boxes compare many stores or weekdays on one axis; a median nearer Q1 with a longer upper whisker means right skew.

![A labelled box plot of S05's daily footfall: lower whisker end 721, Q1 1077, median 1227, Q3 1393, upper whisker end 1849, IQR 316, and 15 outliers above the upper fence of 1867](../../assets/img/data-viz/distribution-plots-anatomy.png)

**Example (numerical):** a Nashik tiffin service's orders for 9 days, sorted: 42, 45, 47, 48, 50, 52, 55, 58, 95.

1. Quartile positions are $k(n+1)/4$. Q1 at position 2.5: $45 + 0.5(47 - 45) = 46$. Median at position 5: 50. Q3 at position 7.5: $55 + 0.5(58 - 55) = 56.5$.
2. IQR = 56.5 − 46 = 10.5. Fences: 46 − 1.5 × 10.5 = 30.25 and 56.5 + 15.75 = 72.25.
3. 95 > 72.25, so 95 is an outlier (it was a wedding order). The whiskers end at 42 and 58.

So the box runs from 46 to 56.5 with the median line at 50, and one dot at 95.

## Quick quiz

### Q3. How is a histogram different from a bar chart?

| | Histogram | Bar chart |
|---|---|---|
| x-axis | Numerical, cut into intervals | Categories (store, city, product) |
| Bars | Touch | Have gaps |
| Order of bars | Fixed by the number line | Can be reordered, e.g. by height |
| Shows | Shape of one variable | Comparison between categories |

"Revenue by city" is a bar chart even if its bars look like a histogram.

## Summary

- Histogram: a numerical variable cut into equal bins; bar height = count; bars touch.
- It shows the shape: symmetric, right-skewed (mean > median), left-skewed or bimodal.
- Box plot: minimum, Q1, median, Q3, maximum; the box is the IQR = Q3 − Q1.
- Outliers lie beyond Q1 − 1.5 × IQR or Q3 + 1.5 × IQR; whiskers stop at the last values inside.
- Use a histogram for shape and side-by-side box plots to compare groups.
- Mistake to avoid: deleting every outlier. A box-plot dot is a value to investigate; it is often a real festival day.
