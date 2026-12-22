"""Generates student-pass-fail.csv (synthetic). Run: python student-pass-fail.py"""
import numpy as np

rng = np.random.RandomState(2026)                 # fixed seed: every run gives the same file
n = 80
hours = rng.uniform(1, 20, n).round(1)            # study hours per week
attendance = rng.uniform(40, 100, n).round(0)     # attendance in per cent

# Rule: a student passes only with BOTH enough study and enough attendance.
# A little random noise makes students near the limits unpredictable, as in real life.
passed = ((hours + rng.normal(0, 1.2, n) >= 7) &
          (attendance + rng.normal(0, 4, n) >= 60)).astype(int)

with open("student-pass-fail.csv", "w", newline="\n") as f:
    f.write("study_hours,attendance_pct,passed\n")
    for h, a, p in zip(hours, attendance, passed):
        f.write(f"{h},{a:.0f},{p}\n")
print("Rows:", n, "| passed:", passed.sum(), "| failed:", n - passed.sum())
