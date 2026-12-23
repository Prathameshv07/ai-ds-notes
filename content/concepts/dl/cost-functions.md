---
id: cost-functions
title: Cost Functions and Error Computation
subject: dl
level: core
type: theory
prerequisites: [forward-propagation]
related: [backpropagation, gradient-descent, error-computation-practical]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 5 and Ch. 6 (verify)"
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
---

## Hook

Two friends guess the weight of a 10 kg rice bag. One says 9 kg, the other says 4 kg. Both are wrong, but not equally wrong.

To improve, "wrong" is not enough; you need to know **how** wrong. A shopkeeper finds out with a weighing scale. A neural network finds out with a **cost function**: one number that says how far its predictions are from the truth. Training simply means making that number smaller.

## Explained

### Q1. What is a cost function? How is the error of a neural network computed? ⭐

==A cost function gives one number that measures how far a network's predictions are from the actual values, over all the examples.==

- ==**Error:** actual − predicted==, $y - \hat{y}$, for one example.
- ==**Loss:** the penalty for one example==, e.g. the squared error.
- ==**Cost:** the average loss== over all the examples.
- ==**Lower is better;**== a cost of 0 means perfect predictions.
- ==**It guides training:**== weights are changed in the direction that lowers the cost ([[gradient-descent]]).

```mermaid
flowchart LR
  accTitle: Error computation in a neural network
  accDescr: The input goes through forward propagation to give a prediction. The prediction is compared with the actual value to find the loss of each example. The average loss is the cost, which is used to correct the weights.
  X[Input] --> F[Forward propagation]
  F --> P["Prediction"]
  P --> L["Loss of each example"]
  Y["Actual value"] --> L
  L --> C["Cost = average loss"]
  C --> W["Correct the weights"]
```

**Everyday example:** in a class test, the marks lost on each question are the losses. The average marks lost per question is the cost.

### Q2. Explain mean squared error (MSE). Find the MSE for actual values 1, 0, 1, 0 and predictions 0.8, 0.3, 0.9, 0.6. ⭐

==Mean squared error is the average of the squared differences between actual and predicted values.==

$$MSE = \frac{1}{n}\sum (y - \hat{y})^2$$

- ==**Squaring removes signs,**== so plus and minus errors cannot cancel.
- ==**Big errors are punished more:**== an error of 4 costs 16, an error of 2 only 4.
- ==**Used mainly for regression:**== predicting a number, such as price or marks.

| $y$ | $\hat{y}$ | $y - \hat{y}$ | $(y - \hat{y})^2$ |
|---|---|---|---|
| 1 | 0.8 | 0.2 | 0.04 |
| 0 | 0.3 | −0.3 | 0.09 |
| 1 | 0.9 | 0.1 | 0.01 |
| 0 | 0.6 | −0.6 | 0.36 |

==**MSE**== $= 0.50 / 4 =$ ==**0.125**==. The last row causes most of it.

```mermaid
flowchart LR
  accTitle: Steps to find the mean squared error
  accDescr: Find each error, square it, add the squares, and divide by the number of examples.
  A["Find each error"] --> B["Square it"] --> C["Add: 0.50"] --> D["Divide by 4: 0.125"]
```

**Everyday example:** a delivery app says 30 minutes. Arriving in 32 is a small annoyance; arriving in 50 feels far worse than ten times that. Squaring treats large errors the same way.

### Q3. Explain binary cross-entropy (BCE). Find it for the data of Q2. ⭐

==Binary cross-entropy is the cost used for two-class problems; it punishes predictions that are sure but wrong.==

$$BCE = -\frac{1}{n}\sum \left[\,y\ln\hat{y} + (1 - y)\ln(1 - \hat{y})\,\right]$$

- ==**When $y$ is 1:**== loss $= -\ln\hat{y}$.
- ==**When $y$ is 0:**== loss $= -\ln(1 - \hat{y})$.
- ==**Sure but wrong is very costly:**== if $y = 1$, predicting 0.01 costs 4.61, predicting 0.9 costs only 0.11.
- ==**Used for classification**== with a sigmoid output (pass/fail, spam or not).

| $y$ | $\hat{y}$ | Loss |
|---|---|---|
| 1 | 0.8 | $-\ln 0.8 = 0.2231$ |
| 0 | 0.3 | $-\ln 0.7 = 0.3567$ |
| 1 | 0.9 | $-\ln 0.9 = 0.1054$ |
| 0 | 0.6 | $-\ln 0.4 = 0.9163$ |

==**BCE**== $= 1.6015 / 4 =$ ==**0.4004**==.

```mermaid
flowchart TD
  accTitle: Which part of binary cross-entropy to use
  accDescr: If the actual value is 1, the loss is minus log of the prediction. If the actual value is 0, the loss is minus log of one minus the prediction. The average of all the losses is the BCE.
  Q{"Actual value y?"} -->|1| A["Loss = −ln(ŷ)"]
  Q -->|0| B["Loss = −ln(1 − ŷ)"]
  A --> M["Average = BCE"]
  B --> M
```

**Everyday example:** a friend who says "maybe it will rain" and is wrong is forgiven. One who says "100% no rain", and you get soaked, loses your trust.

## Quick quiz

### Q4. Why not use the plain average of the errors as the cost?

Positive and negative errors cancel. Errors of +5 and −5 average to 0, which looks perfect although both predictions are wrong. Squaring the errors (MSE) or taking their absolute values (MAE) prevents this.

### Q5. Which cost function would you choose for (a) house prices, (b) spam or not spam?

(a) **MSE**: the output is a number (regression). (b) **Binary cross-entropy**: there are two classes, and the output is a probability.

## Summary

- Error = $y - \hat{y}$; loss = penalty for one example; cost = average loss over all examples.
- $MSE = \frac{1}{n}\sum (y - \hat{y})^2$: for regression; big errors are punished more.
- $BCE = -\frac{1}{n}\sum [y\ln\hat{y} + (1 - y)\ln(1 - \hat{y})]$: for two classes; sure but wrong is very costly.
- Training = changing the weights to make the cost smaller.
- Mistake to avoid: using log to base 10 in BCE; use the natural log, ln.
