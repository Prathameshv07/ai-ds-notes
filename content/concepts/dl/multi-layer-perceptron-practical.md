---
id: multi-layer-perceptron-practical
title: Multi-Layer Perceptron for Classification
subject: dl
level: core
type: practical
practical: 2
syllabus: [UDSVI-004]   # verify: printed code UDSV-004 is Cloud Computing Practical
unit: 1
prerequisites: [multi-layer-perceptron]
related: [single-layer-perceptron-practical, forward-propagation-practical]
time: 50 min
status: draft
sources:
  - "Aggarwal, Neural Networks and Deep Learning, Ch. 1 (verify)"
  - "NumPy documentation, https://numpy.org/doc/stable/"
  - "Student pass/fail dataset: content/assets/data/student-pass-fail.md (synthetic, this site)"
---

## Aim

To implement a multi-layer perceptron with one hidden layer from scratch and use it to classify students as pass or fail.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. NumPy and Matplotlib come with it.
- **Files:** save both into one folder: the dataset [student-pass-fail.csv](../../assets/data/student-pass-fail.csv) ([data card](../../assets/data/student-pass-fail.md)) and the notebook [multi-layer-perceptron-practical.ipynb](../../assets/notebooks/dl/multi-layer-perceptron-practical.ipynb).
- **Revise:** [[multi-layer-perceptron]] (input, hidden and output layers) and Practical 1.
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/dl/multi-layer-perceptron-practical.ipynb) and use the web line in Step 2.

## Steps

1. Open Jupyter in the folder that holds the CSV, and open the notebook. Run each cell with **Shift+Enter**, in order.
2. Load the data.
   ```python
   # Step 2. Load 80 students: study hours, attendance, passed
   import numpy as np
   import matplotlib.pyplot as plt
   file = "student-pass-fail.csv"
   # Colab or phone? Use this line instead:
   # file = "https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/student-pass-fail.csv"
   data = np.loadtxt(file, delimiter=",", skiprows=1)   # skiprows=1 skips the heading row
   print("Rows, columns:", data.shape)
   print(data[:3])
   ```
   → You should see: `Rows, columns: (80, 3)` and the first three students.
3. Scale the inputs and split the rows ⭐
   ```python
   # Step 3. Bring both inputs to 0-1; keep 20 students aside for testing
   X = data[:, :2] / [20, 100]        # hours out of 20, attendance out of 100
   y = data[:, 2:]                    # target column: 1 = pass, 0 = fail
   X_train, y_train = X[:60], y[:60]
   X_test, y_test = X[60:], y[60:]
   print("Train:", X_train.shape, "| Test:", X_test.shape)
   ```
   > [!explain]
   > Without scaling, attendance (up to 100) would drown study hours (up to 20). The network never sees the 20 test rows during training.

   → You should see: `Train: (60, 2) | Test: (20, 2)`
4. Create the network (2 inputs, 4 hidden neurons, 1 output) and its forward pass ⭐
   ```python
   # Step 4. Weights and biases of a 2-4-1 network
   np.random.seed(42)                 # same random numbers on every computer
   W1, b1 = np.random.randn(2, 4), np.zeros(4)   # input -> hidden
   W2, b2 = np.random.randn(4, 1), np.zeros(1)   # hidden -> output

   def sigmoid(z):
       return 1 / (1 + np.exp(-z))    # squeezes any number into 0 to 1

   def forward(X):
       A1 = sigmoid(X @ W1 + b1)      # hidden layer outputs
       A2 = sigmoid(A1 @ W2 + b2)     # final output: chance of passing
       return A1, A2
   print("First 3 outputs before training:", forward(X_train)[1][:3, 0].round(2))
   ```
   → You should see: outputs near 0.3 for everyone; the network knows nothing yet.
