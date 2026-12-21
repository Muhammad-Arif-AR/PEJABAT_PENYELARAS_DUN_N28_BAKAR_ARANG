#!/usr/bin/env python3
"""Generate tokens.css and tailwind.preset.js from tokens.json. Run after every token change."""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
t = json.loads((here / "tokens.json").read_text())

css = ["/* Generated from tokens.json by gen.py. Do not edit by hand. */", ":root {", "  color-scheme: dark;"]
for k, v in t["color"].items():
    css.append(f"  --color-{k}: {v};")
for k, v in t["font"].items():
    css.append(f"  --font-{k}: {v};")
for k, v in t["type"].items():
    css.append(f"  --text-{k}: {v['size']}px;")
    css.append(f"  --leading-{k}: {v['line']}px;")
    css.append(f"  --weight-{k}: {v['weight']};")
for i, v in enumerate(t["space"]):
    css.append(f"  --space-{i}: {v}px;")
for k, v in t["radius"].items():
    css.append(f"  --radius-{k}: {v}px;")
for k, v in t["shadow"].items():
    css.append(f"  --shadow-{k}: {v};")
for k, v in t["motion"].items():
    css.append(f"  --motion-{k}: {v};")
for k, v in t["layout"].items():
    if isinstance(v, (int, float)):
        css.append(f"  --layout-{k}: {v}px;")
css.append("}")
(here / "tokens.css").write_text("\n".join(css) + "\n")

# Tailwind v4: a CSS @theme block. Defaults are cleared so only tokens exist as utilities
# (bg-surface, text-text-muted, rounded-md, shadow-card, text-sm). Spacing is a 4px base:
# p-1 = 4px, p-4 = 16px, p-6 = 24px, matching the space scale in tokens.json.
th = ["/* Generated from tokens.json by gen.py. Do not edit by hand. Import after tailwindcss. */", "@theme {",
      "  --color-*: initial;", "  --font-*: initial;", "  --text-*: initial;", "  --radius-*: initial;", "  --shadow-*: initial;",
      "  --spacing: 4px;"]
for k, v in t["color"].items():
    th.append(f"  --color-{k}: {v};")
th += ["  --color-transparent: transparent;", "  --color-white: #ffffff;", "  --color-black: #000000;"]
for k, v in t["font"].items():
    th.append(f"  --font-{k}: {v};")
for k, v in t["type"].items():
    th.append(f"  --text-{k}: {v['size']}px;")
    th.append(f"  --text-{k}--line-height: {v['line']}px;")
    th.append(f"  --text-{k}--font-weight: {v['weight']};")
for k, v in t["radius"].items():
    th.append(f"  --radius-{k}: {v}px;")
for k, v in t["shadow"].items():
    th.append(f"  --shadow-{k}: {v};")
for k, v in t["layout"]["breakpoints"].items():
    th.append(f"  --breakpoint-{k}: {v}px;")
th.append("  --ease-brand: " + t["motion"]["ease"] + ";")
th.append("}")
(here / "theme.css").write_text("\n".join(th) + "\n")
print("wrote tokens.css and theme.css")
