/**
 * Cây blueprint wave 5 (Phiếu: sheet 18 · 19 của KẾ-HOẠCH) — nguồn sự thật cho ID (R-53).
 * Nội dung lá ở w5-plan-mp.js / w5-plan-plq.js / w5-plan-plb.js / w5-plan-plp.js; mỗi file là một sheet.
 * Sheet 19 (262 lá) vượt khung 180 → tách ba theo ranh giới UC: danh sách & form · biểu quyết & kết quả · trong phiên.
 */
module.exports = [
  require('./w5-plan-mp'),
  require('./w5-plan-plq'),
  require('./w5-plan-plb'),
  require('./w5-plan-plp'),
];
