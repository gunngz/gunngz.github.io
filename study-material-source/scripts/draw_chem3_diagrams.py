"""Draw the schematic heating curve and reaction profiles for Unit 3."""

from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np


DEST = Path(__file__).resolve().parents[1] / "content" / "media" / "diagrams"
PAPER = "#fffaf1"
INK = "#282720"
QUIET = "#716d62"
LINE = "#d8cbb6"
GREEN = "#526f5c"
BLUE = "#416f84"
GOLD = "#966818"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 11,
    "figure.facecolor": PAPER,
    "axes.facecolor": PAPER,
    "axes.edgecolor": LINE,
    "axes.labelcolor": INK,
    "text.color": INK,
    "xtick.color": QUIET,
    "ytick.color": QUIET,
    "axes.spines.top": False,
    "axes.spines.right": False,
})


def save(fig, name):
    fig.savefig(DEST / f"chem3-{name}.png", dpi=165)
    plt.close(fig)


def phase_curve(*, worked_example=False):
    if worked_example:
        fig, ax = plt.subplots(figsize=(4.1, 2.5), layout="constrained")
        x, temperature = [0, 1, 3, 4.25], [-46, 0, 0, 40]
        ax.set(ylim=(-60, 63), yticks=[-46, 0, 40])
        ax.set_title("Ice to liquid water", loc="left", fontsize=12, weight="bold")
        labels = [(0.08, -12, "Warm ice"), (1.4, 9, "Melt"), (2.87, 41, "Warm water")]
    else:
        fig, ax = plt.subplots(figsize=(7.1, 3.6), layout="constrained")
        x, temperature = [0, 1, 2.4, 3.65, 6.2, 7.1], [-35, 0, 0, 100, 100, 145]
        ax.set(ylim=(-50, 166), yticks=[0, 100])
        ax.set_title("Water heating curve at 1 atm", loc="left", weight="bold", fontsize=14)
        labels = [
            (0.06, 5, "Ice"), (1.23, -21, "Melting"), (3.15, 30, "Liquid water"),
            (4.36, 113, "Boiling"), (6.22, 151, "Steam"),
        ]
    for i, (left, right) in enumerate(zip(x, x[1:])):
        ax.plot([left, right], temperature[i:i + 2], color=GOLD if i % 2 else GREEN,
                linewidth=3, solid_capstyle="round")
    ax.set(xlim=(-0.12, x[-1] + 0.22), xticks=[], ylabel="Temperature (°C)",
           xlabel="Heat added (schematic scale)")
    ax.set_axisbelow(True)
    ax.grid(axis="y", color=LINE, alpha=.55, linestyle=":")
    for xpos, ypos, label in labels:
        ax.text(xpos, ypos, label, fontsize=9.5 if worked_example else 11)
    save(fig, "ice-to-water" if worked_example else "heating-curve")


def reaction_profiles():
    fig, axes = plt.subplots(1, 2, figsize=(7.6, 3.5), layout="constrained", sharey=True)

    def arrow(ax, x, bottom, top, label, color):
        ax.annotate("", xy=(x, top), xytext=(x, bottom),
                    arrowprops={"arrowstyle": "->", "color": color, "linewidth": 1.7})
        ax.text(x + .025, (bottom + top) / 2, label, color=color, fontsize=10, va="center")

    for ax, (start, end, title) in zip(axes, [(80, 160, "Endothermic"), (160, 80, "Exothermic")]):
        x = np.linspace(0, 1, 401)
        peak = 240
        rise = np.clip((x - .15) / .35, 0, 1)
        fall = np.clip((x - .50) / .32, 0, 1)
        y = start + (peak - start) * (1 - np.cos(np.pi * rise)) / 2
        y -= (peak - end) * (1 - np.cos(np.pi * fall)) / 2
        ax.plot(x, y, color=GREEN, linewidth=2.8)
        ax.set(xlim=(-.02, 1.07), ylim=(48, 274), xticks=[], yticks=[80, 160, 240],
               xlabel="Reaction coordinate")
        ax.set_title(title, loc="left", weight="bold", fontsize=13)
        ax.grid(axis="y", linestyle=":", color=LINE)
        ax.text(.01, start - 18, "Reactants", fontsize=9)
        ax.text(1.04, end + 10 if end > start else end - 18, "Products", fontsize=9, ha="right")
        ax.text(.50, 251, "Transition state", fontsize=9, ha="center")
        arrow(ax, .055, start, peak, r"$E_a$", BLUE)
        arrow(ax, .88, start, end, r"$\Delta H$", GOLD)

    axes[0].set_ylabel("Energy (kJ)")
    save(fig, "energy-profiles")


if __name__ == "__main__":
    phase_curve()
    phase_curve(worked_example=True)
    reaction_profiles()
