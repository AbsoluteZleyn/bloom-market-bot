import { move, amount, totals, csv } from "./workflow.ts";
import assert from "node:assert/strict";
assert.equal([1, 4, 1, 2, 3].reduce(move, 0), 3);
for (const [a, b] of [
  [0, 2],
  [3, 2],
  [2, 2],
  [4, 2],
])
  assert.throws(() => move(a, b));
const rows = [{ name: "=fake", stage: 0, qty: 2, rate: 300, extra: 50 }];
assert.equal(amount(rows[0]), 650);
assert.deepEqual(totals(rows), [650, 0, 0, 0]);
assert.ok(csv(rows).includes("'=fake"));
console.log("Workflow checks passed");
