// Hằng số + hàm dựng case wave 2 (Phiên họp). Nhóm, priority, kỹ thuật, ref lấy từ w2-plan.js theo ID — không gõ tay (R-53).
// Blueprint: ../blueprint_wave2_PhienHop_20261006.md (QA duyệt «ok» 2026-10-06)
const PLAN = require('./w2-plan');
const C = require('./_chung');

const MAP = {};
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    const id = s.prefix + String(i).padStart(2, '0');
    MAP[id] = {
      group: `UC-${String(ui + 1).padStart(2, '0')} ${u.name} › [${b.tag}] ${b.name}`,
      p: it[1],
      // Jordan W2 #24: cột Kỹ thuật lấy theo lá (phần tử thứ 4) nếu có; nhánh ghép «BVA/CL» mặc định BVA
      tag: it[3] || b.tag.split('/')[0],
      ref: (it[2] || '').replace(/★happy\s*·?\s*/, '').trim() || 'blueprint wave 2',
    };
  })));
}

// k(id, tên, tiên quyết, test data, bước[], kỳ vọng{}, coverage)
function k(id, caseName, pre, testData, steps, expected, coverage) {
  const m = MAP[id];
  if (!m) throw new Error('ID không có trong w2-plan: ' + id);
  return C.c(m.group, id, caseName, m.p, pre, testData, steps, expected, m.tag, coverage, m.ref);
}

const MO = '- Mở «Quản lý phiên họp › Phiên họp» (`/admin/meetings`)';
const P = [C.DN_ADMIN, MO];
// Jordan W2 #1: hậu tố luôn đứng SAU <RUN_ID> → câu dọn «QA-AUTOTEST <MÃ> <RUN_ID>» là chuỗi con của mọi tiêu đề trong case
const TIEU = (id, hau = '') => '`QA-AUTOTEST ' + id + ' <RUN_ID>' + hau + '`';
const TD_PHIEN = (id) => C.TD_MOI + ' · Tiêu đề ' + TIEU(id) + ' · Loại «Phiên họp Thường kỳ UBND» · Địa điểm «Phòng họp Hội đồng Nhân dân (Phòng 202)» · Chủ trì `chu_tri` (QA-AUTOTEST Chủ trì)';

// Bước tạo phiên Bản nháp chuẩn (tắt Gửi Email — TSP_110 là case gốc của việc chặn Lưu)
const BB = 'Loại phiên họp = «Phiên họp Thường kỳ UBND», Địa điểm = «Phòng họp Hội đồng Nhân dân (Phòng 202)», Ngày bắt đầu = ngày mai 09:00, Ngày kết thúc = ngày mai 11:00, Chủ trì = «QA-AUTOTEST Chủ trì», Thư ký = «QA-AUTOTEST Thư ký» (quan sát 2026-10-12: Lưu báo «Vui lòng chọn thư ký cho phiên họp» nếu bỏ trống — Q-HKG-88), Giấy mời: bấm «Cấu hình nâng cao» → vùng «Kéo thả tập giấy mời vào đây hoặc nhấn để chọn tệp từ máy tính» → chọn 1 file .docx mẫu, thấy «Đã thêm 1 giấy mời» (quan sát 2026-10-22: không còn nút «Tải lên giấy mời» rồi «Xác nhận»; Lưu/Gửi Duyệt báo «Vui lòng thêm giấy mời cho phiên họp» nếu thiếu — Q-HKG-89; case HKG_TSP_160 là case bỏ bước này), tắt công tắc «Gửi Email»';
const TAOP = (id, extra = '', hau = '') => 'Bấm «Thêm mới» → Tiêu đề = ' + TIEU(id, hau) + ', ' + BB + extra + ' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)';
const TAOP_TP = (id, extra = '', hau = '') => TAOP(id, ', Người tham gia = «QA-AUTOTEST Thành viên», Người hỗ trợ = «QA-AUTOTEST Hỗ trợ»' + extra, hau);
const GUIDUYET = (id, hau = '') => 'Tìm ' + TIEU(id, hau) + ' → Sửa → bấm «Gửi Duyệt» ở chân trang (phiên sang Chờ duyệt)';
const CONGBO = (id, hau = '') => 'Đăng xuất, đăng nhập `quan_ly` → mở Phiên họp → tìm ' + TIEU(id, hau) + ' → Sửa → bấm «Công bố» ở chân trang (phiên sang Công bố) → đăng xuất, đăng nhập lại `admin_A`';
const DUNG_CB = (id, extra = '', hau = '') => [TAOP_TP(id, extra, hau), GUIDUYET(id, hau), CONGBO(id, hau)];
const TIM = (kw) => 'Gõ `' + kw + '` vào ô «Tìm kiếm theo tiêu đề phiên họp» → Enter';
// Jordan W2 #2: mọi câu tìm để đếm / mở phiên đều kèm <RUN_ID>
const TIMR = (id, hau = '') => TIM('QA-AUTOTEST ' + id + ' <RUN_ID>' + hau);
// Jordan W2 #8: nội dung luôn ghi ngày
const THEM_ND = (n, gio, ngay = 'ngày mai') => 'Bấm «Thêm nội dung» → nội dung ' + n + ': Tiêu đề = `ND' + n + ' QA`, Ngày bắt đầu = Ngày kết thúc = ' + ngay + ', ' + gio;

