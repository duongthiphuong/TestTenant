'use strict';
/**
 * 8 charter ET-F01…F08 — dòng Excel để chạy / ghi kết quả session
 * (nội dung đầy đủ vẫn ở charters_HKG_full_20260828.md — MISSING-01 / ưu tiên #1)
 */
const { PRE_ACC, PRE_WEB, DON_QA } = require('../_chung');

const CHARTERS = [
  {
    id: 'HKG_ET_F01',
    title: 'Phiên 3 nội dung + toggle công bố + 2 phiếu',
    mins: 60,
    plat: 'Both',
    data: 'Phiên `QA-AUTOTEST-ET-F01-*` · 2 phiếu `QA-AUTOTEST-phieu-ET1/ET2` · TL tiền tố QA-AUTOTEST',
    scope: 'Web + Mobile · Chủ trì/Thư ký + ≥2 người dự · MOD-F01 + MOD-F07',
    focus:
      'Điều hành ≥3 nội dung; bật/tắt toggle công bố × TL; gắn và khởi chạy 2 phiếu (D-04 Blocked nếu chưa tích hợp trong phiên)',
  },
  {
    id: 'HKG_ET_F02',
    title: 'Ma trận 4 vai × 3 trạng thái tài liệu',
    mins: 45,
    plat: 'Web',
    data: 'Phiên `QA-AUTOTEST-ET-F02-TL` · file TL QA-AUTOTEST · ≥4 alias (dự, đại diện ĐV, duyệt viên, chủ trì)',
    scope: 'Web · MOD-F02 DT · không upload hàng loạt',
    focus: 'Cùng một phiên: quyền xem TL theo README §4.2 với ≥3 trạng thái TL (đã duyệt / chờ / từ chối)',
  },
  {
    id: 'HKG_ET_F03',
    title: 'Màn chờ → ủy quyền → đồng ý → vào phiên vote',
    mins: 40,
    plat: 'Web',
    data: 'Phiên Công bố · phiếu đang BQ hoặc khởi chạy trong session · alias A, B, C',
    scope: 'Web · MOD-F03 + MOD-F07',
    focus: 'A ủy quyền B → B đồng ý → vào phiên vote; A không vote nếu đã ủy quyền',
  },
  {
    id: 'HKG_ET_F04',
    title: 'Combo ủy quyền 5+6+7 trên 1 phiên',
    mins: 50,
    plat: 'Web',
    data: 'Phiên `QA-AUTOTEST-ET-F04-UY` · ≥2 đơn vị + QL lịch · tham chiếu SM_89',
    scope: 'Web · MOD-F04 · cần Q-HKG-01 đủ đơn vị',
    focus: 'Combo 5 (QL ĐV), 6 (hai đơn vị), 7 (đa nguồn — đồng ý một hủy còn lại)',
  },
  {
    id: 'HKG_ET_F05',
    title: 'Chủ trì duyệt phát biểu liên tục + 2 phiếu',
    mins: 45,
    plat: 'Both',
    data: 'Phiên đang diễn ra · ≥3 user đăng ký PB · 2 phiếu QA-AUTOTEST',
    scope: 'Web + Mobile feed · MOD-F05 + phiếu',
    focus: 'Duyệt/từ chối PB liên tiếp; song song 2 phiếu không lẫn trạng thái',
  },
  {
    id: 'HKG_ET_F06',
    title: 'Tab Quản trị sửa TP+TL+phiếu trong phiên live',
    mins: 40,
    plat: 'Web',
    data: 'Phiên live · TP/TL/phiếu tiền tố QA-AUTOTEST',
    scope: 'Web · MOD-F06 · D-04 cho khởi chạy phiếu từ tab',
    focus: 'Trong phiên Đang diễn ra: thêm/xóa TP, thêm TL, gắn/khởi chạy phiếu từ tab Quản trị',
  },
  {
    id: 'HKG_ET_F07',
    title: 'Admin tạo mẫu→phiếu→gắn phiên→vote→công bố',
    mins: 50,
    plat: 'Web',
    data: 'Mẫu + phiếu + phiên QA-AUTOTEST · ≥2 voter',
    scope: 'Web admin + vote Web/Mobile · MOD-F07',
    focus: 'E2E mẫu→phiếu→gắn→khởi chạy→vote→kết thúc→công bố (D-10/D-12)',
  },
  {
    id: 'HKG_ET_F08',
    title: 'Tạo loại+phòng → gán phiên QA-AUTOTEST',
    mins: 35,
    plat: 'Web',
    data: 'Loại `QA-AUTOTEST-loai-*` · phòng `QA-AUTOTEST-phong-*` · phiên `QA-AUTOTEST-ET-F08`',
    scope: 'Web admin · MOD-F08',
    focus: 'Tạo loại + phòng mới → tạo phiên nháp gán loại/phòng → gửi duyệt hoặc dừng nháp',
  },
];

function platTag(p) {
  if (p === 'Both') return '[Both]';
  if (p === 'Mobile') return '[Mobile]';
  return '[Web]';
}

function buildEtCharterCases() {
  return CHARTERS.map((c) => ({
    group: `ET Charter Full › [ET] ${c.id}`,
    id: c.id,
    caseName: `${platTag(c.plat)} Session exploratory ${c.id} — ${c.title}`,
    priority: 'High',
    prerequisites:
      PRE_ACC +
      '\n' +
      PRE_WEB +
      '\n- Nền tảng: ' +
      c.plat +
      '\n- Đọc charter đầy đủ: `testcases/charters_HKG_full_20260828.md` mục **' +
      c.id.replace('HKG_', '') +
      '**\n' +
      '- Thời lượng phiên: **' +
      c.mins +
      ' phút**\n' +
      '- Dữ liệu: ' +
      c.data +
      '\n' +
      '- Phạm vi: ' +
      c.scope +
      '\n' +
      '- Thiếu account/vai trò chặn session → **Blocked**, không Passed\n' +
      '- D-04: phiếu trong phiên chưa tích hợp → nhánh đó **Blocked**, session vẫn ghi phần còn lại',
    steps:
      '1. Mở file charter `charters_HKG_full_20260828.md` — section ' +
      c.id.replace('HKG_', '') +
      '\n' +
      '2. Ghi URL môi trường · alias dùng · thời điểm bắt đầu vào session sheet\n' +
      '3. Thực hiện thăm dò theo mục tiêu: ' +
      c.focus +
      '\n' +
      '4. Mỗi phát hiện: ghi bước tái hiện · ảnh/URL · phân loại sơ bộ (Potential Failure — chưa log bug)\n' +
      '5. Kết thúc đúng thời lượng hoặc khi hết phạm vi charter\n' +
      '6. Cleanup toàn bộ đối tượng QA-AUTOTEST tạo trong session (tick đã xoá + Lọc)\n' +
      '7. Điền session sheet (Tester · Findings · Cleanup xác nhận)',
    expectedResult:
      '3–4. Có ghi chép session đủ URL/ảnh; phát hiện gắn được bằng chứng (E-03).\n' +
      '5. Không Passed khi chưa chạy session.\n' +
      '6. Cleanup verified — còn sót QA-AUTOTEST = CLEANUP_FAILED.\n' +
      '7. Cột Dev/Stg: Passed (session đủ) / Failed (có lỗi sản phẩm đã xác nhận sau cổng QA) / Blocked / Not test.\n' +
      DON_QA,
  }));
}

module.exports = { buildEtCharterCases, CHARTERS };
