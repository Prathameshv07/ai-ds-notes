---
id: perceptron
title: The Perceptron and Single Layer Perceptron
subject: dl
level: core
type: theory
prerequisites: [neural-networks]
related: [multi-layer-perceptron, ex-or-problem, single-layer-perceptron-practical]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 1 (verify)"
  - "F. Rosenblatt, The Perceptron, Psychological Review, 1958 (verify)"
---

## Hook

Should you carry an umbrella today? You look at two things: is the sky dark, and does the forecast say rain? You trust the forecast more, so it counts more. If the total feels strong enough, you take the umbrella; if not, you leave it.

If you carry it on a dry day, you trust that clue a little less next time. If you get wet, you trust it a little more.

That is a perceptron: clues, a weight for each clue, a yes/no decision, and small corrections after each mistake.

## Explained

### Q1. What is a perceptron? Explain its parts with a diagram. ⭐

==A perceptron is the simplest artificial neuron: it adds up weighted inputs and a bias, and gives an output of 0 or 1.== Frank Rosenblatt introduced it in 1958.

$$z = w_1x_1 + w_2x_2 + \dots + w_nx_n + b, \qquad y = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}$$

- ==**Inputs** $x$:== the facts given to it.
- ==**Weights** $w$:== how much each input counts.
- ==**Bias** $b$:== shifts the decision, so it need not start at zero.
- ==**Weighted sum** $z$:== all of these added together.
- ==**Step function:**== turns $z$ into 0 or 1.

```mermaid
flowchart LR
  accTitle: Parts of a perceptron
  accDescr: Inputs x1 and x2 are multiplied by weights w1 and w2 and added to the bias b to give the weighted sum z. The step function turns z into the output, 0 or 1.
  X1((x1)) -->|w1| S["Weighted sum z"]
  X2((x2)) -->|w2| S
  B((bias b)) --> S
  S --> F["Step function"]
  F --> Y((0 or 1))
```

**Everyday example, the umbrella:** dark sky $x_1 = 1$, forecast says rain $x_2 = 1$, $w_1 = 1$, $w_2 = 2$, $b = -2$. $z = 1 + 2 - 2 = 1 \ge 0$, so the output is 1: carry it. With only a dark sky, $z = 1 - 2 = -1$: leave it.

### Q2. State the perceptron learning rule. Train a perceptron on the OR gate for one epoch. ⭐

==The perceptron learning rule corrects the weights and bias after every wrong output.==

$$w_{new} = w + \eta\,(t - y)\,x, \qquad b_{new} = b + \eta\,(t - y)$$

- ==$t$ is the target, $y$ the output, $\eta$ the learning rate== (size of each correction).
- ==Correct output:== $t - y = 0$, nothing changes.
- ==One epoch== = one pass over all the rows.

**OR gate**, starting with $w_1 = w_2 = b = 0$ and $\eta = 1$:

| $x_1, x_2$ | $t$ | $z$ | $y$ | $t - y$ | New $w_1, w_2, b$ |
|---|---|---|---|---|---|
| 0, 0 | 0 | 0 | 1 | −1 | 0, 0, −1 |
| 0, 1 | 1 | −1 | 0 | +1 | 0, 1, 0 |
| 1, 0 | 1 | 0 | 1 | 0 | 0, 1, 0 |
| 1, 1 | 1 | 1 | 1 | 0 | 0, 1, 0 |

Two mistakes, so training continues. In epoch 4 there are none: ==final weights:== $w_1 = 1, w_2 = 1, b = -1$.

```mermaid
flowchart LR
  accTitle: Perceptron training loop
  accDescr: Take a row, compute the output and compare it with the target. If it is wrong, correct the weights and bias. Move to the next row, and stop when a full epoch has no mistakes.
  R[Take a row] --> O[Compute output]
  O --> C{Same as target?}
  C -->|No| U[Correct w and b]
  C -->|Yes| N[Next row]
  U --> N
  N --> R
```

**Everyday example:** learning how much salt to add. Too salty, add less next time; just right, change nothing.

### Q3. What is a single layer perceptron (SLP)? What can it learn, and what can it not? ⭐

==A single layer perceptron has inputs joined directly to the output neurons, with no hidden layer.==

- ==**Its boundary is a straight line:**== $w_1x_1 + w_2x_2 + b = 0$ separates the two classes.
- ==**It learns linearly separable data:**== classes that one straight line can separate, such as AND and OR.
- ==**It always finds a line if one exists**== (perceptron convergence theorem).
- ==**It cannot learn EX-OR,**== because no single line separates its classes ([[ex-or-problem]]).
- ==**The remedy is a hidden layer**== ([[multi-layer-perceptron]]).

![Two charts of the four gate inputs. For AND, one slanting line separates (1, 1) from the other three points. For OR, one slanting line separates (0, 0) from the other three points](../../assets/img/dl/single-layer-perceptron-practical-step7.png)

**Everyday example:** on a table with sugar packets on one side and salt packets on the other, one ruler separates them. If they are placed at alternate corners, one ruler cannot.

## Quick quiz

### Q4. Why does a perceptron need a bias?

Without a bias, the line must pass through the origin, so an all-zero input always gives $z = 0$ and output 1. AND needs output 0 there, which is impossible without a bias. The bias moves the line to where it is needed.

### Q5. A perceptron has $w_1 = 2$, $w_2 = 1$, $b = -3$. Which gate is it?

$z$ for (0,0), (0,1), (1,0), (1,1) is −3, −2, −1, 0. The outputs are 0, 0, 0, 1: the **AND** gate.

## Summary

- Perceptron = weighted sum + bias + step function; output 0 or 1.
- $z = \sum w_ix_i + b$; output 1 if $z \ge 0$, otherwise 0.
- Learning rule: $w_{new} = w + \eta(t - y)x$, $b_{new} = b + \eta(t - y)$.
- SLP = no hidden layer; its boundary is one straight line.
- It learns AND and OR (linearly separable), not EX-OR.
- Mistake to avoid: changing the weights when the output is already correct.
