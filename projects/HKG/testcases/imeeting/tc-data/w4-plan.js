/**
 * Cây blueprint wave 4 (Tài liệu: sheet 10 · 12 · 16 của KẾ-HOẠCH) — nguồn sự thật cho ID (R-53).
 * Nội dung lá nằm ở w4-plan-tlc.js / w4-plan-qtp.js / w4-plan-tlp.js; file này chỉ cắt sheet theo ranh giới UC.
 * Sheet 10 (199 lá) và sheet 16 (250 lá) vượt khung 180 → tách đôi, không cắt ngang UC nào.
 */
const TLC = require('./w4-plan-tlc');
const QTP = require('./w4-plan-qtp');
const TLP = require('./w4-plan-tlp');

const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });

module.exports = [
  S('HKG_TLC_', 'Tài liệu phiên - Chủ đề, duyệt', TLC.ucs.slice(0, 5)),
  S('HKG_TLT_', 'Tài liệu phiên - Tệp, nhóm', TLC.ucs.slice(5)),
  QTP,
  S('HKG_TLP_', 'Trong phiên - Tài liệu', TLP.ucs.slice(0, 9)),
  S('HKG_GCN_', 'Ghi chú & Tài liệu cá nhân', TLP.ucs.slice(9)),
];
