---
id: forward-propagation
title: Forward Propagation
subject: dl
level: core
type: theory
prerequisites: [multi-layer-perceptron, feedforward-networks]
related: [cost-functions, backpropagation, matrices, forward-propagation-practical]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 6: Deep Feedforward Networks (verify)"
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
---

## Hook

At a juice centre, fruit goes in at one end. The first person cuts it, the second blends it, the third pours it, and a glass comes out. Nobody sends anything back; each person works only on what the one before hands over.

A neural network predicts in the same way. Numbers enter at the input, each layer works on what the previous layer gives it, and a prediction comes out. That one-way journey is **forward propagation**.

## Explained

### Q1. What is forward propagation? Explain its steps. ⭐

==Forward propagation is the process of passing an input through the network, layer by layer, from input to output, to get a prediction.==

1. ==**Give the inputs**== to the input layer.
2. ==**Weighted sum:**== each hidden neuron finds $z = \sum wx + b$.
3. ==**Activation:**== it passes $z$ through a function, $a = f(z)$, e.g. sigmoid.
4. ==**Pass forward:**== these outputs $a$ become the inputs of the next layer.
5. ==**Repeat until the output layer;**== its $a$ is the prediction $\hat{y}$.

No weight changes in this process.

```mermaid
flowchart LR
  accTitle: Forward propagation through one hidden layer
  accDescr: The input x goes to the hidden layer, which computes the weighted sum z1 and activation a1. The output layer uses a1 to compute z2 and a2, and a2 is the prediction.
  X[Input x] --> Z1["z1: weighted sum"]
  Z1 --> A1["a1 = f of z1"]
  A1 --> Z2["z2: weighted sum"]
  Z2 --> A2["a2 = f of z2"]
  A2 --> Y((Prediction))
```

**Everyday example:** the juice centre. Each stage uses only the previous stage's output, and the juice moves one way.

### Q2. For the network shown, find the output when $x_1 = 0.6$ and $x_2 = 0.8$. Use the sigmoid activation. ⭐

![Feedforward network with 2 inputs, 2 hidden neurons and 1 output. Weights: x1 to h1 is 4, x1 to h2 is 2, x2 to h1 is 1, x2 to h2 is 3, h1 to output is 3, h2 to output is 2. Biases: h1 is -2, h2 is -3, output is -2.5](../../assets/img/dl/forward-propagation-practical.svg)

==**Formula:**== $z = \sum wx + b$, then $a = \sigma(z) = \dfrac{1}{1 + e^{-z}}$.

**Hidden layer**
1. ==$z_{h1}$== $= 0.6(4) + 0.8(1) - 2 = 1.2$, so ==$a_{h1}$== $= \sigma(1.2) = 0.7685$
2. ==$z_{h2}$== $= 0.6(2) + 0.8(3) - 3 = 0.6$, so ==$a_{h2}$== $= \sigma(0.6) = 0.6457$

**Output layer** (its inputs are $a_{h1}$ and $a_{h2}$, not $x_1$ and $x_2$)

3. $z = 0.7685(3) + 0.6457(2) - 2.5 = 1.0969$
4. ==Output== $= \sigma(1.0969) = 0.7497 \approx$ ==0.75==

**Everyday example:** let $x_1$ be a student's study hours and $x_2$ the attendance, both scaled to 0–1. The network says about a 75% chance of passing. Since 0.75 ≥ 0.5, the class is **pass**.

### Q3. Write forward propagation in matrix form. Why are matrices used? ⭐

==In matrix form, each layer needs one multiplication, one addition and one activation:==

$$A_1 = f(XW_1 + b_1), \qquad A_2 = f(A_1W_2 + b_2)$$

- ==**$X$:**== one row per example, one column per input.
- ==**$W$:**== rows = neurons in the layer before, columns = neurons in this layer.
- ==**Shape rule:**== $(m \times n)(n \times p) = (m \times p)$; the inner sizes must match.
- ==**Why matrices:**== short code, all examples together, and very fast on a GPU.

**Network of Q2:**

$$\begin{bmatrix}0.6 & 0.8\end{bmatrix}\begin{bmatrix}4 & 2\\ 1 & 3\end{bmatrix} + \begin{bmatrix}-2 & -3\end{bmatrix} = \begin{bmatrix}1.2 & 0.6\end{bmatrix}$$

```mermaid
flowchart LR
  accTitle: Shapes in forward propagation for four students
  accDescr: Four students with two inputs form a 4 by 2 matrix. Multiplying by the 2 by 2 weights gives a 4 by 2 hidden output. Multiplying by the 2 by 1 weights gives a 4 by 1 prediction.
  X["X: 4 × 2"] -->|"W1: 2 × 2"| A1["A1: 4 × 2"]
  A1 -->|"W2: 2 × 1"| A2["A2: 4 × 1"]
```

**Everyday example:** a teacher totals the whole class in one spreadsheet column instead of using a calculator once per student.

## Quick quiz

### Q4. What is the difference between $z$ and $a$?

$z$ is the weighted sum **before** the activation; it can be any number. $a$ is the value **after** the activation, $a = f(z)$; with sigmoid it lies between 0 and 1. Only $a$ goes to the next layer.

### Q5. How does forward propagation differ from backpropagation?

Forward propagation goes from **input to output** and gives a **prediction**; weights stay the same. [[backpropagation]] goes from **output to input** and finds how much each weight caused the error, so the weights can be corrected.

## Summary

- Forward propagation = input → hidden layers → output, to get a prediction.
- Every neuron: $z = \sum wx + b$, then $a = f(z)$.
- One layer's output $a$ is the next layer's input.
- Matrix form: $A_1 = f(XW_1 + b_1)$, $A_2 = f(A_1W_2 + b_2)$.
- Sigmoid: $\sigma(z) = 1/(1 + e^{-z})$; $\sigma(0) = 0.5$.
- Mistake to avoid: using the inputs $x$ again at the output layer instead of the hidden outputs $a$.
