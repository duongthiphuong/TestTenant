// MTTQ/chung/tai-lieu/moi-truong.md (trước là §0.2 của CASE-LIST-pub-int-rpt.md) — "cập nhật 1 chỗ duy nhất tại đây".
// Mọi tham số {…} trong case list được ánh xạ 1-1 xuống file này. Không hardcode lại ở spec.

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(
      `Thiếu biến môi trường ${name}. Lấy giá trị từ account.md (root dự án MTTQ) ` +
        `(file này đã .gitignore) rồi export trước khi chạy.`,
    );
  }
  return v;
}

export const ENV = {
  BASE_URL: process.env.MTTQ_BASE_URL ?? 'https://ubmattran-caobang.ddns.net',

  /**
   * {TK_ADMIN} — nguồn: account.md ở root dự án (gitignore, không commit).
   * Mật khẩu KHÔNG có giá trị mặc định: phải truyền qua env, thiếu là fail ngay.
   */
  ADMIN: {
    user: process.env.MTTQ_ADMIN_USER ?? 'admin',
    pass: requireEnv('MTTQ_ADMIN_PASS'),
  },

  /**
   * Tiền tố BẮT BUỘC cho mọi dữ liệu do test tạo ra.
   * GIỚI HẠN CẦN BIẾT #2: UAT chứa dữ liệu thật của công dân và test đẩy hồ sơ lên CỔNG CÔNG KHAI THẬT.
   * Không có tiền tố này thì không dọn được ở CLN-01/CLN-02.
   */
  MARK: 'QA-AUTOTEST',

  /**
   * Snapshot 2026-08-06. CHỈ dùng cho assertion dạng "hợp lý / tương đối" (vd: tổng số không giảm đột ngột).
   * Case khẳng định tuyệt đối (PUB-01.13) phải đọc lại giá trị hiện thời trong chính bước VERIFY.
   */
  snapshot: {
    tongHoSo: 638,
    soTrangNoiBo: 65,
    hoSoQuaHan: 633,
    /** {linhVucLon} — tên đầy đủ bị cắt trong case list, khớp theo tiền tố */
    linhVucLonPrefix: 'QUY HOẠCH, ĐẦU TƯ KẾT CẤU HẠ TẦNG',
    soDonViToiThieu: 150,
  },

  /** {hoSoThat_anDanh} — hồ sơ THẬT của công dân. CHỈ ĐỌC, tuyệt đối không mutate. */
  hoSoThat_anDanh: 'KN-20260806-28235FF0',

  routes: {
    home: '/',
    submit: '/gui-phan-anh',
    lookup: '/tra-cuu',
    adminLogin: '/admin/Account/Login',
    adminHome: '/admin/Home',
    createManual: '/admin/Petitions/CreateManual',
    workspace: (id: string) => `/admin/Petitions/Workspace/${id}`,
    workspaceProcess: (id: string) => `/admin/Petitions/Workspace/${id}?tab=process`,
  },

  regex: {
    /** Mã hồ sơ nội bộ, xác nhận thực nghiệm 2026-08-06 */
    maHoSo: /KN-\d{8}-[0-9A-F]+/,
    /** {maTraCuu} — PUB-05.1 assert đúng regex NÀY (khẳng định tuyệt đối của case) */
    maTraCuuStrict: /^TC-\d{8}-[A-Z0-9]{10}$/,
    /** Bản lỏng dùng để BÓC mã ra khỏi text trang, không dùng để assert định dạng */
    maTraCuuLoose: /TC-\d{8}-[0-9A-Za-z]+/,
  },

  /**
   * Chuỗi "mã nội bộ" không được rò rỉ ra HTML/payload công khai (PUB-01.2, PUB-01.4).
   * Dò dạng token có ranh giới từ để tránh false positive (vd "B1" trong "B10 Lưu trữ" là hợp lệ ở admin,
   * nhưng KHÔNG được xuất hiện trên trang công khai).
   */
  internalStageTokens: [
    /\bIN_PROGRESS\b/,
    /\bPENDING\b/,
    /\bCOMPLETED\b/,
    /\bAPPROVED\b/,
    /\bREJECTED\b/,
    /\b_STATUS\b/,
    /\bMTTQ đã phân loại\b/,
    /\bB(?:[1-9]|10)\b/,
  ],

  /** Cổng an toàn: mọi test TẠO dữ liệu trên UAT thật đều phải bật cờ này (xem README §An toàn). */
  allowCreate: process.env.MTTQ_ALLOW_CREATE === '1',

  /** Cổng riêng cho test bắn nhiều request (PUB-02.13 rate limit, PUB-06.8 dò mã hàng loạt). */
  allowFlood: process.env.MTTQ_ALLOW_FLOOD === '1',

  /** Thư mục kết quả dùng chung với các batch report khác của dự án. */
  resultsDir: '../../results/caobang',
} as const;

export const CAPTCHA_MODE = (process.env.MTTQ_CAPTCHA_MODE ?? 'skip') as 'skip' | 'interactive';

/** Chuỗi mốc duy nhất cho 1 lần chạy — dùng để tìm lại & dọn dẹp chính xác dữ liệu test. */
export function mark(suffix: string): string {
  return `${ENV.MARK}-${suffix}-${Date.now().toString(36).toUpperCase()}`;
}
