import { Page, Locator } from '@playwright/test';

/**
 * NGUỒN GỐC SELECTOR — đọc kỹ trước khi sửa.
 *
 * [CONFIRMED]  = đã chạm DOM thật ngày 2026-08-06 (prompts/mttq-caobang-test/scripts/01..07_*.js +
 *                results/mttq-caobang/BATCH-REPORT-key-features-20260806.md). Đổi chỉ khi app đổi.
 * [FROM-SPEC]  = nhãn trích nguyên văn từ CASE-LIST-v2.md (người soạn case đọc trên UI thật) nhưng
 *                CHƯA được script nào chạm vào DOM. Nếu locator không khớp lúc chạy → đó là việc phải
 *                dò UI (D-xx), KHÔNG được tự đổi assertion cho khớp.
 *
 * Quy ước: dùng regex không dấu-nhạy-cảm-hoa-thường cho text tiếng Việt để chịu được khác biệt
 * hoa/thường và dấu câu cuối nhãn.
 */

// ---------------------------------------------------------------------------
// ADMIN — /admin/*
// ---------------------------------------------------------------------------
export const adminSel = {
  /** [CONFIRMED] script 01 */
  loginEmail: (p: Page) => p.getByRole('textbox', { name: 'Email' }),
  loginPassword: (p: Page) => p.getByRole('textbox', { name: 'Mật khẩu' }),
  loginSubmit: (p: Page) => p.getByRole('button', { name: 'Đăng nhập' }),

  /** [CONFIRMED] script 01 — form Thêm hồ sơ thủ công */
  cmSenderName: (p: Page) => p.locator('#SenderFullName'),
  cmContent: (p: Page) => p.locator('#Content'),
  cmInternalNote: (p: Page) => p.locator('#Input_InternalNote'),
  cmSave: (p: Page) => p.getByRole('button', { name: 'Lưu' }),
  /** [CONFIRMED] script 01 — modal cảnh báo nghi trùng (INT-06) chen vào lúc bấm Lưu */
  cmDedupeConfirm: (p: Page) => p.getByRole('button', { name: 'Vẫn tạo hồ sơ này' }),

  /**
   * [FROM-SPEC] CHƯA DÒ: checkbox "ẩn danh" trên form CreateManual (phục vụ FIX-09).
   * Nếu locator này không khớp lúc seed → FIX-09 được ghi UNAVAILABLE kèm lý do, KHÔNG bịa fixture.
   */
  cmAnonymous: (p: Page) => p.getByLabel(/ẩn danh/i).first(),

  /** [CONFIRMED] script 06 — form nộp kết quả ở B6 */
  resultContent: (p: Page) => p.locator('#ResultContent, textarea[name="ResultContent"]').first(),
  resultIsPublic: (p: Page) => p.locator('input[type=checkbox][id^="ResultIsPublic"]').first(),
  /** [CONFIRMED] script 05 — ô cập nhật tiến độ ở B5 */
  progressContent: (p: Page) =>
    p.locator('textarea[name="AssignmentResultContent"], textarea[placeholder="Kết quả / tiến độ phần việc"]').first(),
};

/**
 * [CONFIRMED] Chuỗi nút chuyển bước quy trình QT_XA, dò đầy đủ B1→B8 ngày 2026-08-06.
 * Mỗi phần tử là danh sách ứng viên: phần tử đầu là nhãn đã xác nhận, các phần tử sau là biến thể
 * phòng khi app đổi chữ. KHÔNG thêm nhánh phụ ("Giải quyết ngay", "Vượt thẩm quyền") vào đây —
 * đây là nhánh chính dựng fixture.
 */
export const QT_XA_CHAIN: { stage: string; labels: RegExp[] }[] = [
  { stage: 'B2', labels: [/^Vào hàng xử lý$/] },
  { stage: 'B3', labels: [/^Phân loại MTTQ\s*→\s*HĐND$/, /Phân loại MTTQ.*HĐND/] },
  { stage: 'B4', labels: [/^HĐND chuyển UBND$/] },
  { stage: 'B5', labels: [/^UBND giao\s*\/\s*tiếp nhận$/, /UBND giao.*tiếp nhận/] },
  { stage: 'B5-started', labels: [/^Bắt đầu$/] },
];

export const wfBtn = {
  readyToSubmit: /^Sẵn sàng nộp KQ$/,
  submitResult: /^Nộp kết quả$/,
  approveAndPublish: /^Duyệt & công khai$/,
  archive: /^Lưu trữ$/,
  cancelIntake: /^Hủy tiếp nhận$/,
  updateProgress: /^Cập nhật tiến độ$/,
};

