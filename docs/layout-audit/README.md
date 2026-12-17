# Layout Render Audit System

A persistent, repeatable visual quality audit for every rendered layout screenshot in [`tests/images/`](../../tests/images/) and [`tests/LAYOUT_TESTS.md`](../../tests/LAYOUT_TESTS.md).

## File Map

| File | Role |
|---|---|
| [`layout-render-assessments.json`](layout-render-assessments.json) | **Source of truth** — audit metadata, device/view/variation catalogues, reusable findings with TRMNL Framework 3.4 fixes, and one assessment record per PNG in `tests/images/` |
| [`layout-audit-report.html`](layout-audit-report.html) | **Generated static report** — self-contained HTML with filters, search, variation jump links, findings catalog, and click-to-zoom lightbox. **Do not hand-edit.** |
| [`README.md`](README.md) | This workflow guide, rubric, schema reference, and copy-paste AI reviewer prompt |
| [`scripts/generate-layout-audit-report.py`](../../scripts/generate-layout-audit-report.py) | Python 3 stdlib validator & HTML report generator (`npm run layout:audit`) |
| [`scripts/generate-contact-sheets.py`](../../scripts/generate-contact-sheets.py) | Optional Pillow helper that tiles 4 views per `(variation, device, orientation)` into `_build/contact-sheets/` for fast visual inspection |
| [`scripts/generate-layout-tests-md.js`](../../scripts/generate-layout-tests-md.js) | Builds `tests/LAYOUT_TESTS.md` and copies scenario PNGs into `tests/images/` from `report/report.json` |
| [`.claude/skills/trmnl-layout-audit/SKILL.md`](../../.claude/skills/trmnl-layout-audit/SKILL.md) | Invocable AI agent skill (`/trmnl-layout-audit`) that runs this entire audit workflow end-to-end |

## Current Coverage

- **Matrix**: `5 variations × 4 devices × 2 orientations × 4 views = 160 renderings`
  - Variations from `tests/plugin_spec.rb` data-variation scenarios: `empty` (no-data fallback), `counting_k` (Kindergarten counting visual), `time_g1` (Grade 1 clock visual), `long_text` (long word problem & 24-character child name), `toggled` (answer key on, fun fact off, personalized title)
  - Devices: `og_png` (TRMNL OG monochrome), `og_bwry` (TRMNL OG color-4bwry), `v2` (TRMNL X), `frame` (TRMNL Frame 2560×1440 color-6a)
  - Views: `full`, `half_horizontal`, `half_vertical`, `quadrant`
- **Source**: [`tests/LAYOUT_TESTS.md`](../../tests/LAYOUT_TESTS.md) & [`tests/images/`](../../tests/images/)
- **Guarantee**: `scripts/generate-layout-audit-report.py` scans every `tests/images/*.png` on disk and exits non-zero if any screenshot is missing an assessment, has an invalid status, or references an unknown finding.

The existing `question type gallery` and `complete educational content` specs in `tests/plugin_spec.rb` additionally verify all six focus topics, exact answer-key text, and full word-problem visibility on Small (Kindle), Medium (OG), and Large (TRMNL X) devices.

## Status Rubric

Status is **strictly derived** from `issue_ids` and each finding's `severity` (`"warning"` or `"broken"`):

- **`pass` (✅)**: `issue_ids` is empty (`[]`).
- **`warning` (⚠️)**: `issue_ids` has one or more `"warning"` findings and zero `"broken"` findings.
- **`broken` (❌)**: `issue_ids` contains at least one `"broken"` finding.

### What Counts as `broken`, `warning`, or `pass`

| Status | Criteria for this Plugin |
|---|---|
| **❌ Broken** | Horizontal or vertical overflow past the view slot; cut/clipped glyphs; overlapping featured challenge, SVG visual, equation, or warm-up text; blank/unrendered view; missing required worksheet content; missing or broken inline SVG visual. |
| **⚠️ Warning** | Functional and overflow-free, but visibly imperfect: under-scaled typography, SVG visuals, or excess whitespace on TRMNL Frame (`2560×1440`); misaligned featured challenge/warm-up columns; custom-field toggle (`show_answers=true`, `show_fun_fact=false`, `child_name`) ignored or inconsistent across views; stale grade/date metadata leaking into the empty fallback state; premature `...` clamping or title-bar truncation where usable space exists; poor SVG contrast on 1-bit, 4-bit, BWRY, or 6-color panels. |
| **✅ Pass** | Clean visual hierarchy, crisp alignment, readable e-ink contrast, legible monochrome SVG visuals (`image--adaptive`), intentional clamping only where space is genuinely exhausted, and accurate behavior for toggles (`show_answers`, `show_fun_fact`, `child_name`) and the empty fallback state. |

