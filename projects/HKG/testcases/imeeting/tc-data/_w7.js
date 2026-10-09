// Hằng số + hàm dựng case wave 7 (Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng).
// Nhóm, priority, kỹ thuật, ref lấy từ w7-plan.js theo ID — không gõ tay (R-53).
// Blueprint: ../blueprint_wave7_DangNhap-TrangChu-Lich-NhanTin-PhanQuyen_20261008.md (QA ủy quyền bỏ cổng 2 — D-30)
// Observed khảo sát: projects/HKG/results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md (gồm lượt 2 survey-wave6b-…)
const PLAN = require('./w7-plan');
const W5 = require('./_w5');
const C = require('./_chung');

const MAP = {};
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    const id = s.prefix + String(i).padStart(2, '0');
    MAP[id] = {
      sheet: s.sheet,
      leaf: it[0],
      group: `UC-${String(ui + 1).padStart(2, '0')} ${u.name} > [${b.tag}] ${b.name}`,
      p: it[1],
      tag: it[3] || b.tag.split('/')[0],
      ref: (it[2] || '').replace(/★happy\s*·?\s*/, '').trim() || 'blueprint wave 7',
    };
  })));
}

// k(id, tên, tiền quyết, test data, bước[], kỳ vọng{}, coverage)
function k(id, caseName, pre, testData, steps, expected, coverage) {
  const m = MAP[id];
  if (!m) throw new Error('ID không có trong w7-plan: ' + id);
  return C.c(m.group, id, caseName, m.p, pre, testData, steps, expected, m.tag, coverage, m.ref);
}
// Gom bước và kỳ vọng: chuỗi = bước không kỳ vọng riêng; [bước, kỳ vọng] = bước có kỳ vọng — số bước tự đánh (R-45)
function t(id, ten, pre, td, items, cov) {
  const steps = [];
  const exp = {};
  for (const it of items) {
    if (Array.isArray(it)) { steps.push(it[0]); if (it[1]) exp[steps.length] = it[1]; } else steps.push(it);
  }
  return k(id, ten, pre, td, steps, exp, cov);
}

const { k: _k, t: _t, MAP: _m, ...REST } = W5;

// ───── Phiên dùng chung (Observed KS wave 6, 2026-10-08) ─────
// Form Sửa phiên: tab «Thông tin phiên họp» có khối «Giấy mời» và «Cấu hình gửi Email»; tab «Sơ đồ chỗ ngồi»
const SUA_PHIEN = (m) => REST.MO_PHIEN + ' → tìm `QA-AUTOTEST ' + m + ' <RUN_ID> Phiên` → icon «Sửa» trên dòng → form «Cập nhật phiên họp»';
const LUU_PHIEN = 'Bấm «Lưu» ở chân form → toast «Cập nhật phiên họp thành công» (Observed)';
const DON_PHIEN = 'Sau case (chạy bất kể kết quả): đăng nhập `admin_A` → ' + REST.MO_PHIEN + ' → ' + REST.PHIEN_XOA + ' → tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` → 0 dòng (D-01, D-02). Còn dòng → CLEANUP_FAILED + cảnh báo môi trường';
// Tệp đã «Thêm vào thư viện cá nhân» / tải lên thư viện phải dọn riêng (R-74)
const DON_THU_VIEN = 'Sau đó `admin_A` (và tài khoản đã thao tác) mở «Thư viện tài liệu» → «Thư viện cá nhân» và «Thư viện dùng chung» → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>` → chọn từng dòng `QA-AUTOTEST <MÃ> <RUN_ID>…` → «Xóa» → xác nhận → tìm lại → «Không có kết quả» (D-01, D-02). Còn → CLEANUP_FAILED';
const L02 = '- Phòng họp: «Bắt đầu phiên họp» hiện không đổi trạng thái phiên (L-02, ADO #7982 — phiên giữ «Công bố»). Bước cần phiên «Đang diễn ra» không đạt được → case Blocked, gắn L-02, không Failed (E-05)';

module.exports = { ...REST, k, t, MAP, SUA_PHIEN, LUU_PHIEN, DON_PHIEN, DON_THU_VIEN, L02 };
