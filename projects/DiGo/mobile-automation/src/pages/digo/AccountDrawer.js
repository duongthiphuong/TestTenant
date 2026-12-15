/**
 * Menu tài khoản (mở từ khối danh tính / tab Cá nhân).
 *
 * Tách khỏi `HomePage` sau một lần sai thật: bản dump đầu tiên chụp lúc menu này đang
 * mở, nên nhãn của nó bị gán nhầm cho màn Trang chủ và SMOKE-04 fail oan.
 * Bài học: xác nhận ĐANG Ở MÀN NÀO trước khi biến một bản dump thành page object.
 */
import { BasePage } from '../BasePage.js';

class AccountDrawer extends BasePage {
  get quanTriHeThong()   { return this.byLabel('Quản trị hệ thống (Host)'); }
  get thongTinTaiKhoan() { return this.byLabelContains('Thông tin\ntài khoản'); }
  get doiMatKhau()       { return this.byLabelContains('Đổi\nmật khẩu'); }
  get theoDoiDongBo()    { return this.byLabelContains('Theo dõi\nđồng bộ'); }
  get chuyenDoiDonVi()   { return this.byLabelContains('Chuyển đổi\nđơn vị'); }

  /**
   * KHÔNG bấm nút này trong batch tự động khi chưa có tài khoản test riêng (Q-DIGO-04):
   * đăng xuất khỏi phiên `admin` mượn tạm mà không đăng nhập lại được thì hỏng mọi lượt sau.
   */
  get dangXuat() { return this.byLabel('Đăng xuất'); }
}

export default new AccountDrawer();
