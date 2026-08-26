/**
 * Màn Trang chủ app DiGo (com.digitalgov.mobile), vai trò «Cán bộ thôn».
 *
 * Nhãn lấy từ `uiautomator dump` sau khi force-stop rồi mở lại — tức là màn GỐC thật,
 * không phải màn còn sót trạng thái của lượt trước. Bản build: versionCode 1, 2026-08-24.
 * KHÔNG đoán (`K-01`); build đổi thì cập nhật gia tăng (`K-06`).
 */
import { BasePage } from '../BasePage.js';

class HomePage extends BasePage {
  // ── Thanh tab dưới cùng (đuôi "Tab N trong tổng số 3" do Flutter tự sinh)
  get tabTrangChu() { return this.byLabelContains('Trang chủ'); }
  get tabThongBao() { return this.byLabelContains('Thông báo\nTab'); }
  get tabCaNhan()   { return this.byLabelContains('Cá nhân'); }

  // ── Khối danh tính trên đầu màn
  get tenTaiKhoan()     { return this.byLabel('admin'); }
  get vaiTro()          { return this.byLabel('Cán bộ thôn'); }
  get trangThaiKetNoi() { return this.byLabel('Trực tuyến'); }

  /**
   * Sáu ô chức năng lớn.
   *
   * Dùng `contains` chứ không khớp đúng cả chuỗi: ô "Chỉ đạo từ xã" mang nhãn
   * `Chỉ đạo từ xã\n4` — con số 4 là BADGE ĐỘNG. Khớp đúng thì test gãy ngay khi số
   * việc đổi, mà gãy kiểu đó rất dễ bị đọc nhầm thành bug sản phẩm.
   */
  get oChiDaoTuXa()       { return this.byLabelContains('Chỉ đạo từ xã'); }
  get oBaoCaoHienTruong() { return this.byLabelContains('Báo cáo hiện trường'); }
  get oDanhSachDaBaoCao() { return this.byLabelContains('Danh sách\nđã báo cáo'); }
  get oThongBaoNguoiDan() { return this.byLabelContains('Thông báo đến'); }
  get oPhanAnhNguoiDan()  { return this.byLabelContains('Phản ánh của'); }
  get oBaoCaoDinhKy()     { return this.byLabelContains('Báo cáo\nđịnh kỳ'); }

  /** Sáu ô, dùng cho case kiểm "màn chính đủ chức năng". */
  get sauOChucNang() {
    return [
      this.oChiDaoTuXa, this.oBaoCaoHienTruong, this.oDanhSachDaBaoCao,
      this.oThongBaoNguoiDan, this.oPhanAnhNguoiDan, this.oBaoCaoDinhKy,
    ];
  }

  /** Số trên badge ô "Chỉ đạo từ xã", null nếu không có badge. */
  async soBadgeChiDao() {
    const nhan = (await this.allLabels()).find((l) => l.startsWith('Chỉ đạo từ xã'));
    return /\n(\d+)$/.exec(nhan ?? '')?.[1] ?? null;
  }
}

export default new HomePage();
