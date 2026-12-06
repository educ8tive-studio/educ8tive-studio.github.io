#!/usr/bin/env python3
"""Generate Q/index.html from product directories and grade HTML files."""

from __future__ import annotations

import html
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
Q_DIR = ROOT / "Q"
GRADE_FILE = re.compile(r"^grades-(.+)\.html$", re.IGNORECASE)


def product_key(folder_name: str) -> str:
    """Convert a folder name into the key accepted by the redirect page."""
    return re.sub(r"[^a-z0-9-]", "", folder_name.lower())


def discover_products() -> list[tuple[str, str, list[str]]]:
    """Find product folders and available grade HTML files."""
    products: list[tuple[str, str, list[str]]] = []

    if not Q_DIR.is_dir():
        return products

    for folder in sorted(Q_DIR.iterdir(), key=lambda path: path.name.lower()):
        if not folder.is_dir():
            continue

        grades = sorted({
            match.group(1).lower()
            for file in folder.iterdir()
            if file.is_file() and (match := GRADE_FILE.fullmatch(file.name))
        })
        key = product_key(folder.name)

        if key and grades:
            products.append((key, folder.name, grades))

    return products


def render_index(products: list[tuple[str, str, list[str]]]) -> str:
    """Render the product and grade redirect page."""
    lines = [
        "<!doctype html>",
        '<html lang="en">',
        "<head>",
        '  <meta charset="utf-8">',
        '  <meta name="viewport" content="width=device-width, initial-scale=1">',
        "  <title>Product and Grade Redirect</title>",
        "  <script>",
        "    (function () {",
        "      var params = new URLSearchParams(window.location.search);",
        "      var productKey = (params.get('p') || params.get('product') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');",
        "      var grade = (params.get('g') || params.get('grade') || params.get('grades') || '').trim().toLowerCase().replace(/^grades?-?/, '');",
        "      var destinations = {",
    ]

    for index, (key, folder, grades) in enumerate(products):
        comma = "," if index + 1 < len(products) else ""
        safe_key = html.escape(key, quote=True)
        safe_folder = html.escape(folder, quote=True)
        safe_grades = ", ".join(
            f"'{html.escape(grade, quote=True)}'" for grade in grades
        )

        lines.append(
            f"        '{safe_key}': {{ folder: '{safe_folder}', grades: [{safe_grades}] }}{comma}"
        )

    lines.extend([
        "      };",
        "      var destination = destinations[productKey];",
        "",
        "      if (destination && destination.grades.indexOf(grade) !== -1) {",
        "        window.location.replace('./' + destination.folder + '/grades-' + grade + '.html');",
        "      } else {",
        "        window.addEventListener('DOMContentLoaded', function () {",
        "          document.getElementById('message').textContent =",
        "            'Product or grade not recognized. Try a URL like ?p=Christmas&g=1-3.';",
        "        });",
        "      }",
        "    })();",
        "  </script>",
        "</head>",
        "<body>",
        '  <p id="message">Finding the product and grade…</p>',
        "</body>",
        "</html>",
        "",
    ])

    return "\n".join(lines)


def main() -> None:
    if not Q_DIR.is_dir():
        raise SystemExit(f"Q directory not found: {Q_DIR}")

    index_file = Q_DIR / "index.html"
    generated = render_index(discover_products())
    current = (
        index_file.read_text(encoding="utf-8")
        if index_file.exists()
        else None
    )

    if current != generated:
        index_file.write_text(generated, encoding="utf-8", newline="\n")
        print(f"Updated {index_file.relative_to(ROOT)}")
    else:
        print(f"{index_file.relative_to(ROOT)} is already up to date")


if __name__ == "__main__":
    main()
