# TRMNL Agent Skills & Autonomous Workflow — Kids Math Worksheet

This repository implements **TRMNL Kids Math Worksheet (K–2)** using **[TRMNL Framework 3.4](https://trmnl.com/framework/docs/3.4)**, **[`usetrmnl/trmnlp`](https://github.com/usetrmnl/trmnlp)** (`v0.35+`), and **[`usetrmnl/trmnl-agent-skills`](https://github.com/usetrmnl/trmnl-agent-skills)**.

## 1. Read First

- **[`docs/PRD.md`](docs/PRD.md)** — Product Requirements Document: K–2 curriculum matrix, SVG visual learning aids spec, custom fields, 4-view layout strategy, and acceptance criteria.
- **[`.claude/skills/trmnl/SKILL.md`](.claude/skills/trmnl/SKILL.md)** and verbatim references in **`.claude/skills/trmnl/references/`** (`agent_prompt.md`, `template_guide.md`, `framework_v3_guide.md`).

## 2. Project Layout

```text
trmnl-kids-worksheet/
├── docs/PRD.md                   # Product Requirements Document & curriculum spec
├── data/content-bank.json        # Curated K-2 fun math facts & word problem bank
├── .trmnlp.yml                   # Local preview settings & mock custom fields
├── bin/trmnlp                    # Official TRMNL CLI wrapper
├── src/
│   ├── settings.yml              # Plugin config, framework_version, polling & custom_fields
│   ├── transform.js              # Node 24 serverless generator (`run(input)`) + SVG builders
│   ├── shared.liquid             # Shared variables, title bar SVG icon, reusable partials
│   ├── full.liquid               # Full view (800×480 OG / 1040×780 X)
│   ├── half_horizontal.liquid    # Half horizontal banner (800×240)
│   ├── half_vertical.liquid      # Half vertical card (400×480)
│   └── quadrant.liquid           # Single featured flashcard (400×240)
├── tests/plugin_spec.rb          # RSpec headless browser & transform unit tests
└── assets/demo/                  # Rendered 1-bit OG preview screenshots
```

## 3. Mandatory Verification Loop (`./bin/trmnlp`)

After any edit in `src/`, `data/`, or `.trmnlp.yml`, always run:

```bash
./bin/trmnlp lint --format json
./bin/trmnlp test --report report
./bin/trmnlp build --png
```

Inspect `report/og-vs-x*.png` and rendered PNGs visually to verify zero clipping, crisp dark-mode SVG inversion (`image--adaptive`), and balanced OG vs. TRMNL X proportions.

## 4. Non-Negotiable Rules

1. **NO `<style>` blocks or inline `style="..."` attributes** (use Framework 3.4 classes only).
2. **NO emojis** anywhere in Liquid markup, `src/transform.js`, or `data/content-bank.json`.
3. **NO `<div class="view">` wrapper** — start templates with `<div class="layout ...">` and keep `<div class="title_bar">` as its sibling.
4. **All inline SVGs must be single-color (`#000000` on transparent) + rendered with `image--adaptive`** so they invert cleanly in Dark Mode and v3 Themes.
5. **No refresh-rate custom field** (`no_refresh_rate_field` lint rule) — let TRMNL's native Refresh Interval control problem rotation.
