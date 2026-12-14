# tw-labor-receipt — 2026 台灣勞務報酬單（勞報單）免費本機 PDF 產生器

100% 純前端瀏覽器運作、免登入、**身分證與帳戶資料絕不上傳伺服器**的台灣勞務報酬單 PDF 產生器（MIT 開源）：

- **免費線上使用（GitHub Pages）**：https://wei1212wei.github.io/tw-labor-receipt/
- 自動計算 **9A 執行業務**、**9B 稿費演講**（≥ NT$20,010 預扣 10%）、**50 兼職薪資**（≥ NT$40,020 預扣 5%）與 **2.11% 二代健保補充保費**（支援勾選職業工會免扣）
- **內建 HTML5 Canvas 身分證防盜浮水印**：載入正反面照片後，於本機自動加上斜向「僅供本次勞務報酬請款報稅使用・禁止他用」浮水印，絕不外傳至雲端
- 一鍵輸出乾淨無廣告浮水印的標準 **A4 列印／存檔 PDF**，支援一鍵清除全部個資

## 單元測試
```bash
node --test receipt-calc.test.mjs
```

## 台灣接案免費工具組
- **[2026 台灣接案實拿＆反推報價計算機](https://wei1212wei.github.io/tw-freelance-calc/)**
- **[InvoiceLocal 免費無浮水印雙語 PDF 報價單／請款單](https://famous-selkie-e25bf2.netlify.app)**
- **[免費 `$0` 台灣接案防踩雷 10 項檢查表](https://weiwave3.gumroad.com/l/dpxrvc)**
- **[完整雙語台灣接案合約、SOW、催款腳本與 2026 Excel 記帳表（75 折 `$14.25`）](https://weiwave3.gumroad.com/l/biakcp/LAUNCH25)**
