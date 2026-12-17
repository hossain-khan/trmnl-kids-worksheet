---
applyTo: "**"
description: Use when working on anything TRMNL — building plugins, writing or editing
  markup, designing layouts using the TRMNL CSS framework, running local previews/tests
  with trmnlp, calling the TRMNL MCP server (mcp__trmnl__*), or any task that mentions
  "trmnl", "ePaper display", "e-ink display", "trmnl.com", "TRMNL plugin", "Liquid markup",
  "image-dither", "title_bar", or screen sizes 800x480 / 800x240 / 400x480 / 400x240.
  References embed the production prompts TRMNL's external MCP server ships — agent rules,
  the full design system template guide, and the framework v3 supplement.
---

# TRMNL Agent Skill (`usetrmnl/trmnl-agent-skills`)

Auto-generated & integrated from <https://github.com/usetrmnl/trmnl-agent-skills>.

Everything you need to work on TRMNL. The references in this skill are **verbatim copies** of the prompts TRMNL's own production AI assistant reads, bundled in [`.claude/skills/trmnl/`](../../.claude/skills/trmnl/SKILL.md).

## Read first, in this order

| # | Reference | What it covers |
|---|---|---|
| 1 | [`docs/PRD.md`](../../docs/PRD.md) | Product Requirements Document for Kids Math Worksheet (K–2). |
| 2 | [`agent_prompt.md`](../../.claude/skills/trmnl/references/agent_prompt.md) | Core rules: data-first hard gate, mandatory workflows, view dimensions, layout system, image dithering, no-custom-styles, no-emojis, common mistakes. **This is also what TRMNL's MCP server ships as the connection-level instructions to every external client.** |
| 3 | [`template_guide.md`](../../.claude/skills/trmnl/references/template_guide.md) | THE design system reference — every framework class, layout pattern, chart code, item component, custom-fields YAML schema. Bundled here so non-MCP users can read it offline; MCP-connected users can also fetch it via the design-system template-guide tool. |
| 4 | [`framework_v3_guide.md`](../../.claude/skills/trmnl/references/framework_v3_guide.md) | v3 supplement: chromatic palette, CSS variables, label variants, `TRMNLCharts`, `TRMNLMaps`, `image--adaptive`. v3.0.3+ specific. |
| 5 | [`trmnl-layout-audit/SKILL.md`](../../.claude/skills/trmnl-layout-audit/SKILL.md) | Invocable `trmnl-layout-audit` skill — automates screenshot regeneration, contact sheets, visual inspection, JSON assessment updates, and HTML report generation for this plugin. |
| 6 | [`docs/layout-audit/README.md`](../../docs/layout-audit/README.md) | Persistent layout render audit rubric, per-rendering status rules, findings schema, and copy-paste AI reviewer prompt. |

## Local Autonomous Verification Loop (`bin/trmnlp`)

This repository includes TRMNL's official local preview and testing CLI wrapper ([`bin/trmnlp`](../../bin/trmnlp), backed by [`usetrmnl/trmnlp`](https://github.com/usetrmnl/trmnlp)). After editing any file in `src/`, `data/`, or `.trmnlp.yml`, run:

1. **Static Lint (JSON output for agents)**:
   ```bash
   ./bin/trmnlp lint --format json
   ```
   Runs all 36 TRMNL lint checks validating `src/settings.yml`, custom fields, Liquid filters/syntax, Framework 3.4 classes/prefixes, and 100 KB upload limits.
2. **Headless Browser Verification & Publishable Recipe Suite**:
   ```bash
   ./bin/trmnlp test --report report
   ```
   Renders all 4 views (`full`, `half_horizontal`, `half_vertical`, `quadrant`) in headless Firefox via Selenium WebDriver, runs `it_behaves_like 'a publishable recipe'` plus the Kid Math Worksheet transform unit specs, question-type gallery, complete-content word-problem checks, and the `data variation scenarios` stress matrix (`empty`, `counting_k`, `time_g1`, `long_text`, `toggled` on `og_png`, `og_bwry`, `v2`, `frame`). Writes `report/index.html`, `report/report.json`, `report/images/`, and side-by-side `report/og-vs-x*.png` images.
   Also verify **all device tiers** across all 4 views (landscape & portrait):
   - **Small (`screen--sm`, bare / `sm:`)**: e.g. `amazon_kindle_2024`
   - **Medium (`screen--md`, `md:`)**: e.g. TRMNL OG (`og_png` / `og_bwry` / `og_plus`) **and** TRMNL Frame (`frame`, `2560×1440`, color-6a; also `screen--md`)
   - **Large (`screen--lg`, `lg:`)**: e.g. TRMNL X (`v2`)
   - There is **no `frame:` or `xl:` CSS prefix**; branch in Liquid on `trmnl.device.model == 'frame'` or `trmnl.device.width` for Frame-specific scaling.
