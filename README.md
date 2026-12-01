# TRMNL Kids Math Worksheet (K–2)

A calm, screen-free Montessori-inspired math practice board for **[TRMNL](https://trmnl.com)** ePaper displays — built for parents of children in **Kindergarten through Grade 2 (ages 5–8)**.

> See **[`docs/PRD.md`](docs/PRD.md)** for the full Product Requirements Document, K–2 curriculum matrix, SVG visual specifications, and roadmap.

## ✨ What's on the Board

- **Featured Visual or Word Challenge**: Crisp, dark-mode-safe inline SVG learning aids (`image--adaptive`) including **ten-frames**, **counting shape groups**, **analog clocks**, **number lines**, **dot arrays**, **number bonds**, and **geometry diagrams** — zero emojis!
- **Quick Warm-Up Problems**: 3–4 fresh, unique mental math drills tailored to your child's grade and selected focus topics.
- **Daily Fun Math Fact**: Kid-friendly number and geometry facts rotated once per local calendar day.
- **Optional Subtle Answer Key**: Hidden by default to encourage conversation; toggleable in settings for independent self-checking.
- **Responsive Across Small, Medium, and Large Devices**: Scales typography, spacing, and vector SVG visuals cleanly across **Small (`screen--sm`)**, **Medium / TRMNL OG (`screen--md`)**, and **Large / TRMNL X (`screen--lg`)** displays in landscape, portrait, and dark mode.
- **Zero Setup Friction**: No API keys or accounts required — polls the public GitHub Pages endpoint ([`data/content-bank.json`](https://hossain-khan.github.io/trmnl-kids-worksheet/data/content-bank.json), deployed via [`.github/workflows/pages.yml`](.github/workflows/pages.yml)) with a built-in resilient fallback in [`src/transform.js`](src/transform.js).

## 🖼️ Layout Previews

### Large — TRMNL X (`1872×1404` 4-bit, `screen--lg`)

| Full Layout | Half Horizontal |
|---|---|
| ![TRMNL X Full Layout Preview](assets/demo/preview-x-full.png) | ![TRMNL X Half Horizontal Preview](assets/demo/preview-x-half-horizontal.png) |
| **Half Vertical** | **Quadrant** |
| ![TRMNL X Half Vertical Preview](assets/demo/preview-x-half-vertical.png) | ![TRMNL X Quadrant Preview](assets/demo/preview-x-quadrant.png) |

### Medium — TRMNL OG (`800×480` 1-bit, `screen--md`)

| Full Layout | Half Horizontal |
|---|---|
| ![TRMNL OG Full Layout Preview](assets/demo/preview-full.png) | ![TRMNL OG Half Horizontal Preview](assets/demo/preview-half-horizontal.png) |
| **Half Vertical** | **Quadrant** |
| ![TRMNL OG Half Vertical Preview](assets/demo/preview-half-vertical.png) | ![TRMNL OG Quadrant Preview](assets/demo/preview-quadrant.png) |

### Small (`screen--sm` — e.g. Kindle 2024)

| Full Layout (`screen--sm`) |
|---|
| ![Small Screen Full Layout Preview](assets/demo/preview-small-full.png) |

## ⚙️ Parent Settings (`src/settings.yml`)

| Setting | Type | Default | Description |
|---|---|---|---|
| **Grade Level** (`grade_level`) | Select | `Grade 1` | `Kindergarten`, `Grade 1`, `Grade 2`, or `K-2 Mix` |
| **Focus Topics** (`focus_topics`) | Multi-select | Balanced mix | Counting & Visuals, Addition & Subtraction, Patterns & Logic, Telling Time, Word Problems, Shapes & Comparing |
| **Show Daily Fun Math Fact** (`show_fun_fact`) | Boolean | `true` | Displays the daily math fact strip in Full view |
| **Show Subtle Answer Key** (`show_answers`) | Boolean | `false` | Shows a compact answer key strip at the bottom |
| **Child's Name** (`child_name`) | String | *(blank)* | Personalizes the title bar (e.g., *"Maya's Math Board"*) |

## 🛠️ Local Development & Testing

Requires Docker (recommended via [`bin/trmnlp`](bin/trmnlp)) or Ruby 4.0+ (`gem install trmnl_preview`):

```bash
# Start live-reload local preview at http://localhost:4567
# Polls the live GitHub Pages JSON endpoint and runs src/transform.js locally in Node 24
./bin/trmnlp serve

# Run all 36 official TRMNL static lint checks
./bin/trmnlp lint

# Run headless Firefox RSpec tests across Small, Medium (OG), and Large (TRMNL X) devices
# (Mocks the polling URL from local data/content-bank.json so tests run offline & deterministically)
./bin/trmnlp test --report report

# Render static HTML + PNG snapshots into _build/
./bin/trmnlp build --png
```

## Correctness checks

Run `node --test tests/correctness.test.cjs` to verify the bounded question generators, SVG learning aids, content-bank answers, fallback content, and complete worksheets with independent solvers. CI runs this alongside the TRMNL checks. See [the correctness contract](docs/CORRECTNESS.md) for coverage, the reviewed fact collection, content-bank version 2, and limits of the guarantees.

## 🚀 Deploying & Syncing to TRMNL

1. **Authenticate once** with your TRMNL account API key (saved to `~/.config/trmnlp/config.yml`):
   ```bash
   ./bin/trmnlp login
   ```
2. **Push the plugin** (`src/settings.yml`, `src/transform.js`, and `src/*.liquid`) directly to your TRMNL account:
   ```bash
   ./bin/trmnlp push
   ```
3. **Avoid duplicate plugins on subsequent pushes:** The first `push` creates a new Private Plugin on TRMNL and assigns it an `id`. Run `./bin/trmnlp pull` (or record the assigned `id:` in [`src/settings.yml`](src/settings.yml)) so future `push` commands update that same plugin instead of creating a new one.
4. **Optional CI auto-deploy on `main`:** Once `id:` is committed in [`src/settings.yml`](src/settings.yml) and `TRMNL_API_KEY` is added under **Repository Settings → Secrets and variables → Actions**, uncomment the `push:` job in [`.github/workflows/trmnl.yml`](.github/workflows/trmnl.yml) to deploy automatically after `lint` and `test` pass.
5. **Updating content without redeploying the plugin:** Changes pushed to [`data/content-bank.json`](data/content-bank.json) on `main` are deployed automatically by [`.github/workflows/pages.yml`](.github/workflows/pages.yml) to `https://hossain-khan.github.io/trmnl-kids-worksheet/data/content-bank.json` and picked up by TRMNL on the next polling refresh.

## 📁 Project Structure

```text
trmnl-kids-worksheet/
├── docs/
│   └── PRD.md                      # Detailed Product Requirements Document & curriculum spec
├── data/
│   └── content-bank.json           # Curated K-2 fun math facts & word problem bank
├── assets/
│   └── demo/                       # Rendered Small, Medium (OG), and Large (TRMNL X) previews
├── src/
│   ├── settings.yml                # TRMNL plugin settings & custom_fields schema
│   ├── transform.js                # Node 24 serverless generator (problems + inline SVGs + fallback)
│   ├── shared.liquid               # Shared variables, title bar SVG icon, reusable partials
│   ├── full.liquid                 # Full-screen workbook canvas (sm / md / lg)
│   ├── half_horizontal.liquid      # Side-by-side banner (sm / md / lg)
│   ├── half_vertical.liquid        # Stacked column card (sm / md / lg)
│   └── quadrant.liquid             # Single featured flashcard (sm / md / lg)
├── tests/
│   └── plugin_spec.rb              # RSpec headless browser & transform unit tests
├── bin/trmnlp                      # Official TRMNL CLI wrapper
└── .trmnlp.yml                     # Local preview settings
```

## 📄 License

MIT — see [LICENSE](LICENSE).
