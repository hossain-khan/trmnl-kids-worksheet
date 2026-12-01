// Serverless Node 24 transform for TRMNL Kids Math Worksheet (K-2).
// Generates a featured visual/word challenge (with monochrome inline SVG for `image--adaptive`),
// 4 unique quick warm-up drills, and a date-seeded daily fun math fact.
// Resilient fallback ensures a complete worksheet even if the remote JSON bank is unreachable.

// Reviewed facts: remote content must match both ID and wording.
const FALLBACK_FACTS = [
  { id: "zero_add", text: "Adding 0 to a number leaves it unchanged." },
  { id: "circle", text: "A circle has no corners and no straight sides." },
  { id: "even_sum", text: "The sum of two even whole numbers is even." },
  { id: "odd_sum", text: "The sum of two odd whole numbers is even." },
  { id: "square", text: "A square is a rectangle with four equal sides." },
  { id: "hour", text: "There are 60 minutes in 1 hour." },
  { id: "week", text: "There are 7 days in 1 week and 14 days in 2 weeks." },
  { id: "year", text: "There are 12 months in 1 year." },
  { id: "fives", text: "Starting at 0 and counting by 5 gives numbers ending in 0 or 5." },
  { id: "tens", text: "Adding 10 to a whole number keeps its ones digit the same." },
  { id: "add_order", text: "Changing the order of two numbers in addition keeps the sum the same." },
  { id: "dozen", text: "A dozen means 12, and half a dozen means 6." },
];

const FALLBACK_WORD_PROBLEMS = {
  k: [
    { type: "add", a: 4, b: 3, answer: "7" },
    { type: "subtract", a: 6, b: 2, answer: "4" },
    { type: "add", a: 5, b: 4, answer: "9" },
  ],
  g1: [
    { type: "add", a: 8, b: 7, answer: "15" },
    { type: "subtract", a: 16, b: 7, answer: "9" },
    { type: "add", a: 9, b: 5, answer: "14" },
  ],
  g2: [
    { type: "add", a: 34, b: 25, answer: "59" },
    { type: "subtract", a: 62, b: 18, answer: "44" },
    { type: "multiply", a: 4, b: 5, answer: "20" },
  ],
};

const GRADE_LABELS = {
  k: "Kindergarten",
  g1: "Grade 1",
  g2: "Grade 2",
  mixed: "K-2 Mix",
};

const ALL_TOPICS = ["counting", "add_sub", "patterns", "time", "word_problems", "shapes"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function toBase64Utf8(str) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf8").toString("base64");
  }
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function toSvgDataUri(svg) {
  const compact = svg.replace(/\s+/g, " ").replace(/>\s+</g, "><").trim();
  return `data:image/svg+xml;base64,${toBase64Utf8(compact)}`;
}

// ============================================================================
// INLINE MONOCHROME SVG VISUAL BUILDERS (single-color #000 for image--adaptive)
// ============================================================================

function buildTenFrameSvg(filledCount) {
  const cell = 36;
  const pad = 6;
  const w = cell * 5 + pad * 2;
  const h = cell * 2 + pad * 2;
  let cells = "";
  for (let i = 0; i < 10; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = pad + col * cell;
    const y = pad + row * cell;
    cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="none" stroke="#000" stroke-width="2.5"/>`;
    if (i < filledCount) {
      cells += `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="11" fill="#000"/>`;
    }
  }
  return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cells}</svg>`);
}

