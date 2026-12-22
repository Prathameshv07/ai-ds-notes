---
id: error-computation-practical
title: Error Computation in a Feedforward Network
subject: dl
level: core
type: practical
practical: 4
syllabus: [UDSVI-004]   # verify: printed code UDSV-004 is Cloud Computing Practical
unit: 1
prerequisites: [cost-functions, forward-propagation]
related: [forward-propagation-practical, multi-layer-perceptron-practical]
time: 40 min
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, Ch. 6 (verify)"
  - "NumPy documentation: numpy.mean and numpy.log, https://numpy.org/doc/stable/"
---

## Aim

To compute the error of a feedforward neural network: the error of each output, the mean squared error (MSE) and the binary cross-entropy (BCE).

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. NumPy comes with it. Keep a calculator ready.
- **Files:** [error-computation-practical.ipynb](../../assets/notebooks/dl/error-computation-practical.ipynb), or a new blank notebook. No dataset is needed.
- **Revise:** [[cost-functions]] and Practical 3 (the same network is used here).
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/dl/error-computation-practical.ipynb) runs it on a phone.

## Steps

1. Open Jupyter and open the notebook. Run each cell with **Shift+Enter**, in order.
2. Set up the network of Practical 3.
   ```python
   # Step 2. The 2-2-1 network with fixed weights
   import numpy as np
   W1, b1 = np.array([[4, 2], [1, 3]]), np.array([-2, -3])
   W2, b2 = np.array([[3.0], [2.0]]), np.array([-2.5])

   def sigmoid(z):
       return 1 / (1 + np.exp(-z))

   def forward(X, W2):
       return sigmoid(sigmoid(X @ W1 + b1) @ W2 + b2)
   ```
   → You should see: no output; the network is only defined.
3. Predict for four students whose results are known.
   ```python
   # Step 3. Predicted output next to the actual result
   X = np.array([[0.6, 0.8], [0.1, 0.5], [0.9, 0.9], [0.9, 0.4]])   # study hours, attendance (0-1)
   y = np.array([[1], [0], [1], [0]])                               # actual: 1 = pass, 0 = fail
   y_hat = forward(X, W2)                                           # predicted
   print("Actual   :", y.ravel())
   print("Predicted:", y_hat.ravel().round(4))
   ```
   > [!explain]
   > `y_hat` is the usual name for a predicted value. `.ravel()` only prints the column in one line.

   → You should see: `Predicted: [0.7497 0.2104 0.8707 0.7581]`. The last student failed, but the network says 0.76.
4. Compute each student's error ⭐
   ```python
   # Step 4. Error = actual - predicted
   error = y - y_hat
   print("Error:", error.ravel().round(4))
   print("Mean of errors:", error.mean().round(4))
   ```
   → You should see: positive errors where the output is too low, negative where it is too high. The mean hides some error, because plus and minus cancel.
5. Square the errors and take the mean: MSE ⭐
   ```python
   # Step 5. Mean squared error
   squared = error ** 2
   mse = squared.mean()
   print("Squared errors:", squared.ravel().round(4))
   print(f"MSE = {mse:.4f}")
   ```
   > [!explain]
   > `** 2` squares each error, so none is negative and nothing cancels. A big error grows much more than a small one.

   → You should see: `MSE = 0.1746`. Most of it comes from the last student (0.5747).
6. Compute the binary cross-entropy ⭐
   ```python
   # Step 6. Binary cross-entropy, the usual cost for two classes
   per_student = -(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
   bce = per_student.mean()
   print("Loss per student:", per_student.ravel().round(4))
   print(f"BCE = {bce:.4f}")
   ```
   > [!explain]
   > `np.log` is the natural log. When the actual value is 1, only the first part counts; when it is 0, only the second part counts.

   → You should see: `BCE = 0.5205`; again the last student has the largest loss (1.4193).
7. Change one weight and watch the error change ⭐
   ```python
   # Step 7. Try different values for the weight h1 -> output (it is 3 now)
   for w in [3, 2, 1, 0, -1]:
       new_W2 = np.array([[w], [2.0]])
       print(f"weight = {w:2d}   MSE = {((y - forward(X, new_W2)) ** 2).mean():.4f}")
   ```
   → You should see: the MSE is lowest at weight = 2 (0.1495). Training a network means finding such better weights automatically.
8. Check that it worked: add the four squared errors of Step 5 on a calculator and divide by 4. You must get the same MSE.

## Output

### Step 3

```output
Actual   : [1 0 1 0]
Predicted: [0.7497 0.2104 0.8707 0.7581]
```

### Step 5

```output
Squared errors: [0.0627 0.0443 0.0167 0.5747]
MSE = 0.1746
```

### Step 6

```output
Loss per student: [0.2881 0.2362 0.1384 1.4193]
BCE = 0.5205
```

### Step 7

```output
weight =  3   MSE = 0.1746
weight =  2   MSE = 0.1495
weight =  1   MSE = 0.1868
weight =  0   MSE = 0.2835
weight = -1   MSE = 0.3802
```

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| Errors print as a 4 × 4 table | `y` was typed as `[1, 0, 1, 0]`, so NumPy matched every row with every column | Type `y` as a column: `[[1], [0], [1], [0]]` |
| `RuntimeWarning: divide by zero encountered in log` | A prediction is exactly 0 or 1 | Use `y_hat = np.clip(y_hat, 1e-7, 1 - 1e-7)` first |
| BCE is negative | The minus sign before the bracket is missing | Start the line with `-(` |
