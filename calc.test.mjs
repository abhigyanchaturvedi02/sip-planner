import assert from "node:assert/strict";
import { monthlyRate, stepUpSip, lumpSum, requiredSip } from "./calc.js";

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

// 12 monthly compounds of the monthly rate give the annual rate back.
close(Math.pow(1 + monthlyRate(12), 12) - 1, 0.12);

// Zero return: value equals money put in.
const flat = stepUpSip({ monthly: 1000, returnPct: 0, years: 2 });
assert.equal(flat.at(-1).invested, 24000);
close(flat.at(-1).value, 24000);

// Step-up: second year invests 10% more each month.
const up = stepUpSip({ monthly: 1000, stepUpPct: 10, returnPct: 0, years: 2 });
close(up.at(-1).invested, 12000 + 13200);

// Lump sum doubling at ~7.177% over 10 years.
close(lumpSum({ amount: 100, returnPct: 7.1773462536, years: 10 }), 200, 1e-6);

// Required SIP round-trips.
const need = requiredSip({ target: 1e6, years: 10, returnPct: 12, inflationPct: 6, stepUpPct: 5 });
const check = stepUpSip({ monthly: need.monthly, stepUpPct: 5, returnPct: 12, years: 10 }).at(-1).value;
close(check, need.future);

console.log("all tests passed");
