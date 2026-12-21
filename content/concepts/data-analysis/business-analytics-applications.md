---
id: business-analytics-applications
title: Applications of Business Analytics and Its Role in Decision Making
subject: data-analysis
level: foundation
type: theory
prerequisites: [business-analytics]
related: [business-intelligence, exploratory-data-analysis]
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

It is 8 p.m. in Pune and it starts raining. Inside a food-delivery app, in a few minutes:

- it sees orders jump in Kothrud and Baner (**what happened**);
- it links the jump to the rain (**why**);
- it forecasts orders for the next hour (**what will happen**);
- it moves delivery partners to those areas and shows a small rain fee (**what to do**).

Every department of a business can work like this. Today: **where** analytics is used, and **how** it fits into a manager's decision.

## Explained

### Q1. Explain the applications of business analytics in organisations. ⭐

==Business analytics is applied in every function of an organisation where data can improve a decision.==

| Area | Typical use |
|---|---|
| ==**Marketing**== | Customer segments, campaign results, who will respond to an offer |
| ==**Sales and retail**== | Demand forecasting, stock levels, store comparison |
| ==**Finance and banking**== | Credit scoring, UPI fraud detection, budgeting |
| ==**Operations and supply chain**== | Delivery routes, inventory, warehouse location |
| ==**Human resources**== | Hiring, predicting which employees may leave |
| ==**Healthcare**== | Bed planning, patient follow-up, medicine stock |

Pricing (airline and ride-app fares), sports (IPL auctions) and government (crop and price monitoring) use it too.

```mermaid
flowchart TD
  accTitle: Applications of business analytics
  accDescr: Business analytics is used in marketing, sales and retail, finance and banking, operations and supply chain, human resources and healthcare.
  BA((Business analytics)) --> M[Marketing]
  BA --> S[Sales and retail]
  BA --> F[Finance and banking]
  BA --> O[Operations and supply chain]
  BA --> H[Human resources]
  BA --> C[Healthcare]
```

Everyday example: when your bank sends an SMS asking "Did you make this ₹49,000 payment?", a fraud model in its finance analytics flagged the payment as unusual for you.

### Q2. Explain the role of business analytics in decision making. ⭐

==Business analytics supports every step of a decision, from spotting a problem to checking the result.==

1. ==**Recognise the problem:**== descriptive reports show something is off (stock-outs every winter).
2. ==**Understand the cause:**== diagnostic analysis finds why.
3. ==**Generate options:**== order more, move stock between stores, change suppliers.
4. ==**Evaluate options:**== predictive models estimate the result of each option.
5. ==**Choose:**== prescriptive methods find the best option within limits (budget, shelf space).
6. ==**Act and monitor:**== dashboards check whether the decision worked.

```flow
search: Recognise the problem -> scan-search: Understand the cause -> split: Generate options -> scale: Evaluate options -> circle-check: Choose -> activity: Act and monitor
```

Analytics supports decisions; managers still make them, adding judgment, ethics and context the data cannot see.

Everyday example: a tea stall chain in Mumbai wastes milk daily. Sales data shows the waste (1), rainy days explain it (2), the owner compares fixed and weather-based orders (3–4), picks the weather-based order (5) and checks the waste each week (6).

## Quick quiz

### Q3. What are the challenges of business analytics?

- **Poor data quality:** missing, wrong or outdated records lead to wrong answers.
- **Lack of skilled people** who understand both data and the business.
- **Data silos:** departments do not share their data.
- **Cost** of tools, storage and training before results appear.
- **Resistance to change:** managers who trust gut feeling ignore the analysis.
- **Privacy and ethics:** in India, the Digital Personal Data Protection Act, 2023 sets rules for using personal data.

### Q4. How is business analytics different from business intelligence (BI) and data science?

[[business-intelligence|BI]] mainly reports and visualises **what has happened** (dashboards, reports). Business analytics covers BI and goes further, into **why, what next and what to do**. Data science is broader still: programming, machine learning and new kinds of data such as text and images, not only business problems. The boundaries overlap in practice.

## Summary

- BA is used in marketing, sales and retail, finance and banking, operations, HR and healthcare.
- Decision steps: recognise the problem → understand the cause → generate options → evaluate → choose → act and monitor.
- Analytics supports decisions; managers still decide, with judgment and ethics.
- Challenges: data quality, skills, data silos, cost, resistance to change, privacy.
- Mistake to avoid: treating a prediction as certain; a forecast is an estimate with uncertainty, so report a range.
