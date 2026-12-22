# Data card: Student pass/fail

**File:** `student-pass-fail.csv` · **Rows:** 80 · **Columns:** 3 · **Size:** about 1 KB · **One row =** one student
**Download:** [student-pass-fail.csv](https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/student-pass-fail.csv) (right-click → *Save link as…*), into the folder where you keep your notebooks.

**Load in Jupyter Notebook (Anaconda):**

```python
import numpy as np
data = np.loadtxt("student-pass-fail.csv", delimiter=",", skiprows=1)
```

## What it is

Study hours, attendance and result of 80 imaginary students. The data is **synthetic**: a script made it, and no real student is in it.

## Columns

| Column | Type | Meaning |
|---|---|---|
| `study_hours` | decimal | Hours of study per week, 1 to 20 |
| `attendance_pct` | integer | Attendance in per cent, 40 to 100 |
| `passed` | 0/1 | 1 = pass (39 students), 0 = fail (41 students) |

## How it was generated

Script: `student-pass-fail.py` (beside this file), random seed 2026, so every run gives the same file. A student passes only with **both** about 7 or more study hours and about 60% or more attendance; a little random noise makes students near these limits unpredictable.

## Used by

| Note | Subject | Practical |
|---|---|---|
| [[multi-layer-perceptron-practical]] | dl | Deep Learning Practical Unit 1, practical 2 |
