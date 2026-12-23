---
id: multi-layer-perceptron
title: Multi-Layer Perceptron
subject: dl
level: core
type: theory
prerequisites: [perceptron]
related: [feedforward-networks, forward-propagation, ex-or-problem, backpropagation, multi-layer-perceptron-practical]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 6: Deep Feedforward Networks (verify)"
---

## Hook

A college lets a student appear for the exam only if **both** attendance and internal marks are good enough. One clerk who adds the two numbers together makes mistakes: 100% attendance can hide very poor marks.

So the college uses two clerks. One checks only attendance, the other only marks. The principal looks at their two answers and decides.

The clerks in the middle are a **hidden layer**. Adding one turns a perceptron into a multi-layer perceptron.

## Explained

### Q1. What is a multi-layer perceptron (MLP)? Explain its architecture with a diagram. ⭐

==A multi-layer perceptron is a neural network with an input layer, one or more hidden layers and an output layer, where every neuron connects to every neuron of the next layer.==

- ==**Input layer:** receives the data==, one neuron per input; it does no calculation.
- ==**Hidden layer(s):** find useful patterns== in the inputs. "Hidden" because we see neither their inputs nor their outputs directly.
- ==**Output layer:** gives the answer==, e.g. the chance of passing.
- ==**Weights and biases:**== a weight on every connection, a bias on every hidden and output neuron.
- ==**Activation function:**== each hidden neuron passes its sum through a curve such as sigmoid.

```mermaid
flowchart LR
  accTitle: A 2-3-1 multi-layer perceptron
  accDescr: Two inputs, attendance and marks, each connect to all three hidden neurons. All three hidden neurons connect to one output neuron, the chance of passing.
  A((Attendance)) --> H1((h1))
  A --> H2((h2))
  A --> H3((h3))
  M((Marks)) --> H1
  M --> H2
  M --> H3
  H1 --> O((Pass?))
  H2 --> O
  H3 --> O
```

**Counting (a 2-3-1 network):** weights $2 \times 3 + 3 \times 1 = 9$, biases $3 + 1 = 4$, total **13** numbers to learn.

**Everyday example:** the clerks (hidden layer) check the parts, and the principal (output layer) decides.

### Q2. Why are hidden layers needed? What is the role of the activation function? ⭐

==Hidden layers let a network learn boundaries that are not one straight line.==

- ==**Without a hidden layer:**== one straight line only, as in [[perceptron]].
- ==**Each hidden neuron draws its own line:**== one checks attendance, another checks marks.
- ==**The output neuron combines the lines**== into a bent or closed region.
- ==**The activation must be non-linear**== (sigmoid, tanh, ReLU). With none, two layers collapse into one: $2(3x + 1) + 4 = 6x + 6$ is still a straight line.
- ==**More hidden neurons allow more complex shapes,**== but too many can memorise the data.

![Left: training loss falls over 5,000 epochs. Right: study hours against attendance; the pass region found by an MLP is bounded by a bent line, not a straight one](../../assets/img/dl/multi-layer-perceptron-practical-step7.png)

**Everyday example:** the right-hand chart is from the practical. Students pass only with enough study hours **and** enough attendance, so the boundary has a corner. One straight line cannot follow it; an MLP can.

### Q3. Differentiate between a single layer perceptron and a multi-layer perceptron. ⭐

| Point | Single layer perceptron | Multi-layer perceptron |
|---|---|---|
| ==Hidden layers== | None | One or more |
| ==Activation== | Step function | Sigmoid, tanh, ReLU |
| ==Boundary== | One straight line | Curved or bent |
| ==Problems solved== | Linearly separable (AND, OR) | Also non-linear (EX-OR, images) |
| ==Training== | Perceptron learning rule | [[backpropagation]] |
| ==Cost== | Few weights, fast | More weights, more data and time |

```mermaid
flowchart TD
  accTitle: Choosing between SLP and MLP
  accDescr: If one straight line can separate the classes, a single layer perceptron is enough. If not, use a multi-layer perceptron.
  Q{"Can one straight line separate the classes?"} -->|Yes| S["SLP is enough"]
  Q -->|No| M["Use an MLP"]
```

**Everyday example:** a bus pass check ("valid or expired?") needs one rule: an SLP. Recognising a face needs many small patterns combined: an MLP.

## Quick quiz

### Q4. How many weights and biases does a 4-5-3 network have?

Weights: $4 \times 5 + 5 \times 3 = 35$. Biases: $5 + 3 = 8$. Total **43**. The input layer has no biases.

### Q5. Why can't the step function be used to train an MLP?

Its slope is 0 everywhere, except at the jump where there is no slope. Backpropagation uses the slope to know which way to change each weight, so with the step function nothing would be learnt. Smooth curves such as sigmoid have a usable slope.

## Summary

- MLP = input layer + one or more hidden layers + output layer, fully connected.
- Each hidden neuron draws a line; the output neuron combines them into a bent boundary.
- The activation must be non-linear, or many layers act like one.
- Numbers to learn = all weights + a bias per hidden and output neuron (2-3-1 → 13).
- SLP: one line, AND/OR. MLP: non-linear problems, trained by backpropagation.
- Mistake to avoid: counting the input layer's neurons when adding the biases.
