// Checks each sort produces a sorted array and marks every position as sorted.
// Run with: node tests/test_sorts.js

const assert = require("assert");
const { sorts } = require("../sorts.js");

function run(name, input) {
  const a = input.slice();
  const marked = new Set();
  let comparisons = 0;
  for (const step of sorts[name](a)) {
    if (step.type === "sorted") marked.add(step.index);
    if (step.type === "compare") comparisons++;
  }
  const expected = input.slice().sort((x, y) => x - y);
  assert.deepStrictEqual(a, expected, name + " did not sort " + JSON.stringify(input));
  assert.strictEqual(marked.size, input.length, name + " did not mark every position as sorted");
  return comparisons;
}

let checks = 0;
for (const name of Object.keys(sorts)) {
  for (let t = 0; t < 200; t++) {
    const n = 1 + Math.floor(Math.random() * 80);
    run(name, Array.from({ length: n }, () => Math.floor(Math.random() * 30)));
    checks++;
  }

  run(name, []);
  run(name, [1]);
  run(name, [2, 2, 2, 2]);
  run(name, [1, 2, 3, 4, 5, 6]);
  run(name, [6, 5, 4, 3, 2, 1]);
  checks += 5;

  console.log(name + ": ok");
}

console.log(checks + " checks passed");
