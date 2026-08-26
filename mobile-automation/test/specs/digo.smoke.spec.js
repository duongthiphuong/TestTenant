/**
 * Smoke — DiGo App (com.digitalgov.mobile) trên MuMu.
 *
 * Phạm vi CỐ TÌNH hẹp: chứng minh dây chuyền đo chạy end-to-end (kết nối → tìm → bấm →
 * chấm → thu bằng chứng). KHÔNG chấm nghiệp vụ — nghiệp vụ nằm ở bộ TC Wave 1, và phần
 * lớn còn chờ Q-DIGO-15 (tên trạng thái UI) mới có kỳ vọng để so.
 *
 * KHÔNG bấm "Đăng xuất": máy đang mượn phiên `admin` sẵn có, mà Q-DIGO-04 chưa cấp bộ
 * tài khoản test. Đăng xuất xong không vào lại được thì hỏng mọi lượt sau.
 */
import HomePage from '../../src/pages/digo/HomePage.js';
import { veManGoc, chotBuoc } from '../base/BaseTest.js';
import { APP } from '../../config/device.js';

describe('DiGo App · smoke', () => {
  beforeEach(async () => {
    await veManGoc();
  });

  it('SMOKE-01 · app lên foreground đúng package', async () => {
    expect(await browser.getCurrentPackage()).toBe(APP.package);
    const kq = await chotBuoc('SMOKE-01_foreground');
    console.log(`       ${kq.soNode} node · ${kq.files.length} artifact`);
  });

  it('SMOKE-02 · màn chính đủ 3 tab và 6 ô chức năng', async () => {
    await expect(HomePage.tabTrangChu).toBeDisplayed();
    await expect(HomePage.tabThongBao).toBeDisplayed();
    await expect(HomePage.tabCaNhan).toBeDisplayed();

    for (const o of HomePage.sauOChucNang) await expect(o).toBeDisplayed();

    await expect(HomePage.vaiTro).toBeDisplayed();
    await chotBuoc('SMOKE-02_man_chinh');
  });

  it('SMOKE-03 · badge "Chỉ đạo từ xã" đọc được và là số', async () => {
    const badge = await HomePage.soBadgeChiDao();
    // Không assert GIÁ TRỊ badge: spec chưa định nghĩa nó đếm gì (Q-DIGO-15).
    // Chỉ chứng minh đọc được và đúng kiểu — báo số đo, không chấm đạt/không đạt (`K-01`).
    expect(badge).toMatch(/^\d+$/);
    console.log(`       badge "Chỉ đạo từ xã" = ${badge} (chỉ ghi nhận, KHÔNG chấm)`);
    await chotBuoc('SMOKE-03_badge');
  });

  it('SMOKE-04 · bấm tab Thông báo thì cây view phải ĐỔI', async () => {
    const truoc = await browser.getPageSource();

    await HomePage.tabThongBao.click();
    await browser.pause(1500);

    const sau = await browser.getPageSource();
    // Assert có giá trị thật: click chết thì cây view giữ nguyên từng byte, mà test
    // vẫn "xanh" nếu chỉ kiểm "tab có hiển thị không".
    expect(sau).not.toEqual(truoc);

    await chotBuoc('SMOKE-04_tab_thong_bao');
  });

  it('SMOKE-05 · quay lại Trang chủ, 6 ô chức năng còn nguyên', async () => {
    await HomePage.tabThongBao.click();
    await browser.pause(1200);
    await HomePage.tabTrangChu.click();
    await browser.pause(1200);

    for (const o of HomePage.sauOChucNang) await expect(o).toBeDisplayed();
    await chotBuoc('SMOKE-05_ve_trang_chu');
  });

  after(async () => {
    // `E-01b` mức batch: node count lệch mạnh so với phân bố chung = nghi bắt nhầm phần tử
    const pb = globalThis.veSinh.kiemPhanBo();
    if (!pb.sach) {
      console.log('\n⚠ E-01b · phân bố batch có bất thường:');
      pb.viPham.forEach((v) => console.log(`   · ${v}`));
    }
  });
});