> **Note on intentional behavior**: Do not invent a warning for deliberate product decisions (e.g. the Fun Fact being omitted from Half Horizontal / Half Vertical / Quadrant layouts, the `quadrant` view showing only the single featured challenge without warm-ups, or answer key/fact omission where the layout does not include those sections). Record those as neutral observations in `assessment`.

## TRMNL Framework 3.4 Constraints for Fixes

Before proposing any fix in `findings.*.fix` or editing templates in `src/`, **always consult the bundled official references**:
- [`.claude/skills/trmnl/references/agent_prompt.md`](../../.claude/skills/trmnl/references/agent_prompt.md)
- [`.claude/skills/trmnl/references/template_guide.md`](../../.claude/skills/trmnl/references/template_guide.md)
- [`.claude/skills/trmnl/references/framework_v3_guide.md`](../../.claude/skills/trmnl/references/framework_v3_guide.md)

Every recorded fix must respect these hard rules:
1. **No custom CSS, `<style>` blocks, or inline `style="..."`** (sole exception: `style="width: X%"` on `.fill` inside `.progress-bar`).
2. **Framework 3.4 classes and Liquid only — zero emojis** (use semantic labels like `label--success` / `label--warning` / `label--error` or `image--adaptive` monochrome SVGs).
3. **SVG visuals stay single-color (`#000000` on transparent)** and render via `<img class="image image--adaptive">` so they invert cleanly in dark mode and v3 themes.
4. **Responsive prefixes & clamping**: Use `sm:`, `md:`, `lg:`, `portrait:`, `md:portrait:`, `lg:portrait:`, `1bit:`, `2bit:`, `4bit:`, plus `data-clamp`, `data-clamp-lg`, `data-clamp-portrait`, `data-clamp-md-portrait`, `data-clamp-lg-portrait`, and `data-fit-value="true"` where appropriate.
5. **Device-prefix rule (critical for Frame)**:
   - `sm:` targets Kindle
   - `md:` targets TRMNL OG **and** TRMNL Frame (`screen--frame` + `screen--md`)
   - `lg:` targets TRMNL X (`screen--lg`)
   - **There is no `frame:` or `xl:` CSS prefix.** Frame-specific typography or spacing must branch in Liquid on `trmnl.device.model == 'frame'` or `trmnl.device.width`.
6. **Preserve intentional fallback behavior** (`{% render "error_state" %}` when `has_data` is false, `resolved_title` fallback chain, `resolved_grade` / date instance).

## AI Agent Workflow (Future Runs)

Invoke the `trmnl-layout-audit` skill (e.g. `/trmnl-layout-audit` or *"run the layout audit"*) or run this loop after any template change, new test scenario, or before submitting a PR:

```bash
# 1. Static lint (36 official TRMNL checks)
./bin/trmnlp lint

# 2. Headless browser test suite (generates report/report.json & report/images/)
./bin/trmnlp test --report report tests/plugin_spec.rb

# 3. Copy scenario PNGs into tests/images/ and rebuild tests/LAYOUT_TESTS.md
npm run layout:report

# 4. Build 2x2 contact sheets in _build/contact-sheets/
npm run layout:sheets
```

5. **Visually inspect every rendering** across all variations, devices, orientations, and views (via `_build/contact-sheets/*.png` or individual `tests/images/*.png`). Never mark renderings `pass` without inspecting them.
6. **Update [`layout-render-assessments.json`](layout-render-assessments.json)**:
   - Refresh `updated_at` (`YYYY-MM-DD`) and `audited_commit` (`git rev-parse --short HEAD`).
   - Add, update, or remove reusable entries in `findings` (referencing valid Framework 3.4 + Liquid fixes).
   - Update each rendering's `status`, `issue_ids`, and one-line `assessment` (and add entries for any new scenarios/devices/views).
7. **Validate and regenerate the HTML report**:
   ```bash
   npm run layout:audit
   # equivalent to: python3 scripts/generate-layout-audit-report.py
   ```
