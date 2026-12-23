// Case trùng QA duyệt bỏ (23/12) và điểm kiểm được gộp sang case giữ.
// Không xóa định nghĩa trong file nguồn vì ID đánh theo thứ tự; xuat-testcase-excel.mjs áp file này khi xuất.

/** ID bỏ → ID giữ */
export const BO = {
  UIWCH_59: 'HVTK_03',
  UIWCH_53: 'HVTK_05',
  UIWDN_06: 'QTDL_13',
  UIWBP_04: 'UIWCH_123',
  UIWKH_11: 'UIWPK_04',
  UIWCH_71: 'UIWL_10',
  UISCD_03: 'UISTAO_04',
  UISXA_20: 'UISXA_21',
  UIDVA_03: 'UIDCN_15',
  UIDDN_33: 'UIDDN_18',
  UIDTC_08: 'UIDKS_13',
  UIDCN_04: 'UIDCN_21',
  UITKS_29: 'UIDKS_19',
  UITKH_49: 'UITKH_38',
  UITLH_32: 'UITKH_41',
};

/** ID giữ → { field: [[đoạn cũ, đoạn mới]], them: [[bước, kỳ vọng]] } */
export const GOP = {
  UIDDN_18: { expectedResult: [['Vào Trang chủ đúng tài khoản DAN_A', 'Vào Trang chủ đúng tài khoản DAN_A; không quay về màn đăng nhập']] },
  UITKH_41: { expectedResult: [['(design trỏ form sửa: mở dữ liệu lớp cũ là Failed)', '(design trỏ form sửa: mở dữ liệu lớp cũ là Failed); tiêu đề form: [PENDING Q-EL-169] design không vẽ màn tạo lớp, ghi nhận, không chấm']] },
  UIWPK_04: { them: [['Ở viewport 390px bấm «Cài đặt hiển thị: chữ lớn, tương phản cao»', 'Mở hai tùy chọn chữ lớn và tương phản cao']] },
  UIDCN_15: {
    steps: [['Bấm Back hệ thống, mở lại app từ đa nhiệm', 'Bấm Back hệ thống (hoặc vuốt cạnh), rồi mở lại app từ đa nhiệm']],
    expectedResult: [['2. Không hiện Cá nhân / lớp / lịch của DAN_A', '1. Về màn Chào mừng\n2. Thoát app hoặc đứng yên; không hiện Trang chủ / Cá nhân / lớp / lịch của DAN_A']],
  },
  UIDKS_13: {
    steps: [['1. Mở phiếu trước 23:59', '1. Trước hạn, xác nhận Trang chủ có nút làm phiếu; mở phiếu trước 23:59']],
    expectedResult: [['1. Không nhận, có báo', '1. Trước hạn có nút làm (đối chứng); sang ngày thì không nhận, có báo']],
  },
  UIDKS_19: { expectedResult: [['danh mục không có khái niệm hộ', 'danh mục không có khái niệm hộ. Vẫn chấm: không lỗi máy chủ; số phiếu tổng hợp BGD_A xem bằng số phiếu hệ thống đang lưu']] },
  UISTAO_04: { expectedResult: [['2. Màn chọn điểm: mọi điểm của 2 xã đang tick; thoát không tạo lớp', '2. [PENDING Q-EL-186] ghi nhận «Đã chọn X/N điểm», không chấm: form ghi mặc định chọn tất cả nhưng design mock bỏ sẵn 4 điểm (46/50). Vẫn chấm: thoát không tạo lớp']] },
};

export function apDung(cases) {
  return cases.filter((c) => !BO[c.id]).map((c) => {
    const g = GOP[c.id];
    if (!g) return c;
    const kq = { ...c };
    for (const k of ['steps', 'expectedResult']) {
      for (const [cu, moi] of g[k] || []) {
        if (!kq[k].includes(cu)) throw new Error(`${c.id}: không thấy đoạn cần gộp trong ${k}: ${cu}`);
        kq[k] = kq[k].replace(cu, moi);
      }
    }
    for (const [buoc, mongDoi] of g.them || []) {
      const n = kq.steps.split('\n').filter((l) => /^\d+\./.test(l)).length + 1;
      kq.steps += `\n${n}. ${buoc}`;
      kq.expectedResult += `\n${n}. ${mongDoi}`;
    }
    return kq;
  });
}
