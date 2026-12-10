#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PARTS = [
    "00-head.html",
    "10-arrays.html",
    "20-sorting-a.html",
    "21-sorting-b.html",
    "30-search-linear.html",
    "40-linked-stacks-queues.html",
    "50-hash.html",
    "60-trees.html",
    "61-bst-avl.html",
    "70-graphs.html",
    "71-shortest-path.html",
    "72-mst-flow.html",
    "80-complexity.html",
]


def main():
    html = "".join((ROOT / "partials" / part).read_text(encoding="utf-8") for part in PARTS)
    target = ROOT / "index.html"
    target.write_text(html, encoding="utf-8")
    print(f"{target.name} généré depuis {len(PARTS)} fragments ({len(html):,} caractères).")


if __name__ == "__main__":
    main()
