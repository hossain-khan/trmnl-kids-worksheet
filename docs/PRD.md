# Product Requirements Document (PRD): TRMNL Kids Math Worksheet (K–2)

- **Product Name:** Kids Math Worksheet
- **Repository:** `hossain-khan/trmnl-kids-worksheet`
- **Target Platform:** [TRMNL](https://trmnl.com) ePaper Displays (TRMNL OG 1-bit/2-bit, TRMNL X 4-bit, Color ePaper panels, Dark Mode, v3 Themes)
- **Design System:** TRMNL Framework 3.4 (`framework_version: latest`)
- **Tooling:** `usetrmnl/trmnlp` (`v0.35+`) + `usetrmnl/trmnl-agent-skills`
- **Status:** v0.1 Initial Setup / MVP Specification
- **Last Updated:** November 30, 2026

---

## 1. Executive Summary & Vision

**Kids Math Worksheet** is a calm, screen-free, Montessori-inspired math practice board designed for parents of children in **Kindergarten through Grade 2 (ages 5–8)**.

Instead of handing a young child a distracting tablet or phone for quick daily math practice, families place a TRMNL ePaper display on the kitchen counter, breakfast table, or homework desk. Every time the screen refreshes, it presents a fresh, age-appropriate **Featured Visual/Word Challenge**, a set of **3–4 Quick Warm-Up Problems**, and an optional **Fun Math Fact of the Day** — with zero API keys, zero accounts, and zero ads.

### Why It Fits TRMNL
1. **Distraction-free ePaper:** Crisp, paper-like typography and line-art SVG diagrams resemble a clean printed workbook page.
2. **Natural refresh cadence:** Works seamlessly at 15-minute, hourly, or daily refresh rates — controlled directly by TRMNL's native Refresh Rate and Playlist settings.
3. **Zero setup friction:** Parents can install the Recipe in one click with sensible defaults, or customize grade level, focus topics, child's name, fun facts, and optional answer key.

---

## 2. Target Audience & User Personas

| Persona | Profile | Primary Need |
|---|---|---|
| **Morning Parent** | Parent of a 5–8 year old eating breakfast or getting ready for school | Glanceable 2-minute oral math warm-up ("What's 7 + 5?" / "What time does the clock show?") with zero prep |
| **Targeted Practice Parent** | Parent whose child is learning a specific skill in class (e.g., telling time, subtraction within 20) | Ability to focus problems on one or two curriculum topics without overwhelming settings |
| **Independent Early Reader (G1–G2)** | 6–8 year old who likes solving puzzles solo | Clean visuals, clear problem numbering, and an optional subtle answer strip parents can enable for self-checking |
| **Multi-Kid Household** | Family with siblings across K–2 | Either a **K–2 Mix** preset or multiple named instances in a playlist (e.g., *"Maya's Math Board"*, *"Leo's Math Board"*) |

---

## 3. Core Product Experience

### 3.1 Hybrid Board Structure
Each screen refresh produces a cohesive mini math board composed of:
1. **Featured Challenge (Hero):** One visual puzzle or short word problem tailored to the selected grade and focus topics, paired with a crisp monochrome SVG learning aid (when applicable) and a semantic topic pill.
2. **Quick Warm-Ups (Drills):** 3–4 unique, non-duplicate mental math equations/prompts numbered `1`–`4` (scaled down to 2–3 on Half views and omitted on Quadrant).
3. **Fun Math Fact of the Day (Optional, On by Default):** A bite-sized, kid-friendly math or number fact rotated once per calendar day using the user's local timezone (`trmnl.user.utc_offset`).
4. **Answer Key (Optional, Off by Default):** When `show_answers` is enabled by a parent, a compact, low-emphasis answer strip (`A: ... | 1) ... 2) ...`) appears discreetly at the bottom of the board so kids aren't spoiled at first glance.

### 3.2 Rotation & Variation Cadence
- **Problem Set Rotation:** Generates a fresh, varied problem set on **every TRMNL plugin refresh**. Parents who want a single "Worksheet of the Day" simply configure TRMNL's native Refresh Interval to `24h` (1440m), while parents who want continuous practice set `15m`–`60m`.
- **Daily Fun Fact:** Deterministically seeded by the user's local calendar date (`YYYY-MM-DD` computed from `trmnl.user.utc_offset`) so the fact remains stable throughout the day.
- **TRMNL Linter Compliance:** Intentionally omits any custom "rotation frequency" form field to comply with TRMNL's `no_refresh_rate_field` rule.

### 3.3 Visual Tone & ePaper Constraints
- **Aesthetic:** Clean Montessori / printed workbook card — high-contrast monochrome primary layout with subtle Framework 3.4 semantic label accents (`label--primary`, `label--success`, `label--warning`) that render in color on color ePaper panels and fall back cleanly to grayscale on 1-bit/2-bit/4-bit displays.
- **No Emojis:** Strictly zero emoji characters anywhere in templates or generated data (ePaper lacks emoji fonts).
- **Theme & Dark Mode Safe:** All inline SVG visuals are single-color (`#000000` shapes/strokes on transparent canvas) rendered via `<img class="image image--adaptive">` so TRMNL Framework 3.4 automatically inverts and recolors them in Dark Mode and v3 Themes.
- **No Custom CSS / Inline Styles:** Strictly adheres to TRMNL Framework 3.4 layout, typography, grid, and spacing utilities.

---

## 4. K–2 Curriculum & Visual Learning Aids Specification

### 4.1 Grade Levels

| Grade Key | Label | Number Range | Core Skills |
|---|---|---|---|
| `k` | Kindergarten | `1–20` (operations within `10`) | Counting objects & ten-frames, making 10, simple addition/subtraction (`<= 10`), comparing numbers (`<`, `>`, `=`), basic shapes, simple AB/AAB patterns |
| `g1` | Grade 1 | `1–30` (operations within `20`) | Addition & subtraction within 20, missing addends (`6 + ? = 14`), skip counting (by 2s, 5s, 10s), telling time (hour & half-hour), number lines, 1-sentence word problems |
| `g2` | Grade 2 | `1–100` | 2-digit addition & subtraction within 100, equal groups / dot arrays (early multiplication), telling time (5-minute intervals), number bonds, skip counting / growing patterns, 1–2 sentence word puzzles |
| `mixed` | K–2 Mix | Combined | Randomly blends Kindergarten, Grade 1, and Grade 2 skills across the featured challenge and warm-ups |

### 4.2 Focus Topics (`focus_topics`)

| Key | Display Label | Included Problem Types |
|---|---|---|
| `counting` | Counting & Visuals | Ten-frames, counting shape groups, place-value / tens & ones, dot arrays |
| `add_sub` | Addition & Subtraction | Mental math equations, missing addends, number bonds, number-line jumps |
| `patterns` | Patterns & Logic | Skip counting sequences (`2, 4, 6, ?`), shape/number patterns, "what comes next?" |
| `time` | Telling Time | Analog clock reading (K: o'clock, G1: o'clock & :30, G2: 5-minute intervals) |
| `word_problems` | Word Problems | Curated short, concrete, kid-friendly stories (apples, stickers, blocks, puppies) |
| `shapes` | Shapes & Comparing | Shape side/corner counting, geometry visuals, greater-than / less-than (`<`, `>`, `=`) |

*When `focus_topics` is left empty (default), the generator produces a balanced mix across all age-appropriate topics.*

### 4.3 Quality Guardrails for Generated Problems
- Subtraction never produces negative numbers (`a >= b`).
- No trivial duplicates within the same screen (all warm-up prompts and the featured challenge must be unique).
- Equations use clean typographic symbols (`+`, `-`, `×`, `=`, `?`) that render cleanly in TRMNL12/16/21 pixel fonts and Inter Variable.
- Word problems stay short (`<= 120` characters) so they never clip or overflow on OG, TRMNL X, portrait, or `text_scale: 'large'`.

### 4.4 Inline SVG Visual Learning Aids (`image--adaptive`)
All SVG visuals are generated in `src/transform.js`, base64-encoded as `data:image/svg+xml;base64,...`, and rendered with `<img class="image image--adaptive">`:
1. **Ten-Frame (`ten_frame`)**: 2×5 bordered grid with filled circles for counting / "how many more to make 10?"
2. **Counting Shapes (`counting_shapes`)**: Clean grid of outlined/filled circles, triangles, squares, or stars.
3. **Analog Clock (`clock`)**: Circular clock face, 12 hour ticks, center dot, distinct short hour hand & long minute hand.
4. **Number Line (`number_line`)**: Horizontal axis with labeled ticks and jump arc(s) illustrating addition/subtraction.
5. **Dot Array (`dot_array`)**: Rows × columns of evenly spaced dots introducing equal groups / repeated addition.
6. **Number Bond (`number_bond`)**: Top "whole" circle connected to two bottom "part" circles (one containing `?`).
7. **Shape Diagram (`shape`)**: Crisp geometric polygon (triangle, square, pentagon, hexagon, rectangle) for side/corner questions.

---

## 5. Parent Settings Schema (`src/settings.yml`)

All custom fields are `optional: true` with sensible defaults for instant one-click installation:

| `keyname` | `field_type` | Default | Purpose |
|---|---|---|---|
| `about` | `author_bio` | — | Recipe overview, category (`education,family`), and non-Discord contact (`github_url`) |
| `grade_level` | `select` | `g1` | Unquoted YAML pairs: `Kindergarten: k`, `Grade 1: g1`, `Grade 2: g2`, `K-2 Mix: mixed` |
| `focus_topics` | `select` (`multiple: true`) | `[]` (All) | Multi-select curriculum topics; empty defaults to balanced mix |
| `show_fun_fact` | `boolean` | `true` | Toggle the Fun Math Fact of the Day strip on Full view |
| `show_answers` | `boolean` | `false` | Toggle the subtle Answer Key strip |
| `child_name` | `string` (`maxlength: 24`) | `""` | Optional personalization (e.g., `"Maya"` → `"Maya's Math Board"` in `.title_bar`) |

---

## 6. View Adaptation & Responsive Layout Strategy

| View | Dimensions (OG / X CSS) | Layout Strategy |
|---|---|---|
| **Full** (`src/full.liquid`) | `800×480` / `1040×780` | **The Workbook Canvas:** 12-col Grid (`col--span-7` Featured Challenge + SVG visual, `col--span-5` 4 numbered Warm-Up `.item`s) + optional Fun Math Fact footer + optional subtle Answer Key |
| **Half Horizontal** (`src/half_horizontal.liquid`) | `800×240` | **The Side-by-Side Banner:** `col--span-6` Featured Challenge (compact visual/prompt) + `col--span-6` 3 compact Warm-Ups (Fun Fact omitted for breathing room) |
| **Half Vertical** (`src/half_vertical.liquid`) | `400×480` | **The Vertical Card:** Featured Challenge + SVG visual stacked on top, `.divider`, 3 compact Warm-Ups below |
| **Quadrant** (`src/quadrant.liquid`) | `400×240` | **The Flashcard:** Single Featured Challenge only (big visual or bold prompt + topic label) |

All views include:
- `md:` and `lg:` responsive steps so TRMNL X (`1040×780` CSS) maintains visual parity with TRMNL OG (`800×480`).
- `<div class="title_bar">` as a sibling of `<div class="layout">` with an inline base64 monochrome SVG icon (`image--adaptive`), resolved title (`{{ child_name }}'s Math Board` or `Kids Math Worksheet`), and grade badge / date instance.
- Graceful fallback rendering if data is missing.

---

## 7. Technical Architecture & Data Contract

### 7.1 Pipeline Overview
```text
GitHub Pages JSON (https://hossain-khan.github.io/trmnl-kids-worksheet/data/content-bank.json)
        │  strategy: polling (GET, zero auth)
        ▼
Serverless Transform (src/transform.js — Node 24, run(input))
  • Reads custom_fields_values + trmnl.user.utc_offset
  • Generates Featured Challenge + inline base64 SVG
  • Generates 4 unique Warm-Up Problems
  • Picks Daily Fun Fact (date-seeded; built-in fallback if fetch fails)
        │  Clean flat JSON merge variables (< 15 KB)
        ▼
Liquid Templates (src/shared.liquid + 4 view templates)
  • Pure TRMNL Framework 3.4 markup (no custom CSS, no emojis)
        │
        ▼
TRMNL Renderer (OG 1/2-bit, X 4-bit, Color, Dark Mode, Themes)
```

### 7.2 Content Bank Schema (`data/content-bank.json`)
```json
{
  "version": 2,
  "fun_facts": [
    { "id": "zero_add", "text": "Adding 0 to a number leaves it unchanged." }
  ],
  "word_problems": {
    "k": [
      { "type": "add", "a": 4, "b": 3, "answer": "7", "prompt": "Mia has 4 red blocks and 3 blue blocks. How many blocks in all?" }
    ],
    "g1": [],
    "g2": []
  }
}
```

Version 2 uses structured operands and reviewed sentence templates. The transform calculates and validates answers, rejects mismatched wording, and accepts only reviewed facts. The `prompt` field is retained for older deployed plugins. See [CORRECTNESS.md](CORRECTNESS.md) for the validation contract and review process.

### 7.3 Transform Output Contract (`run(input)` → Merge Variables)
```json
{
  "has_data": true,
  "grade_key": "g1",
  "grade_label": "Grade 1",
  "date_label": "Nov 30",
  "featured": {
    "topic_label": "Telling Time",
    "prompt": "What time does the clock show?",
    "equation": "",
    "hint": "Look at the short hand first!",
    "svg_data_uri": "data:image/svg+xml;base64,...",
    "answer": "3:30"
  },
  "warmups": [
    { "index": 1, "prompt": "8 + 6 = ?", "answer": "14", "topic": "Addition" },
    { "index": 2, "prompt": "15 - 7 = ?", "answer": "8", "topic": "Subtraction" },
    { "index": 3, "prompt": "5, 10, 15, ?", "answer": "20", "topic": "Patterns" },
    { "index": 4, "prompt": "9 + ? = 13", "answer": "4", "topic": "Missing Number" }
  ],
  "fun_fact": "A circle has no corners and no straight sides — just one smooth curve!",
  "answer_summary": "Challenge: 3:30  |  1) 14  2) 8  3) 20  4) 4"
}
```

### 7.4 Platform Budgets & Constraints
- Every individual file in `src/` strictly `<= 100 KB` (`files_under_upload_limit`).
- `src/transform.js` executes in `< 100 ms` and `< 64 MB` (well below TRMNL's `5s` / `128 MB` serverless limits).
- Zero external runtime font/image/CDN dependencies in Liquid markup.

---

## 8. Quality Assurance & Acceptance Criteria

Before any release or Recipe Directory submission:
1. **Static Linter:** `./bin/trmnlp lint --format json` passes with `0` issues across all 36 official TRMNL checks.
2. **Headless Browser Suite:** `./bin/trmnlp test --report report` passes with `0` failures:
   - `it_behaves_like 'a publishable recipe'` across all 4 views × 5 devices/orientations (`og_png`, `og_plus`, `og_plus` portrait, `v2`, `v2` portrait), dark mode (including SVG `keep_each_image_of`), all 3 API failure modes, all `grade_level` & boolean option screens, `have_no_cut_text`, `have_ink`, and serverless limits.
   - `have_no_overflow` across all 4 views and at `text_scale: 'large'`.
   - Unit specs for `trmnl.transform(...)` covering every grade level (`k`, `g1`, `g2`, `mixed`), individual `focus_topics`, `show_answers` toggle, `child_name`, and API failure resilience.
3. **Mathematical Correctness:** `node --test tests/correctness.test.cjs` passes, including exhaustive bounded generator choices, independent answer solvers, SVG semantics, structured-bank validation, and reviewed wording fixtures.
4. **Visual Review:** Inspect `report/og-vs-x*.png`, 1-bit `og_png` renders, TRMNL X portrait, and dark mode renders to verify clean typography, SVG legibility, and balanced whitespace.

---

## 9. Roadmap & Milestones

- **Milestone 1 — Initial Setup & Working MVP (Current):**
  - Repository setup, `docs/PRD.md`, curated `data/content-bank.json`, `src/settings.yml`, Node 24 `src/transform.js` with all 7 SVG visual generators + K–2 procedural problem engine, all 4 responsive Framework 3.4 views, comprehensive RSpec test suite, CI workflow, and preview screenshots.
- **Milestone 2 — Curriculum Expansion (v1.1):**
  - Expand `data/content-bank.json` to 100+ fun math facts and 100+ illustrated word problems across K–2.
  - Add coin-counting visuals (optional US/Canadian/generic coin presets) and measurement ruler visuals for Grade 2.
- **Milestone 3 — TRMNL Recipe Directory Launch:**
  - Verify live GitHub Pages polling URL on `main`, generate final demo screenshots, and submit to TRMNL Recipes (`name <= 50 chars`, `description <= 35 chars`, `recipe_overview >= 100 words`, verified `author_bio`).
