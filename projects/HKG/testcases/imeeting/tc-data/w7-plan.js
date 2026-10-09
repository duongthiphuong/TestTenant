/**
 * Cây blueprint wave 7 (sheet 01 · 02 · 21 · 22 · 23 của KẾ-HOẠCH) — nguồn sự thật cho ID (R-53).
 * w7-plan-dn.js (Đăng nhập) · w7-plan-tch.js (Trang chủ) · w7-plan-lh.js (Lịch họp) · w7-plan-nth.js (Nhắn tin & Hỗ trợ) ·
 * w7-plan-pq.js (Phân quyền tổng). File chưa có / đang lỗi cú pháp thì bỏ qua kèm cảnh báo.
 */
const out = [];
for (const f of ['./w7-plan-dn', './w7-plan-tch', './w7-plan-lh', './w7-plan-nth', './w7-plan-pq']) {
  try { out.push(require(f)); } catch (e) { if (process.env.W7_STRICT) throw e; console.warn('⚠ w7-plan bỏ qua', f, '—', e.message.split('\n')[0]); }
}
module.exports = out;