3. **Static HTML + Device-Accurate PNG Screenshot Generation**:
   ```bash
   ./bin/trmnlp build --png
   ```
   Outputs rendered HTML (`_build/*.html`) and PNG screenshots (`_build/*.png`) for visual inspection. Supports `--width`, `--height`, and `--palette <id>` for testing TRMNL X and color panels (`npm run build:color`, `npm run build:frame`).
4. **Visual Preview Gallery (`tests/LAYOUT_TESTS.md`)**:
   ```bash
   npm run layout:report
   ```
   Parses `report/report.json`, copies scenario screenshots into `tests/images/`, and generates `tests/LAYOUT_TESTS.md` with pass/fail summaries and Markdown image tables for PR review.
5. **Persistent Visual Layout Audit (`docs/layout-audit/`)**:
   ```bash
   npm run layout:sheets   # Optional: build 2x2 contact sheets in _build/contact-sheets/
   npm run layout:audit    # Validate docs/layout-audit/layout-render-assessments.json & regenerate HTML report
   ```
   Follow [`.claude/skills/trmnl-layout-audit/SKILL.md`](../../.claude/skills/trmnl-layout-audit/SKILL.md) (or invoke `/trmnl-layout-audit`) to visually inspect every rendering in `tests/images/`, record reusable findings with Framework 3.4-valid fixes in `docs/layout-audit/layout-render-assessments.json`, and regenerate `docs/layout-audit/layout-audit-report.html`. See [`docs/layout-audit/README.md`](../../docs/layout-audit/README.md) for the full rubric and AI reviewer prompt.
6. **Visual Inspection & README Preview Refresh**:
   - Inspect `report/og-vs-x*.png` plus Small, Medium (OG), Large (TRMNL X), and Frame renders in `report/images/` to verify zero clipping, crisp dark-mode SVG inversion (`image--adaptive`), and proportional scaling.
   - Whenever layout or visuals change, refresh the preview PNGs in `assets/demo/` (covering Small, Medium/OG, and Large/TRMNL X) and keep `README.md` preview tables up to date.

## Layout Hardening Rules (Framework 3.4)

- **Device-Prefix Rule**: `sm:` targets Kindle; `md:` targets OG and Frame (`screen--frame` + `screen--md`); `lg:` targets TRMNL X (`screen--lg`). There is no `frame:` or `xl:` prefix — branch in Liquid on `trmnl.device.model == 'frame'` or `trmnl.device.width` for Frame-specific scaling.
- **Prevent Horizontal Blowout**: Pair `w--full w--max-full w--min-0` on flex/grid containers (`.item`, `.content`, `.flex`, `.grid`) and `data-fit-value="true"` spans.
- **Step Down `value--*` for Long Text**: `data-fit-value` / `data-value-fit-max-height` constrains height, not single-word width; step down initial `value--*` sizes in Liquid when strings are long.
- **Portrait Breakpoint Cascade**: Override `md:*` / `lg:*` with `md:portrait:*` and `lg:portrait:*` (and `portrait:grid--cols-1` for OG portrait), plus `data-clamp` on secondary cards.
- **Color, Lists, Images & Charts**: Test color panels (`palette: 'color-4bwry'` / `npm run build:color`, `frame` with `color-6a`), use `smart_list` (`data-overflow-max-cols` with one `.column`), add `image-dither` to content `<img>` tags (`image--adaptive` on 24×24 icons), use `border--h-10`–`75` and `data-table-overflow-counter`, and wrap charts in `TRMNLCharts.watch()` using `TRMNLPaint.px()` and `TRMNLCharts.series()`.
- **Approved `author_bio` Categories**: Check `https://trmnl.com/api/categories` before setting `category:` in `src/settings.yml` (unapproved entries fail `trmnlp push` with HTTP 422).