8. **Verify locally**: Open `docs/layout-audit/layout-audit-report.html` in a browser and confirm thumbnails, filters, search, reset, and lightbox work cleanly.
9. **Commit together**: Commit `docs/layout-audit/layout-render-assessments.json`, `docs/layout-audit/layout-audit-report.html`, any generator/README updates, and refreshed `tests/images/` + `tests/LAYOUT_TESTS.md`. Include total counts, new/resolved findings, and validation commands in the PR description.

## JSON Schema Quick Reference (v1)

```json
{
  "schema_version": 1,
  "title": "Kids Math Worksheet — Layout Render Audit",
  "updated_at": "2026-12-16",
  "audited_commit": "abcdef1",
  "source_gallery": "tests/LAYOUT_TESTS.md / tests/images/",
  "status_legend": {
    "pass": { "icon": "✅", "label": "Pass", "description": "..." },
    "warning": { "icon": "⚠️", "label": "Warning", "description": "..." },
    "broken": { "icon": "❌", "label": "Broken", "description": "..." }
  },
  "devices": {
    "og_png": { "label": "TRMNL OG (Monochrome)", "dimensions": "800×480 / 480×800" }
  },
  "views": {
    "full": { "label": "Full", "dimensions": "Full screen (100% × 100%)" }
  },
  "variations": {
    "counting_k": { "label": "Kindergarten counting visual", "description": "..." }
  },
  "findings": {
    "frame-under-scaled-visuals": {
      "severity": "warning",
      "title": "Frame renders SVG visuals too small relative to canvas",
      "description": "Featured SVG visual occupies a small fraction of the TRMNL Frame canvas.",
      "fix": "Branch on trmnl.device.model == 'frame' or trmnl.device.width in src/full.liquid to step up visual height classes (no frame: CSS prefix exists)."
    }
  },
  "renderings": [
    {
      "id": "counting_k-og_png-landscape-full",
      "variation": "counting_k",
      "device": "og_png",
      "orientation": "landscape",
      "view": "full",
      "image": "tests/images/counting_k-og_png-landscape-full.png",
      "status": "pass",
      "issue_ids": [],
      "assessment": "Ten-frame visual, featured prompt, and 4 warm-ups align cleanly."
    }
  ]
}
```

## Copy-Paste AI Reviewer Prompt

```text
Perform a thorough visual layout audit of this TRMNL Kids Math Worksheet plugin repository.

1. Read the official TRMNL references first:
   - .claude/skills/trmnl/references/agent_prompt.md
   - .claude/skills/trmnl/references/template_guide.md
   - .claude/skills/trmnl/references/framework_v3_guide.md
   - docs/layout-audit/README.md

2. Regenerate and refresh the test screenshots:
   ./bin/trmnlp lint
   ./bin/trmnlp test --report report tests/plugin_spec.rb
   npm run layout:report
   npm run layout:sheets

3. Visually inspect EVERY rendering in tests/images/ (via _build/contact-sheets/*.png or individual PNGs) across all variations (empty, counting_k, time_g1, long_text, toggled), devices (og_png, og_bwry, v2, frame), orientations (landscape, portrait), and views (full, half_horizontal, half_vertical, quadrant). Do not mark renderings pass without inspecting them.

4. Judge each rendering for:
   - overflow, clipped glyphs, overlapping text, blank output, broken/missing SVG (broken)
   - Frame (2560x1440) under-scaling / excess whitespace (remember: frame is screen--md + screen--frame, no frame:/xl: prefix)
   - premature ... truncation where vertical/horizontal space exists
   - featured challenge / SVG / warm-up alignment, portrait reflow, custom-field toggle accuracy (show_answers, show_fun_fact, child_name), empty-state metadata leaks, and e-ink contrast

5. Update docs/layout-audit/layout-render-assessments.json:
   - update updated_at and audited_commit
   - maintain reusable findings with concrete Framework 3.4 + Liquid fixes (no custom CSS, no inline styles, no emojis, single-color #000000 SVGs with image--adaptive)
   - update status, issue_ids, and per-rendering assessment for all PNGs

6. Validate and regenerate the HTML report:
   npm run layout:audit
   ./bin/trmnlp lint

7. Do NOT modify src/*.liquid templates unless explicitly asked. Report total renderings, pass/warning/broken counts, new/resolved findings, and the validation commands you ran.
```