5. Train the network ⭐
   ```python
   # Step 5. 5000 rounds of: predict, find the error, correct the weights
   lr, n, losses = 1.0, len(X_train), []
   for epoch in range(1, 5001):
       A1, A2 = forward(X_train)
       loss = -np.mean(y_train * np.log(A2) + (1 - y_train) * np.log(1 - A2))
       losses.append(loss)
       d2 = (A2 - y_train) / n                  # error at the output layer
       d1 = (d2 @ W2.T) * A1 * (1 - A1)         # that error, sent back to the hidden layer
       W2 -= lr * A1.T @ d2
       b2 -= lr * d2.sum(axis=0)
       W1 -= lr * X_train.T @ d1
       b1 -= lr * d1.sum(axis=0)
       if epoch in (1, 100, 1000, 5000):
           print(f"Epoch {epoch}: loss = {loss:.3f}")
   ```
   > [!explain]
   > `loss` is one number for how wrong the network is. `d2` and `d1` are **backpropagation**, which has its own practical in Unit 2; today, type them as they are. `lr` is the learning rate.

   → You should see: the loss falling every time it is printed.
6. Measure the accuracy ⭐
   ```python
   # Step 6. Output of 0.5 or more means "pass"
   for name, A, t in [("Train", X_train, y_train), ("Test", X_test, y_test)]:
       pred = (forward(A)[1] >= 0.5).astype(int)
       print(f"{name} accuracy: {(pred == t).mean() * 100:.1f}%  ({(pred == t).sum()} of {len(t)})")
   ```
   → You should see: `Train accuracy: 95.0%` and `Test accuracy: 100.0%`. A few students near the limit are misjudged, as in real life.
7. Plot the loss and the pass/fail regions.
   ```python
   # Step 7. Left: loss while training. Right: what the network has learnt
   fig, axes = plt.subplots(1, 2, figsize=(10, 4))
   axes[0].plot(losses, color="#257de0")
   axes[0].set(title="Training loss", xlabel="Epoch", ylabel="Loss")
   h, a = np.meshgrid(np.linspace(0, 20, 200), np.linspace(40, 100, 200))
   grid = np.c_[h.ravel() / 20, a.ravel() / 100]            # 40,000 imaginary students
   axes[1].contourf(h, a, forward(grid)[1].reshape(h.shape), levels=[0, 0.5, 1], colors=["#d3e5f9", "#fce3d6"])
   for value, colour, mark, name in [(0, "#257de0", "o", "Fail"), (1, "#f47230", "s", "Pass")]:
       rows = data[data[:, 2] == value]
       axes[1].scatter(rows[:, 0], rows[:, 1], color=colour, marker=mark, s=22, label=name)
   axes[1].set(title="Pass and fail regions", xlabel="Study hours per week", ylabel="Attendance (%)")
   axes[1].legend(loc="lower left")
   plt.tight_layout()
   plt.show()
   ```
   → You should see: a falling curve, and a pass region bounded by a bent line, not a straight one.
8. Predict the result of a new student (change the two numbers and try again).
   ```python
   # Step 8. 8 hours a week, 65% attendance
   new = np.array([[8, 65]]) / [20, 100]
   print(f"Chance of passing: {forward(new)[1][0, 0]:.2f}")
   ```
   → You should see: `Chance of passing: 0.85`

## Output

### Step 5

```output
Epoch 1: loss = 0.783
Epoch 100: loss = 0.648
Epoch 1000: loss = 0.192
Epoch 5000: loss = 0.108
```

### Step 6

```output
Train accuracy: 95.0%  (57 of 60)
Test accuracy: 100.0%  (20 of 20)
```

### Step 7

![Left: training loss falls from about 0.78 to 0.11 over 5,000 epochs. Right: study hours against attendance; the pass region is the upper right corner, bounded by a bent line at about 6 hours and 60 per cent attendance, with only a few students on the wrong side](../../assets/img/dl/multi-layer-perceptron-practical-step7.png)

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `FileNotFoundError: student-pass-fail.csv not found.` | The CSV is not beside the notebook, or was renamed `student-pass-fail (1).csv` | Move or rename it; in Colab use the web line in Step 2 |
| `ValueError: could not convert string 'study_hours' to float64` | The heading row was read as data | Keep `skiprows=1` |
| Step 5 run twice gives a smaller first loss | Training continued from the trained weights | Run Step 4 again, then Step 5 |
| Accuracy is far below 95% | Inputs not scaled, or `+=` typed for `-=` in Step 5 | Check `/ [20, 100]` and every `-=`, then run from Step 4 |
