import test from "node:test";
import assert from "node:assert/strict";
import { calcLaborReceipt } from "./receipt-calc.js";

test("9A below NT$20,000 withholds NT$0 tax and NT$0 NHI", () => {
  const r = calcLaborReceipt({ grossAmount: 18000, incomeCode: "9A", hasUnionExemption: false });
  assert.equal(r.taxWithheld, 0);
  assert.equal(r.nhiWithheld, 0);
  assert.equal(r.netPaid, 18000);
});

test("9A at NT$30,000 withholds 10% tax and 2.11% NHI unless union exempt", () => {
  const r1 = calcLaborReceipt({ grossAmount: 30000, incomeCode: "9A", hasUnionExemption: false });
  assert.equal(r1.taxWithheld, 3000);
  assert.equal(r1.nhiWithheld, 633);
  assert.equal(r1.netPaid, 26367);

  const r2 = calcLaborReceipt({ grossAmount: 30000, incomeCode: "9A", hasUnionExemption: true });
  assert.equal(r2.taxWithheld, 3000);
  assert.equal(r2.nhiWithheld, 0);
  assert.equal(r2.netPaid, 27000);
});

test("50 part-time salary applies 5% tax >= NT$40,020 and 2.11% NHI >= NT$29,500", () => {
  const r = calcLaborReceipt({ grossAmount: 45000, incomeCode: "50", hasUnionExemption: false });
  assert.equal(r.taxWithheld, 2250);
  assert.equal(r.nhiWithheld, 950);
  assert.equal(r.netPaid, 41800);
});
