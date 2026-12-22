---
id: ex-or-problem-practical
title: The EX-OR Problem with a Multilayer Network
subject: dl
level: core
type: practical
practical: 5
syllabus: [UDSVI-004]   # verify: printed code UDSV-004 is Cloud Computing Practical
unit: 1
prerequisites: [ex-or-problem, multi-layer-perceptron]
related: [single-layer-perceptron-practical, multi-layer-perceptron-practical]
time: 40 min
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, Ch. 6 (verify)"
  - "NumPy documentation, https://numpy.org/doc/stable/"
---

## Aim

To show that a single layer perceptron cannot learn the EX-OR gate, and to solve it with a multilayer network that has one hidden layer.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. NumPy and Matplotlib come with it.
- **Files:** [ex-or-problem-practical.ipynb](../../assets/notebooks/dl/ex-or-problem-practical.ipynb), or a new blank notebook. No dataset is needed.
- **Revise:** [[ex-or-problem]], the EX-OR truth table, and Practicals 1 and 2.
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/dl/ex-or-problem-practical.ipynb) runs it on a phone.

## Steps

1. Open Jupyter and open the notebook. Run each cell with **Shift+Enter**, in order.
2. Type the EX-OR gate as data.
   ```python
   # Step 2. EX-OR: output is 1 when the two inputs are different
   import numpy as np
   import matplotlib.pyplot as plt
   X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
   y = np.array([[0], [1], [1], [0]])
   print("Targets:", y.ravel())
   ```
   → You should see: `Targets: [0 1 1 0]`
3. Try the single layer perceptron of Practical 1 ⭐
   ```python
   # Step 3. Perceptron learning rule on EX-OR, 1000 epochs
   np.random.seed(11)                 # same random numbers on every computer
   w, b = np.random.rand(2), np.random.rand()
   fewest = 4
   for epoch in range(1000):
       for xi, target in zip(X, y[:, 0]):
           error = target - int(xi @ w + b >= 0)
           w, b = w + 0.1 * error * xi, b + 0.1 * error
       wrong = ((X @ w + b >= 0).astype(int) != y[:, 0]).sum()
       fewest = min(fewest, wrong)
   print("Fewest wrong rows in 1000 epochs:", fewest)
   ```
   → You should see: `Fewest wrong rows in 1000 epochs: 2`. It never reaches 0, because no single straight line separates the two classes.
4. Create a network with 2 hidden neurons.
   ```python
   # Step 4. A 2-2-1 network
   np.random.seed(5)
   W1, b1 = np.random.randn(2, 2), np.zeros(2)   # input -> hidden
   W2, b2 = np.random.randn(2, 1), np.zeros(1)   # hidden -> output

   def sigmoid(z):
       return 1 / (1 + np.exp(-z))

   def forward(X):
       A1 = sigmoid(X @ W1 + b1)
       return A1, sigmoid(A1 @ W2 + b2)
   print("Before training:", forward(X)[1].ravel().round(2))
   ```
   → You should see: four outputs that do not match the targets.
5. Train it with the same loop as Practical 2 ⭐
   ```python
   # Step 5. Train for 5000 epochs
   lr = 1.0
   for epoch in range(1, 5001):
       A1, A2 = forward(X)
       loss = -np.mean(y * np.log(A2) + (1 - y) * np.log(1 - A2))
       d2 = (A2 - y) / 4                        # error at the output layer
       d1 = (d2 @ W2.T) * A1 * (1 - A1)         # error sent back to the hidden layer
       W2 -= lr * A1.T @ d2
       b2 -= lr * d2.sum(axis=0)
       W1 -= lr * X.T @ d1
       b1 -= lr * d1.sum(axis=0)
       if epoch in (1, 500, 1000, 5000):
           print(f"Epoch {epoch}: loss = {loss:.3f}")
   ```
   → You should see: the loss stays high at first, then falls close to 0.
6. Check the four outputs, and what the hidden neurons have learnt ⭐
   ```python
   # Step 6. Outputs, then every layer rounded to 0 or 1
   A1, A2 = forward(X)
   print("Output:", A2.ravel().round(3), "| Target:", y.ravel())
   print("x1 x2 | h1 h2 | output")
   for x, h, o in zip(X, A1.round().astype(int), A2.round().astype(int)):
       print(f" {x[0]}  {x[1]} |  {h[0]}  {h[1]} |   {o[0]}")
   ```
   > [!explain]
   > Read the columns as gates: h1 is **OR**, h2 is **NAND**, and the output is h1 **AND** h2. Together they make EX-OR.

   → You should see: h1 = 0 1 1 1, h2 = 1 1 1 0, output = 0 1 1 0.
7. Draw the regions the network has learnt.
   ```python
   # Step 7. Class regions
   g1, g2 = np.meshgrid(np.linspace(-0.5, 1.5, 200), np.linspace(-0.5, 1.5, 200))
   out = forward(np.c_[g1.ravel(), g2.ravel()])[1].reshape(g1.shape)
   plt.figure(figsize=(4.8, 4.2))
   plt.contourf(g1, g2, out, levels=[0, 0.5, 1], colors=["#d3e5f9", "#fce3d6"])
   for value, colour, mark in [(0, "#257de0", "o"), (1, "#f47230", "s")]:
       pts = X[y[:, 0] == value]
       plt.scatter(pts[:, 0], pts[:, 1], s=90, color=colour, marker=mark, label=f"Class {value}")
   plt.title("EX-OR solved with one hidden layer")
   plt.xlabel("x1")
   plt.ylabel("x2")
   plt.legend(loc="upper right")
   plt.show()
   ```
   → You should see: a band for class 1 between two lines, one line from each hidden neuron.
8. Check that it worked: the last column of the Step 6 table reads 0 1 1 0, the EX-OR truth table.

## Output

### Step 3

```output
Fewest wrong rows in 1000 epochs: 2
```

### Step 5

```output
Epoch 1: loss = 0.764
Epoch 500: loss = 0.174
Epoch 1000: loss = 0.033
```

```output
Epoch 5000: loss = 0.004
```

### Step 6

```output
Output: [0.004 0.997 0.997 0.005] | Target: [0 1 1 0]
x1 x2 | h1 h2 | output
 0  0 |  0  1 |   0
 0  1 |  1  1 |   1
 1  0 |  1  1 |   1
 1  1 |  1  0 |   0
```

### Step 7

![The four EX-OR points. The class 1 points (0, 1) and (1, 0) lie inside a diagonal band; the class 0 points (0, 0) and (1, 1) lie outside it, on opposite sides](../../assets/img/dl/ex-or-problem-practical-step7.png)

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| Two outputs stuck near 0.5, loss stops near 0.35 | Another seed gave a poor start; with 2 hidden neurons some starts get stuck | Use `np.random.seed(5)`, or 4 hidden neurons |
| Loss is already small at epoch 1 | Step 5 was run twice | Run Step 4 again, then Step 5 |
| `ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0` | Hidden size differs between `W1` and `W2` | `W1` is (2, h), `b1` is h, `W2` is (h, 1) |
