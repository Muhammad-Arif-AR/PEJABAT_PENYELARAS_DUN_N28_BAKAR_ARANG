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

preset = {
    "theme": {
        "colors": {k: f"var(--color-{k})" for k in t["color"]} | {"transparent": "transparent", "current": "currentColor"},
        "fontFamily": {k: [f"var(--font-{k})"] for k in t["font"]},
        "fontSize": {k: [f"var(--text-{k})", {"lineHeight": f"var(--leading-{k})", "fontWeight": f"var(--weight-{k})"}] for k in t["type"]},
        "spacing": {str(i): f"var(--space-{i})" for i in range(len(t["space"]))} | {"px": "1px"},
        "borderRadius": {k: f"var(--radius-{k})" for k in t["radius"]} | {"none": "0"},
        "boxShadow": {k: f"var(--shadow-{k})" for k in t["shadow"]} | {"none": "none"},
        "screens": {k: f"{v}px" for k, v in t["layout"]["breakpoints"].items()},
        "extend": {
            "transitionDuration": {k: f"var(--motion-{k})" for k in ("fast", "base", "slow")},
            "transitionTimingFunction": {"brand": "var(--motion-ease)"},
            "width": {"sidebar": "var(--layout-sidebar)", "editor-panel": "var(--layout-editor-panel)"},
            "height": {"header": "var(--layout-header)"},
            "maxWidth": {"content": "var(--layout-content-max)"},
        },
    }
}
(here / "tailwind.preset.js").write_text(
    "// Generated from tokens.json by gen.py. Use: presets: [require('./replica/design/tailwind.preset.js')]\n"
    "// Spacing uses the token scale: p-4 = 16px (index 4), not Tailwind's default 4 * 4px.\n"
    "module.exports = " + json.dumps(preset, indent=2) + ";\n"
)
print("wrote tokens.css and tailwind.preset.js")
