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

test("2026 part-time payment of NT$45,000 has NHI but no tax withholding", () => {
  const r = calcLaborReceipt({ grossAmount: 45000, incomeCode: "50", paymentYear: 2026 });
  assert.equal(r.taxWithheld, 0);
  assert.equal(r.nhiWithheld, 950);
  assert.equal(r.netPaid, 44050);
});

for (const [paymentYear, tax, wage] of [[2025, 88501, 28590], [2026, 90501, 29500], [2027, 90501, 30900]]) {
  test("Part-time pay follows both thresholds in " + paymentYear, () => {
    const calc = (grossAmount, hasUnionExemption = false) =>
      calcLaborReceipt({ incomeCode: "50", paymentYear, grossAmount, hasUnionExemption });
    assert.equal(calc(wage - 1).nhiWithheld, 0);
    assert.equal(calc(wage).nhiWithheld, Math.round(wage * 211 / 10000));
    assert.equal(calc(tax - 1).taxWithheld, 0);
    assert.equal(calc(tax).taxWithheld, Math.floor(tax / 20));
    assert.equal(calc(100019, true).taxWithheld, 5000);
    assert.equal(calc(100019, true).nhiWithheld, 0);
    assert.equal(calc(11000000).nhiWithheld, 211000);
  });
}

test("9A/9B tax truncates while NHI rounds and stops at the single payment cap", () => {
  for (const incomeCode of ["9A", "9B"]) {
    const calc = grossAmount => calcLaborReceipt({ incomeCode, grossAmount });
    assert.equal(calc(19999).nhiWithheld, 0);
    assert.equal(calc(20000).nhiWithheld, 422);
    assert.equal(calc(20009).taxWithheld, 0);
    assert.equal(calc(20010).taxWithheld, 2001);
    assert.equal(calc(30005).taxWithheld, 3000);
    assert.equal(calc(105000).nhiWithheld, 2216);
    assert.equal(calc(11000000).nhiWithheld, 211000);
  }
});

test("Taiwan New Year and unsupported part-time years", async () => {
  const { taiwanDate } = await import("./receipt-calc.js");
  assert.equal(taiwanDate(new Date("2026-12-31T16:00:00Z")), "2027-01-01");
  assert.throws(() => calcLaborReceipt({ paymentYear: 2028, incomeCode: "50" }), RangeError);
  assert.throws(() => calcLaborReceipt({ incomeCode: "other" }), RangeError);
});
