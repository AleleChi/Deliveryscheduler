// ================================================================
//  DELIVERY PLATFORM — Brute-Force vs Greedy
//  Maximum Non-Overlapping Task Selection
// ================================================================

// ─── Utilities ──────────────────────────────────────────────────

const hr  = (c = "─", n = 62) => c.repeat(n);
const fmt = (ms) =>
  ms < 1 ? `${(ms * 1000).toFixed(2)} µs` : `${ms.toFixed(4)} ms`;

function benchmark(label, fn, ...args) {
  const start  = performance.now();
  const result = fn(...args);
  const end    = performance.now();
  return { label, result, elapsed: end - start };
}

function generateTasks(n, maxTime = 1000) {
  return Array.from({ length: n }, () => {
    const s = Math.floor(Math.random() * (maxTime - 1));
    const e = s + 1 + Math.floor(Math.random() * 20);
    return { start: s, end: e };
  });
}

// ================================================================
//  ALGORITHM 1 — BRUTE FORCE
//
//  Strategy : Explore ALL subsets using bitmask enumeration.
//             Keep track of the largest valid (non-overlapping) set.
//
//  Time  : O(2ⁿ × n)  — 2ⁿ subsets, each validated in O(n)
//  Space : O(n)        — store best subset found so far
//
//  ⚠  Only practical for n ≤ ~20. At n=25 it needs 33M iterations.
// ================================================================
function bruteForce(tasks) {
  const n    = tasks.length;
  const best = { count: 0, selected: [] };

  // Iterate over every possible subset (2ⁿ combinations)
  for (let mask = 1; mask < (1 << n); mask++) {
    const subset = [];

    // Decode which tasks are in this subset
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) subset.push(tasks[i]);
    }

    // Check if all tasks in this subset are non-overlapping
    // Sort by start time then verify no two overlap
    subset.sort((a, b) => a.start - b.start);
    let valid = true;

    for (let i = 0; i < subset.length - 1; i++) {
      if (subset[i].end > subset[i + 1].start) {
        valid = false;
        break;
      }
    }

    if (valid && subset.length > best.count) {
      best.count    = subset.length;
      best.selected = subset;
    }
  }

  return best;
}

// ================================================================
//  ALGORITHM 2 — GREEDY (Earliest Deadline First)
//
//  Strategy : Sort tasks by end time. Greedily pick each task
//             if it starts at or after the last selected task ends.
//
//  Proof of optimality : Choosing the earliest-ending task always
//  leaves the maximum remaining time window for future tasks.
//  This is a classic exchange argument — swapping any chosen task
//  with a later-ending alternative can never improve the result.
//
//  Time  : O(n log n)  — dominated by the sort
//  Space : O(n)        — sorted copy + result array
// ================================================================
function greedy(tasks) {
  // Step 1: sort by end time — O(n log n)
  const sorted   = [...tasks].sort((a, b) => a.end - b.end);
  const selected = [];
  let   lastEnd  = -Infinity;

  // Step 2: single linear pass — O(n)
  for (const task of sorted) {
    if (task.start >= lastEnd) {
      selected.push(task);
      lastEnd = task.end;
    }
  }

  return { count: selected.length, selected };
}

// ================================================================
//  STRESS TEST FACTORY
// ================================================================
function stressTest(label, tasks, showBrute = true) {
  console.log(`\n  ◆ ${label}`);
  console.log(`    Input size: ${tasks.length} tasks`);

  const g = benchmark("Greedy",      greedy,     tasks);
  console.log(`    Greedy     → ${g.result.count} tasks  (${fmt(g.elapsed)})`);

  if (showBrute) {
    const b = benchmark("Brute-force", bruteForce, tasks);
    console.log(`    Brute-force→ ${b.result.count} tasks  (${fmt(b.elapsed)})`);
    const match = b.result.count === g.result.count;
    console.log(`    Results match: ${match ? "✓ YES" : "✗ NO"}`);
  } else {
    console.log(`    Brute-force→ skipped (n too large)`);
  }
}


// ================================================================
//  MAIN OUTPUT
// ================================================================

console.log(hr("═"));
console.log("  DELIVERY PLATFORM — Algorithm Comparison");
console.log(hr("═"));

// ── Section 1: Validate on sample input ─────────────────────────
const SAMPLE = [
  { start: 1, end: 3  },
  { start: 2, end: 5  },
  { start: 4, end: 6  },
  { start: 6, end: 7  },
  { start: 5, end: 9  },
  { start: 8, end: 10 },
];

console.log("\n  [1] CORRECTNESS CHECK — Sample Input (n=6)");
console.log(hr());

const bSample = bruteForce(SAMPLE);
const gSample = greedy(SAMPLE);

console.log(`  Brute-force  → ${bSample.count} tasks selected`);
bSample.selected.forEach(t =>
  console.log(`    [${t.start}–${t.end}]`)
);

