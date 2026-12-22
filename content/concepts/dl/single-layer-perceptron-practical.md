---
id: single-layer-perceptron-practical
title: Single Layer Perceptron for Binary Classification
subject: dl
level: core
type: practical
practical: 1
syllabus: [UDSVI-004]   # verify: printed code UDSV-004 is Cloud Computing Practical
unit: 1
prerequisites: [perceptron]
related: [multi-layer-perceptron-practical, ex-or-problem-practical]
time: 45 min
status: draft
sources:
  - "Aggarwal, Neural Networks and Deep Learning, Ch. 1 (verify)"
  - "NumPy documentation, https://numpy.org/doc/stable/"
---

## Aim

To implement a single layer perceptron from scratch and train it to classify the outputs of the AND and OR gates into two classes, 0 and 1.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. NumPy and Matplotlib come with it.
- **Files:** [single-layer-perceptron-practical.ipynb](../../assets/notebooks/dl/single-layer-perceptron-practical.ipynb), or a new blank notebook. No dataset is needed.
- **Revise:** [[perceptron]] (weights, bias, step function) and the truth tables of AND and OR.
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/dl/single-layer-perceptron-practical.ipynb) runs it on a phone.

## Steps

1. Open Jupyter (Anaconda Navigator → Jupyter Notebook) and open the notebook. Run each cell with **Shift+Enter**, in order.
2. Type the AND gate as data.
   ```python
   # Step 2. The AND gate: 4 rows, 2 inputs, 1 target
   import numpy as np
   import matplotlib.pyplot as plt
   X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])   # inputs x1, x2
   y_and = np.array([0, 0, 0, 1])                   # target: 1 only for (1, 1)
   print("Inputs:", X.shape, "| Targets:", y_and)
   ```
   → You should see: `Inputs: (4, 2) | Targets: [0 0 0 1]`
3. Write the perceptron's prediction ⭐
   ```python
   # Step 3. Weighted sum, then the step function
   def predict(X, w, b):
       z = X @ w + b                  # w1*x1 + w2*x2 + b for every row
       return (z >= 0).astype(int)    # step function: 1 if z >= 0, else 0
   ```
   > [!explain]
   > `@` multiplies each input by its weight and adds the results. `z >= 0` gives True or False; `.astype(int)` turns that into 1 or 0.

   → You should see: no output; the function is only defined.
4. Write the training function ⭐
   ```python
   # Step 4. Perceptron learning rule
   def train(X, y, lr=0.1, epochs=50):
       np.random.seed(11)             # same random numbers on every computer
       w, b = np.random.rand(2), np.random.rand()   # random start
       for epoch in range(1, epochs + 1):
           mistakes = 0
           for xi, target in zip(X, y):
               error = target - predict(xi, w, b)   # 0 if correct, else +1 or -1
               w = w + lr * error * xi
               b = b + lr * error
               mistakes += abs(error)
           print(f"Epoch {epoch}: mistakes = {mistakes}, w = {w.round(2)}, b = {b:.2f}")
           if mistakes == 0:                        # every row correct: stop
               break
       return w, b
   ```
   > [!explain]
   > `lr` is the learning rate: how big each correction is. A correct row has error 0, so nothing changes. One **epoch** is one pass over all four rows.
5. Train on AND and check the predictions ⭐
   ```python
   # Step 5. Train on AND
   w_and, b_and = train(X, y_and)
   print("Predicted:", predict(X, w_and, b_and), "| Target:", y_and)
   ```
   → You should see: the last line of training says `mistakes = 0`, then `Predicted: [0 0 0 1]`.
6. Change only the targets and train the same code on OR.
   ```python
   # Step 6. Same perceptron, OR gate
   y_or = np.array([0, 1, 1, 1])
   w_or, b_or = train(X, y_or)
   print("Predicted:", predict(X, w_or, b_or), "| Target:", y_or)
   ```
   → You should see: `Predicted: [0 1 1 1]`.
7. Draw the line each perceptron has learnt.
   ```python
   # Step 7. The decision line: w1*x1 + w2*x2 + b = 0
   fig, axes = plt.subplots(1, 2, figsize=(8, 3.8))
   x1 = np.array([-0.5, 1.5])
   gates = [("AND", y_and, w_and, b_and), ("OR", y_or, w_or, b_or)]
   for ax, (name, y, w, b) in zip(axes, gates):
       zero, one = X[y == 0], X[y == 1]
       ax.scatter(zero[:, 0], zero[:, 1], s=90, c="#257de0", label="Class 0")
       ax.scatter(one[:, 0], one[:, 1], s=90, c="#f47230", marker="s", label="Class 1")
       ax.plot(x1, -(w[0] * x1 + b) / w[1], color="#191919")
       ax.set(title=name, xlabel="x1", ylabel="x2", xlim=x1, ylim=x1)
   axes[0].legend(loc="lower left")
   plt.tight_layout()
   plt.show()
   ```
   > [!explain]
   > The `ax.plot` line is the equation solved for x2: `x2 = -(w1*x1 + b) / w2`.

   → You should see: in each chart, one straight line with the two classes on opposite sides.
8. Check that it worked: put any row of the truth table into the AND line, for example (1, 1): 0.18 × 1 + 0.12 × 1 − 0.24 = 0.06, which is ≥ 0, so the output is 1.

## Output

### Step 5

```output
Epoch 1: mistakes = 3, w = [ 0.08 -0.08], b = 0.16
Epoch 2: mistakes = 3, w = [0.08 0.02], b = 0.06
Epoch 3: mistakes = 3, w = [0.08 0.12], b = -0.04
Epoch 4: mistakes = 2, w = [0.18 0.12], b = -0.04
Epoch 5: mistakes = 3, w = [0.18 0.12], b = -0.14
Epoch 6: mistakes = 2, w = [0.18 0.22], b = -0.14
Epoch 7: mistakes = 1, w = [0.18 0.12], b = -0.24
Epoch 8: mistakes = 0, w = [0.18 0.12], b = -0.24
Predicted: [0 0 0 1] | Target: [0 0 0 1]
```

### Step 6

```output
Epoch 1: mistakes = 1, w = [0.18 0.02], b = 0.36
Epoch 2: mistakes = 1, w = [0.18 0.02], b = 0.26
Epoch 3: mistakes = 1, w = [0.18 0.02], b = 0.16
Epoch 4: mistakes = 1, w = [0.18 0.02], b = 0.06
Epoch 5: mistakes = 2, w = [0.18 0.12], b = 0.06
Epoch 6: mistakes = 1, w = [0.18 0.12], b = -0.04
Epoch 7: mistakes = 0, w = [0.18 0.12], b = -0.04
Predicted: [0 1 1 1] | Target: [0 1 1 1]
```

### Step 7

![Two charts of the four gate inputs. AND: one slanting line separates (1, 1) from the other three points. OR: one slanting line separates (0, 0) from the other three points](../../assets/img/dl/single-layer-perceptron-practical-step7.png)

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `NameError: name 'predict' is not defined` | Step 3 was not run | Kernel → Restart & Run All |
| `ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0` | `w` does not have 2 values | Use `np.random.rand(2)` |
| Mistakes never reach 0 | A wrong target, or `target - predict` typed the other way round | Check `y_and`, and the `error` line in Step 4 |
