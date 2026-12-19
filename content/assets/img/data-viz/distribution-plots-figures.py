"""Draw the two teaching figures for the note distribution-plots.

    python distribution-plots-figures.py

Writes distribution-plots-anatomy.png (a labelled box plot of S05's daily footfall from the
shared Sahyadri Mart dataset) and distribution-plots-heights.png (a histogram of an illustrative
class of 40 students in 5-cm height buckets, the note's Hook). Run from any folder.
"""

from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

HERE = Path(__file__).parent
DATA = HERE.parent.parent / "data" / "sahyadri-mart-sales.csv"
BLUE, LIGHT, ORANGE, INK, MUTED = "#257de0", "#cfe2f8", "#f47230", "#191919", "#666666"
plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "font.size": 10})

# ---- Figure 1: anatomy of a box plot -------------------------------------------------
df = pd.read_csv(DATA)
f = df.loc[df["store_id"] == "S05", "footfall"]
q1, med, q3 = f.quantile([0.25, 0.5, 0.75])
iqr = q3 - q1
hi_fence = q3 + 1.5 * iqr
inside = f[(f >= q1 - 1.5 * iqr) & (f <= hi_fence)]

fig, ax = plt.subplots(figsize=(7, 5))
ax.boxplot(f, widths=0.35, patch_artist=True,
           boxprops=dict(facecolor=LIGHT, edgecolor=BLUE),
           medianprops=dict(color=ORANGE, linewidth=2.5),
           flierprops=dict(marker="o", markersize=5, markerfacecolor=BLUE, markeredgecolor="white"))
labels = [
    (f.max(), f"Outliers: beyond Q3 + 1.5 × IQR = {hi_fence:.0f}\n(15 busy days, mostly festivals)"),
    (inside.max(), f"Upper whisker end: {inside.max()}\n(busiest day inside the fence)"),
    (q3, f"Q3 = {q3:.0f} (75% of days below)"),
    (med, f"Median = {med:.0f}"),
    (q1, f"Q1 = {q1:.0f} (25% of days below)"),
    (inside.min(), f"Lower whisker end: {inside.min()}\n(quietest day; no low outliers)"),
]
for y, text in labels:
    ax.annotate(text, xy=(1.2, y), xytext=(1.45, y), va="center", fontsize=9.5, color=INK,
                arrowprops=dict(arrowstyle="-", color=MUTED, linewidth=0.8))
ax.annotate("", xy=(0.72, q1), xytext=(0.72, q3),
            arrowprops=dict(arrowstyle="<->", color=INK, linewidth=1))
ax.text(0.69, (q1 + q3) / 2, f"IQR = {iqr:.0f}\n(middle 50%)", ha="right", va="center", fontsize=9.5)
ax.set_xlim(0.3, 2.6)
ax.set_xticks([])
ax.spines["bottom"].set_visible(False)
ax.set_ylabel("Footfall (visitors per day)")
ax.set_title("Anatomy of a box plot: S05 Pune Express, daily footfall 2024-25")
fig.tight_layout()
fig.savefig(HERE / "distribution-plots-anatomy.png", dpi=110)
plt.close(fig)

# ---- Figure 2: a class of 40 students by height (the Hook) ----------------------------
edges = np.arange(150, 186, 5)                     # 150, 155, ..., 185 cm
counts = [2, 6, 10, 11, 7, 3, 1]                   # students in each 5-cm bucket (illustrative)
fig, ax = plt.subplots(figsize=(7, 4.2))
ax.bar(edges[:-1], counts, width=5, align="edge", color=BLUE, edgecolor="white", linewidth=1.5)
for x, c in zip(edges[:-1], counts):
    ax.text(x + 2.5, c + 0.2, str(c), ha="center", va="bottom", fontsize=9.5, color=INK)
ax.set_xticks(edges)
ax.set_xlabel("Height (cm): bins of equal width, 5 cm")
ax.set_ylabel("Number of students (frequency)")
ax.set_ylim(0, 13)
ax.annotate("Tallest bar: 165-170 cm\n11 students", xy=(170, 11), xytext=(176, 10.5), fontsize=9.5,
            color=INK, arrowprops=dict(arrowstyle="-", color=MUTED, linewidth=0.8))
ax.annotate("Bars touch: the bins\nfollow on without gaps", xy=(155, 1.2), xytext=(150.3, 9.6), fontsize=9.5,
            color=INK, arrowprops=dict(arrowstyle="-", color=MUTED, linewidth=0.8))
ax.set_title("Histogram: a class of 40 students by height")
fig.tight_layout()
fig.savefig(HERE / "distribution-plots-heights.png", dpi=110)
plt.close(fig)
print("Wrote distribution-plots-anatomy.png and distribution-plots-heights.png")
