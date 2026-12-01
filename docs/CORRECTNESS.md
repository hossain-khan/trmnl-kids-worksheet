# Worksheet correctness contract

Run `node --test tests/correctness.test.cjs` from the repository root. No packages are required. CI runs this suite with Node 24 alongside the TRMNL lint and browser jobs.

## What is checked

- Every finite random decision path in the featured and warm-up builders, with every possible integer operand and list selection. Independent solvers read the displayed equations or wording, rather than reusing the generator's answer calculation.
- SVG semantics: ten-frame cells and dots, counting objects, dot-array rows and columns, number-bond labels, number-line tick displacement, clock-hand angles, and polygon side counts.
- Every bundled and built-in fallback word problem; all operand pairs in each grade's word-problem domain; malformed values, incorrect stored answers, unsupported operations, and mismatched wording.
- All 64 topic subsets (including the balanced default), four grade settings, and 30 reproducible refresh timestamps: 7,680 complete worksheets. These checks include unique prompts, numbering, and the answer-summary mapping. This worksheet-level exercise is sampling; it is not exhaustive over timestamps or random seeds.
- Duplicate-retry exhaustion, polling failure/malformed content, and corrupted-answer/visual regression checks.

The exhaustive test substitutes enumerable choices for `randInt` and `pick`. Direct `rng()` calls use representatives extracted from the current `rng()`/`roll` less-than decision thresholds. New forms of random branching must update this test's threshold coverage. Exhaustiveness applies to these builders' current finite domains, not every possible JavaScript execution or input.

## Structured content and runtime validation

Content-bank version 2 word problems use `type`, `a`, `b`, and a string `answer`. Supported types are `add`, `subtract`, `missing`, and Grade 2 `multiply`. The generator builds the wording from four fixed, reviewed templates and independently calculates the answer. A supplied answer must match. Operands and results must remain in grade limits, subtraction must be nonnegative, and multiplication factors must be at most 10.

The JSON also retains the generated `prompt` for compatibility with already-deployed older plugins. When present, it must exactly match the template. Tests enforce this, so publishing the bank before updating the plugin still gives the older generator correct question/answer pairs.

Invalid entries are excluded. An empty valid pool uses built-in validated examples. Legacy version-1 free-text word problems are intentionally excluded by the new generator. This limits arbitrary prose: adding a new story requires a reviewed template change, not only editing remote JSON.

Facts must match both a reviewed ID and exact wording embedded in the transform. Unknown or altered facts are excluded, with a built-in fallback if none remain. The independent `tests/fixtures/reviewed-facts.json` fixture records approved fact wording; `reviewed-word-templates.json` records approved question wording, including singular/plural forms. Editing both the bank and transform cannot silently change the fixture.

## Fact review basis

The collection now contains only elementary mathematical definitions and conventions; broad historical, biological, and engineering claims have been removed.

| Fact | Review basis |
|---|---|
| Adding zero | Additive identity: n + 0 = n. |
| Circle | A circle is a continuous round boundary with no straight segments or vertices. |
| Even + even | 2a + 2b = 2(a + b). |
| Odd + odd | (2a + 1) + (2b + 1) = 2(a + b + 1). |
| Square and rectangle | A rectangle has four right angles; a square also has four equal sides. Inclusive geometric definitions are used. |
| Minutes per hour | Standard time-unit definition: 60 minutes = 1 hour. |
| Days per week | Standard calendar convention: 7 days = 1 week; 2 × 7 = 14. |
| Months per year | Gregorian calendar convention: 12 months per year. |
| Counting by fives | Starting from zero, successive terms have residue 0 or 5 modulo 10. |
| Adding ten | (n + 10) mod 10 = n mod 10 for whole numbers, including carries such as 95 → 105. |
| Addition order | Commutativity: a + b = b + a. |
| Dozen | Definition: a dozen = 12; 12 ÷ 2 = 6. |

The suite checks the arithmetic identities over worksheet-sized whole numbers and carry boundaries. It locks the reviewed prose; it does not automatically understand natural language or prove calendar conventions.

## Maintaining the guarantee boundary

When adding a problem type, add an independent solver and an SVG semantic check if appropriate. Unknown types must fail the suite. When adding a fact, review its wording and mathematical basis, then deliberately update the reviewed fixture. Do not regenerate the fixture automatically in CI.

The browser suite remains necessary: mathematically correct data can still become misleading if a question or answer is clipped. Run `./bin/trmnlp lint --format json` and `./bin/trmnlp test --report report`, inspect all device tiers, and refresh demo images when visuals change.

These checks offer exhaustive coverage of the current bounded generator choices and strong regression protection. They are not a universal proof of 100% educational correctness. New wording, SVG changes, and display behavior still need review. Repository branch protection must require the correctness, lint, and browser jobs if failed checks are to block merging.
