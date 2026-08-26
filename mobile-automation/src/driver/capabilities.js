/** Capabilities cho UiAutomator2 trên MuMu. Một chỗ duy nhất, mọi spec dùng chung. */
import { APP, UDID } from '../../config/device.js';

/**
 * `noReset: true` — KHÔNG xoá dữ liệu app giữa các case.
 *
 * Đây là đánh đổi có ý thức, không phải mặc định cho tiện:
 *  · Được: nhanh, và dùng lại được phiên `admin` đang đăng nhập sẵn — cần thiết vì
 *    Q-DIGO-04 chưa có bộ tài khoản theo vai trò, `fullReset` sẽ khoá mọi case ở màn login.
 *  · Mất: case sau ăn trạng thái case trước để lại (`D-01` yêu cầu dọn sau từng case).
 *    Bù bằng: mỗi spec tự đưa app về màn gốc ở `beforeEach`, và mọi dữ liệu case tạo ra
 *    mang tiền tố `QA-AUTOTEST-` để sweeper dọn được.
 *
 * Đổi sang `fullReset` NGAY khi có tài khoản test riêng (Q-DIGO-04 đóng).
 */
export function androidCaps(overrides = {}) {
  return {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:udid': UDID, // pin cứng — MuMu có 3 transport cho 1 máy
    'appium:appPackage': APP.package,
    'appium:appActivity': APP.activity,
    'appium:noReset': true,
    'appium:newCommandTimeout': 180,
    'appium:adbExecTimeout': 60000,
    'appium:uiautomator2ServerInstallTimeout': 120000,
    // Flutter dựng UI bằng canvas: cây view đổi rất nhanh khi animation chạy.
    // Bỏ chờ idle thì source chụp được lúc đang vẽ dở → E-01b sẽ tuýt còi.
    'appium:waitForIdleTimeout': 1000,
    ...overrides,
  };
}
