// No npm dependencies. Run: node --test tests/correctness.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('src/transform.js', 'utf8');
const context = vm.createContext({ Buffer });
vm.runInContext(source + '\nglobalThis.constants = { FALLBACK_FACTS, FALLBACK_WORD_PROBLEMS, ALL_TOPICS };', context);
const bank = JSON.parse(fs.readFileSync('data/content-bank.json', 'utf8'));
const reviewedTemplates = JSON.parse(fs.readFileSync('tests/fixtures/reviewed-word-templates.json', 'utf8'));
const grades = ['k', 'g1', 'g2'];
const topics = Array.from(context.constants.ALL_TOPICS);
const thresholds = [...new Set([...source.matchAll(/(?:rng\(\)|roll)\s*<\s*([\d.]+)/g)].map((m) => Number(m[1])))];
const svg = (uri) => Buffer.from(uri.split(',')[1], 'base64').toString();
const tags = (s, tag) => [...s.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, 'g'))].map((m) =>
  Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])));
const numbers = (s) => (s.match(/\d+/g) || []).map(Number);
function equalAnswer(p, value) { assert.equal(p.answer, String(value), JSON.stringify(p)); }

// Solve the displayed wording/equation, without calling production answer logic.
function checkWarmup(p, grade) {
  const n = numbers(p.prompt);
  if (/___/.test(p.prompt)) {
    equalAnswer(p, n[0] === n[1] ? '=' : n[0] < n[1] ? '<' : '>');
    assert.ok(n.every((value) => value >= 0 && value <= ({ k: 20, g1: 30, g2: 100 })[grade]));
  }
  else if (/Sides|Corners/.test(p.prompt)) {
    const shape = p.prompt.match(/triangle|square|hexagon|pentagon/)[0];
    equalAnswer(p, { triangle: 3, square: 4, hexagon: 6, pentagon: 5 }[shape]);
  } else if (/after/.test(p.prompt)) {
    const time = p.prompt.match(/(\d+):(\d+)/);
    const delta = p.prompt.startsWith('1 hour') ? 60 : p.prompt.startsWith('Half') ? 30 : 15;
    const total = Number(time[1]) * 60 + Number(time[2]) + delta;
    equalAnswer(p, `${Math.floor(total / 60) % 12 || 12}:${String(total % 60).padStart(2, '0')}`);
  } else if (/,/.test(p.prompt)) {
    assert.equal(n[2] - n[1], n[1] - n[0]);
    equalAnswer(p, 2 * n[2] - n[1]);
    assert.ok(Number(p.answer) <= ({ k: 20, g1: 30, g2: 100 })[grade]);
  } else if (/groups/.test(p.prompt)) equalAnswer(p, n[0] * n[1]);
  else if (/tens/.test(p.prompt)) equalAnswer(p, n[0] * 10 + n[1]);
  else if (/\+ \?/.test(p.prompt)) equalAnswer(p, n[1] - n[0]);
  else if (/\+/.test(p.prompt)) equalAnswer(p, n[0] + n[1]);
  else if (/ - /.test(p.prompt)) equalAnswer(p, n[0] - n[1]);
  else assert.fail(`Unhandled warm-up: ${p.prompt}`);
  if (/Add|Subtract|Missing #|Place Value|Groups/.test(p.topic)) {
    assert.ok(Number(p.answer) >= 0 && Number(p.answer) <= ({ k: 10, g1: 20, g2: 100 })[grade]);
  }
}
function checkFeatured(p, grade) {
  const n = numbers(p.equation);
  const image = p.svg_data_uri ? svg(p.svg_data_uri) : '';
  switch (p.topic_label) {
    case 'Ten-Frame':
      equalAnswer(p, `${tags(image, 'circle').length} dots (${10 - tags(image, 'circle').length} more)`);
      assert.equal(tags(image, 'circle').length, n[0]);
      assert.equal(tags(image, 'rect').length, 10); break;
    case 'Make 10':
      equalAnswer(p, 10 - tags(image, 'circle').length);
      assert.equal(tags(image, 'circle').length, n[0]);
      assert.equal(tags(image, 'rect').length, 10); break;
    case 'Counting': {
      const shape = p.prompt.match(/circles|squares|triangles|stars/)[0];
      const tag = { circles: 'circle', squares: 'rect', triangles: 'polygon', stars: 'polygon' }[shape];
      equalAnswer(p, tags(image, tag).length);
      assert.ok(Number(p.answer) >= 1 && Number(p.answer) <= 20);
      for (const polygon of tags(image, 'polygon')) assert.equal(polygon.points.split(' ').length, shape === 'triangles' ? 3 : 10);
      break;
    }
    case 'Equal Groups': {
      equalAnswer(p, n[0] * n[1]);
      const dots = tags(image, 'circle');
      assert.equal(dots.length, Number(p.answer));
      assert.equal(new Set(dots.map((d) => d.cy)).size, n[0]);
      assert.equal(new Set(dots.map((d) => d.cx)).size, n[1]); break;
    }
    case 'Number Bond': {
      equalAnswer(p, n[1] - n[0]);
      assert.ok(n[1] <= (grade === 'k' ? 10 : 100) && Number(p.answer) >= 0);
      const labels = [...image.matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map((m) => m[1]);
      assert.deepEqual(labels, [String(n[1]), String(n[0]), '?']); break;
    }
    case 'Number Line': {
      equalAnswer(p, n[0] + n[1]);
      assert.ok(Number(p.answer) <= 20);
      const labels = [...image.matchAll(/<text\b([^>]*)>(.*?)<\/text>/g)];
      const start = labels.find((m) => m[2] === String(n[0]));
      const end = labels.find((m) => m[2] === '?');
      const ticks = tags(image, 'line').slice(1).map((t) => Number(t.x1));
      const x = (m) => Number(m[1].match(/x="([^"]*)"/)[1]);
      assert.equal(ticks.indexOf(x(end)) - ticks.indexOf(x(start)), n[1]); break;
    }
    case 'Telling Time': {
      const [h, m] = p.answer.split(':').map(Number);
      assert.ok(h >= 1 && h <= 12 && m >= 0 && m < 60);
      assert.ok(grade !== 'k' || m === 0);
      assert.ok(grade !== 'g1' || m % 30 === 0);
      const hands = tags(image, 'line').slice(12);
      assert.equal(hands.length, 2);
      assert.ok(Math.hypot(Number(hands[0].x2) - 64, Number(hands[0].y2) - 64) < Math.hypot(Number(hands[1].x2) - 64, Number(hands[1].y2) - 64));
      // Read angles back from rendered endpoints, using atan2 rather than the SVG builder's trig.
      const minutes = hands.map((hand) => ((Math.atan2(Number(hand.x2) - 64, 64 - Number(hand.y2)) * 30 / Math.PI) + 60) % 60);
      const circularError = (a, b) => Math.min(Math.abs(a - b), 60 - Math.abs(a - b));
      assert.ok(circularError(minutes[0], (h % 12) * 5 + m / 12) < 0.04);
      assert.ok(circularError(minutes[1], m) < 0.04); break;
    }
    case 'Shapes': {
      const [name, count] = p.answer.match(/(\w+) \((\d+)\)/).slice(1);
      const sides = tags(image, 'rect').length ? 4 : tags(image, 'polygon')[0].points.split(' ').length;
      assert.equal(sides, Number(count));
      assert.equal(sides, { triangle: 3, rectangle: 4, pentagon: 5, hexagon: 6 }[name]); break;
    }
    case 'Patterns':
      assert.equal(n[1] - n[0], n[2] - n[1]);
      assert.equal(n[2] - n[1], n[3] - n[2]);
      equalAnswer(p, n[3] * 2 - n[2]);
      assert.ok(Number(p.answer) <= ({ k: 20, g1: 30, g2: 100 })[grade]); break;
    case 'Word Puzzle': checkWord(p); break;
    default: assert.fail(`Unhandled featured challenge: ${p.topic_label}`);
  }
}
function checkWord(p) {
  const [a, b] = numbers(p.prompt);
  const replacements = { a, b, blocks_a: a === 1 ? 'block' : 'blocks', blocks_b: b === 1 ? 'block' : 'blocks', stickers_a: a === 1 ? 'sticker' : 'stickers', pencils_a: a === 1 ? 'pencil' : 'pencils', bags_a: a === 1 ? 'bag' : 'bags', is_are: a === 1 ? 'is' : 'are' };
  assert.ok(Object.values(reviewedTemplates).some((template) => template.replace(/\{(\w+)\}/g, (_, key) => replacements[key]) === p.prompt), `Unreviewed wording: ${p.prompt}`);
  if (/red blocks?/.test(p.prompt)) equalAnswer(p, a + b);
  else if (/gives away/.test(p.prompt)) equalAnswer(p, a - b);
  else if (/needs/.test(p.prompt)) equalAnswer(p, b - a);
  else if (/bags?/.test(p.prompt)) equalAnswer(p, a * b);
  else assert.fail(`Unreviewed word-problem template: ${p.prompt}`);
}

// Explore every distinct random decision path, including all integer operands.
// Representatives include every parsed rng()/roll threshold in the builders;
// randInt and pick enumerate their entire domains instead of sampling.
function exhaustive(builder, grade, topic, verify) {
  const originalInt = context.randInt, originalPick = context.pick;
  let count = 0;
  function visit(path) {
    let cursor = 0;
    function choose(values) {
      if (cursor === path.length) throw { choices: values };
      return values[path[cursor++]];
    }
    context.randInt = (_, min, max) => {
      assert.ok(min <= max, `Invalid range ${min}..${max}`);
      return choose(Array.from({ length: max - min + 1 }, (_, i) => min + i));
    };
    context.pick = (_, values) => choose(Array.from(values));
    try {
      const result = context[builder](grade, topic, () => choose([0, ...thresholds, 0.999999]), bank.word_problems);
      verify(result, grade); count++;
    } catch (error) {
      if (!error.choices) throw error;
      error.choices.forEach((_, i) => visit([...path, i]));
    }
  }
  try { visit([]); } finally { context.randInt = originalInt; context.pick = originalPick; }
  return count;
}

test('all finite generator branches and operand combinations solve correctly, including SVG semantics', (t) => {
  let count = 0;
  for (const grade of grades) for (const topic of topics) {
    count += exhaustive('buildFeaturedChallenge', grade, topic, checkFeatured);
    count += exhaustive('buildWarmupProblem', grade, topic, checkWarmup);
  }
  t.diagnostic(`${count} generated cases checked exhaustively`);
});

test('every bundled and fallback word problem validates; bad data is rejected', () => {
  assert.equal(bank.version, 2);
  for (const pool of [bank.word_problems, context.constants.FALLBACK_WORD_PROBLEMS]) {
    for (const grade of grades) for (const entry of pool[grade]) {
      const result = context.validateWordProblem(entry, grade);
      assert.ok(result, JSON.stringify(entry)); checkWord(result);
      assert.ok(result.prompt.length <= 120);
      assert.equal(context.validateWordProblem({ ...entry, answer: '999' }, grade), null);
      for (const bad of [null, {}, { ...entry, a: -1 }, { ...entry, b: 1.5 }, { ...entry, a: '4' }, { ...entry, type: 'unknown' }, { ...entry, prompt: 'An unrelated story' }]) {
        assert.equal(context.validateWordProblem(bad, grade), null);
      }
    }
  }
});

test('facts are the exact reviewed collection (wording changes require explicit review)', () => {
  assert.deepEqual(bank.fun_facts, JSON.parse(JSON.stringify(context.constants.FALLBACK_FACTS)));
  assert.equal(new Set(bank.fun_facts.map((f) => f.id)).size, bank.fun_facts.length);
  // Independent, version-controlled prose fixture prevents a matching edit to both
  // production copies from bypassing the review gate unnoticed.
  assert.deepEqual(bank.fun_facts, JSON.parse(fs.readFileSync('tests/fixtures/reviewed-facts.json', 'utf8')));
});

test('full worksheets: all 64 topic subsets, grades, answer alignment and hostile polling input', (t) => {
  let count = 0;
  for (const grade of [...grades, 'mixed']) for (let mask = 0; mask < 64; mask++) {
    const selected = topics.filter((_, i) => mask & (1 << i));
    for (let seed = 0; seed < 30; seed++) {
      const input = { ...bank, trmnl: { system: { timestamp_utc: 1796043600 + seed * 977 }, plugin_settings: { custom_fields_values: { grade_level: grade, focus_topics: selected } } } };
      const out = context.run(input);
      assert.equal(out.warmups.length, 4);
      assert.equal(new Set(out.warmups.map((w) => w.prompt)).size, 4);
      assert.equal(out.answer_summary, `Challenge: ${out.featured.answer}  |  ${out.warmups.map((w) => `${w.index}) ${w.answer}`).join('  ')}`);
      out.warmups.forEach((w, i) => {
        assert.equal(w.index, i + 1); checkWarmup(w, grade === 'mixed' ? 'g2' : grade);
        assert.ok(w.prompt !== out.featured.prompt && w.prompt !== out.featured.equation);
      });
      checkFeatured(out.featured, grade === 'mixed' ? 'g2' : grade);
      count++;
    }
  }
  for (const broken of [null, {}, { fun_facts: [null, {}, 'wrong', { id: 'hour', text: '1 hour is 99 minutes' }], word_problems: { k: [null], g1: [{ prompt: 'wrong', answer: '99' }], g2: [] } }]) {
    for (const grade of grades) {
      const result = context.run({ ...broken, trmnl: { plugin_settings: { custom_fields_values: { grade_level: grade, focus_topics: ['word_problems'] } } } });
      checkWord(result.featured);
      assert.ok(bank.fun_facts.some((f) => f.text === result.fun_fact));
    }
  }
  t.diagnostic(`${count} complete worksheets checked`);
});