function buildCountingShapesSvg(count, shape) {
  const cols = Math.min(5, count);
  const rows = Math.ceil(count / 5);
  const step = 36;
  const w = Math.max(cols * step + 16, 160);
  const h = rows * step + 16;
  const offsetX = (w - cols * step) / 2;
  let items = "";
  for (let i = 0; i < count; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const cx = offsetX + col * step + step / 2;
    const cy = 8 + row * step + step / 2;
    if (shape === "triangles") {
      items += `<polygon points="${cx},${cy - 12} ${cx - 12},${cy + 10} ${cx + 12},${cy + 10}" fill="#000"/>`;
    } else if (shape === "squares") {
      items += `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="2" fill="#000"/>`;
    } else if (shape === "stars") {
      const pts = [];
      for (let p = 0; p < 10; p++) {
        const r = p % 2 === 0 ? 13 : 5.5;
        const ang = (Math.PI / 5) * p - Math.PI / 2;
        pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
      }
      items += `<polygon points="${pts.join(" ")}" fill="#000"/>`;
    } else {
      items += `<circle cx="${cx}" cy="${cy}" r="11" fill="#000"/>`;
    }
  }
  return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${items}</svg>`);
}

function buildClockSvg(hour, minute) {
  const size = 128;
  const c = size / 2;
  const r = 54;
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const ang = (i * 30 - 90) * (Math.PI / 180);
    const major = i % 3 === 0;
    const r1 = r - (major ? 10 : 6);
    const r2 = r - 2;
    ticks += `<line x1="${(c + r1 * Math.cos(ang)).toFixed(1)}" y1="${(c + r1 * Math.sin(ang)).toFixed(1)}" x2="${(c + r2 * Math.cos(ang)).toFixed(1)}" y2="${(c + r2 * Math.sin(ang)).toFixed(1)}" stroke="#000" stroke-width="${major ? 3.5 : 2}" stroke-linecap="round"/>`;
  }
  const minAng = (minute * 6 - 90) * (Math.PI / 180);
  const hourAng = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
  const hx = (c + 28 * Math.cos(hourAng)).toFixed(1);
  const hy = (c + 28 * Math.sin(hourAng)).toFixed(1);
  const mx = (c + 41 * Math.cos(minAng)).toFixed(1);
  const my = (c + 41 * Math.sin(minAng)).toFixed(1);
  return toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
      `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#000" stroke-width="3.5"/>` +
      ticks +
      `<line x1="${c}" y1="${c}" x2="${hx}" y2="${hy}" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>` +
      `<line x1="${c}" y1="${c}" x2="${mx}" y2="${my}" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>` +
      `<circle cx="${c}" cy="${c}" r="4" fill="#000"/>` +
      `</svg>`
  );
}

function buildDotArraySvg(rows, cols) {
  const step = 28;
  const w = Math.max(cols * step + 20, 140);
  const h = rows * step + 16;
  const ox = (w - cols * step) / 2;
  let dots = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = ox + c * step + step / 2;
      const cy = 8 + r * step + step / 2;
      dots += `<circle cx="${cx}" cy="${cy}" r="8" fill="#000"/>`;
    }
  }
  return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dots}</svg>`);
}

function buildNumberBondSvg(whole, partA) {
  const w = 180;
  const h = 114;
  return toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<line x1="76" y1="44" x2="48" y2="70" stroke="#000" stroke-width="2.5"/>` +
      `<line x1="104" y1="44" x2="132" y2="70" stroke="#000" stroke-width="2.5"/>` +
      `<circle cx="90" cy="28" r="22" fill="none" stroke="#000" stroke-width="3"/>` +
      `<text x="90" y="35" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#000">${whole}</text>` +
      `<circle cx="42" cy="86" r="22" fill="none" stroke="#000" stroke-width="3"/>` +
      `<text x="42" y="93" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#000">${partA}</text>` +
      `<circle cx="138" cy="86" r="22" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="4 3"/>` +
      `<text x="138" y="93" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#000">?</text>` +
      `</svg>`
  );
}