// ---------------------------------------------------------------------------
// CÔNG KHAI — trang chủ "/"
// ---------------------------------------------------------------------------
export const homeSel = {
  /** [FROM-SPEC] PUB-01.1 trích nguyên văn placeholder */
  searchBox: (p: Page) =>
    p.getByPlaceholder(/Tìm theo mã hồ sơ/i).or(p.getByRole('searchbox')).first(),

  /** [FROM-SPEC] PUB-01.1 — bảng "Danh sách hồ sơ kiến nghị". Trang chủ chỉ có 1 bảng dữ liệu. */
  table: (p: Page) => p.locator('table').first(),
  rows: (p: Page) => p.locator('table').first().locator('tbody tr'),

  /** [FROM-SPEC] PUB-01.7 / 01.8 — 3 dropdown lọc */
  filterLinhVuc: (p: Page) => p.locator('select').filter({ hasText: /Lĩnh vực/i }).first()
    .or(p.getByLabel(/Lĩnh vực/i)).first(),
  filterTrangThai: (p: Page) => p.locator('select').filter({ hasText: /Trạng thái/i }).first()
    .or(p.getByLabel(/Trạng thái/i)).first(),
  filterDonVi: (p: Page) => p.getByLabel(/Đơn vị xử lý/i).first(),
  applyFilter: (p: Page) => p.getByRole('button', { name: /^Lọc$|Tìm kiếm|Áp dụng/i }).first(),
  clearFilter: (p: Page) => p.getByRole('button', { name: /Xoá bộ lọc|Xóa bộ lọc|Đặt lại/i }).first(),

  /** [FROM-SPEC] PUB-01.12 — 4 thẻ thống kê, tra theo nhãn hiển thị */
  statCardLabels: ['Tổng kiến nghị', 'Tỷ lệ giải quyết đúng hạn', 'Đang xử lý', 'Quá hạn xử lý'] as const,
  /** [FROM-SPEC] PUB-01.12 — 2 biểu đồ */
  chartTitles: ['Xu hướng theo tháng', 'Theo lĩnh vực'] as const,

  nextPageButton: (p: Page) => p.getByRole('link', { name: /^Sau$|Tiếp/i }).or(p.getByRole('button', { name: /^Sau$|Tiếp/i })).first(),
};

// ---------------------------------------------------------------------------
// CÔNG KHAI — /gui-phan-anh
// ---------------------------------------------------------------------------
export const formSel = {
  /** [FROM-SPEC] PUB-02.1 — nhãn có dấu * ở đầu, khớp lỏng phần tên */
  capGiaiQuyet: (p: Page) => p.getByLabel(/Cấp giải quyết/i).first(),
  linhVuc: (p: Page) => p.getByLabel(/Lĩnh vực/i).first(),
  noiDung: (p: Page) => p.getByLabel(/Nội dung phản ánh, kiến nghị/i).first(),
  /** [FROM-SPEC] PUB-02.11 — field "Đề xuất" (v1 chưa có case nào chạm) */
  deXuat: (p: Page) => p.getByLabel(/Đề xuất/i).first(),
  hoTen: (p: Page) => p.getByLabel(/Họ và tên|Họ tên/i).first(),
  soDienThoai: (p: Page) => p.getByLabel(/Số điện thoại|Điện thoại|SĐT/i).first(),
  email: (p: Page) => p.getByLabel(/Email/i).first(),
  anonymousCheckbox: (p: Page) => p.getByLabel(/Tôi muốn gửi ẩn danh/i).first(),

  /** [FROM-SPEC] PUB-03 — CAPTCHA ảnh, backend sinh */
  captchaInput: (p: Page) => p.getByLabel(/Mã xác minh/i).first(),
  captchaImage: (p: Page) => p.locator('img').filter({ hasText: '' })
    .and(p.locator('[src*="aptcha"], [alt*="xác minh" i], [alt*="aptcha" i]')).first(),
  captchaReload: (p: Page) => p.getByRole('button', { name: /Đổi mã/i }).or(p.getByRole('link', { name: /Đổi mã/i })).first(),

  /** [FROM-SPEC] PUB-04 — "File minh chứng", form ghi "tối đa 20MB tổng cộng" */
  fileInput: (p: Page) => p.locator('input[type=file]').first(),
  attachmentList: (p: Page) => p.locator('[class*="attach" i], [class*="file-list" i]').first(),

  submit: (p: Page) => p.getByRole('button', { name: /Gửi phản ánh, kiến nghị/i }).first(),
};

// ---------------------------------------------------------------------------
// CÔNG KHAI — /tra-cuu
// ---------------------------------------------------------------------------
export const lookupSel = {
  /** [CONFIRMED] script 06 — trang chỉ có 1 textbox chính */
  codeInput: (p: Page) => p.getByRole('textbox').first(),
  /** [CONFIRMED] script 06 */
  submit: (p: Page) => p.getByRole('button', { name: /Tra cứu|Tìm/i }).first(),
  /** [CONFIRMED] script 06/07 — nguyên văn placeholder khi chưa duyệt */
  pendingPlaceholder:
    'Hồ sơ đang được xử lý. Kết quả công khai sẽ cập nhật tại đây sau khi phê duyệt.',
  resultSection: (p: Page) => p.getByText(/Kết quả trả lời/i).first(),
};

/** Đếm số phần tử khớp mà không ném lỗi strict-mode. */
export async function safeCount(loc: Locator): Promise<number> {
  try {
    return await loc.count();
  } catch {
    return 0;
  }
}
