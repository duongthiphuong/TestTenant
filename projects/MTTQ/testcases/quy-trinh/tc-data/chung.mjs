// Mảnh dùng chung cho bộ case Cấu hình quy trình.
// Nguồn tham chiếu (cột Requirement / Rule Ref):
//   KH-05   docs/_converted/tra-loi-cau-hoi-1.2.5__Sheet1.csv dòng 5 (khách trả lời về quy trình động)
//   KH-02   cùng file, dòng 9 (STT 2 — phân quyền và nhật ký cấu hình SLA)
//   KS-0810 docs/chung/luong-nghiep-vu.md §0.4 (khảo sát UAT 2026-08-10)
//   KS-0812 docs/phanquyen/luong-tiep-nhan-ho-so.md §2–§7 (đo 2026-08-12)
//   MQ-xx   docs/phanquyen/ma-tran-quyen.md (quyền số xx)
//   R-04    docs/phanquyen/nghiep-vu.md (cấu hình quy trình chỉ super admin)
//   D-09    decisions.md (B1 do Ban dân chủ MTTQ giữ — tên và số bước đã đổi so với khảo sát tháng 8)

export const URL_DS = 'https://ubmattran-caobang.ddns.net/admin/WorkflowConfig';

export const TIEN_QUYET_XEM = '- Đăng nhập admin_A (super admin)';

// Review #1: số bước Bx trong case là baseline 10/08, trước D-09. Bước gọi theo vai trò.
export const BAN_DO_BUOC = '- Đã chạy QT09/QT10 trong cùng lượt và chép bảng tên bước → số bước. Số Bx trong case là baseline 10/08 (trước D-09); lệch thì dùng bước thật có cùng vai trò (tên/đơn vị giữ) và ghi bước đã dùng vào Test Data';

export const TIEN_QUYET_XEM_BUOC = [TIEN_QUYET_XEM, BAN_DO_BUOC].join('\n');

// Review #3: Lưu nháp có thể sinh bản nháp mới không xoá được (không vai trò nào có quyền 57).
export const TIEN_QUYET_SUA = [
  '- Đăng nhập admin_A (super admin)',
  '- Q-MTTQ-121 đã có đáp án: được sửa bản nháp trên UAT',
  '- Đọc QT08: quy trình sẽ sửa có nhãn «BẢN NHÁP v…» không, ghi số nháp N0. Chưa có nháp → Blocked đến khi Q-MTTQ-121 trả lời rõ «được tạo nháp mới» (nháp không xoá được: không vai trò nào có quyền 57)',
  '- Chụp màn hình cấu hình nháp hiện tại của bước sẽ sửa, ghi giá trị gốc vào Test Data trước khi chạy',
  BAN_DO_BUOC,
].join('\n');

export const TIEN_QUYET_XUAT_BAN = [
  '- Đăng nhập admin_A (super admin)',
  '- Q-MTTQ-122 đã có đáp án: được xuất bản trên UAT, có người chịu trách nhiệm hoàn nguyên và khung giờ chạy',
  '- Chụp màn hình toàn bộ cấu hình bản đang xuất bản của quy trình sẽ sửa',
  BAN_DO_BUOC,
].join('\n');

// Review #19: UAT không chạy lane security trừ khi được gọi tên (AGENTS.md, README §6).
export const LANE_SECURITY = '- Lane security: chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy (AGENTS.md; README §6). Chưa được gọi → Not test';

// Review #16: chọn tài khoản theo đơn vị đang giữ, không đoán.
export const TK_DANG_GIU = 'Đăng nhập admin, mở <ID>, đọc «Đơn vị đang giữ» và «Giai đoạn»; đăng nhập tài khoản test của đơn vị đó (Ban dân chủ xã: QA-AUTOTEST-ban-xa — D-09, Q-MTTQ-97 · Ủy ban MTTQ xã: QA-AT-mttq-xa-a · HĐND xã: QA-AT-hdnd-xa · UBND xã: QA-AT-ubnd-xa). Không có tài khoản của đơn vị giữ → Blocked';

export const DATA_SUA = 'Chỉ Lưu nháp, không bấm Xuất bản. Giá trị thử mang tiền tố QA-AUTOTEST.';

// Review #30: dropdown, checkbox, ô số không mang được tiền tố.
export const DATA_SUA_KHONG_CHU = 'Chỉ Lưu nháp, không bấm Xuất bản. Giá trị không mang được tiền tố; nhận diện thay đổi bằng giá trị gốc đã chụp ở tiên quyết.';

export const DATA_HO_SO = 'Tạo hồ sơ mới trong case, nội dung «QA-AUTOTEST <TC_ID> <RUN_ID>», không dùng hồ sơ có sẵn (R-38, R-30).';

// Bước «Sau case» hoàn nguyên cấu hình nháp — R-35: chạy bất kể kết quả. Review #3: so lại số nháp.
export function sauCase(n, oSua) {
  return `${n}. Sau case (chạy bất kể kết quả): trả ${oSua} về giá trị gốc đã ghi, bấm Lưu nháp, mở lại cấu hình xác nhận đã về giá trị gốc. Không về được thì ghi CLEANUP_FAILED và báo QA. Mở danh sách, so nhãn nháp với N0; nháp mới xuất hiện hoặc số nháp đổi thì ghi «nháp N0 → N1» vào báo cáo lượt chạy và báo QA`;
}

// Bước mở màn cấu hình của một quy trình.
export function moCauHinh(n, maQt) {
  return `${n}. Mở ${URL_DS}, bấm nút mở cấu hình ở dòng ${maQt}, chờ danh sách bước tải xong`;
}

// Bước «Sau case» dọn hồ sơ — R-25, R-31.
export function donHoSo(n) {
  return `${n}. Sau case (chạy bất kể kết quả): đăng nhập admin, xoá hồ sơ QA-AUTOTEST vừa tạo, tick «Xem hồ sơ đã xóa» + Lọc thấy hồ sơ; không còn ở chế độ «Đang xử lý» lẫn «Theo dõi». Còn thì ghi CLEANUP_FAILED`;
}

// Câu chuẩn cho kỳ vọng chưa chốt (R-07, R-32).
export function pending(q, viec) {
  return `[PENDING ${q}] ${viec}. Chép nguyên văn hành vi thấy được. Chưa có đáp án thì Blocked, không chấm Failed. Sàn chấm được: không lỗi 5xx, không stack trace, cấu hình khác không bị đổi (R-28)`;
}

// Review #24: bằng chứng ghi vào báo cáo lượt chạy, cột L chỉ ghi khi Failed/Blocked.
export const GHI_BAO_CAO = 'vào báo cáo lượt chạy (bằng chứng). Cột Kết quả thực tế chỉ ghi khi Failed hoặc Blocked (R-37)';
