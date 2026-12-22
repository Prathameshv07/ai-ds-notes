---
id: forward-propagation-practical
title: Forward Propagation in a Feedforward Network
subject: dl
level: core
type: practical
practical: 3
syllabus: [UDSVI-004]   # verify: printed code UDSV-004 is Cloud Computing Practical
unit: 1
prerequisites: [forward-propagation, feedforward-networks]
related: [multi-layer-perceptron-practical, error-computation-practical]
time: 40 min
status: draft
sources:
  - "Goodfellow, Bengio & Courville, Deep Learning, Ch. 6 (verify)"
  - "NumPy documentation: numpy.matmul, https://numpy.org/doc/stable/reference/generated/numpy.matmul.html"
---

## Aim

To demonstrate forward propagation in a feedforward neural network: carry an input through the hidden layer to the output, first by hand and then with matrices.

## Before the lab

- **Software:** Jupyter Notebook from Anaconda. NumPy comes with it. Keep a calculator ready.
- **Files:** [forward-propagation-practical.ipynb](../../assets/notebooks/dl/forward-propagation-practical.ipynb), or a new blank notebook. No dataset is needed.
- **Revise:** [[forward-propagation]] and [[feedforward-networks]]; multiplying a row by a matrix.
- **No laptop?** [Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/dl/forward-propagation-practical.ipynb) runs it on a phone.

## Steps

This is the network you will compute. The weights are fixed, so everyone gets the same answers.

![Feedforward network with 2 inputs, 2 hidden neurons and 1 output. Weights: x1 to h1 is 4, x1 to h2 is 2, x2 to h1 is 1, x2 to h2 is 3, h1 to output is 3, h2 to output is 2. Biases: h1 is -2, h2 is -3, output is -2.5](../../assets/img/dl/forward-propagation-practical.svg)

1. Open Jupyter and open the notebook. Run each cell with **Shift+Enter**, in order.
2. Type one student's inputs, and the weights from the diagram.
   ```python
   # Step 2. One input row and a 2-2-1 network
   import numpy as np
   x = np.array([0.6, 0.8])           # x1 = study hours (0-1), x2 = attendance (0-1)
   W1 = np.array([[4, 2],             # x1 -> h1, x1 -> h2
                  [1, 3]])            # x2 -> h1, x2 -> h2
   b1 = np.array([-2, -3])            # biases of h1, h2
   W2 = np.array([[3], [2]])          # h1 -> output, h2 -> output
   b2 = np.array([-2.5])              # bias of the output
   print("W1:", W1.shape, "b1:", b1.shape, "W2:", W2.shape, "b2:", b2.shape)
   ```
   > [!explain]
   > In a weight matrix, each **row** is where the arrow starts and each **column** is where it ends.

   → You should see: `W1: (2, 2) b1: (2,) W2: (2, 1) b2: (1,)`
3. Compute the first hidden neuron, h1, the long way. Check it on your calculator.
   ```python
   # Step 3. h1: weighted sum, then sigmoid
   def sigmoid(z):
       return 1 / (1 + np.exp(-z))    # squeezes any number into 0 to 1

   z_h1 = 0.6 * 4 + 0.8 * 1 + (-2)
   print(f"z = {z_h1:.2f}, output = {sigmoid(z_h1):.4f}")
   ```
   → You should see: `z = 1.20, output = 0.7685`
4. Compute the whole hidden layer in one line ⭐
   ```python
   # Step 4. Hidden layer with matrices
   z1 = x @ W1 + b1                   # weighted sums of h1 and h2 together
   a1 = sigmoid(z1)
   print("z1 =", z1.round(2), "| a1 =", a1.round(4))
   ```
   > [!explain]
   > `x @ W1` does Step 3's multiply-and-add for every hidden neuron at once. `z` is the sum before the activation function; `a` is the value after it.

   → You should see: `z1 = [1.2 0.6] | a1 = [0.7685 0.6457]`; the first values match Step 3.
5. Pass the hidden outputs to the output layer ⭐
   ```python
   # Step 5. Output layer: its input is a1, not x
   z2 = a1 @ W2 + b2
   a2 = sigmoid(z2)
   print("z2 =", z2.round(4), "| output =", a2.round(4))
   ```
   → You should see: `z2 = [1.0969] | output = [0.7497]`, so the network says about a 75% chance of passing.
6. Put both layers in one function and run four students together ⭐
   ```python
   # Step 6. Forward propagation for many rows
   def forward(X):
       A1 = sigmoid(X @ W1 + b1)
       A2 = sigmoid(A1 @ W2 + b2)
       return A1, A2

   X = np.array([[0.6, 0.8], [0.1, 0.5], [0.9, 0.9], [0.9, 0.4]])
   A1, A2 = forward(X)
   print("Shapes:", X.shape, "->", A1.shape, "->", A2.shape)
   for row, out in zip(X, A2[:, 0]):
       print(f"x = {row}  output = {out:.4f}  class = {int(out >= 0.5)}")
   ```
   → You should see: `Shapes: (4, 2) -> (4, 2) -> (4, 1)`; the first student's output is the same as in Step 5.
7. Run forward propagation through a deeper network with a loop.
   ```python
   # Step 7. Any number of layers: 2 inputs, hidden layers of 4 and 3, 1 output
   np.random.seed(1)                  # same random numbers on every computer
   sizes = [2, 4, 3, 1]
   A = X
   for i in range(len(sizes) - 1):
       W, b = np.random.randn(sizes[i], sizes[i + 1]), np.zeros(sizes[i + 1])
       A = sigmoid(A @ W + b)         # this layer's output is the next layer's input
       print(f"Layer {i + 1}: weights {W.shape}, output {A.shape}")
   ```
   → You should see: `Layer 1: weights (2, 4), output (4, 4)`, then two more layers; each weight matrix starts with the size of the layer before it.
8. Check that it worked: change `x` in Step 2 to `[0.1, 0.5]` and run Steps 4 and 5 again. The output must match the second student in Step 6.

## Output

### Step 4

```output
z1 = [1.2 0.6] | a1 = [0.7685 0.6457]
```

### Step 5

```output
z2 = [1.0969] | output = [0.7497]
```

### Step 6

```output
Shapes: (4, 2) -> (4, 2) -> (4, 1)
x = [0.6 0.8]  output = 0.7497  class = 1
x = [0.1 0.5]  output = 0.2104  class = 0
x = [0.9 0.9]  output = 0.8707  class = 1
x = [0.9 0.4]  output = 0.7581  class = 1
```

## Common errors and fixes

| What you see | Why | Fix |
|---|---|---|
| `ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0` | Matrices in the wrong order, or a wrong shape | Write `x @ W1`, not `W2 @ x`; print the shapes |
| Output differs from the note | Used `x` instead of `a1` in Step 5, or missed a minus sign in a bias | Compare each value with the diagram |
| `ValueError: operands could not be broadcast together` | Used `*` in place of `@` in Step 6 | `@` is matrix multiplication; `*` is not |
