---
id: business-analytics
title: Introduction to Business Analytics
subject: data-analysis
level: foundation
type: theory
prerequisites: []
related: [business-analytics-applications, exploratory-data-analysis, business-intelligence, data-analysis-intro]
tags: [interview]
syllabus: [UDSVI-006]
unit: 1
lectures: 1
status: draft
sources:
  - "James R. Evans, Business Analytics, 3rd ed., Pearson, 2021, Ch. 1: Introduction to Business Analytics"
  - "S. C. Albright & W. L. Winston, Business Analytics: Data Analysis and Decision Making, 7th ed., Cengage, 2020, Ch. 1: Introduction to Business Analytics"
  - "T. H. Davenport & J. G. Harris, Competing on Analytics, Harvard Business School Press, 2007, Ch. 1: The Nature of Analytical Competition"
---

## Hook

A chain of 20 medical stores in Nashik runs out of cough syrup every winter, while boxes of other medicines expire on the shelves. The owner orders "by experience": roughly last month's order, plus a little extra.

- The billing software already knows **what sold, where and when** for the last three years.
- Used properly, that data can say which stores need more syrup in November and how much to order next week.

Using the data a business already has to decide better than gut feeling alone: that is **business analytics**.

## Explained

### Q1. What is business analytics? Explain its concept and components. ⭐

==Business analytics (BA) is the use of data, statistical and quantitative methods, and computer tools to understand business performance and make better, fact-based decisions.==

**Concept:** BA turns raw records into action, step by step: **data** (sales bills) → **information** (sales per store per month) → **insight** (syrup sales double in winter at two stores) → **decision** (send extra stock there in October).

```flow
receipt: Data -> table: Information -> lightbulb: Insight -> target: Decision
```

**Components:** four things are always involved.

- ==**Data:** sales, customers, stock, finance==, web clicks.
- ==**Methods:** statistics, forecasting, optimization==, simulation.
- ==**Tools:** Excel, Python, Power BI==, Tableau.
- ==**People:** analysts who ask the right question== and managers who act on the answer.

Everyday example: a cricket team's analyst studies every batsman's past scores (data), finds who struggles against spin (insight), and the captain changes the bowling plan (decision).

### Q2. Explain the importance of business analytics. ⭐

==Business analytics matters because decisions based on evidence beat decisions based on habit.==

- ==**Better decisions:** choices rest on evidence==, not only opinion.
- ==**Lower cost:** less waste==, less unsold stock, fewer wrong hires.
- ==**More revenue:** right price, right product==, right customer.
- ==**Speed:** problems are spotted early==, from data, before losses grow.
- ==**Risk control:** fraud, defaults and shortages== are flagged in advance.
- ==**Competitive advantage:** firms compete on data==; Amazon, Flipkart and Swiggy are examples.

```mermaid
flowchart LR
  accTitle: Why business analytics is important
  accDescr: Business analytics leads to six benefits: better decisions, lower cost, more revenue, speed, risk control and competitive advantage.
  BA((Business analytics)) --> A[Better decisions]
  BA --> B[Lower cost]
  BA --> C[More revenue]
  BA --> D[Speed]
  BA --> E[Risk control]
  BA --> F[Competitive advantage]
```

Everyday example: the Nashik chain that orders syrup from its sales data stops both stock-outs (lost sales) and expired boxes (waste): more revenue and lower cost from one change.

### Q3. Explain the scope of business analytics with the four types of analytics. ⭐

==The scope of business analytics is described by the question it answers: descriptive, diagnostic, predictive and prescriptive analytics.==

| Type | Question | Example (medical store chain) | Typical methods |
|---|---|---|---|
| Descriptive | ==What happened?== | Syrup sales by month and store | Totals, averages, charts, dashboards |
| Diagnostic | ==Why did it happen?== | Sales rose with a flu outbreak | Drill-down, comparison, correlation |
| Predictive | ==What will happen?== | Expected sales next November | Regression, forecasting |
| Prescriptive | ==What should we do?== | Best order quantity per store | Optimization, simulation |

Value and difficulty both rise from descriptive to prescriptive. Evans lists only three types and treats diagnostic as part of descriptive.

```mermaid
flowchart LR
  accTitle: Four types of business analytics
  accDescr: Descriptive analytics asks what happened, diagnostic asks why, predictive asks what will happen, and prescriptive asks what we should do. Value and difficulty increase from left to right, ending in a decision.
  D[Descriptive<br/>What happened?] --> G[Diagnostic<br/>Why?]
  G --> P[Predictive<br/>What will happen?]
  P --> R[Prescriptive<br/>What should we do?]
  R --> X((Decision))
```

Everyday example, a doctor: the thermometer reads 102 °F (descriptive); a blood test shows a viral infection (diagnostic); "the fever should go in three days" (predictive); "take this medicine twice a day" (prescriptive).

## Quick quiz

### Q4. What is the difference between data, information and insight?

**Data** is raw facts (individual sales bills). **Information** is data organised to be meaningful (sales per store per month). **Insight** is an understanding that suggests an action (syrup sales double in winter at two stores, so send them extra stock).

### Q5. Differentiate between descriptive and predictive analytics.

Descriptive analytics asks **what happened**: it looks at the past with totals, averages and charts (last month's sales by store). Predictive analytics asks **what will happen**: it estimates the future with regression and forecasting (next month's expected sales).

## Summary

- Business analytics = data + statistical methods + tools, used to make better, fact-based decisions.
- Chain: data → information → insight → decision; components: data, methods, tools, people.
- Importance: better decisions, lower cost, more revenue, speed, risk control, competitive advantage.
- Four types: descriptive (what happened), diagnostic (why), predictive (what will happen), prescriptive (what to do).
- Mistake to avoid: thinking BA means only dashboards; dashboards are just the descriptive part.
