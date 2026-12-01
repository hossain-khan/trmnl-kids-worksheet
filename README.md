# TRMNL Kids Math Worksheet (K–2)

A calm, screen-free Montessori-inspired math practice board for **[TRMNL](https://trmnl.com)** ePaper displays — built for parents of children in **Kindergarten through Grade 2 (ages 5–8)**.

> See **[`docs/PRD.md`](docs/PRD.md)** for the full Product Requirements Document, K–2 curriculum matrix, SVG visual specifications, and roadmap.

## ✨ What's on the Board

- **Featured Visual or Word Challenge**: Crisp, dark-mode-safe inline SVG learning aids (`image--adaptive`) including **ten-frames**, **counting shape groups**, **analog clocks**, **number lines**, **dot arrays**, **number bonds**, and **geometry diagrams** — zero emojis!
- **Quick Warm-Up Problems**: 3–4 fresh, unique mental math drills tailored to your child's grade and selected focus topics.
- **Daily Fun Math Fact**: Kid-friendly number and geometry facts rotated once per local calendar day.
- **Optional Subtle Answer Key**: Hidden by default to encourage conversation; toggleable in settings for independent self-checking.
- **Zero Setup Friction**: No API keys or accounts required — polls the repository's lightweight [`data/content-bank.json`](data/content-bank.json) with a built-in resilient fallback in [`src/transform.js`](src/transform.js).

## 🖼️ Layout Previews

| Full Layout (`800×480` OG / `1040×780` X) | Half Horizontal (`800×240`) |
|---|---|
| ![Full Layout Preview](assets/demo/preview-full.png) | ![Half Horizontal Preview](assets/demo/preview-half-horizontal.png) |
| **Half Vertical (`400×480`)** | **Quadrant (`400×240`)** |
| ![Half Vertical Preview](assets/demo/preview-half-vertical.png) | ![Quadrant Preview](assets/demo/preview-quadrant.png) |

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
./bin/trmnlp serve

# Run all 36 official TRMNL static lint checks
./bin/trmnlp lint

# Run headless Firefox RSpec tests (OG & X, portrait, dark mode, all options, API fallbacks)
./bin/trmnlp test --report report

# Render static HTML + PNG snapshots into _build/
./bin/trmnlp build --png
```

## 📁 Project Structure

```text
trmnl-kids-worksheet/
├── docs/
│   └── PRD.md                      # Detailed Product Requirements Document & curriculum spec
├── data/
│   └── content-bank.json           # Curated K-2 fun math facts & word problem bank
├── src/
│   ├── settings.yml                # TRMNL plugin settings & custom_fields schema
│   ├── transform.js                # Node 24 serverless generator (problems + inline SVGs + fallback)
│   ├── shared.liquid               # Shared variables, title bar SVG icon, reusable partials
│   ├── full.liquid                 # Full-screen workbook canvas (800×480 OG / 1040×780 X)
│   ├── half_horizontal.liquid      # Side-by-side banner (800×240)
│   ├── half_vertical.liquid        # Stacked column card (400×480)
│   └── quadrant.liquid             # Single featured flashcard (400×240)
├── tests/
│   └── plugin_spec.rb              # RSpec headless browser & transform unit tests
├── bin/trmnlp                      # Official TRMNL CLI wrapper
└── .trmnlp.yml                     # Local preview settings
```

## 📄 License

MIT — see [LICENSE](LICENSE).
