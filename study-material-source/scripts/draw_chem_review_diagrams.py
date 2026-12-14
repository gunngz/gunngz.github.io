"""Draw the cyanate resonance and open-beaker particle diagrams."""

from pathlib import Path

import matplotlib
matplotlib.use("Agg")
from matplotlib import pyplot as plt
from matplotlib.patches import Circle, FancyBboxPatch, Rectangle


DEST = Path(__file__).resolve().parents[1] / "content" / "media" / "diagrams"
PAPER = "#fffaf1"
INK = "#282720"
GREEN = "#526f5c"
BLUE = "#416f84"
LINE = "#d8cbb6"


def canvas(width, height):
    fig = plt.figure(figsize=(width, height), facecolor=PAPER)
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, width), ylim=(0, height))
    ax.set_aspect("equal")
    ax.set_axis_off()
    return fig, ax


def save(fig, name):
    fig.savefig(DEST / f"{name}.png", dpi=185)
    plt.close(fig)


def cyanate():
    fig, ax = canvas(4.5, 3.6)
    positions = [1.0, 2.1, 3.2]

    def lone_pairs(x, y, count, side):
        pairs = [
            [(x - .06, y + .22), (x + .06, y + .22)],
            [(x - .06, y - .22), (x + .06, y - .22)],
            [(x + side * .28, y - .06), (x + side * .28, y + .06)],
        ]
        for pair in pairs[:count]:
            ax.scatter(*zip(*pair), color=INK, s=7, linewidths=0)

    contributors = [
        (2.91, 1, 3, 3, 1, "-", "", True),
        (1.80, 2, 2, 2, 2, "", "-", False),
        (.69, 3, 1, 1, 3, "+", "2-", False),
    ]
    for y, oc, cn, o_pairs, n_pairs, o_charge, n_charge, major in contributors:
        if major:
            ax.add_patch(FancyBboxPatch((.22, y - .42), 4.04, .84,
                         boxstyle="round,pad=.02,rounding_size=.12", fc="#eceddc", ec="none"))
            ax.text(2.1, 3.46, "Favored contributor", color=GREEN, fontsize=10,
                    va="center", ha="center", fontweight="bold")

        for x, symbol, charge in zip(positions, "OCN", (o_charge, "", n_charge)):
            ax.text(x, y, symbol, ha="center", va="center", color=INK, fontsize=19)
            if charge:
                ax.text(x + .20, y + .27, "$" + charge + "$", color=BLUE,
                        ha="left", va="center", fontsize=11)

        for x, side, count in [(positions[0], -1, o_pairs), (positions[2], 1, n_pairs)]:
            lone_pairs(x, y, count, side)

        for (left, right), count in zip(zip(positions, positions[1:]), (oc, cn)):
            for offset in range(count):
                yy = y + .066 * (offset - (count - 1) / 2)
                ax.plot([left + .27, right - .27], [yy, yy], color=INK, lw=1.5)

        for x, inward in [(0.56, 1), (3.83, -1)]:
            ax.plot([x + .09 * inward, x, x, x + .09 * inward],
                    [y - .31, y - .31, y + .31, y + .31], color=INK, lw=1.3)
        ax.text(4.00, y + .34, "$-$", ha="center", va="center", fontsize=12, color=INK)

    for y in [2.355, 1.245]:
        ax.annotate("", xy=(2.1, y + .15), xytext=(2.1, y - .15),
                    arrowprops={"arrowstyle": "<->", "color": GREEN, "lw": 1.25})

    save(fig, "chem1-cyanate-resonance")


def atmosphere():
    fig, ax = canvas(5.1, 3.55)
    left, right, bottom, surface, rim = .50, 4.60, .37, 1.56, 3.09
    ax.add_patch(Rectangle((left, bottom), right - left, surface - bottom,
                           facecolor="#e4edf0", edgecolor="none"))
    ax.plot([left, left, right, right], [rim, bottom, bottom, rim], color=BLUE, lw=1.7)
    ax.plot([left, right], [surface, surface], color=BLUE, lw=1.3)
    ax.text(.50, 3.28, "Open beaker", color=INK, fontsize=14, weight="bold")
    ax.text(.75, 2.9, "Atmosphere (air)", color=GREEN, fontsize=12, weight="bold")
    ax.text(.75, 1.34, "Aqueous solution", color=BLUE, fontsize=12, weight="bold")

    for x, y, formula in [
        (1.10, 2.35, r"\mathrm{N_2}"), (1.68, 1.90, r"\mathrm{N_2}"),
        (2.45, 2.43, r"\mathrm{O_2}"), (3.08, 1.89, r"\mathrm{N_2}"),
        (3.96, 2.53, r"\mathrm{N_2}"),
    ]:
        ax.text(x, y, "$" + formula + "$", ha="center", va="center", color=GREEN, fontsize=12)

    for x, y, cation in [
        (1.02, .74, True), (1.79, .96, False), (2.33, .62, True),
        (2.77, 1.11, False), (3.40, .66, False), (4.10, .98, True),
    ]:
        formula = r"\mathrm{Na^+}" if cation else r"\mathrm{Cl^-}"
        ax.add_patch(Circle((x, y), .177, fc="#e3e9da" if cation else "#f0dfad", ec=LINE))
        ax.text(x, y, "$" + formula + "$", ha="center", va="center", color=INK, fontsize=10)

    ax.text(.5, .11, "Schematic. Water molecules omitted.", color=INK, fontsize=9)
    save(fig, "chem2-atmosphere")


if __name__ == "__main__":
    cyanate()
    atmosphere()
