// Taiwan resident individuals. Rates apply to a single payment, in whole NT dollars.
// Part-time pay uses the first taxable row for zero dependents, not the regular
// monthly 5% election. The second threshold follows the monthly minimum wage.
export const PART_TIME = Object.freeze({
  2025: Object.freeze({ taxThreshold: 88501, nhiThreshold: 28590 }),
  2026: Object.freeze({ taxThreshold: 90501, nhiThreshold: 29500 }),
  2027: Object.freeze({ taxThreshold: 90501, nhiThreshold: 30900 })
});
export const NHI_CAP = 10000000;
export const NHI_RATE = 0.0211;
export const TAX_THRESHOLD = 20010;
export const NHI_THRESHOLD = 20000;

export function taiwanDate(date = new Date()) {
  return new Date(date.getTime() + 8 * 3600000).toISOString().slice(0, 10);
}

function wholeDollars(value) {
  const amount = Math.max(0, Math.round(Number(value) || 0));
  if (!Number.isSafeInteger(amount)) throw new RangeError("報酬金額超出可計算範圍");
  return amount;
}

function deductions(gross, partTime, paymentYear, exempt) {
  const rules = partTime ? PART_TIME[Number(paymentYear)] : {
    taxThreshold: TAX_THRESHOLD, nhiThreshold: NHI_THRESHOLD
  };
  if (!rules) throw new RangeError("查無該年度的兼職薪資扣繳與最低工資資料");
  const { taxThreshold, nhiThreshold } = rules;
  // Tax drops fractions of a dollar. NHI rounds to the nearest dollar.
  const taxWithheld = gross >= taxThreshold ? Math.floor(gross / (partTime ? 20 : 10)) : 0;
  const base = !exempt && gross >= nhiThreshold ? Math.min(gross, NHI_CAP) : 0;
  const nhiWithheld = Math.floor((base * 211 + 5000) / 10000);
  return { taxThreshold, nhiThreshold, taxWithheld, nhiWithheld };
}

const fees = { taxRate: 0.10, taxThreshold: TAX_THRESHOLD, nhiRate: NHI_RATE, nhiThreshold: NHI_THRESHOLD };
export const INCOME_RULES = {
  "9A": { ...fees, label: "9A 執行業務報酬" },
  "9B": { ...fees, label: "9B 稿費／講演鐘點費／版稅" },
  "50": { label: "50 兼職薪資", taxRate: 0.05, nhiRate: NHI_RATE,
    ...PART_TIME[Number(taiwanDate().slice(0, 4))] }
};

export function calcLaborReceipt({
  grossAmount = 0,
  incomeCode = "9A",
  paymentYear = Number(taiwanDate().slice(0, 4)),
  hasUnionExemption = false
} = {}) {
  const gross = wholeDollars(grossAmount);
  const code = String(incomeCode);
  if (!Object.hasOwn(INCOME_RULES, code)) throw new RangeError("未支援的所得代碼");
  const rule = INCOME_RULES[code];
  const values = deductions(gross, code === "50", paymentYear, hasUnionExemption);
  return {
    gross, incomeCode: code, paymentYear: Number(paymentYear),
    ruleLabel: rule.label, taxRate: rule.taxRate, nhiRate: rule.nhiRate,
    ...values, netPaid: gross - values.taxWithheld - values.nhiWithheld
  };
}
