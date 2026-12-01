# TRMNL Agent Skills & Autonomous Workflow — Kids Math Worksheet

This repository implements **TRMNL Kids Math Worksheet (K–2)** using **[TRMNL Framework 3.4](https://trmnl.com/framework/docs/3.4)**, **[`usetrmnl/trmnlp`](https://github.com/usetrmnl/trmnlp)** (`v0.35+`), and **[`usetrmnl/trmnl-agent-skills`](https://github.com/usetrmnl/trmnl-agent-skills)**.

## 1. Read First

- **[`docs/PRD.md`](docs/PRD.md)** — Product Requirements Document: K–2 curriculum matrix, SVG visual learning aids spec, custom fields, 4-view layout strategy, and acceptance criteria.
- **[`.claude/skills/trmnl/SKILL.md`](.claude/skills/trmnl/SKILL.md)** and verbatim references in **`.claude/skills/trmnl/references/`** (`agent_prompt.md`, `template_guide.md`, `framework_v3_guide.md`).

## 2. Project Layout

```text
trmnl-kids-worksheet/
├── docs/
│   ├── PRD.md                    # Product Requirements Document & curriculum spec
│   └── CORRECTNESS.md            # Content & solver correctness contract
├── data/content-bank.json        # Curated K-2 fun math facts & word problem bank (v2)
├── .trmnlp.yml                   # Local preview settings & mock custom fields
├── bin/trmnlp                    # Official TRMNL CLI wrapper
├── src/
│   ├── settings.yml              # Plugin config, framework_version, polling & custom_fields
│   ├── transform.js              # Node 24 serverless generator (`run(input)`) + SVG builders
│   ├── shared.liquid             # Shared variables, title bar SVG icon, reusable partials
│   ├── full.liquid               # Full view (Small / OG Medium / TRMNL X Large)
│   ├── half_horizontal.liquid    # Half horizontal banner
│   ├── half_vertical.liquid      # Half vertical card
│   └── quadrant.liquid           # Single featured flashcard
├── tests/
│   ├── plugin_spec.rb            # RSpec headless browser & transform unit tests
│   ├── correctness.test.cjs      # Node test suite for math solvers, facts & templates
│   └── fixtures/                 # Reviewed facts & word-problem templates
└── assets/
    ├── icon.svg / icon.png       # 512×512 app icons for publishing
    └── demo/                     # Rendered preview screenshots (Small, OG, TRMNL X, topics/)
```

## 3. Mandatory Verification & Preview Update Loop (`./bin/trmnlp`)

After **any** edit in `src/`, `data/`, or `.trmnlp.yml`, always run:

```bash
./bin/trmnlp lint --format json
./bin/trmnlp test --report report
```

### Multi-Device Coverage (Small, Medium, and Large)
Always design, scale, and verify layouts across **all three TRMNL device size tiers** (and both landscape & portrait):
- **Small (`screen--sm`, bare / `sm:` classes)** — e.g. `amazon_kindle_2024`
- **Medium (`screen--md`, `md:` classes)** — e.g. TRMNL OG (`og_png` 1-bit / `og_plus` 2-bit, `800×480`)
- **Large (`screen--lg`, `lg:` classes)** — e.g. TRMNL X (`v2` 4-bit, `1872×1404` / `1040×780` CSS)

Scale both **typography** (`title--*`, `value--*`, `label--*`, `description--*`) AND **SVG visuals / spacing** (`h--* md:h--* lg:h--*`, `gap--* lg:gap--*`) so TRMNL X fills the canvas proportionally instead of leaving excess whitespace.

### Always Inspect & Refresh `README.md` Previews
Whenever markup, visuals, or layouts change:
1. Visually inspect `report/og-vs-x*.png` and the rendered Small (`amazon_kindle_2024`), Medium (`og_png`), and Large (`v2` TRMNL X) PNGs in `report/images/` to confirm zero clipping, crisp dark-mode SVG inversion (`image--adaptive`), and balanced proportions across all 4 views.
2. Refresh the preview screenshots in `assets/demo/` (covering **Small**, **Medium / TRMNL OG**, and **Large / TRMNL X** views) from `report/images/` and ensure `README.md` displays the latest previews.

## 4. Live Polling, Local Preview & TRMNL Sync

- **Live polling (`./bin/trmnlp serve`)**: Fetches `polling_url` (`https://hossain-khan.github.io/trmnl-kids-worksheet/data/content-bank.json`, published from `data/content-bank.json` by `.github/workflows/pages.yml`), runs `src/transform.js` in Node 24, and serves a live preview at `http://localhost:4567`.
- **Offline tests (`./bin/trmnlp test`)**: Mocks `polling_url` using the local `data/content-bank.json` file (plus API-failure fallback cases) so tests are deterministic and work offline.
- **Syncing with TRMNL (`login` / `push` / `pull`)**:
  - `./bin/trmnlp login` stores the user's TRMNL API key locally (`~/.config/trmnlp/config.yml`; CI uses `TRMNL_API_KEY`).
  - `./bin/trmnlp push` uploads `src/settings.yml`, `src/transform.js`, and `src/*.liquid` to TRMNL. Ensure `src/settings.yml` contains `id:` (populated by `trmnlp pull` / `trmnlp clone`) so pushes update the existing plugin rather than creating duplicates.
  - Note that `./bin/trmnlp pull` overwrites `src/settings.yml` with remote settings — always review `git diff` after pulling.

## 5. Non-Negotiable Rules

1. **NO `<style>` blocks or inline `style="..."` attributes** (use Framework 3.4 classes only).
2. **NO emojis** anywhere in Liquid markup, `src/transform.js`, or `data/content-bank.json`.
3. **NO `<div class="view">` wrapper** — start templates with `<div class="layout ...">` and keep `<div class="title_bar">` as its sibling.
4. **All inline SVGs must be single-color (`#000000` on transparent) + rendered with `image--adaptive`** so they invert cleanly in Dark Mode and v3 Themes.
5. **No refresh-rate custom field** (`no_refresh_rate_field` lint rule) — let TRMNL's native Refresh Interval control problem rotation.
