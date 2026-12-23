---
id: neural-networks
title: "Artificial Neural Networks: An Overview"
subject: dl
level: core
type: theory
prerequisites: [evolution-of-deep-learning]
related: [perceptron, multi-layer-perceptron, feedforward-networks, forward-propagation, cost-functions, backpropagation, ex-or-problem, single-layer-perceptron-practical]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 1 and Ch. 6 (verify)"
  - "W. McCulloch and W. Pitts, A Logical Calculus of the Ideas Immanent in Nervous Activity, 1943 (verify)"
---

## Hook

You touch a hot tawa and pull your hand back before you even think. A nerve cell in your finger sensed the heat and passed a signal to the next cell, and that one to the next, until your muscles moved.

One nerve cell is simple: it collects signals and, if they are strong enough, passes one on. Yet about 86 billion of them, joined together, can read, sing and solve sums.

An artificial neural network borrows this idea: many simple units, joined together, learn to do something hard.

## Explained

### Q1. Explain the biological inspiration of neural networks. Compare a biological neuron with an artificial neuron. ⭐

==An artificial neuron is a simple mathematical model of a nerve cell: it collects inputs, adds them up and passes on an output.==

| Biological neuron | Its work | Artificial neuron |
|---|---|---|
| ==Dendrites== | Receive signals | ==Inputs== $x$ |
| ==Synapse== | Makes a signal stronger or weaker | ==Weights== $w$ |
| ==Cell body (soma)== | Adds the signals | ==Weighted sum== $z$ |
| ==Firing threshold== | Decides whether to fire | ==Bias and activation== $f(z)$ |
| ==Axon== | Carries the signal onward | ==Output== $y$ |

![Two drawings, one above the other. Top, a biological neuron: dendrites on the left receive signals, the cell body adds them, and the axon carries the signal to the next neuron through synapses. Bottom, an artificial neuron: inputs x1, x2, x3 are multiplied by weights w1, w2, w3, added with a bias, passed through an activation function, and give the output y](../../assets/img/dl/neural-networks.svg)

It is only an **inspiration**, not a copy: a real neuron is far more complex.

**Everyday example:** a housing society vote. Members speak (inputs), some voices count more (weights), the secretary totals them (sum), and the proposal passes only above a limit (activation).

### Q2. What is an artificial neural network (ANN)? Explain its key concepts. ⭐

==An ANN is a network of connected artificial neurons, arranged in layers, that learns from examples.==

- ==**Neuron:** adds weighted inputs and a bias==, $z = \sum wx + b$, then gives $y = f(z)$.
- ==**Weight:** the importance of an input==; it is learnt.
- ==**Bias:** shifts the result==, so a neuron can be active even when its inputs are 0.
- ==**Activation function:** decides the output from $z$==, e.g. step, sigmoid, ReLU.
- ==**Layers:** neurons are grouped== into input, hidden and output layers.
- ==**Learning:** adjusting weights and biases== to reduce the error.

```mermaid
flowchart LR
  accTitle: One artificial neuron with numbers
  accDescr: Inputs 1 and 0.5 are multiplied by weights 2 and 4 and added to the bias minus 3, giving z equal to 1. The sigmoid function turns 1 into the output 0.73.
  X1(("x1 = 1")) -->|"w1 = 2"| Z["z = 2 + 2 − 3 = 1"]
  X2(("x2 = 0.5")) -->|"w2 = 4"| Z
  B(("b = −3")) --> Z
  Z --> F["sigmoid(1)"]
  F --> Y(("y = 0.73"))
```

**Everyday example:** a food app deciding whether to suggest a restaurant. Rating and distance are inputs, how much you care about each is its weight, and the output is the chance that you will order.

### Q3. Explain the layers of an ANN. How does an ANN learn? ⭐

==An ANN has three kinds of layers, and it learns by repeating four steps until the error is small.==

**Layers:** the **input layer** receives the data, the **hidden layers** find patterns, and the **output layer** gives the answer. A network with no hidden layer is a [[perceptron|single layer perceptron]]; with one or more, it is a [[multi-layer-perceptron]].

**Learning steps:**
1. ==**Predict:**== pass the inputs forward ([[forward-propagation]]).
2. ==**Measure the error:**== compare with the correct answer ([[cost-functions]]).
3. ==**Send the error back:**== find each weight's share of it ([[backpropagation]]).
4. ==**Update the weights**== a little, and repeat.

```mermaid
flowchart TD
  accTitle: How an artificial neural network learns
  accDescr: The network predicts, measures the error, sends the error back and updates the weights. Then it predicts again. The cycle repeats until the error is small.
  P["1. Predict"] --> E["2. Measure the error"]
  E --> B["3. Send the error back"]
  B --> U["4. Update the weights"]
  U -->|repeat| P
```

**Everyday example:** learning to throw a ball into a basket. Throw, see how far you missed, work out what went wrong, adjust, throw again.

## Quick quiz

### Q4. Where is the "knowledge" of a trained neural network stored?

In its **weights and biases**. The structure (layers and neurons) is fixed before training; training changes only these numbers. That is why a trained model can be saved as a file of numbers and used on another computer.

### Q5. Give two advantages and two limitations of neural networks.

**Advantages:** they learn complex, non-linear patterns; they learn features from raw data such as images and speech.

**Limitations:** they usually need a lot of data and computing power; it is hard to explain why they gave an answer (a "black box").

## Summary

- ANN = connected artificial neurons in layers that learn from examples.
- Dendrites → inputs, synapse → weights, cell body → sum, threshold → bias and activation, axon → output.
- One neuron: $z = \sum wx + b$, then $y = f(z)$.
- Layers: input (receives), hidden (finds patterns), output (answers).
- Learning: predict → measure the error → send it back → update the weights → repeat.
- Mistake to avoid: saying an ANN works exactly like the brain. It is only inspired by it.
