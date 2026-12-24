import assert from "node:assert/strict";
import test from "node:test";
import { monthlyRate, stepUpSip, lumpSum, requiredSip, spreadOut } from "./calc.js";

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test("twelve months at the monthly rate give the annual rate back", () => {
  close(Math.pow(1 + monthlyRate(12), 12) - 1, 0.12);
});

test("with no return, you end up with what you put in", () => {
  const last = stepUpSip({ monthly: 1000, returnPct: 0, years: 2 }).at(-1);
  assert.equal(last.invested, 24000);
  close(last.value, 24000);
});

test("a 10% step-up raises the second year by 10%", () => {
  close(stepUpSip({ monthly: 1000, stepUpPct: 10, returnPct: 0, years: 2 }).at(-1).invested, 12000 + 13200);
});

test("inflation is taken off once a year", () => {
  const last = stepUpSip({ monthly: 1000, returnPct: 6, inflationPct: 6, years: 1 }).at(-1);
  close(last.real, last.value / 1.06);
});

test("7.177% doubles a lump sum in ten years", () => {
  close(lumpSum({ amount: 100, returnPct: 7.1773462536, years: 10 }), 200);
});

test("the SIP suggested for a goal does reach it", () => {
  const need = requiredSip({ target: 1e6, years: 10, returnPct: 12, inflationPct: 6, stepUpPct: 5 });
  close(stepUpSip({ monthly: need.monthly, stepUpPct: 5, returnPct: 12, years: 10 }).at(-1).value, need.future);
});

test("spreading money out never beats a lump sum when returns are steady", () => {
  const lump = lumpSum({ amount: 6e5, returnPct: 12, years: 10 });
  assert.ok(spreadOut({ amount: 6e5, months: 12, returnPct: 12, years: 10 }).value < lump);
  close(spreadOut({ amount: 6e5, months: 1, returnPct: 12, years: 10 }).value, lump);
});

test("a spread longer than the horizon still invests all the money", () => {
  const { months, value } = spreadOut({ amount: 1200, months: 120, returnPct: 0, years: 1 });
  assert.equal(months, 12);
  close(value, 1200);
});