console.log(`\n  Greedy       → ${gSample.count} tasks selected`);
gSample.selected.forEach(t =>
  console.log(`    [${t.start}–${t.end}]`)
);

console.log(`\n  Results match: ${bSample.count === gSample.count ? "✓ YES" : "✗ NO"}`);

// ── Section 2: Large input timing ───────────────────────────────
console.log("\n\n  [2] PERFORMANCE BENCHMARK");
console.log(hr());

const sizes = [100, 500, 1_000, 5_000, 10_000];

console.log(`  ${"n".padEnd(8)} ${"Greedy".padEnd(18)} Brute-force`);
console.log(`  ${hr("-", 50)}`);

for (const n of sizes) {
  const data     = generateTasks(n);
  const gTime    = benchmark("g", greedy,     data).elapsed;

  if (n <= 20) {
    const bTime  = benchmark("b", bruteForce, data).elapsed;
    console.log(`  ${String(n).padEnd(8)} ${fmt(gTime).padEnd(18)} ${fmt(bTime)}`);
  } else {
    console.log(`  ${String(n).padEnd(8)} ${fmt(gTime).padEnd(18)} too slow (skipped)`);
  }
}

// ── Section 3: Complexity comparison table ──────────────────────
console.log("\n\n  [3] COMPLEXITY ANALYSIS");
console.log(hr());
console.log(`  ${"Metric".padEnd(28)} ${"Brute-force".padEnd(18)} Greedy`);
console.log(`  ${hr("-", 56)}`);
[
  ["Time complexity",       "O(2ⁿ × n)",   "O(n log n)"],
  ["Space complexity",      "O(n)",         "O(n)"       ],
  ["n=10 operations",       "~10,240",      "~33"        ],
  ["n=20 operations",       "~20,971,520",  "~86"        ],
  ["n=10,000 operations",   "impossible",   "~133,000"   ],
  ["Optimal result",        "✓ guaranteed", "✓ proven"   ],
  ["Implementation effort", "High",         "Low"        ],
  ["Scalability",           "Poor",         "Excellent"  ],
].forEach(([m, b, g]) =>
  console.log(`  ${m.padEnd(28)} ${b.padEnd(18)} ${g}`)
);

// ── Section 4: Stress Tests ──────────────────────────────────────
console.log("\n\n  [4] STRESS TESTS — Edge Cases");
console.log(hr());

// All overlapping — every task starts at the same time
const allOverlap = Array.from({ length: 16 }, (_, i) => ({
  start: 0, end: i + 1
}));
stressTest("All tasks overlapping (n=16)", allOverlap);

// All non-overlapping — sequential tasks with no gaps overlap possible
const allSeparate = Array.from({ length: 16 }, (_, i) => ({
  start: i * 2, end: i * 2 + 1
}));
stressTest("All tasks non-overlapping (n=16)", allSeparate);

// Same start times
const sameStart = Array.from({ length: 16 }, (_, i) => ({
  start: 5, end: 6 + i
}));
stressTest("Same start time (n=16)", sameStart);

// Same end times
const sameEnd = Array.from({ length: 16 }, (_, i) => ({
  start: i, end: 10
}));
stressTest("Same end time (n=16)", sameEnd);

// Large stress — greedy only
const huge = generateTasks(10_000);
stressTest("Large random input (n=10,000)", huge, false);

// ── Section 5: Recommendation ────────────────────────────────────
console.log("\n\n  [5] RECOMMENDATION");
console.log(hr("═"));
console.log(`
  RECOMMENDED: Greedy Algorithm (Earliest Deadline First)

  Reasoning:
  ──────────
  1. PERFORMANCE  The greedy algorithm runs in O(n log n) time.
     At n=10,000 tasks this means ~133,000 operations. The brute-
     force approach would require 2^10000 — physically impossible.

  2. OPTIMALITY   Greedy is not a compromise. It is mathematically
     proven optimal for interval scheduling via the exchange
     argument: no other selection can yield more tasks than EDF.

  3. SCALABILITY  A real-time delivery platform processing thousands
     of tasks per second needs consistent sub-millisecond response.
     Greedy delivers this; brute-force cannot.

  4. SIMPLICITY   The greedy solution is ~10 lines of logic.
     Fewer lines means fewer bugs, easier testing, and faster
     onboarding for new engineers.

  5. MEMORY       Both use O(n) space, but greedy avoids the
     implicit exponential call stack / subset storage of brute-force.

  When brute-force is still relevant:
  ─────────────────────────────────
  • Research / academic verification of small datasets (n ≤ 20).
  • Validating greedy correctness on a new problem variant where
    optimality of greedy has not yet been proven.
  • Problems where greedy does NOT yield the global optimum (e.g.
    weighted job scheduling — there, dynamic programming wins).
`);
console.log(hr("═"));