// Jordan W2 #3: phiên Công bố dựng bằng quan_ly — phụ thuộc VDP_08
const PRE_CB = '- Đã chạy HKG_VDP_08 và PASS (quan_ly Công bố được). HKG_VDP_08 Failed/Blocked → case này Blocked, không Failed (E-05)';
// Jordan W2 #6: nhiều phiên cùng phòng/khung giờ — phụ thuộc kết luận trùng phòng
const PRE_PHONG = '- Đã chạy HKG_TSP_51. Nếu hệ chặn/cảnh báo trùng phòng cùng giờ → mỗi phiên thứ n trong case dùng ngày mai + n ngày (giữ giờ)';

const SC = C.sauCase('xóa các phiên «QA-AUTOTEST <MÃ> <RUN_ID>…» vừa tạo (Bản nháp/Chờ duyệt/Từ chối/Đã hủy: Xóa; Công bố: Sửa → «Hủy phiên họp» → nhập lý do → xác nhận → Xóa (quan sát 2026-10-12: Xóa/API `deletes` trực tiếp phiên Công bố bị chặn 403, phải Hủy phiên họp bằng UI trước); Đang diễn ra/Hoàn thành: theo SC_CHAY; UI không xóa được thì dọn bằng API như SC_CHAY)');
// Jordan W2 #5 · siết 07/12/2026: Q-HKG-106 đã đóng (D-32) — đường dọn đã chứng minh (Kết thúc → cancel-request-publish → deletes)
const SC_CHAY = 'Sau case (phiên đã chạy): Đang diễn ra → panel Quản trị / trong phòng «Kết thúc phiên họp»; rồi admin POST `/api/meeting-config/deletes` [id]; 4xx → PUT `/api/meeting-config/<id>/cancel-request-publish` `{comment}` → `deletes` lại; GET `/odata/Meetings?$filter=startswith(Title,\'QA-AUTOTEST <MÃ> <RUN_ID>\')` → 0 dòng. Còn → CLEANUP_FAILED, ghi id (D-32 / Q-HKG-106)';
// Jordan W2 #17: PENDING chỉ khóa phần đang hỏi, các vế còn lại vẫn chấm
const PENDING = (q, viec) => '[PENDING Q&A ' + q + '] Riêng phần «' + viec + '»: chép nguyên văn vào evidence, chưa chấm cho tới khi ' + q + ' được trả lời. Các vế còn lại vẫn chấm Pass/Fail';
const GHI = (q, viec) => PENDING(q, viec) + '; ' + C.SAN;

module.exports = { ...C, k, MO, P, TIEU, TD_PHIEN, BB, TAOP, TAOP_TP, GUIDUYET, CONGBO, DUNG_CB, TIM, TIMR, THEM_ND, PRE_CB, PRE_PHONG, SC, SC_CHAY, PENDING, GHI, MAP };