function buildNumberLineSvg(start, jump) {
  const w = 220;
  const h = 84;
  const minVal = Math.max(0, start - 1);
  const span = Math.max(jump + 2, 6);
  const left = 18;
  const right = 202;
  const step = (right - left) / span;
  const lineY = 54;
  let ticks = `<line x1="${left - 6}" y1="${lineY}" x2="${right + 6}" y2="${lineY}" stroke="#000" stroke-width="2.5"/>`;
  for (let i = 0; i <= span; i++) {
    const x = left + i * step;
    const val = minVal + i;
    ticks += `<line x1="${x.toFixed(1)}" y1="${lineY - 6}" x2="${x.toFixed(1)}" y2="${lineY + 6}" stroke="#000" stroke-width="2"/>`;
    if (val === start || i === 0 || i === span) {
      ticks += `<text x="${x.toFixed(1)}" y="${lineY + 22}" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#000">${val}</text>`;
    }
  }
  const sx = left + (start - minVal) * step;
  const ex = left + (start + jump - minVal) * step;
  const midX = (sx + ex) / 2;
  ticks += `<circle cx="${sx.toFixed(1)}" cy="${lineY}" r="4.5" fill="#000"/>`;
  ticks += `<path d="M ${sx.toFixed(1)} ${lineY - 6} Q ${midX.toFixed(1)} 10 ${ex.toFixed(1)} ${lineY - 8}" fill="none" stroke="#000" stroke-width="2.5"/>`;
  ticks += `<text x="${midX.toFixed(1)}" y="18" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#000">+${jump}</text>`;
  ticks += `<circle cx="${ex.toFixed(1)}" cy="${lineY}" r="5" fill="none" stroke="#000" stroke-width="2.5"/>`;
  ticks += `<text x="${ex.toFixed(1)}" y="${lineY + 22}" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#000">?</text>`;
  return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${ticks}</svg>`);
}

function buildPolygonSvg(sides) {
  const size = 116;
  const c = size / 2;
  const r = 44;
  if (sides === 4) {
    return toSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
        `<rect x="18" y="26" width="80" height="64" fill="none" stroke="#000" stroke-width="4"/>` +
        `</svg>`
    );
  }
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const ang = ((2 * Math.PI * i) / sides) - Math.PI / 2;
    pts.push(`${(c + r * Math.cos(ang)).toFixed(1)},${(c + r * Math.sin(ang)).toFixed(1)}`);
  }
  return toSvgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
      `<polygon points="${pts.join(" ")}" fill="none" stroke="#000" stroke-width="4" stroke-linejoin="round"/>` +
      `</svg>`
  );
}

// ============================================================================
// FEATURED CHALLENGE & WARM-UP GENERATORS
// ============================================================================

function resolveEffectiveGrade(gradeKey, rng) {
  if (gradeKey === "mixed") {
    return pick(rng, ["k", "g1", "g2"]);
  }
  return GRADE_LABELS[gradeKey] ? gradeKey : "g1";
}

// Only fixed, reviewed sentence templates can reach the display. Remote prose and
// stored answers are never trusted. Version-1 banks safely use the built-in pool.
function validateWordProblem(entry, grade) {
  if (!entry || typeof entry !== "object" || !["k", "g1", "g2"].includes(grade)) return null;
  const { type, a, b } = entry;
  const limit = grade === "k" ? 10 : grade === "g1" ? 20 : 100;
  if (![a, b].every((n) => Number.isInteger(n) && n >= 1 && n <= limit)) return null;
  let answer, prompt;
  if (type === "add") {
    answer = a + b;
    prompt = `Mia has ${a} red ${a === 1 ? "block" : "blocks"} and ${b} blue ${b === 1 ? "block" : "blocks"}. How many blocks in all?`;
  } else if (type === "subtract" && a >= b) {
    answer = a - b;
    prompt = `Leo has ${a} ${a === 1 ? "sticker" : "stickers"} and gives away ${b}. How many stickers are left?`;
  } else if (type === "missing" && b >= a) {
    answer = b - a;
    prompt = `Maya has ${a} ${a === 1 ? "pencil" : "pencils"} and needs ${b} in all. How many more pencils does she need?`;
  } else if (type === "multiply" && grade === "g2" && a <= 10 && b <= 10) {
    answer = a * b;
    prompt = `There ${a === 1 ? "is" : "are"} ${a} ${a === 1 ? "bag" : "bags"} with ${b} ${b === 1 ? "block" : "blocks"} in each bag. How many blocks in all?`;
  } else {
    return null;
  }
  if (answer < 0 || answer > limit || entry.answer !== String(answer)) return null;
  if (entry.prompt !== undefined && entry.prompt !== prompt) return null;
  return { prompt, answer: String(answer) };
}

function buildFeaturedChallenge(grade, topic, rng, wordBank) {
  if (topic === "counting") {
    if (grade === "k") {
      if (rng() < 0.55) {
        const filled = randInt(rng, 3, 9);
        return {
          topic_label: "Ten-Frame",
          prompt: "How many dots? How many more to make 10?",
          equation: `${filled} + ? = 10`,
          hint: "Count the filled dots and empty squares.",
          svg_data_uri: buildTenFrameSvg(filled),
          is_wide_visual: true,
          answer: `${filled} dots (${10 - filled} more)`,
        };
      }
      const count = randInt(rng, 4, 10);
      const shape = pick(rng, ["circles", "triangles", "squares", "stars"]);
      return {
        topic_label: "Counting",
        prompt: `How many ${shape} do you see?`,
        equation: "",
        hint: "Point and count one by one.",
        svg_data_uri: buildCountingShapesSvg(count, shape),
        is_wide_visual: true,
        answer: String(count),
      };
    }
    if (grade === "g1") {
      const filled = randInt(rng, 2, 8);
      return {
        topic_label: "Make 10",
        prompt: "How many more dots are needed to fill the ten-frame?",
        equation: `${filled} + ? = 10`,
        hint: "Count the empty boxes.",
        svg_data_uri: buildTenFrameSvg(filled),
        is_wide_visual: true,
        answer: String(10 - filled),
      };
    }
    const rows = randInt(rng, 2, 4);
    const cols = randInt(rng, 3, 5);
    return {
      topic_label: "Equal Groups",
      prompt: `How many dots in ${rows} rows of ${cols}?`,
      equation: `${rows} x ${cols} = ?`,
      hint: `Skip count by ${cols}s!`,
      svg_data_uri: buildDotArraySvg(rows, cols),
      is_wide_visual: true,
      answer: String(rows * cols),
    };
  }

  if (topic === "time") {
    const hour = randInt(rng, 1, 12);
    let minute = 0;
    if (grade === "g1") {
      minute = pick(rng, [0, 30]);
    } else if (grade === "g2") {
      minute = pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    }
    const minStr = String(minute).padStart(2, "0");
    return {
      topic_label: "Telling Time",
      prompt: "What time does the clock show?",
      equation: "",
      hint: "Short hand = hour, long hand = minutes.",
      svg_data_uri: buildClockSvg(hour, minute),
      is_wide_visual: false,
      answer: `${hour}:${minStr}`,
    };
  }

  if (topic === "shapes") {
    const shapes = [
      { name: "triangle", sides: 3 },
      { name: "rectangle", sides: 4 },
      { name: "pentagon", sides: 5 },
      { name: "hexagon", sides: 6 },
    ];
    const pool = grade === "k" ? shapes.slice(0, 2) : shapes;
    const chosen = pick(rng, pool);
    return {
      topic_label: "Shapes",
      prompt: `Name this shape and count its sides!`,
      equation: "",
      hint: "Trace each straight edge with your finger.",
      svg_data_uri: buildPolygonSvg(chosen.sides),
      is_wide_visual: false,
      answer: `${chosen.name} (${chosen.sides})`,
    };
  }

  if (topic === "add_sub") {
    if (grade === "k") {
      const whole = randInt(rng, 5, 10);
      const partA = randInt(rng, 1, whole - 1);
      return {
        topic_label: "Number Bond",
        prompt: "What missing number completes the bond?",
        equation: `${partA} + ? = ${whole}`,
        hint: `Count up from ${partA} to ${whole}.`,
        svg_data_uri: buildNumberBondSvg(whole, partA),
        is_wide_visual: true,
        answer: String(whole - partA),
      };
    }
    if (grade === "g1") {
      const start = randInt(rng, 3, 12);
      const jump = randInt(rng, 2, 6);
      return {
        topic_label: "Number Line",
        prompt: "Follow the jump on the number line!",
        equation: `${start} + ${jump} = ?`,
        hint: `Start at ${start} and hop forward ${jump}.`,
        svg_data_uri: buildNumberLineSvg(start, jump),
        is_wide_visual: true,
        answer: String(start + jump),
      };
    }
    const whole = randInt(rng, 18, 45);
    const partA = randInt(rng, 6, whole - 5);
    return {
      topic_label: "Number Bond",
      prompt: "Find the missing part of this number bond!",
      equation: `${partA} + ? = ${whole}`,
      hint: `Subtract ${partA} from ${whole}.`,
      svg_data_uri: buildNumberBondSvg(whole, partA),
      is_wide_visual: true,
      answer: String(whole - partA),
    };
  }

  if (topic === "patterns") {
    const step = grade === "k" ? pick(rng, [1, 2]) : grade === "g1" ? pick(rng, [2, 5]) : pick(rng, [3, 4, 5, 10]);
    const start = grade === "k" ? randInt(rng, 1, 4) : randInt(rng, 2, Math.min(20, (grade === "g1" ? 30 : 100) - step * 4));
    const seq = [start, start + step, start + step * 2, start + step * 3];
    return {
      topic_label: "Patterns",
      prompt: "What number comes next in this pattern?",
      equation: `${seq.join(", ")}, ?`,
      hint: `Each number jumps by +${step}.`,
      svg_data_uri: "",
      is_wide_visual: false,
      answer: String(start + step * 4),
    };
  }

  // word_problems (default fallback)
  const candidates = wordBank && Array.isArray(wordBank[grade]) ? wordBank[grade] : [];
  const valid = candidates.map((entry) => validateWordProblem(entry, grade)).filter(Boolean);
  const gradePool = valid.length ? valid : FALLBACK_WORD_PROBLEMS[grade].map((entry) => validateWordProblem(entry, grade));
  const wp = pick(rng, gradePool);
  return {
    topic_label: "Word Puzzle",
    prompt: wp.prompt,
    equation: "",
    hint: "Use the numbers in the story to work it out.",
    svg_data_uri: "",
    is_wide_visual: false,
    answer: String(wp.answer),
  };
}

function buildWarmupProblem(grade, topic, rng) {
  if (topic === "patterns") {
    const step = grade === "k" ? 1 : grade === "g1" ? pick(rng, [2, 5]) : pick(rng, [3, 5, 10]);
    const start = grade === "k" ? randInt(rng, 1, 6) : randInt(rng, 1, Math.min(15, (grade === "g1" ? 30 : 100) - step * 3));
    return {
      prompt: `${start}, ${start + step}, ${start + step * 2}, ?`,
      answer: String(start + step * 3),
      topic: "Pattern",
    };
  }

  if (topic === "shapes") {
    if (rng() < 0.6) {
      const maxN = grade === "k" ? 12 : grade === "g1" ? 30 : 99;
      let a = randInt(rng, 2, maxN);
      let b = randInt(rng, 2, maxN);
      const ans = a > b ? ">" : a < b ? "<" : "=";
      return {
        prompt: `${a}  ___  ${b}  (<, >, =)`,
        answer: ans,
        topic: "Compare",
      };
    }
    const items = [
      { prompt: "Sides on a triangle?", answer: "3" },
      { prompt: "Corners on a square?", answer: "4" },
      { prompt: "Sides on a hexagon?", answer: "6" },
      { prompt: "Sides on a pentagon?", answer: "5" },
    ];
    const item = pick(rng, grade === "k" ? items.slice(0, 2) : items);
    return { prompt: item.prompt, answer: item.answer, topic: "Shapes" };
  }

  if (topic === "time") {
    const h = randInt(rng, 1, 11);
    if (grade === "k") {
      return { prompt: `1 hour after ${h}:00?`, answer: `${h + 1}:00`, topic: "Time" };
    }
    if (grade === "g1") {
      return { prompt: `Half hour after ${h}:00?`, answer: `${h}:30`, topic: "Time" };
    }
    const m = pick(rng, [10, 15, 20, 30]);
    return { prompt: `15 min after ${h}:${String(m).padStart(2, "0")}?`, answer: `${h}:${String(m + 15).padStart(2, "0")}`, topic: "Time" };
  }

  if (topic === "counting" && grade === "g2") {
    const r = randInt(rng, 2, 5);
    const c = randInt(rng, 2, 5);
    return { prompt: `${r} groups of ${c} = ?`, answer: String(r * c), topic: "Groups" };
  }

  // Addition, Subtraction, or Missing Addend
  if (grade === "k") {
    if (rng() < 0.6) {
      const a = randInt(rng, 1, 6);
      const b = randInt(rng, 1, 10 - a);
      return { prompt: `${a} + ${b} = ?`, answer: String(a + b), topic: "Add" };
    }
    const a = randInt(rng, 4, 10);
    const b = randInt(rng, 1, a - 1);
    return { prompt: `${a} - ${b} = ?`, answer: String(a - b), topic: "Subtract" };
  }

  if (grade === "g1") {
    const roll = rng();
    if (roll < 0.45) {
      const a = randInt(rng, 4, 12);
      const b = randInt(rng, 2, 20 - a);
      return { prompt: `${a} + ${b} = ?`, answer: String(a + b), topic: "Add" };
    }
    if (roll < 0.8) {
      const a = randInt(rng, 9, 20);
      const b = randInt(rng, 2, a - 2);
      return { prompt: `${a} - ${b} = ?`, answer: String(a - b), topic: "Subtract" };
    }
    const total = randInt(rng, 10, 18);
    const part = randInt(rng, 3, total - 2);
    return { prompt: `${part} + ? = ${total}`, answer: String(total - part), topic: "Missing #" };
  }

  // Grade 2
  const roll = rng();
  if (roll < 0.45) {
    const a = randInt(rng, 14, 58);
    const b = randInt(rng, 11, 99 - a);
    return { prompt: `${a} + ${b} = ?`, answer: String(a + b), topic: "Add" };
  }
  if (roll < 0.8) {
    const a = randInt(rng, 35, 95);
    const b = randInt(rng, 12, a - 8);
    return { prompt: `${a} - ${b} = ?`, answer: String(a - b), topic: "Subtract" };
  }
  const tens = randInt(rng, 2, 9);
  const ones = randInt(rng, 1, 9);
  return { prompt: `${tens} tens + ${ones} ones = ?`, answer: String(tens * 10 + ones), topic: "Place Value" };
}

function parseTopics(raw) {
  if (Array.isArray(raw)) {
    const valid = raw.map((t) => String(t).trim().toLowerCase()).filter((t) => ALL_TOPICS.includes(t));
    return valid.length > 0 ? valid : ALL_TOPICS;
  }
  if (typeof raw === "string" && raw.trim() !== "") {
    const valid = raw
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => ALL_TOPICS.includes(t));
    return valid.length > 0 ? valid : ALL_TOPICS;
  }
  return ALL_TOPICS;
}

function run(input) {
  const safeInput = input && typeof input === "object" ? input : {};
  const trmnl = safeInput.trmnl || {};
  const fields = (trmnl.plugin_settings && trmnl.plugin_settings.custom_fields_values) || {};

  const rawGrade = String(fields.grade_level || "g1").trim().toLowerCase();
  const gradeKey = GRADE_LABELS[rawGrade] ? rawGrade : "g1";
  const gradeLabel = GRADE_LABELS[gradeKey];
  const topics = parseTopics(fields.focus_topics);

  const utcOffset = Number((trmnl.user && trmnl.user.utc_offset) || 0);
  const nowSec = Number((trmnl.system && trmnl.system.timestamp_utc) || Math.floor(Date.now() / 1000));
  const localDate = new Date((nowSec + utcOffset) * 1000);
  const dayKey = `${localDate.getUTCFullYear()}-${String(localDate.getUTCMonth() + 1).padStart(2, "0")}-${String(localDate.getUTCDate()).padStart(2, "0")}`;
  const dateLabel = `${MONTHS[localDate.getUTCMonth()]} ${localDate.getUTCDate()}`;

  // Seed fresh problem variation from timestamp + selected grade/topics
  const rng = createRng(hashString(`${nowSec}:${gradeKey}:${topics.join(",")}`));

  // Pick featured challenge topic (prioritizing visual topics when balanced)
  const featuredGrade = resolveEffectiveGrade(gradeKey, rng);
  const featuredTopic = pick(rng, topics);
  const featured = buildFeaturedChallenge(featuredGrade, featuredTopic, rng, safeInput.word_problems);

  // Build 4 unique warm-up problems
  const warmups = [];
  const seen = new Set([featured.prompt, featured.equation].filter(Boolean));
  let guard = 0;
  while (warmups.length < 4 && guard < 40) {
    guard++;
    const wGrade = resolveEffectiveGrade(gradeKey, rng);
    const wTopic = pick(rng, topics);
    const problem = buildWarmupProblem(wGrade, wTopic, rng);
    if (!seen.has(problem.prompt)) {
      seen.add(problem.prompt);
      warmups.push({
        index: warmups.length + 1,
        prompt: problem.prompt,
        answer: problem.answer,
        topic: problem.topic,
      });
    }
  }

  // A bounded random retry must not silently produce an incomplete worksheet.
  // Enumerate alternate seeds deterministically if collisions exhausted the first pass.
  for (let seed = 0; warmups.length < 4 && seed < 1000; seed++) {
    const retryRng = createRng(seed);
    const problem = buildWarmupProblem(resolveEffectiveGrade(gradeKey, retryRng), pick(retryRng, topics), retryRng);
    if (!seen.has(problem.prompt)) {
      seen.add(problem.prompt);
      warmups.push({ index: warmups.length + 1, ...problem });
    }
  }
  if (warmups.length !== 4) throw new Error("Cannot generate four unique warm-ups");

  // Daily Fun Math Fact seeded strictly by local calendar date
  const suppliedFacts = Array.isArray(safeInput.fun_facts) ? safeInput.fun_facts : [];
  const reviewedFacts = suppliedFacts.filter((fact) => fact && FALLBACK_FACTS.some(
    (approved) => approved.id === fact.id && approved.text === fact.text
  ));
  const facts = reviewedFacts.length ? reviewedFacts : FALLBACK_FACTS;
  const factIndex = hashString(`fact:${dayKey}`) % facts.length;
  const factEntry = facts[factIndex];
  const funFact = typeof factEntry === "string" ? factEntry : factEntry.text;

  // Compact answer summary for optional `show_answers` toggle
  const warmupAnswers = warmups.map((w) => `${w.index}) ${w.answer}`).join("  ");
  const answerSummary = `Challenge: ${featured.answer}  |  ${warmupAnswers}`;

  return {
    has_data: true,
    grade_key: gradeKey,
    grade_label: gradeLabel,
    date_label: dateLabel,
    featured,
    warmups,
    fun_fact: funFact,
    answer_summary: answerSummary,
  };
}
