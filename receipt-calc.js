/**
 * Taiwan Labor Receipt (勞務報酬單) Calculation Engine (2026 Practical Reference)
 * Supports:
 * - 9A 執行業務所得 / 9B 稿費：10% withholding if >= NT$20,010; 2.11% 2nd-gen NHI if >= NT$20,000 (exempt with union proof)
 * - 50 兼職薪資所得：5% withholding if >= NT$40,020 (tax > NT$2,000); 2.11% 2nd-gen NHI if >= NT$29,500 (basic wage threshold, exempt with union proof)
 */

export const INCOME_RULES = {
  "9A": { label: "9A 執行業務所得（設計／程式／顧問等）", taxRate: 0.10, taxThreshold: 20010, nhiRate: 0.0211, nhiThreshold: 20000 },
  "9B": { label: "9B 稿費／演講鐘點費／版稅", taxRate: 0.10, taxThreshold: 20010, nhiRate: 0.0211, nhiThreshold: 20000 },
  "50": { label: "50 兼職薪資所得（非固定薪資）", taxRate: 0.05, taxThreshold: 40020, nhiRate: 0.0211, nhiThreshold: 29500 }
};

export function calcLaborReceipt({
  grossAmount = 0,
  incomeCode = "9A",
  hasUnionExemption = false
} = {}) {
  const gross = Math.max(0, Math.round(Number(grossAmount) || 0));
  const rule = INCOME_RULES[incomeCode] || INCOME_RULES["9A"];

  const taxWithheld = gross >= rule.taxThreshold ? Math.round(gross * rule.taxRate) : 0;
  const nhiWithheld = (!hasUnionExemption && gross >= rule.nhiThreshold) ? Math.round(gross * rule.nhiRate) : 0;
  const netPaid = Math.max(0, gross - taxWithheld - nhiWithheld);

  return {
    gross,
    incomeCode: INCOME_RULES[incomeCode] ? incomeCode : "9A",
    ruleLabel: rule.label,
    taxRate: rule.taxRate,
    taxWithheld,
    nhiRate: rule.nhiRate,
    nhiWithheld,
    netPaid
  };
}