test('independent validators detect corrupted answers and visuals', () => {
  const p = context.buildWarmupProblem('g1', 'add_sub', () => 0);
  assert.throws(() => checkWarmup({ ...p, answer: '999' }, 'g1'));
  const f = context.buildFeaturedChallenge('g2', 'counting', () => 0);
  assert.throws(() => checkFeatured({ ...f, svg_data_uri: context.buildDotArraySvg(1, 1) }, 'g2'));
});

test('word-problem validator covers every legal operand pair and rejects out-of-grade results', () => {
  for (const grade of grades) for (const type of ['add', 'subtract', 'missing', 'multiply']) {
    const limit = { k: 10, g1: 20, g2: 100 }[grade];
    for (let a = 1; a <= limit; a++) for (let b = 1; b <= limit; b++) {
      const value = { add: a + b, subtract: a - b, missing: b - a, multiply: a * b }[type];
      const entry = { type, a, b, answer: String(value) };
      const allowed = value >= 0 && value <= limit && (type !== 'multiply' || grade === 'g2' && a <= 10 && b <= 10);
      const result = context.validateWordProblem(entry, grade);
      assert.equal(Boolean(result), allowed, `${grade}: ${JSON.stringify(entry)}`);
      if (result) checkWord(result);
    }
  }
});

test('collision exhaustion still produces four unique warm-ups', () => {
  const original = context.createRng;
  let first = true;
  context.createRng = (seed) => {
    if (first) { first = false; return () => 0; }
    return original(seed);
  };
  try {
    const out = context.run({ trmnl: { plugin_settings: { custom_fields_values: { grade_level: 'k', focus_topics: ['time'] } } } });
    assert.equal(out.warmups.length, 4);
    assert.equal(new Set(out.warmups.map((w) => w.prompt)).size, 4);
    out.warmups.forEach((w) => checkWarmup(w, 'k'));
  } finally { context.createRng = original; }
});

test('mathematical fact claims hold over all worksheet whole numbers and digit boundaries', () => {
  for (let a = 0; a <= 100; a++) {
    assert.equal(a + 0, a);
    assert.equal((a + 10) % 10, a % 10);
    assert.ok([0, 5].includes((a * 5) % 10));
    for (let b = 0; b <= 100; b++) {
      assert.equal(a + b, b + a);
      assert.equal((2 * a + 2 * b) % 2, 0);
      assert.equal((2 * a + 1 + 2 * b + 1) % 2, 0);
    }
  }
});
