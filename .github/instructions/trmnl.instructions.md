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
| 2 | [`agent_prompt.md`](../../.claude/skills/trmnl/references/agent_prompt.md) | Core rules: data-first hard gate, mandatory workflows, view dimensions, layout system, image dithering, no-custom-styles, no-emojis, common mistakes. |
| 3 | [`template_guide.md`](../../.claude/skills/trmnl/references/template_guide.md) | THE design system reference — every framework class, layout pattern, chart code, item component, custom-fields YAML schema. |
| 4 | [`framework_v3_guide.md`](../../.claude/skills/trmnl/references/framework_v3_guide.md) | v3 supplement: chromatic palette, CSS variables, label variants, `TRMNLCharts`, `TRMNLMaps`, `image--adaptive`. |

## Local Autonomous Verification & Preview Rules (`bin/trmnlp`)

After editing any file in `src/`, `data/`, or `.trmnlp.yml`, run:

1. **Static Lint (JSON output for agents)**:
   ```bash
   ./bin/trmnlp lint --format json
   ```
   Runs all 36 TRMNL lint checks validating `src/settings.yml`, custom fields, Liquid filters/syntax, Framework 3.4 classes/prefixes, and 100 KB upload limits.
2. **Headless Browser Verification Across Small, Medium, and Large Devices**:
   ```bash
   ./bin/trmnlp test --report report
   ```
   Always optimize and verify **all three device size tiers** across all 4 views (`full`, `half_horizontal`, `half_vertical`, `quadrant`):
   - **Small (`screen--sm`, bare / `sm:`)**: e.g. `amazon_kindle_2024`
   - **Medium (`screen--md`, `md:`)**: e.g. TRMNL OG (`og_png` / `og_plus`)
   - **Large (`screen--lg`, `lg:`)**: e.g. TRMNL X (`v2`)
3. **Visual Inspection & README Preview Refresh**:
   - Inspect `report/og-vs-x*.png` plus Small, Medium (OG), and Large (TRMNL X) renders in `report/images/` to verify zero clipping, crisp dark-mode SVG inversion, and proportional scaling on TRMNL X.
   - Whenever layout or visuals change, refresh the preview PNGs in `assets/demo/` (covering Small, Medium/OG, and Large/TRMNL X) and keep `README.md` preview tables up to date.
