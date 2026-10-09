/**
 * Cây blueprint wave 6 (sheet 08 · 11 · 17 · 20 của KẾ-HOẠCH) — nguồn sự thật cho ID (R-53).
 * Mỗi file là một sheet: w6-plan-gme.js (Giấy mời & Email) · w6-plan-sdc.js (Sơ đồ chỗ ngồi) ·
 * w6-plan-kl.js (Kết luận) · w6-plan-tvt.js (Thư viện tài liệu).
 * File chưa có / đang lỗi cú pháp thì bỏ qua kèm cảnh báo — để kiểm từng sheet khi các sheet khác đang viết.
 */
const out = [];
for (const f of ['./w6-plan-gme', './w6-plan-sdc', './w6-plan-kl', './w6-plan-tvt']) {
  try { out.push(require(f)); } catch (e) { if (process.env.W6_STRICT) throw e; console.warn('⚠ w6-plan bỏ qua', f, '—', e.message.split('\n')[0]); }
}
module.exports = out;
