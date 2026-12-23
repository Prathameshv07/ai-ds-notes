---
id: evolution-of-deep-learning
title: "Evolution of Deep Learning: From ML to DL"
subject: dl
level: core
type: theory
prerequisites: []
related: [neural-networks, types-of-machine-learning, dl-intro]
tags: [interview]
syllabus: [UDSVI-003]
unit: 1
lectures: 1
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, MIT Press, Ch. 1: Introduction (verify)"
  - "Chollet, Deep Learning with Python, Manning, Ch. 1: What is deep learning? (verify)"
  - "Aggarwal, Neural Networks and Deep Learning, Springer, Ch. 1 (verify)"
---

## Hook

How would you teach a computer to recognise a mango in a photo?

You could write rules: yellow, oval, this big. A green raw mango breaks them. You could measure colour, shape and size yourself and let the computer learn from those numbers. That works better, until the mango is half hidden behind another one.

Or you could show it a lakh of photos marked "mango" and "not mango", and let it find out what to look for. A small child learns this way.

These three ways are rules, **machine learning** and **deep learning**. This lecture is the story of how we moved from one to the next.

## Explained

### Q1. Explain the evolution from machine learning to deep learning. ⭐

==Deep learning is a branch of machine learning that uses neural networks with many layers to learn useful features directly from raw data.==

- ==**Rule-based systems:**== people wrote every rule by hand.
- ==**Early neural networks (1943–1969):**== the first neuron model (1943) and the [[perceptron]] (1958). In 1969 its limits were shown and interest fell.
- ==**Backpropagation (1986):**== made it practical to train networks with hidden layers.
- ==**Traditional ML (1990s–2000s):**== decision trees and SVMs led, using features chosen by people.
- ==**Deep learning breakthrough (2012):**== AlexNet won the ImageNet image contest by a wide margin.
- ==**Today:**== transformers (2017) power chatbots and translation.

```mermaid
flowchart TD
  accTitle: From rules to deep learning
  accDescr: Rule-based systems, where people write the rules, led to traditional machine learning, where people choose the features and the machine learns the rules. That led to deep learning, where the machine learns both the features and the rules.
  A["Rule-based systems: people write the rules"] --> B["Machine learning: people choose features, machine learns the rules"]
  B --> C["Deep learning: machine learns features and rules"]
```

**Everyday example:** spam filters. First, a rule: block mails containing "lottery". Then ML: count suspicious words and learn from the counts. Now deep learning reads the whole message.

### Q2. Why is deep learning needed in modern applications? ⭐

==Deep learning is needed because modern data is huge and unstructured, and people cannot write good features for it by hand.==

- ==**Unstructured data:**== photos, speech, video and text do not come in neat rows and columns.
- ==**Automatic feature learning:**== early layers find edges, later layers find shapes, then whole objects.
- ==**Improves with more data:**== traditional ML usually stops improving sooner.
- ==**Complex patterns:**== many layers can model relations that simple models miss.
- ==**Faster hardware:**== GPUs made training large networks possible.
- ==**Ready tools:**== TensorFlow, PyTorch and pre-trained models save effort.

```flow
image: Raw photo -> scan-line: Edges -> shapes: Shapes -> eye: Eyes and nose -> user-check: Face recognised
```

**Everyday example:** unlocking a phone with your face. Nobody wrote a rule for your nose. The network learnt from many faces what makes two photos the same person, so it still works in new light or with a new hairstyle.

**Used in:** voice assistants, medical scans, translation, self-driving cars, fraud detection.

### Q3. Compare deep learning with traditional machine learning. ⭐

| Point | Traditional machine learning | Deep learning |
|---|---|---|
| ==Features== | Chosen by people | Learnt from the data |
| ==Data needed== | Works with hundreds or thousands of rows | Usually needs very large datasets |
| ==Best for== | Tables (marks, sales) | Images, speech, text |
| ==Hardware== | Ordinary CPU | GPU for large networks |
| ==Training time== | Seconds to hours | Hours to weeks |
| ==Explaining a result== | Often easier (a decision tree) | Hard: a "black box" |

```mermaid
flowchart TD
  accTitle: Steps in traditional machine learning and deep learning
  accDescr: In traditional machine learning, a person extracts features from the input, then a model gives the output. In deep learning, one neural network does both feature extraction and prediction.
  subgraph ML["Traditional machine learning"]
    A1[Input] --> B1["Person extracts features"] --> C1["Model"] --> D1[Output]
  end
  subgraph DL["Deep learning"]
    A2[Input] --> B2["Neural network: features + prediction"] --> D2[Output]
  end
```

**Everyday example:** predicting a flat's price from area, floor and location is a small table, so traditional ML is enough. Telling from a photo whether its wall has a crack suits deep learning.

## Quick quiz

### Q4. How are artificial intelligence, machine learning and deep learning related?

Each one sits inside the one before it: **AI ⊃ ML ⊃ DL**.
- **AI:** any method that makes a machine behave intelligently, including hand-written rules.
- **ML:** the part of AI that learns from data.
- **DL:** the part of ML that uses neural networks with many layers.

So every DL system is AI, but not every AI system is DL.

### Q5. A bank has 2,000 past loans in a table and must explain every rejection to the customer. Should it use deep learning?

No. The data is small and already in a table, and each decision must be explained. A decision tree or logistic regression suits it better. Deep learning would need more data and would be hard to explain.

## Summary

- Deep learning = machine learning with many-layered neural networks that learn features from raw data.
- Order: rules → traditional ML (people choose features) → DL (features are learnt).
- Dates: perceptron 1958, backpropagation 1986, AlexNet 2012, transformers 2017.
- Needed for huge, unstructured data; made possible by big data, GPUs and ready tools.
- AI ⊃ ML ⊃ DL.
- Mistake to avoid: thinking deep learning is always better. For small tables, traditional ML is often the better choice.
